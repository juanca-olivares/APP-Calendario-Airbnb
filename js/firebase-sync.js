/* ============================================================
   firebase-sync.js - Sincronización en tiempo real con Firestore

   Funcionamiento:
   - Si FIREBASE_ENABLED es true, conecta a Firestore
   - Lee el documento "app/main" y mantiene sincronizado el localStorage
   - Cuando Storage.save() guarda algo, también lo sube a Firestore
   - Cuando otro usuario edita, el listener lo trae automáticamente
   ============================================================ */

const Sync = (() => {
  let db = null;
  let docRef = null;
  let active = false;
  let onRemoteUpdate = null;
  let lastLocalSaveStamp = 0;
  let lastRemoteStamp = 0;

  async function init(callbacks) {
    if (typeof FIREBASE_ENABLED === 'undefined' || !FIREBASE_ENABLED) {
      console.log('[Sync] Firebase no configurado. Modo local.');
      return false;
    }
    if (typeof firebase === 'undefined') {
      console.warn('[Sync] SDK Firebase no cargado.');
      return false;
    }
    try {
      firebase.initializeApp(FIREBASE_CONFIG);
      db = firebase.firestore();
      // Persistencia offline
      try { await db.enablePersistence({ synchronizeTabs: true }); } catch(e) { /* ok */ }

      // Login anónimo
      await firebase.auth().signInAnonymously();

      docRef = db.collection('app').doc('main');
      onRemoteUpdate = callbacks?.onRemoteUpdate;

      // Suscribirse a cambios remotos
      docRef.onSnapshot((snap) => {
        if (!snap.exists) return;
        const remote = snap.data();
        if (!remote || !remote.payload) return;
        // Ignorar nuestros propios cambios recientes
        if (remote.stamp && remote.stamp === lastLocalSaveStamp) return;
        lastRemoteStamp = remote.stamp || 0;
        try {
          const parsed = JSON.parse(remote.payload);
          if (onRemoteUpdate) onRemoteUpdate(parsed);
        } catch (e) { console.error('[Sync] parse error', e); }
      }, (err) => console.error('[Sync] listener error', err));

      // Si Firestore está vacío, subir lo local como primera vez
      const initialSnap = await docRef.get();
      if (!initialSnap.exists) {
        const localData = Storage.load();
        await push(localData);
      }

      active = true;
      console.log('[Sync] Firebase activo.');
      return true;
    } catch (e) {
      console.error('[Sync] Error init:', e);
      return false;
    }
  }

  async function push(data) {
    if (!active || !docRef) return;
    try {
      const stamp = Date.now();
      lastLocalSaveStamp = stamp;
      await docRef.set({
        payload: JSON.stringify(data),
        stamp,
        updatedBy: Storage.getUser() || 'anon',
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    } catch (e) {
      console.error('[Sync] push error', e);
    }
  }

  function isActive() { return active; }

  return { init, push, isActive };
})();
