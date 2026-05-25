# 🔥 Guía Firebase — Click por Click

> Esta es la guía súper detallada para hacer la Fase 2 sin perderse. Tiempo: ~25 minutos. Ten a mano: tu compu, una cuenta de Google, y el editor de texto donde tienes `js/firebase-config.js` abierto.

---

## 📍 PASO 1 — Entrar a Firebase Console

### 1.1 Abrir la página
- Abre **Google Chrome** (o tu navegador).
- En la barra de direcciones escribe:
  ```
  https://console.firebase.google.com/
  ```
- Presiona **Enter**.

### 1.2 Iniciar sesión
- Si te pide iniciar sesión, usa tu cuenta de **Google** (la del Gmail).
- Si nunca has usado Firebase, te puede mostrar una pantalla de bienvenida con texto y un botón azul que dice **"Empezar"** o **"Get started"**. Hazle click.

### 1.3 Aceptar términos (solo la primera vez)
- Si te aparece una ventana pidiendo aceptar los términos de servicio, marca la casilla y dale **"Continuar"** o **"Accept"**.

✅ **Resultado**: Ves una pantalla con el título "Bienvenido a Firebase" o un listado de proyectos (probablemente vacío).

---

## 📍 PASO 2 — Crear el proyecto

### 2.1 Click en "Crear un proyecto"
- Verás una **tarjeta grande con un signo +** que dice:
  - **"Crear un proyecto"** o **"Create a project"** o **"Agregar proyecto"**.
- Hazle click.

### 2.2 Nombre del proyecto (pantalla 1 de 3)
- Te aparece un campo de texto que dice **"Nombre del proyecto"**.
- Escribe: `calendario-airbnb-depto`
- Debajo, Firebase genera automáticamente un **"ID del proyecto"** parecido a `calendario-airbnb-depto-abc12`. **No lo cambies**, déjalo tal cual.
- Marca la casilla de aceptación de términos si te la pide.
- Click en el botón azul **"Continuar"** abajo.

### 2.3 Google Analytics (pantalla 2 de 3)
- Te pregunta si quieres **"Habilitar Google Analytics para este proyecto"**.
- **DESACTIVA** el interruptor (debe quedar gris, no azul).
- Click en **"Crear proyecto"**.

### 2.4 Esperar
- Aparece una pantalla con un círculo girando: **"Se está creando tu proyecto"**.
- Esto tarda entre **20 y 60 segundos**.
- Cuando termine, verás: **"Tu nuevo proyecto está listo"** con un check verde.
- Click en **"Continuar"**.

✅ **Resultado**: Estás dentro del dashboard del proyecto. Ves un menú lateral a la izquierda y un panel principal con tarjetas tipo "Crea una app de Firebase para empezar".

---

## 📍 PASO 3 — Registrar la aplicación web

### 3.1 Encontrar el botón de "Web"
- En el panel central verás varios íconos cuadrados grandes:
  - 🍎 **iOS** (manzana)
  - 🤖 **Android** (robot verde)
  - **`</>`** **Web** (símbolos menor-mayor)
  - **Unity**
- Hazle click al ícono **`</>` Web**.

> Si no lo ves, puede estar dentro de un texto que dice **"Para empezar, agrega Firebase a tu app"**. Está dentro de esa tarjeta.

### 3.2 Apodar la app
- Aparece un formulario que dice **"Agrega Firebase a tu app web"**.
- Campo **"Apodo de la app"** (Nickname): escribe `Calendario Airbnb Web`.
- ⚠️ **NO marques** la casilla "También configurar Firebase Hosting" — la dejamos sin marcar.
- Click en el botón azul **"Registrar app"**.

### 3.3 Copiar la configuración — **¡PASO CRÍTICO!**
- Ahora ves una pantalla que dice **"Agrega el SDK de Firebase"**.
- Verás un bloque de código gris parecido a esto:

  ```javascript
  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyD-XXXXXXXXXXXXXXXXXXXXX",
    authDomain: "calendario-airbnb-depto.firebaseapp.com",
    projectId: "calendario-airbnb-depto",
    storageBucket: "calendario-airbnb-depto.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890"
  };
  ```

- En la esquina superior derecha del bloque de código hay un **ícono de copiar** (dos cuadritos superpuestos). Click ahí.
- Se copia todo el bloque a tu portapapeles.
- **Abre Bloc de notas o tu editor de texto** y **pega** (Ctrl+V) ese bloque. Guárdalo provisoriamente — lo vas a usar en el PASO 6.
- Vuelve a Firebase y click en **"Continuar a la consola"** (abajo del todo).

✅ **Resultado**: Volviste al dashboard del proyecto. Ahora arriba dice tu app web está registrada.

---

## 📍 PASO 4 — Crear la base de datos (Firestore)

### 4.1 Abrir el menú Firestore
- Mira el **menú lateral izquierdo**.
- Hay varias secciones agrupadas. Busca la sección **"Compilación"** (Build).
- Dentro encontrarás **"Firestore Database"**. Hazle click.

> Si no lo ves expandido, click en la flechita ⌄ al lado de "Compilación" para expandirla.

### 4.2 Crear la base
- En el centro de la pantalla aparece un botón azul **"Crear base de datos"**.
- Hazle click.

### 4.3 Elegir modo de seguridad (modal paso 1 de 2)
- Aparece una ventana con dos opciones grandes:
  - **"Iniciar en modo de producción"** (recomendado por Firebase)
  - **"Iniciar en modo de prueba"**
- **Selecciona** **"Iniciar en modo de prueba"** (el círculo a la izquierda).
- Click en **"Siguiente"**.

### 4.4 Elegir ubicación (modal paso 2 de 2)
- Aparece un menú desplegable que dice **"Ubicación de Cloud Firestore"**.
- Hazle click al desplegable.
- Busca y selecciona: **`southamerica-east1 (São Paulo)`** — es la más cercana a Chile.
  - Si no ves esa, también sirve `southamerica-west1 (Santiago)` o `us-central1`.
- ⚠️ Esta elección **no se puede cambiar después**, así que asegúrate.
- Click en **"Habilitar"**.

### 4.5 Esperar
- Aparece un círculo girando: **"Aprovisionando tu base de datos"**.
- Tarda entre **30 y 90 segundos**.
- Cuando termine, ves una pantalla con pestañas: **Datos | Reglas | Índices | Uso**.

✅ **Resultado**: Firestore está activo. La pestaña "Datos" muestra "Esta base de datos no tiene datos. Comienza una colección".

---

## 📍 PASO 5 — Activar Autenticación Anónima

### 5.1 Abrir Authentication
- En el menú lateral izquierdo, dentro de **"Compilación"**, busca **"Authentication"**.
- Hazle click.

### 5.2 Comenzar
- En el centro de la pantalla aparece el botón azul **"Comenzar"** (Get started).
- Hazle click.

### 5.3 Elegir método de inicio de sesión
- Aparece una pantalla con varias pestañas arriba: **Usuarios | Sign-in method | Plantillas | Configuración**.
- La pestaña **"Sign-in method"** ya debería estar seleccionada. Si no, hazle click.
- Verás una lista de **"Proveedores nativos"** con opciones como:
  - Correo electrónico/Contraseña
  - Teléfono
  - Anónimo
  - ...etc

### 5.4 Activar Anónimo
- Busca la fila **"Anónimo"**. Hazle click sobre la fila (no sobre el switch, sobre el texto).
- Se abre un panel a la derecha que muestra **"Anónimo"** con un interruptor (toggle) gris.
- **Click al interruptor** — debe pasar a azul.
- Abajo aparece el botón **"Guardar"**. Hazle click.

### 5.5 Verificar
- El panel se cierra.
- En la lista, **"Anónimo"** ahora dice **"Habilitado"** en verde a la derecha.

✅ **Resultado**: Autenticación anónima activada. Esto permite que la app dé entrada sin pedir cuenta a nadie.

---

## 📍 PASO 6 — Pegar la configuración en tu app

### 6.1 Abrir el archivo
- Anda a la carpeta del proyecto: `C:\Users\User2\Documents\Claude\Projects\APP Calendario Airbnb`
- Entra a la subcarpeta **`js`**.
- Haz **doble click** en el archivo `firebase-config.js` para abrirlo con tu editor (Bloc de notas, VS Code, etc.).

### 6.2 Comparar con lo que copiaste
- Tu archivo actual se ve así:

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

- Lo que copiaste de Firebase en el PASO 3.3 era así:

  ```javascript
  const firebaseConfig = {
    apiKey: "AIzaSyD-XXXXXXXXXX",
    authDomain: "calendario-airbnb-depto.firebaseapp.com",
    projectId: "calendario-airbnb-depto",
    storageBucket: "calendario-airbnb-depto.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890"
  };
  ```

### 6.3 Reemplazar valor por valor
**MUY IMPORTANTE**: solo cambia los **valores entre comillas**, no toques los nombres ni la estructura.

- En la línea de `apiKey`: borra `"PEGA_AQUI_TU_API_KEY"` y pega el valor real entre comillas: `"AIzaSyD-XXXXX..."` (lo que sea que te dio Firebase).
- Repite para cada línea: `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.

**Resultado final** debe verse algo así (con TUS valores reales):

```javascript
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD-aBcDeFgHiJkLmNoPqRsTuVwXyZ",
  authDomain: "calendario-airbnb-depto.firebaseapp.com",
  projectId: "calendario-airbnb-depto",
  storageBucket: "calendario-airbnb-depto.appspot.com",
  messagingSenderId: "947382910567",
  appId: "1:947382910567:web:1a2b3c4d5e6f7g8h"
};

const FIREBASE_ENABLED = !FIREBASE_CONFIG.apiKey.startsWith("PEGA_AQUI");
```

⚠️ **NO borres ni cambies** la última línea (`const FIREBASE_ENABLED = ...`).

### 6.4 Guardar el archivo
- **Ctrl + S** (o File → Save).

### 6.5 Probar
- Abre una terminal/consola en la carpeta `APP Calendario Airbnb` y corre:
  ```bash
  python3 -m http.server 8000
  ```
  (Si tienes Windows y no funciona `python3`, prueba con `python -m http.server 8000`)
- Abre el navegador: `http://localhost:8000`
- Ingresa el PIN `1234`, elige tu nombre.
- Anda a **Ajustes** (menú hamburguesa → ⚙️ Ajustes).
- Debe decir: **🟢 Sincronización activa**.

✅ **Resultado**: La app ya está conectada a Firebase.

### 6.6 Verificar en Firebase
- Vuelve a Firebase Console → **Firestore Database** → pestaña **"Datos"**.
- Recarga la página de Firebase (F5).
- Debe aparecer una colección llamada **`app`** con un documento llamado **`main`** que contiene los datos de tu Excel.

---

## 📍 PASO 7 — Cerrar la base con reglas seguras

> Firestore quedó "abierto a internet" por 30 días. Esto lo cierra.

### 7.1 Abrir las reglas
- En Firestore Database → click en la pestaña **"Reglas"** (Rules).
- Ves un editor con el código actual de las reglas. Algo así:

  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if request.time < timestamp.date(2026, 7, 1);
      }
    }
  }
  ```

### 7.2 Reemplazar todo
- **Selecciona todo el texto** del editor (Ctrl+A dentro del editor).
- **Borra** (Delete).
- **Pega** lo siguiente exactamente:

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

### 7.3 Publicar
- Arriba a la derecha del editor verás un botón azul que dice **"Publicar"** (Publish).
- Hazle click.
- Aparece una confirmación. Click en **"Publicar"** otra vez si te lo pide.

✅ **Resultado**: Ahora solo usuarios autenticados (incluyendo los anónimos que activamos) pueden leer/escribir. Tus datos quedan protegidos.

---

## 📍 PASO 8 — Probar la sincronización

### 8.1 En tu compu
- Asegúrate que la app está abierta en `http://localhost:8000`.
- Agrega un movimiento de prueba (un día, click → agregar gasto de $5.000 con descripción "test").

### 8.2 En tu celular (red wifi local)
- Averigua la IP local de tu compu:
  - **Windows**: Win+R → escribe `cmd` → Enter → escribe `ipconfig` → busca "Dirección IPv4" (algo como `192.168.1.45`).
- En el celular (mismo wifi), abre el navegador y entra a: `http://192.168.1.45:8000` (reemplaza con tu IP).
- Ingresa el PIN, elige a Gaby (por ejemplo).
- Deberías ver el movimiento "test" que agregaste en la compu.
- Si agregas otro desde el celular, en menos de 1 segundo debe aparecer en la compu.

> Si no quieres lidiar con la IP local, sáltate esta prueba y haz la Fase 3 (GitHub Pages) para tener una URL pública que funcione desde cualquier red.

---

## 🆘 Si algo falló

### "Modo local" sigue apareciendo en Ajustes
1. Abre la consola del navegador: **F12** → pestaña **"Console"**.
2. Recarga la página (Ctrl+Shift+R).
3. Busca errores en rojo. Los más comunes:
   - **"FirebaseError: ...auth/admin-restricted-operation"** → activa el método Anónimo en Authentication (PASO 5).
   - **"FirebaseError: ...missing or insufficient permissions"** → tus reglas de Firestore son muy restrictivas (PASO 7).
   - **"PEGA_AQUI"** mencionado → no terminaste el PASO 6.

### Firestore muestra el documento pero no se sincroniza entre dispositivos
- Verifica que ambos dispositivos tengan el MISMO `js/firebase-config.js`.
- Esto se soluciona al hacer la Fase 3 (todos usan la misma URL pública).

### Errores raros que no entiendo
- Hazme una captura de pantalla del error en consola y me la mandas; te ayudo a interpretarla.

---

## ✅ Checklist final de Fase 2

- [ ] Proyecto Firebase creado.
- [ ] App web registrada y config copiada.
- [ ] Firestore Database habilitado (en modo prueba primero).
- [ ] Authentication Anónima activada.
- [ ] `firebase-config.js` actualizado con valores reales.
- [ ] Ajustes muestra "🟢 Sincronización activa".
- [ ] Documento `app/main` visible en Firestore con tus datos.
- [ ] Reglas de Firestore cerradas a `request.auth != null`.

Cuando esto esté ✅, **avísame y pasamos a la Fase 3** (subir a GitHub para tener URL pública).
