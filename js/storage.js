/* ============================================================
   storage.js - Capa de persistencia (localStorage)
   Diseñada para luego migrar a Firebase sin cambiar el resto.
   ============================================================ */

const Storage = (() => {
  const KEY_DATA = 'airbnb_cal_data_v1';
  const KEY_AUTH = 'airbnb_cal_auth_v1';
  const KEY_USER = 'airbnb_cal_user_v1';

  const DEFAULT_DATA = {
    settings: {
      pin: '1234',
      currency: 'CLP',
      people: ['Juanca', 'Gaby', 'Vicky'],
      createdAt: new Date().toISOString()
    },
    /**
     * months: { "YYYY-MM": {
     *   key: "YYYY-MM",
     *   closed: false,
     *   closedAt: null,
     *   closedSnapshot: null,  // { totalIncome, totalExpense, net, splits: {Juanca, Gaby, Vicky} }
     *   days: { 1: { occupied: bool }, 2: {...} },
     *   movements: [ { id, day, type: 'income'|'expense', amount, desc, person: 'shared'|'Juanca'|... , createdAt } ]
     * }}
     */
    months: {}
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY_DATA);
      if (!raw) {
        // Primera carga: sembrar datos del Excel si existe seed
        const seed = (typeof SEED_DATA !== 'undefined') ? SEED_DATA : null;
        const data = seed ? mergeSeed(DEFAULT_DATA, seed) : structuredClone(DEFAULT_DATA);
        save(data);
        return data;
      }
      const data = JSON.parse(raw);
      // Migración / completitud
      if (!data.settings) data.settings = structuredClone(DEFAULT_DATA.settings);
      if (!data.months) data.months = {};
      return data;
    } catch (e) {
      console.error('Storage load error', e);
      return structuredClone(DEFAULT_DATA);
    }
  }

  function save(data, opts) {
    localStorage.setItem(KEY_DATA, JSON.stringify(data));
    // Si Sync está activo, también empuja a Firestore
    // opts.skipSync = true cuando el cambio vino del remoto (evita eco)
    if (typeof Sync !== 'undefined' && Sync.isActive && Sync.isActive() && !(opts && opts.skipSync)) {
      Sync.push(data);
    }
  }

  function mergeSeed(defaults, seed) {
    const out = structuredClone(defaults);
    if (seed.months) {
      Object.keys(seed.months).forEach(k => {
        out.months[k] = seed.months[k];
      });
    }
    return out;
  }

  // ---------------- Autenticación ----------------
  function isAuthed() { return localStorage.getItem(KEY_AUTH) === '1'; }
  function setAuthed(v) { v ? localStorage.setItem(KEY_AUTH, '1') : localStorage.removeItem(KEY_AUTH); }
  function getUser() { return localStorage.getItem(KEY_USER) || ''; }
  function setUser(u) { localStorage.setItem(KEY_USER, u); }
  function clearAuth() {
    localStorage.removeItem(KEY_AUTH);
    localStorage.removeItem(KEY_USER);
  }

  // ---------------- Helpers de mes ----------------
  function monthKey(year, month) { // month: 1-12
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function ensureMonth(data, year, month) {
    const key = monthKey(year, month);
    if (!data.months[key]) {
      data.months[key] = {
        key,
        closed: false,
        closedAt: null,
        closedSnapshot: null,
        days: {},
        movements: []
      };
    }
    return data.months[key];
  }

  // ---------------- Exportación / Importación ----------------
  function exportJSON() {
    const data = load();
    return JSON.stringify(data, null, 2);
  }

  function importJSON(jsonStr) {
    const data = JSON.parse(jsonStr);
    save(data);
    return data;
  }

  function resetAll() {
    localStorage.removeItem(KEY_DATA);
    clearAuth();
  }

  return {
    load, save,
    isAuthed, setAuthed, getUser, setUser, clearAuth,
    monthKey, ensureMonth,
    exportJSON, importJSON, resetAll
  };
})();
