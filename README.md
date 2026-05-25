# 🏠 Calendario Airbnb Depto

PWA (Progressive Web App) para gestionar el arriendo mensual del departamento en Airbnb, con división automática entre 3 personas: **Juanca, Gaby y Vicky**.

---

## ✨ Funciones

- 📅 **Calendario mensual** con vista de ocupación, ingresos y gastos por día
- 💵 **Movimientos** de ingreso/gasto con descripción y selector de persona (Compartido / Juanca / Gaby / Vicky)
- 📥 **Reservas por rango**: ingresas entrada y salida, monto total, y la app distribuye automáticamente entre los días
- 🔒 **Cierre de mes** con división automática del saldo entre los 3:
  - Pool = Ingresos − Gastos compartidos
  - Cada persona recibe `pool / 3`
  - A cada uno se le restan sus gastos personales
- 📚 **Historial** de meses cerrados (con opción de reabrir)
- 📊 **Resumen anual** con gráficos de ingresos/gastos y ocupación
- 👥 **Saldos por persona** acumulados
- 🌓 **Modo claro/oscuro automático** según el sistema
- 📱 **Instalable** en iPhone y Android como app
- 🔐 **Login** con PIN compartido (por defecto: `1234`)

---

## 🚀 Cómo abrir la app

### Opción 1: Localmente en tu computador
1. Abre el archivo `index.html` directamente en tu navegador.
   - ⚠️ Algunos navegadores bloquean funciones PWA al abrir con `file://`. Mejor usar la Opción 2.

### Opción 2: Con servidor local (recomendado)
1. Abre una terminal en esta carpeta.
2. Ejecuta uno de estos comandos:
   ```bash
   python3 -m http.server 8000
   # o
   npx serve .
   ```
3. Abre en el navegador: `http://localhost:8000`

### Opción 3: GitHub Pages (sin sincronización aún)
Subir a un repositorio de GitHub y activar Pages. La app quedará en `https://tu-usuario.github.io/nombre-repo/`.

---

## 📱 Instalar como app en celular

### iPhone (Safari)
1. Abre la URL en Safari.
2. Toca el botón **Compartir** (cuadrado con flecha).
3. Toca **"Agregar a pantalla de inicio"**.
4. La app aparecerá como un ícono en tu home.

### Android (Chrome)
1. Abre la URL en Chrome.
2. Menú (⋮) → **"Instalar app"** o **"Agregar a pantalla de inicio"**.

---

## 🔑 Primer uso

1. **PIN inicial**: `1234`
2. Ingresa el PIN y selecciona tu nombre (Juanca, Gaby o Vicky).
3. Cambia el PIN desde **Ajustes** cuando quieras.
4. Ya están **pre-cargados todos los meses** del Excel anterior (Agosto 2025 a Marzo 2026) listos para usar.

---

## 💾 Backup de datos

Por ahora los datos viven en el navegador (localStorage). **Importante**:

- En **Ajustes** puedes exportar/importar un archivo JSON con todos los datos.
- Si borras los datos del navegador, perderás todo. Haz backup periódicamente.
- Cuando agreguemos Firebase (fase 2), los datos se sincronizarán automáticamente entre los 3 dispositivos.

---

## 🔄 Próximos pasos (Fase 2)

1. **Sincronización con Firebase** — para que los 3 vean los cambios en tiempo real.
2. **Despliegue en GitHub Pages** — URL pública para acceder desde cualquier celular.
3. **Notificaciones** (opcional) — avisar cuando alguien registra un cambio.

---

## 🛠️ Estructura del proyecto

```
APP Calendario Airbnb/
├── index.html              ← App principal
├── manifest.json           ← Manifiesto PWA
├── service-worker.js       ← Cache offline
├── README.md               ← Este archivo
├── Calendario_Airbnb_Con_Flujo.xlsx  ← Excel original
├── css/
│   └── styles.css          ← Estilos
├── js/
│   ├── app.js              ← Lógica UI
│   ├── storage.js          ← Persistencia (luego Firebase)
│   ├── finances.js         ← Cálculos y división
│   └── data-seed.js        ← Datos pre-cargados del Excel
└── icons/
    ├── icon.svg
    ├── icon-192.png
    └── icon-512.png
```

---

## 📐 Lógica del cierre de mes (ejemplo)

**Mes con**: Ingresos $900.000, gastos compartidos $300.000, gasto personal Juanca $50.000.

```
Pool = $900.000 − $300.000 = $600.000
Por persona = $600.000 ÷ 3 = $200.000

Juanca recibe:  $200.000 − $50.000 = $150.000
Gaby recibe:    $200.000
Vicky recibe:   $200.000
─────────────────────────────────────
Total repartido: $550.000  (Juanca se quedó con $50.000 en gasto personal)
```
