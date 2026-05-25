# 📘 Guía paso a paso — Fase 2 (Firebase) y Fase 3 (GitHub Pages)

Hola Juanca! Esta guía te lleva de la mano desde una app que solo funciona en tu compu hasta una app **publicada en internet** que **se sincroniza en tiempo real** entre Gaby, Vicky y tú.

**Tiempo estimado total**: 30-45 minutos (la primera vez).
**Costo**: $0. Todo es 100% gratis.

---

## 📋 Antes de empezar

Necesitas:
- ✅ Una cuenta de **Google** (la que sea, la de tu correo personal sirve).
- ✅ Una cuenta de **GitHub** (ya dijiste que tienes).
- ✅ Un editor de texto. Recomendado: **Visual Studio Code** (gratis) → https://code.visualstudio.com
  - Si no quieres instalar nada, sirve el **Bloc de notas** de Windows.

---

# 🔥 FASE 2 — Firebase (sincronización en tiempo real)

> **¿Qué es Firebase?** Es un servicio gratis de Google que guarda los datos en la nube y los sincroniza al instante en todos los dispositivos. Cuando Gaby agregue un gasto en su celular, tú lo verás aparecer en el tuyo sin recargar nada.

## Paso 2.1 — Crear el proyecto en Firebase

1. Anda a **https://console.firebase.google.com/**
2. Inicia sesión con tu cuenta de Google.
3. Click en **"Agregar proyecto"** (o "Create a project" si está en inglés).
4. **Nombre del proyecto**: `calendario-airbnb-depto` (o el que quieras).
5. **Google Analytics**: puedes desactivarlo (no lo necesitamos). Click en "Continuar".
6. Click en **"Crear proyecto"**. Espera ~30 segundos.
7. Click en **"Continuar"** cuando termine.

## Paso 2.2 — Crear una "App Web" dentro del proyecto

1. En el dashboard del proyecto, busca el ícono **`</>`** (web) y haz click.
   - O ve a Configuración del proyecto → Pestaña "General" → "Tus apps" → ícono `</>`.
2. **Apodo de la app**: `Calendario Airbnb Web`.
3. **Firebase Hosting**: NO marques esta opción todavía.
4. Click en **"Registrar app"**.
5. **¡IMPORTANTE!** Verás una pantalla con un bloque de código así:

   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXX",
     authDomain: "calendario-airbnb-depto.firebaseapp.com",
     projectId: "calendario-airbnb-depto",
     storageBucket: "calendario-airbnb-depto.appspot.com",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abcdef1234567890"
   };
   ```
6. **Copia ese bloque** entero o déjalo abierto en otra pestaña — lo necesitas en el Paso 2.5.
7. Click en **"Continuar a la consola"**.

## Paso 2.3 — Activar Firestore (la base de datos)

1. En el menú lateral izquierdo de Firebase, busca **"Firestore Database"** y haz click.
2. Click en **"Crear base de datos"**.
3. **Modo**: selecciona **"Iniciar en modo de prueba"** ("Start in test mode").
   - ⚠️ Esto da acceso público por 30 días. Lo cerraremos en el Paso 2.6.
4. **Ubicación**: elige `southamerica-east1` (São Paulo, lo más cercano a Chile).
5. Click en **"Habilitar"**. Espera ~30 segundos.

## Paso 2.4 — Activar Authentication anónima

1. Menú lateral → **"Authentication"** → click en **"Comenzar"**.
2. Pestaña **"Sign-in method"**.
3. En la lista de "Proveedores adicionales", busca **"Anónimo"** ("Anonymous") y haz click.
4. Activa el switch a la derecha → click en **"Guardar"**.

## Paso 2.5 — Pegar tu configuración en la app

1. Abre la carpeta del proyecto (`APP Calendario Airbnb`) en tu editor.
2. Abre el archivo `js/firebase-config.js`.
3. Verás esto:
   ```javascript
   const FIREBASE_CONFIG = {
     apiKey: "PEGA_AQUI_TU_API_KEY",
     authDomain: "PEGA_AQUI.firebaseapp.com",
     projectId: "PEGA_AQUI",
     storageBucket: "PEGA_AQUI.appspot.com",
     messagingSenderId: "PEGA_AQUI",
     appId: "PEGA_AQUI"
   };
   ```
4. **Reemplaza cada valor "PEGA_AQUI..."** con el equivalente que copiaste en el Paso 2.2.
5. Guarda el archivo (Ctrl+S).
6. Vuelve a abrir la app en el navegador (recarga la página `http://localhost:8000`).
7. Anda a la sección **Ajustes** → debe decir **"🟢 Sincronización activa"**.

✅ **¡Listo!** Ya está conectada a la nube. Cualquier cambio que hagas se sube automáticamente.

## Paso 2.6 — (RECOMENDADO) Cerrar la base con reglas básicas

Por defecto Firestore quedó "abierto a cualquiera" por 30 días. Cerrémoslo:

1. En Firebase Console → **Firestore Database** → pestaña **"Reglas"** ("Rules").
2. Reemplaza todo el contenido por:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
3. Click en **"Publicar"**.
4. Esto significa: **solo usuarios autenticados** (incluso los anónimos que activamos) pueden leer/escribir. Nadie sin tu app puede acceder.

## Paso 2.7 — Probar la sincronización

1. Abre la app en tu computador (`http://localhost:8000`).
2. Abre la app **también** en tu celular (mientras esté en la misma red wifi puedes ir a `http://IP_DE_TU_COMPU:8000`).
   - O espera a la Fase 3 para probar desde celular usando GitHub Pages.
3. Agrega un movimiento en uno de los dos → debería aparecer en el otro en ~1 segundo.

🎉 **Fase 2 completa!**

---

# 🌐 FASE 3 — Publicar en GitHub Pages

> **¿Qué es GitHub Pages?** Es un servicio gratis de GitHub que toma los archivos de tu repositorio y los publica como una página web pública. Te da una URL del tipo `https://tu-usuario.github.io/nombre-repo/` que funciona desde cualquier celular.

## Paso 3.1 — Crear el repositorio en GitHub

1. Anda a **https://github.com/new** (debes estar logueado).
2. **Repository name**: `calendario-airbnb` (o el que quieras).
3. **Description** (opcional): `App para gestionar Airbnb del depto`.
4. **Visibility**:
   - **Public** = funciona con GitHub Pages gratis. ⚠️ El código (no los datos) será visible para cualquiera.
   - **Private** = también funciona con Pages gratis si tu cuenta es gratuita estándar.
   - **Recomendado**: Public si no te preocupa el código visible.
5. **NO marques** "Initialize with README" (ya tenemos uno).
6. Click en **"Create repository"**.

## Paso 3.2 — Subir el código

GitHub te mostrará una pantalla con instrucciones. Hay 3 formas — usa la que más te acomode:

### Opción A: GitHub Desktop (la más fácil para principiantes)

1. Descarga **GitHub Desktop**: https://desktop.github.com/ → instálalo.
2. Inicia sesión con tu cuenta de GitHub.
3. File → **"Add Local Repository"** → selecciona la carpeta `APP Calendario Airbnb`.
4. Si te dice "no es un repositorio Git", click en **"create a repository"**.
5. En "Name" pon el mismo nombre que el repo en GitHub. Click en **"Create"**.
6. Verás todos los archivos como cambios pendientes a la izquierda.
7. Abajo izquierda escribe un mensaje: `Versión inicial de la app`.
8. Click **"Commit to main"**.
9. Click en **"Publish repository"** (arriba). Desmarca "Keep this code private" si quieres público.
10. Click en **"Publish Repository"**. Listo.

### Opción B: GitHub Web (sin instalar nada, más manual)

1. En la página del repo recién creado, click en **"uploading an existing file"**.
2. Arrastra TODOS los archivos de la carpeta `APP Calendario Airbnb` (incluyendo `index.html`, `manifest.json`, las carpetas `js/`, `css/`, `icons/`).
3. Abajo escribe un mensaje: `Versión inicial`.
4. Click en **"Commit changes"**.

### Opción C: Línea de comandos (si tienes Git instalado)

```bash
cd "C:\Users\User2\Documents\Claude\Projects\APP Calendario Airbnb"
git init
git add .
git commit -m "Versión inicial"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/calendario-airbnb.git
git push -u origin main
```

## Paso 3.3 — Activar GitHub Pages

1. En la página de tu repo (en GitHub.com), click en la pestaña **"Settings"**.
2. En el menú izquierdo, click en **"Pages"**.
3. En **"Source"**, selecciona **"Deploy from a branch"**.
4. En **"Branch"**, selecciona **`main`** + carpeta **`/ (root)`**.
5. Click en **"Save"**.
6. Espera 1-2 minutos. Recarga la página.
7. Arriba aparecerá: `Your site is live at https://tu-usuario.github.io/calendario-airbnb/`
8. ¡Esa es tu URL pública!

## Paso 3.4 — Autorizar el dominio en Firebase

Para que Firebase acepte conexiones desde tu URL pública:

1. Firebase Console → **Authentication** → pestaña **"Settings"** ("Configuración").
2. Sección **"Authorized domains"** ("Dominios autorizados").
3. Click en **"Add domain"**.
4. Pega: `tu-usuario.github.io` (sin `https://`, sin barra al final).
5. Click en **"Add"**.

## Paso 3.5 — Instalar la app en el celular

### iPhone (Safari)
1. Abre Safari y entra a tu URL: `https://tu-usuario.github.io/calendario-airbnb/`
2. Ingresa el PIN (1234) y elige tu nombre.
3. Toca el ícono de **Compartir** (cuadrado con flecha hacia arriba).
4. Desliza hacia abajo y elige **"Agregar a pantalla de inicio"**.
5. Toca **"Agregar"**. La app aparece como un ícono más en tu home.

### Android (Chrome)
1. Abre Chrome y entra a tu URL.
2. Menú (⋮) arriba a la derecha → **"Instalar app"** o **"Agregar a pantalla de inicio"**.
3. Confirma. Aparece como app normal.

## Paso 3.6 — Compartir con Gaby y Vicky

1. Mándales la URL: `https://tu-usuario.github.io/calendario-airbnb/`
2. Pásales el PIN.
3. Que sigan los mismos pasos para instalarla en su celular.
4. Cada uno entra con su nombre.
5. **Listo**: los 3 ven los mismos datos en tiempo real.

🎉 **Fase 3 completa!**

---

# 🆘 Solución de problemas

### "Modo local" sigue apareciendo en Ajustes después del Paso 2.5
- Verifica que pegaste TODOS los valores en `firebase-config.js` (que ninguno empiece con `PEGA_AQUI`).
- Abre la consola del navegador (F12 → pestaña "Console") y mira si hay errores en rojo.
- Recarga con Ctrl+Shift+R (recarga forzada sin caché).

### Los datos no se sincronizan entre dispositivos
- Verifica que ambos dispositivos tengan la misma versión del `firebase-config.js` (si los pasos de Fase 3 los hiciste después, esto ya está bien).
- Revisa Firebase Console → Firestore Database → debe haber un documento `app/main` con tus datos.

### GitHub Pages dice "404"
- Espera 5 minutos más, a veces tarda.
- Verifica en Settings → Pages que dice "Your site is live".
- La URL es **case-sensitive** (mayúsculas importan).

### Funciona en compu pero no en celular
- Verifica que agregaste el dominio en Firebase (Paso 3.4).
- Cierra y reabre la app en el celular.

---

# 🔐 Sobre la seguridad

- El PIN actual es solo "una traba"; no es seguridad real (cualquiera con tu URL y el PIN entra).
- Para los 3 que somos, está más que bien.
- Si quieres más seguridad en el futuro, podemos cambiar a login con Google (cada uno con su cuenta).
- Los datos están en Firestore con la regla del Paso 2.6 → solo accesibles vía la app autenticada anónimamente.

---

# 💰 Sobre los costos

Firebase tiene un plan gratuito muy generoso:
- **Firestore**: 50.000 lecturas/día, 20.000 escrituras/día.
- **Authentication**: ilimitado para anónimo.
- Para 3 personas usando la app, **estamos en menos del 1% del límite gratis**.

GitHub Pages: **100% gratis para siempre** en repositorios públicos.

---

**¿Te trabaste en algún paso?** Vuelve a esta guía y léeme el paso exacto, te ayudo a desbloquear.
