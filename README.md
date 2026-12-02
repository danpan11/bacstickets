# BACS y Amigos (con niños): control de entradas

Web estática (GitHub Pages) que usa Firebase para el inicio de sesión y la base de datos compartida.
No hay que tener ningún servidor encendido y entra en el plan gratuito de Firebase.

## Páginas

| Archivo | Qué hace |
|---|---|
| `index.html` | Inicio de sesión (usuario + contraseña). Nadie puede registrarse por su cuenta. |
| `inicio.html` | Datos del evento + botones: Vender entrada / Ver todas las ventas / Validar entrada |
| `vender.html` | Formulario: Nombre, Teléfono, Email, Notas → crea la entrada con un código único de 12 caracteres |
| `entrada.html` | Imagen de la entrada con QR y código. Enviar por WhatsApp, copiar imagen, copiar mensaje, descargar |
| `ventas.html` | Totales (entradas, €, validadas), ventas por usuario y lista completa con ✔ en las validadas. Se actualiza en tiempo real |
| `validar.html` | Escanear el QR (con la cámara de la página, o la cámara normal del móvil abre esta página) → confirmar → ✔ verde grande |
| `admin.html` | Crear y eliminar usuarios, exportar Excel, borrar todas las ventas |

Los datos del evento y el precio (10 €) están en `js/config.js`.

## Configuración inicial (unos 15 minutos)

Los nombres de los menús de la consola de Firebase pueden variar un poco según la versión.

### 1. Proyecto de Firebase
En la consola actual los productos están agrupados en el menú lateral, bajo **Categorías de producto**.

1. Entra en <https://console.firebase.google.com> y crea el proyecto (no hace falta Google Analytics). Debe aparecer con **Plan Spark** (gratis).
2. **Activar el inicio de sesión:** menú lateral **Seguridad → Authentication → Comenzar** → pestaña **Método de acceso** → **Correo electrónico/contraseña** → activa el primer interruptor → **Guardar**.
3. **Crear la base de datos:** menú lateral **Bases de datos y almacenamiento → Firestore** → **Crear base de datos** → edición **Standard** si te lo pregunta → ubicación `europe-southwest1 (Madrid)` → **modo de producción** → **Crear**.
4. En Firestore, pestaña **Reglas** → borra todo lo que haya, pega el contenido del archivo `firestore.rules` → **Publicar**.
5. **Registrar la web:** en la página principal del proyecto pulsa **+ Agregar app** → icono **Web (`</>`)** → ponle un nombre (p. ej. `bacs-web`), **no** marques Firebase Hosting → **Registrar app**. Copia los valores de `firebaseConfig` que aparecen en `js/config.js`.
   - Si lo necesitas más tarde: **Configuración → Configuración del proyecto → General → Tus apps**.

### 2. Crearte como primer administrador (a mano, solo una vez)
1. **Seguridad → Authentication → pestaña Usuarios → Agregar usuario**
   - Correo electrónico: `<tu-usuario>@bacs.example.com` (por ejemplo `dani@bacs.example.com`). El dominio tiene que coincidir con `DOMINIO_USUARIOS` en `js/config.js`.
   - Contraseña: la que quieras (mínimo 8 caracteres).
2. Copia el **UID de usuario** que aparece en la lista.
3. **Bases de datos y almacenamiento → Firestore → pestaña Datos → Iniciar colección** → ID de la colección: `users` → **ID del documento = ese UID** (pégalo, no uses "ID automático"). Añade estos campos, todos de tipo `string`:
   - `usuario`: `dani`
   - `nombre`: `Dani`
   - `role`: `admin`

   → **Guardar**.

### 3. Publicar en GitHub Pages
```bash
cd "BACS tickets"
git init && git add . && git commit -m "BACS y Amigos entradas"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/<repositorio>.git
git push -u origin main
```
En GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
La web quedará en `https://<tu-usuario>.github.io/<repositorio>/`.

Después, en Firebase: **Seguridad → Authentication → pestaña Configuración → Dominios autorizados → Agregar dominio** → `<tu-usuario>.github.io`.

### 4. Crear los 5 usuarios
Entra en la web → **Admin** → "Crear usuario". Envía a cada persona su usuario y contraseña.

## Probar en tu ordenador
La cámara solo funciona con HTTPS o en `localhost`, así que pruébalo así:
```bash
python3 -m http.server 8000 --bind 127.0.0.1
# abre http://localhost:8000
```

## Cómo funciona la seguridad
- El HTML y el JavaScript son públicos (así funciona GitHub Pages), y la configuración de Firebase también. **Los datos no son públicos.** Las reglas de Firestore (`firestore.rules`) solo permiten leer y escribir a las cuentas que tienen un documento en `users`, y solo tú (admin) puedes crearlas.
- Técnicamente alguien podría crear una cuenta vacía de Firebase con la configuración pública, pero sin documento en `users` no puede leer ni escribir nada.
- Las reglas también garantizan que una venta no puede sobrescribir otra, que el vendedor siempre es el usuario conectado, que una entrada solo se valida una vez y que solo los administradores pueden borrar ventas o gestionar usuarios.
- **Al eliminar un usuario** pierde el acceso al momento (sus ventas se conservan). Su cuenta sigue existiendo en Firebase Authentication. Para volver a usar el mismo nombre de usuario, elimínalo también en **Seguridad → Authentication → Usuarios**.
- Protección extra (opcional): en Google Cloud Console → **APIs y servicios → Credenciales**, restringe la clave de API a la referencia HTTP `https://<tu-usuario>.github.io/*` (añade `http://localhost:8000/*` si pruebas en local).

## El día del evento
- Abre **Validar entrada**, pulsa "Escanear QR" y apunta a la pantalla del comprador.
- O usa la cámara normal del móvil: el QR es un enlace a `validar.html?c=CÓDIGO` que abre la pantalla de confirmación (inicia sesión una vez en ese móvil antes del evento).
- ✔ verde = válida. ! naranja = ya usada (indica cuándo y quién la validó). ✕ rojo = código desconocido.

## Después del evento
Admin → **Exportar Excel** (hojas *Ventas* y *Resumen*). **Borrar todas las ventas** pide escribir `BORRAR` y descarga antes una copia en Excel.
