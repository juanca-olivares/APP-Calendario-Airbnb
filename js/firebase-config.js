/* ============================================================
   firebase-config.js

   ⚠️ ESTE ARCHIVO ES UN TEMPLATE.
   Reemplaza los valores con los de TU proyecto Firebase.
   Mira las instrucciones en GUIA_FASE_2_3.md
   ============================================================ */

// Cambia ESTOS valores por los que te da Firebase Console
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBgPvU7PDleZ3iBw9dWFiT8nKoKNTyjdRw",
  authDomain: "calendario-airbnb-depto.firebaseapp.com",
  projectId: "calendario-airbnb-depto",
  storageBucket: "calendario-airbnb-depto.firebasestorage.app",
  messagingSenderId: "910469885372",
  appId:"1:910469885372:web:ea522985c0a8e6909b0fb9",
  measurementId: "G-ZYYC6C3LB6"
};

// Si los valores siguen con "PEGA_AQUI", Firebase NO se activa
// y la app sigue funcionando en modo local (localStorage).
const FIREBASE_ENABLED = !FIREBASE_CONFIG.apiKey.startsWith("PEGA_AQUI");
