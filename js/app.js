// Código compartido por todas las páginas
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, EVENTO, DOMINIO_USUARIOS } from "./config.js";

export { EVENTO, firebaseConfig };
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Long polling: funciona en redes con proxy/VPN o bloqueadores que cortan
// la conexión en streaming (síntoma: las escrituras se quedan colgadas).
export const db = initializeFirestore(app, { experimentalForceLongPolling: true });

// Rechaza si la promesa tarda demasiado, para mostrar un error en vez de colgarse
export function conTiempoLimite(promesa, ms = 15000) {
  return Promise.race([
    promesa,
    new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error("timeout"), { code: "timeout" })), ms)),
  ]);
}

// ---------- Usuarios ----------
export const normalizarUsuario = (u) => String(u || "").trim().toLowerCase();
export const usuarioAEmail = (u) => `${normalizarUsuario(u)}@${DOMINIO_USUARIOS}`;

// ---------- Códigos de entrada ----------
// 32 caracteres sin ambiguos (sin 0/O, 1/I). 256 % 32 === 0, así que no hay sesgo.
// 4 caracteres = 32^4 ≈ 1 millón de combinaciones, de sobra para ~100 entradas.
// Se aceptan también los códigos antiguos de 12 caracteres.
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const REGEX_CODIGO = /^([A-HJ-NP-Z2-9]{4}|[A-HJ-NP-Z2-9]{12})$/;

export function generarCodigo(n = 4) {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALFABETO[b % 32]).join("");
}

// "ABCD" -> "ABCD"; antiguos "ABCDEFGHJKLM" -> "ABCD-EFGH-JKLM" (solo para mostrar)
export const formatearCodigo = (c) => String(c).match(/.{1,4}/g).join("-");

// Acepta la URL completa del QR, el código con guiones/espacios o en minúsculas
export function extraerCodigo(texto) {
  let t = String(texto || "").trim();
  try {
    const u = new URL(t);
    if (u.searchParams.get("c")) t = u.searchParams.get("c");
  } catch { /* no es una URL */ }
  t = t.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return REGEX_CODIGO.test(t) ? t : null;
}

export const urlValidacion = (codigo) =>
  new URL(`validar.html?c=${encodeURIComponent(codigo)}`, location.href).href;

// ---------- Utilidades ----------
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export const euros = (n) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n || 0);

export function fechaHora(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString("es-ES", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

// Evita redirecciones abiertas: solo páginas locales de este sitio
export function siguienteSegura(next) {
  return /^[a-z]+\.html(\?[A-Za-z0-9=&%_-]*)?$/.test(next || "") ? next : "inicio.html";
}

export function toast(mensaje, tipo = "ok") {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }
  el.className = `toast ${tipo} visible`;
  el.textContent = mensaje;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("visible"), 2600);
}

// ---------- Protección de páginas ----------
// Resuelve con el perfil del usuario (users/{uid}) o redirige al login.
export function requireUser({ admin = false } = {}) {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      unsub();
      if (!user) {
        const actual = location.pathname.split("/").pop() + location.search;
        location.replace(`index.html?next=${encodeURIComponent(actual)}`);
        return;
      }
      let snap = null;
      try { snap = await getDoc(doc(db, "users", user.uid)); } catch { /* sin permiso */ }
      if (!snap || !snap.exists()) {
        await signOut(auth);
        location.replace("index.html?err=sin-acceso");
        return;
      }
      const perfil = { uid: user.uid, ...snap.data() };
      if (admin && perfil.role !== "admin") {
        location.replace("inicio.html");
        return;
      }
      pintarCabecera(perfil);
      document.body.classList.remove("cargando");
      resolve(perfil);
    });
  });
}

function pintarCabecera(perfil) {
  const h = document.getElementById("cabecera");
  if (!h) return;
  h.innerHTML = `
    <a class="marca" href="inicio.html">BACS <span>y Amigos</span></a>
    <nav>
      ${perfil.role === "admin" ? '<a href="admin.html">Admin</a>' : ""}
      <span class="quien">${esc(perfil.nombre)}</span>
      <button id="salir" class="btn-link" type="button">Salir</button>
    </nav>`;
  document.getElementById("salir").onclick = async () => {
    await signOut(auth);
    location.replace("index.html");
  };
}
