// ============================================================
//  CONFIGURACIÓN — edita este archivo
// ============================================================

// 1) Pega aquí la configuración de tu app web de Firebase
//    (Firebase Console > Configuración del proyecto > Tus apps > SDK config).
//    Estos valores NO son secretos: la seguridad la dan las reglas de Firestore.
export const firebaseConfig = {
  apiKey: "AIzaSyCrPjrXa4qGMt0xpS_PTFLPNtqrtyJkEbQ",
  authDomain: "bacs-tickets.firebaseapp.com",
  projectId: "bacs-tickets",
  storageBucket: "bacs-tickets.firebasestorage.app",
  messagingSenderId: "1071523221807",
  appId: "1:1071523221807:web:d44ba6d54b0cad180911da"
};

// 2) Dominio ficticio para convertir "usuario" en un email interno de Firebase.
//    Ej.: usuario "maria" -> maria@bacs.example.com  (nunca se envían correos).
//    Si lo cambias después, los usuarios existentes dejarán de poder entrar.
export const DOMINIO_USUARIOS = "bacs.com";

// 3) Datos del evento
export const EVENTO = {
  nombre: "BACS y Amigos",
  subtitulo: "(con niños)",
  fecha: "Martes, 8 de diciembre",
  hora: "19:00",
  lugar: "Avenida Pilar Miró 57, Rivas, Madrid",
  precio: 10, // euros por entrada
  extra: "10€ con bebida",
};

