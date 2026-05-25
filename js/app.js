/* ============================================================
   app.js - Lógica principal de UI
   ============================================================ */

(() => {
  'use strict';

  // ----------- ESTADO -----------
  let data = Storage.load();
  let currentYear = new Date().getFullYear();
  let currentMonth = new Date().getMonth() + 1; // 1-12
  let viewYear = currentYear;
  let editingDay = null;
  let charts = { monthly: null, occupancy: null };
  let pendingLoginUser = null;

  // ----------- HELPERS -----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function toast(msg, dur = 2200) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), dur);
  }

  function showModal(id) { $('#' + id).classList.remove('hidden'); }
  function hideModal(id) { $('#' + id).classList.add('hidden'); }

  function saveAndRefresh() {
    Storage.save(data);
    renderCurrentView();
  }

  // ============================================================
  // LOGIN
  // ============================================================
  function initLogin() {
    if (Storage.isAuthed() && Storage.getUser()) {
      showApp();
      return;
    }
    $('#login-screen').classList.remove('hidden');
    $('#app').classList.add('hidden');

    $('#login-submit').onclick = handleLoginSubmit;
    $('#login-pin').onkeydown = (e) => { if (e.key === 'Enter') handleLoginSubmit(); };

    $$('.user-btn').forEach(btn => {
      btn.onclick = () => {
        $$('.user-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        pendingLoginUser = btn.dataset.user;
      };
    });
  }

  function handleLoginSubmit() {
    const pin = $('#login-pin').value.trim();
    const userSelectVisible = !$('#login-user-select').classList.contains('hidden');

    if (!userSelectVisible) {
      // Validar PIN
      if (pin === data.settings.pin) {
        $('#login-user-select').classList.remove('hidden');
        $('#login-error').classList.add('hidden');
        $('#login-pin').disabled = true;
      } else {
        $('#login-error').textContent = 'PIN incorrecto';
        $('#login-error').classList.remove('hidden');
      }
    } else {
      // Validar que eligió usuario
      if (!pendingLoginUser) {
        $('#login-error').textContent = 'Selecciona tu nombre';
        $('#login-error').classList.remove('hidden');
        return;
      }
      Storage.setAuthed(true);
      Storage.setUser(pendingLoginUser);
      showApp();
    }
  }

  function showApp() {
    $('#login-screen').classList.add('hidden');
    $('#app').classList.remove('hidden');
    $('#user-badge').textContent = Storage.getUser();
    initApp();
  }

  function logout() {
    Storage.clearAuth();
    pendingLoginUser = null;
    $('#login-pin').value = '';
    $('#login-pin').disabled = false;
    $('#login-user-select').classList.add('hidden');
    $$('.user-btn').forEach(b => b.classList.remove('selected'));
    $('#app').classList.add('hidden');
    $('#login-screen').classList.remove('hidden');
  }

  // ============================================================
  // NAVEGACIÓN PRINCIPAL
  // ============================================================
  function initApp() {
    // Menú lateral
    $('#menu-toggle').onclick = () => {
      $('#side-menu').classList.add('open');
      $('#menu-backdrop').classList.add('show');
    };
    $('#menu-close').onclick = closeMenu;
    $('#menu-backdrop').onclick = closeMenu;

    $$('.nav-item').forEach(item => {
      if (item.id === 'logout-btn') return;
      item.onclick = () => {
        const view = item.dataset.view;
        switchView(view);
        closeMenu();
      };
    });
    $('#logout-btn').onclick = logout;

    // Navegación mes
    $('#prev-month').onclick = () => changeMonth(-1);
    $('#next-month').onclick = () => changeMonth(1);
    $('#prev-year').onclick = () => { viewYear--; renderYearly(); };
    $('#next-year').onclick = () => { viewYear++; renderYearly(); };

    // Cerrar modales
    $$('[data-close-modal]').forEach(b => {
      b.onclick = () => hideModal(b.dataset.closeModal);
    });

    // Botones modal día
    $('#mov-add').onclick = handleAddMovement;
    $('#day-occupied').onchange = handleOccupiedToggle;

    // Reserva por rango
    $('#btn-add-booking').onclick = openBookingModal;
    $('#booking-save').onclick = handleSaveBooking;

    // Cierre de mes
    $('#btn-close-month').onclick = openCloseModal;

    // Ajustes
    $('#settings-save-pin').onclick = handleSavePin;
    $('#settings-export').onclick = handleExport;
    $('#settings-import').onclick = () => $('#import-file').click();
    $('#import-file').onchange = handleImport;
    $('#settings-reset').onclick = handleReset;

    renderCurrentView();
  }

  function closeMenu() {
    $('#side-menu').classList.remove('open');
    $('#menu-backdrop').classList.remove('show');
  }

  function switchView(view) {
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === view));
    $$('.view').forEach(v => v.classList.remove('active'));
    $('#view-' + view).classList.add('active');
    const titles = {
      calendar: 'Calendario',
      history: 'Historial',
      yearly: 'Resumen Anual',
      balances: 'Saldos por Persona',
      settings: 'Ajustes'
    };
    $('#header-title').textContent = titles[view] || 'Airbnb';

    if (view === 'history') renderHistory();
    else if (view === 'yearly') renderYearly();
    else if (view === 'balances') renderBalances();
    else if (view === 'settings') renderSettings();
    else if (view === 'calendar') renderCalendarView();
  }

  function renderCurrentView() {
    const active = $('.view.active');
    if (!active) return;
    const id = active.id.replace('view-', '');
    if (id === 'calendar') renderCalendarView();
    else if (id === 'history') renderHistory();
    else if (id === 'yearly') renderYearly();
    else if (id === 'balances') renderBalances();
  }

  // ============================================================
  // VISTA CALENDARIO
  // ============================================================
  function changeMonth(delta) {
    currentMonth += delta;
    if (currentMonth > 12) { currentMonth = 1; currentYear++; }
    if (currentMonth < 1) { currentMonth = 12; currentYear--; }
    renderCalendarView();
  }

  function renderCalendarView() {
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    $('#current-month-label').textContent = Finances.monthName(currentYear, currentMonth);
    renderCalendarGrid(monthData);
    renderMonthSummary(monthData);
    renderMonthStats(monthData);
    renderMovementsList(monthData);

    // Botón cerrar mes
    if (monthData.closed) {
      $('#btn-close-month').textContent = '✅ Mes cerrado';
      $('#btn-close-month').disabled = true;
      $('#btn-close-month').style.opacity = '0.6';
    } else {
      $('#btn-close-month').textContent = '🔒 Cerrar mes';
      $('#btn-close-month').disabled = false;
      $('#btn-close-month').style.opacity = '1';
    }
  }

  function renderCalendarGrid(monthData) {
    const grid = $('#calendar-grid');
    grid.innerHTML = '';
    const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay(); // 0=dom
    const totalDays = new Date(currentYear, currentMonth, 0).getDate();
    // Ajustar para semana lunes-domingo
    const offset = firstDay === 0 ? 6 : firstDay - 1;

    const today = new Date();
    const isCurrentMonth = (today.getFullYear() === currentYear && (today.getMonth() + 1) === currentMonth);

    for (let i = 0; i < offset; i++) {
      const c = document.createElement('div');
      c.className = 'day-cell empty';
      grid.appendChild(c);
    }
    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement('div');
      cell.className = 'day-cell';
      const dayObj = monthData.days[d] || {};
      if (dayObj.occupied) cell.classList.add('occupied');
      if (isCurrentMonth && d === today.getDate()) cell.classList.add('today');

      // Calcular monto neto del día
      const dayMov = monthData.movements.filter(m => m.day === d);
      const dayIncome = dayMov.filter(m => m.type === 'income').reduce((s, m) => s + (Number(m.amount) || 0), 0);
      const dayExpense = dayMov.filter(m => m.type === 'expense').reduce((s, m) => s + (Number(m.amount) || 0), 0);

      const numEl = document.createElement('div');
      numEl.className = 'day-num';
      numEl.textContent = d;
      cell.appendChild(numEl);

      if (dayIncome > 0) {
        const amt = document.createElement('div');
        amt.className = 'day-amount';
        const k = dayIncome >= 1000 ? Math.round(dayIncome / 1000) + 'k' : dayIncome;
        amt.textContent = '+' + k;
        cell.appendChild(amt);
      } else if (dayExpense > 0) {
        const amt = document.createElement('div');
        amt.className = 'day-amount';
        const k = dayExpense >= 1000 ? Math.round(dayExpense / 1000) + 'k' : dayExpense;
        amt.textContent = '-' + k;
        cell.appendChild(amt);
      }

      // Marcadores
      if (dayIncome > 0 || dayExpense > 0) {
        const marker = document.createElement('div');
        marker.className = 'day-marker';
        if (dayIncome > 0) {
          const dot = document.createElement('span');
          dot.className = 'marker-dot marker-income';
          marker.appendChild(dot);
        }
        if (dayExpense > 0) {
          const dot = document.createElement('span');
          dot.className = 'marker-dot marker-expense';
          marker.appendChild(dot);
        }
        cell.appendChild(marker);
      }

      cell.onclick = () => openDayModal(d);
      grid.appendChild(cell);
    }
  }

  function renderMonthSummary(monthData) {
    const t = Finances.totalsForMonth(monthData);
    $('#sum-income').textContent = Finances.formatCLP(t.income);
    $('#sum-expense').textContent = Finances.formatCLP(t.expense);
    $('#sum-balance').textContent = Finances.formatCLP(t.net);
    $('#sum-balance').style.color = t.net >= 0 ? 'var(--color-success)' : 'var(--color-expense)';
  }

  function renderMonthStats(monthData) {
    const cont = $('#month-stats');
    cont.innerHTML = '';
    const occ = Finances.occupancyForMonth(monthData, currentYear, currentMonth);
    const avg = Finances.avgPerNight(monthData);

    // Comparación mes anterior
    let prevMonth = currentMonth - 1, prevYear = currentYear;
    if (prevMonth < 1) { prevMonth = 12; prevYear--; }
    const prevData = data.months[Storage.monthKey(prevYear, prevMonth)];
    const prevNet = prevData ? Finances.totalsForMonth(prevData).net : null;
    const curNet = Finances.totalsForMonth(monthData).net;
    let trendHTML = '';
    if (prevNet !== null && prevNet !== 0) {
      const diff = curNet - prevNet;
      const pct = Math.round((diff / Math.abs(prevNet)) * 100);
      const arrow = diff >= 0 ? '↑' : '↓';
      const cls = diff >= 0 ? 'stat-trend-up' : 'stat-trend-down';
      trendHTML = `<span class="${cls}">${arrow} ${Math.abs(pct)}%</span>`;
    } else {
      trendHTML = '<span class="stat-val">—</span>';
    }

    cont.innerHTML = `
      <div class="stat-pill"><span>Ocupación</span><span class="stat-val">${occ.occupiedDays}/${occ.totalDays} (${occ.pct}%)</span></div>
      <div class="stat-pill"><span>Promedio/noche</span><span class="stat-val">${Finances.formatCLP(avg)}</span></div>
      <div class="stat-pill"><span>vs mes anterior</span>${trendHTML}</div>
      <div class="stat-pill"><span>Movimientos</span><span class="stat-val">${monthData.movements.length}</span></div>
    `;
  }

  function renderMovementsList(monthData) {
    const list = $('#movements-list');
    list.innerHTML = '';
    const sorted = [...monthData.movements].sort((a, b) => a.day - b.day);
    if (sorted.length === 0) {
      list.innerHTML = '<div class="empty-state">No hay movimientos este mes.<br/>Toca un día del calendario para agregar uno.</div>';
      return;
    }
    sorted.forEach(m => {
      const el = document.createElement('div');
      el.className = 'movement-item';
      const personLabel = m.person && m.person !== 'shared' ? ` · ${m.person}` : ' · Compartido';
      const typeLabel = m.type === 'income' ? 'Ingreso' : 'Gasto';
      el.innerHTML = `
        <div class="movement-day">${m.day}</div>
        <div class="movement-info">
          <div class="movement-desc">${escapeHtml(m.desc || typeLabel)}</div>
          <div class="movement-meta">${typeLabel}${personLabel}</div>
        </div>
        <div class="movement-amount ${m.type}">${m.type === 'income' ? '+' : '-'}${Finances.formatCLP(m.amount)}</div>
        <button class="movement-delete" data-id="${m.id}" aria-label="Eliminar">×</button>
      `;
      list.appendChild(el);
    });
    list.querySelectorAll('.movement-delete').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (!confirm('¿Eliminar este movimiento?')) return;
        deleteMovement(btn.dataset.id);
      };
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // ============================================================
  // MODAL DÍA
  // ============================================================
  function openDayModal(day) {
    editingDay = day;
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    $('#day-modal-title').textContent = `Día ${day} · ${Finances.monthName(currentYear, currentMonth)}`;
    $('#day-occupied').checked = !!(monthData.days[day] && monthData.days[day].occupied);
    renderDayMovements(monthData, day);
    // Limpiar form
    $('#mov-amount').value = '';
    $('#mov-desc').value = '';
    $('#mov-type').value = 'income';
    $('#mov-person').value = 'shared';
    togglePersonGroup();
    showModal('day-modal');
  }

  function renderDayMovements(monthData, day) {
    const cont = $('#day-movements');
    cont.innerHTML = '';
    const movs = monthData.movements.filter(m => m.day === day);
    if (movs.length === 0) {
      cont.innerHTML = '<div class="empty-state" style="padding:12px;">Sin movimientos este día</div>';
      return;
    }
    movs.forEach(m => {
      const el = document.createElement('div');
      el.className = 'movement-item';
      const personLabel = m.person && m.person !== 'shared' ? `${m.person}` : 'Compartido';
      const typeLabel = m.type === 'income' ? 'Ingreso' : 'Gasto';
      el.innerHTML = `
        <div class="movement-info">
          <div class="movement-desc">${escapeHtml(m.desc || typeLabel)}</div>
          <div class="movement-meta">${typeLabel} · ${personLabel}</div>
        </div>
        <div class="movement-amount ${m.type}">${m.type === 'income' ? '+' : '-'}${Finances.formatCLP(m.amount)}</div>
        <button class="movement-delete" data-id="${m.id}">×</button>
      `;
      cont.appendChild(el);
    });
    cont.querySelectorAll('.movement-delete').forEach(btn => {
      btn.onclick = () => {
        if (!confirm('¿Eliminar este movimiento?')) return;
        deleteMovement(btn.dataset.id);
        renderDayMovements(Storage.ensureMonth(data, currentYear, currentMonth), day);
      };
    });
  }

  $('#mov-type') && ($('#mov-type').onchange = togglePersonGroup);
  function togglePersonGroup() {
    const type = $('#mov-type').value;
    $('#mov-person-group').style.display = type === 'expense' ? 'block' : 'none';
  }

  function handleAddMovement() {
    if (editingDay == null) return;
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    if (monthData.closed) {
      toast('El mes está cerrado. Reábrelo en Historial para editar.');
      return;
    }
    const type = $('#mov-type').value;
    const amount = parseInt($('#mov-amount').value, 10);
    const desc = $('#mov-desc').value.trim();
    const person = type === 'expense' ? $('#mov-person').value : 'shared';

    if (!amount || amount <= 0) { toast('Ingresa un monto válido'); return; }

    const mov = {
      id: 'm-' + Date.now() + '-' + Math.floor(Math.random()*1000),
      day: editingDay,
      type,
      amount,
      desc,
      person,
      createdAt: new Date().toISOString(),
      createdBy: Storage.getUser()
    };
    monthData.movements.push(mov);
    Storage.save(data);
    renderDayMovements(monthData, editingDay);
    renderCalendarView();
    toast('Movimiento agregado');
    $('#mov-amount').value = '';
    $('#mov-desc').value = '';
  }

  function handleOccupiedToggle(e) {
    if (editingDay == null) return;
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    if (monthData.closed) {
      toast('El mes está cerrado.');
      e.target.checked = !e.target.checked;
      return;
    }
    if (!monthData.days[editingDay]) monthData.days[editingDay] = {};
    monthData.days[editingDay].occupied = e.target.checked;
    Storage.save(data);
    renderCalendarView();
  }

  function deleteMovement(id) {
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    if (monthData.closed) { toast('El mes está cerrado.'); return; }
    monthData.movements = monthData.movements.filter(m => m.id !== id);
    Storage.save(data);
    renderCalendarView();
    toast('Movimiento eliminado');
  }

  // ============================================================
  // RESERVA POR RANGO
  // ============================================================
  function openBookingModal() {
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    if (monthData.closed) { toast('El mes está cerrado.'); return; }
    // Defaults: día 1 y día 2 del mes mostrado
    const pad = (n) => String(n).padStart(2, '0');
    const def = `${currentYear}-${pad(currentMonth)}-01`;
    $('#booking-start').value = def;
    $('#booking-end').value = def;
    $('#booking-amount').value = '';
    $('#booking-desc').value = '';
    showModal('booking-modal');
  }

  function handleSaveBooking() {
    const startStr = $('#booking-start').value;
    const endStr = $('#booking-end').value;
    const amount = parseInt($('#booking-amount').value, 10);
    const desc = $('#booking-desc').value.trim() || 'Reserva Airbnb';

    if (!startStr || !endStr) { toast('Selecciona fechas'); return; }
    if (!amount || amount <= 0) { toast('Ingresa un monto válido'); return; }

    const start = new Date(startStr + 'T00:00:00');
    const end = new Date(endStr + 'T00:00:00');
    if (end <= start) { toast('Fecha salida debe ser mayor a entrada'); return; }

    // Calcular noches
    const nights = Math.round((end - start) / 86400000);
    const perNight = Math.floor(amount / nights);
    const remainder = amount - perNight * nights;

    // Distribuir
    let cursor = new Date(start);
    for (let i = 0; i < nights; i++) {
      const y = cursor.getFullYear();
      const m = cursor.getMonth() + 1;
      const d = cursor.getDate();
      const monthData = Storage.ensureMonth(data, y, m);
      if (!monthData.closed) {
        if (!monthData.days[d]) monthData.days[d] = {};
        monthData.days[d].occupied = true;
        const amt = perNight + (i === 0 ? remainder : 0);
        monthData.movements.push({
          id: 'm-' + Date.now() + '-' + i,
          day: d,
          type: 'income',
          amount: amt,
          desc: desc,
          person: 'shared',
          createdAt: new Date().toISOString(),
          createdBy: Storage.getUser()
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    Storage.save(data);
    hideModal('booking-modal');
    renderCalendarView();
    toast(`Reserva de ${nights} noche(s) agregada`);
  }

  // ============================================================
  // CIERRE DE MES
  // ============================================================
  function openCloseModal() {
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    const split = Finances.splitMonth(monthData);
    const body = $('#close-modal-body');

    body.innerHTML = `
      <p style="color:var(--color-text-soft); margin-bottom:12px;">
        Estás cerrando <strong>${Finances.monthName(currentYear, currentMonth)}</strong>. Al cerrar, el saldo se reparte y el mes queda en solo lectura.
      </p>
      <div class="close-summary">
        <div class="close-summary-row"><span>Ingresos totales</span><span>${Finances.formatCLP(split.income)}</span></div>
        <div class="close-summary-row"><span>Gastos compartidos</span><span>${Finances.formatCLP(split.sharedExpense)}</span></div>
        <div class="close-summary-row"><span>Saldo a repartir</span><span>${Finances.formatCLP(split.pool)}</span></div>
        <div class="close-summary-row"><span>Por persona (÷3)</span><span>${Finances.formatCLP(split.perPerson)}</span></div>
      </div>
      <h4 style="margin-bottom:8px;">División final</h4>
      ${Finances.PEOPLE.map(p => {
        const s = split.splits[p];
        const cls = s.total >= 0 ? 'positive' : 'negative';
        return `
        <div class="close-split-card">
          <div class="close-split-name">${p}</div>
          <div class="close-split-line"><span>Parte (1/3 del pool)</span><span>${Finances.formatCLP(s.share)}</span></div>
          <div class="close-split-line"><span>− Gastos personales</span><span>${Finances.formatCLP(s.personalExpense)}</span></div>
          <div class="close-split-line total ${cls}"><span>Recibe</span><span>${Finances.formatCLP(s.total)}</span></div>
        </div>`;
      }).join('')}
      <button class="btn-primary" id="confirm-close" style="margin-top:16px;">Confirmar cierre de mes</button>
      <button class="btn-secondary" data-close-modal="close-modal" style="margin-top:8px;">Cancelar</button>
    `;
    showModal('close-modal');
    $('#confirm-close').onclick = () => confirmCloseMonth(split);
    body.querySelector('[data-close-modal]').onclick = () => hideModal('close-modal');
  }

  function confirmCloseMonth(split) {
    const monthData = Storage.ensureMonth(data, currentYear, currentMonth);
    monthData.closed = true;
    monthData.closedAt = new Date().toISOString();
    monthData.closedBy = Storage.getUser();
    monthData.closedSnapshot = split;
    Storage.save(data);
    hideModal('close-modal');
    toast(`${Finances.monthName(currentYear, currentMonth)} cerrado`);
    renderCalendarView();
  }

  // ============================================================
  // HISTORIAL
  // ============================================================
  function renderHistory() {
    const list = $('#history-list');
    list.innerHTML = '';
    const closed = Object.values(data.months)
      .filter(m => m.closed)
      .sort((a, b) => b.key.localeCompare(a.key));

    if (closed.length === 0) {
      list.innerHTML = '<div class="empty-state">Aún no hay meses cerrados.<br/>Cierra un mes desde la vista Calendario.</div>';
      return;
    }

    closed.forEach(m => {
      const [y, mo] = m.key.split('-').map(Number);
      const s = m.closedSnapshot || Finances.splitMonth(m);
      const el = document.createElement('div');
      el.className = 'history-item';
      el.innerHTML = `
        <div class="history-month">${Finances.monthName(y, mo)}</div>
        <div class="history-stats">
          <span class="history-stat">Ingresos: <strong>${Finances.formatCLP(s.income)}</strong></span>
          <span class="history-stat">Gastos: <strong>${Finances.formatCLP(s.totalExpense || (s.sharedExpense + (s.personalExpense.Juanca||0) + (s.personalExpense.Gaby||0) + (s.personalExpense.Vicky||0)))}</strong></span>
        </div>
        <div class="history-split">
          ${Finances.PEOPLE.map(p => `
            <div class="split-cell">
              <div class="split-name">${p}</div>
              <div class="split-amount">${Finances.formatCLP(s.splits[p].total)}</div>
            </div>
          `).join('')}
        </div>
        <button class="btn-secondary" data-reopen="${m.key}" style="margin-top:10px;">🔓 Reabrir mes</button>
      `;
      list.appendChild(el);
    });

    list.querySelectorAll('[data-reopen]').forEach(btn => {
      btn.onclick = () => {
        if (!confirm('¿Reabrir este mes? Podrás editarlo de nuevo.')) return;
        const key = btn.dataset.reopen;
        data.months[key].closed = false;
        data.months[key].closedAt = null;
        data.months[key].closedSnapshot = null;
        Storage.save(data);
        renderHistory();
        toast('Mes reabierto');
      };
    });
  }

  // ============================================================
  // RESUMEN ANUAL
  // ============================================================
  function renderYearly() {
    $('#current-year-label').textContent = viewYear;
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const key = Storage.monthKey(viewYear, m);
      const md = data.months[key];
      const totals = md ? Finances.totalsForMonth(md) : { income: 0, expense: 0, net: 0 };
      const occ = md ? Finances.occupancyForMonth(md, viewYear, m) : { occupiedDays: 0, totalDays: new Date(viewYear, m, 0).getDate(), pct: 0 };
      months.push({ m, totals, occ });
    }

    const totalIncome = months.reduce((s, x) => s + x.totals.income, 0);
    const totalExpense = months.reduce((s, x) => s + x.totals.expense, 0);
    const totalNet = totalIncome - totalExpense;
    const avgOcc = Math.round(months.reduce((s, x) => s + x.occ.pct, 0) / 12);

    $('#year-summary').innerHTML = `
      <div class="year-stat"><div class="stat-l">Ingresos ${viewYear}</div><div class="stat-v" style="color:var(--color-income)">${Finances.formatCLP(totalIncome)}</div></div>
      <div class="year-stat"><div class="stat-l">Gastos ${viewYear}</div><div class="stat-v" style="color:var(--color-expense)">${Finances.formatCLP(totalExpense)}</div></div>
      <div class="year-stat"><div class="stat-l">Saldo neto</div><div class="stat-v">${Finances.formatCLP(totalNet)}</div></div>
      <div class="year-stat"><div class="stat-l">Ocupación promedio</div><div class="stat-v">${avgOcc}%</div></div>
    `;

    renderMonthlyChart(months);
    renderOccupancyChart(months);
  }

  function renderMonthlyChart(months) {
    const labels = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    const incomes = months.map(x => x.totals.income);
    const expenses = months.map(x => x.totals.expense);

    if (charts.monthly) charts.monthly.destroy();
    const ctx = document.getElementById('chart-monthly').getContext('2d');
    const txtColor = getComputedStyle(document.body).getPropertyValue('--color-text').trim();
    charts.monthly = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Ingresos', data: incomes, backgroundColor: '#00A699' },
          { label: 'Gastos', data: expenses, backgroundColor: '#FF5A5F' }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Ingresos vs Gastos por Mes', color: txtColor },
          legend: { labels: { color: txtColor } }
        },
        scales: {
          x: { ticks: { color: txtColor } },
          y: { ticks: { color: txtColor, callback: (v) => '$' + (v >= 1000 ? Math.round(v/1000) + 'k' : v) } }
        }
      }
    });
  }

  function renderOccupancyChart(months) {
    const labels = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    const data1 = months.map(x => x.occ.pct);

    if (charts.occupancy) charts.occupancy.destroy();
    const ctx = document.getElementById('chart-occupancy').getContext('2d');
    const txtColor = getComputedStyle(document.body).getPropertyValue('--color-text').trim();
    charts.occupancy = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Ocupación %',
          data: data1,
          borderColor: '#FF5A5F',
          backgroundColor: 'rgba(255,90,95,0.2)',
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: 'Tasa de Ocupación Mensual', color: txtColor },
          legend: { labels: { color: txtColor } }
        },
        scales: {
          x: { ticks: { color: txtColor } },
          y: { ticks: { color: txtColor, callback: (v) => v + '%' }, min: 0, max: 100 }
        }
      }
    });
  }

  // ============================================================
  // SALDOS POR PERSONA
  // ============================================================
  function renderBalances() {
    const totals = { Juanca: 0, Gaby: 0, Vicky: 0 };
    const closed = Object.values(data.months).filter(m => m.closed).sort((a,b) => a.key.localeCompare(b.key));

    closed.forEach(m => {
      const s = m.closedSnapshot;
      if (s && s.splits) {
        Finances.PEOPLE.forEach(p => totals[p] += s.splits[p].total);
      }
    });

    const list = $('#balances-list');
    list.innerHTML = '';
    Finances.PEOPLE.forEach(p => {
      const el = document.createElement('div');
      el.className = 'balance-person-card';
      el.innerHTML = `
        <div class="balance-avatar">${p[0]}</div>
        <div class="balance-info">
          <div class="balance-name">${p}</div>
          <div class="balance-detail">Total acumulado en ${closed.length} mes(es) cerrado(s)</div>
        </div>
        <div class="balance-total">${Finances.formatCLP(totals[p])}</div>
      `;
      list.appendChild(el);
    });

    // Detalle por mes
    const detail = $('#balances-detail');
    detail.innerHTML = '';
    if (closed.length === 0) {
      detail.innerHTML = '<div class="empty-state">No hay meses cerrados aún.</div>';
      return;
    }
    closed.slice().reverse().forEach(m => {
      const [y, mo] = m.key.split('-').map(Number);
      const s = m.closedSnapshot;
      const el = document.createElement('div');
      el.className = 'history-item';
      el.innerHTML = `
        <div class="history-month">${Finances.monthName(y, mo)}</div>
        <div class="history-split">
          ${Finances.PEOPLE.map(p => `
            <div class="split-cell">
              <div class="split-name">${p}</div>
              <div class="split-amount">${Finances.formatCLP(s.splits[p].total)}</div>
            </div>
          `).join('')}
        </div>
      `;
      detail.appendChild(el);
    });
  }

  // ============================================================
  // AJUSTES
  // ============================================================
  function renderSettings() {
    $('#settings-new-pin').value = '';
    // Mostrar estado de sincronización
    const info = $('.settings-info');
    if (info) {
      const syncOn = (typeof Sync !== 'undefined' && Sync.isActive && Sync.isActive());
      const status = syncOn
        ? '🟢 <strong>Sincronización activa</strong> — los cambios se ven en los 3 dispositivos.'
        : '🔵 Modo local. Para activar sincronización en la nube, sigue GUIA_FASE_2_3.md';
      info.innerHTML = `Versión 1.0<br/>${status}`;
    }
  }

  function handleSavePin() {
    const newPin = $('#settings-new-pin').value.trim();
    if (newPin.length < 3) { toast('El PIN debe tener al menos 3 caracteres'); return; }
    data.settings.pin = newPin;
    Storage.save(data);
    $('#settings-new-pin').value = '';
    toast('PIN actualizado');
  }

  function handleExport() {
    const json = Storage.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0,10);
    a.href = url;
    a.download = `airbnb-cal-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup descargado');
  }

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!confirm('Esto reemplazará todos los datos actuales. ¿Continuar?')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        data = Storage.importJSON(ev.target.result);
        toast('Datos importados');
        renderCurrentView();
      } catch (err) {
        toast('Error al importar archivo');
      }
    };
    reader.readAsText(file);
  }

  function handleReset() {
    if (!confirm('¿Borrar TODOS los datos? Esta acción no se puede deshacer.')) return;
    if (!confirm('Confirma una vez más: se perderán todos los meses y configuraciones.')) return;
    Storage.resetAll();
    location.reload();
  }

  // ============================================================
  // SYNC con Firebase (si está configurado)
  // ============================================================
  function initSync() {
    if (typeof Sync === 'undefined') return;
    Sync.init({
      onRemoteUpdate: (remoteData) => {
        data = remoteData;
        Storage.save(data, { skipSync: true });
        renderCurrentView();
        toast('🔄 Datos actualizados desde la nube');
      }
    }).then(ok => {
      if (ok) console.log('Sync activo');
    });
  }

  // ============================================================
  // INIT
  // ============================================================
  initLogin();
  // Intentar conectar Firebase tras la pantalla inicial
  setTimeout(initSync, 500);
})();
