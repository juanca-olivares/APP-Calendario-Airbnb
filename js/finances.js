/* ============================================================
   finances.js - Cálculos financieros y formato
   ============================================================ */

const Finances = (() => {

  const PEOPLE = ['Juanca', 'Gaby', 'Vicky'];

  function formatCLP(n) {
    if (n === null || n === undefined || isNaN(n)) n = 0;
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(Math.round(n));
    return sign + '$' + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function totalsForMonth(monthData) {
    let income = 0, expense = 0;
    (monthData.movements || []).forEach(m => {
      if (m.type === 'income') income += Number(m.amount) || 0;
      else if (m.type === 'expense') expense += Number(m.amount) || 0;
    });
    return {
      income,
      expense,
      net: income - expense
    };
  }

  function occupancyForMonth(monthData, year, month) {
    const totalDays = new Date(year, month, 0).getDate(); // último día
    let occ = 0;
    for (let d = 1; d <= totalDays; d++) {
      if (monthData.days && monthData.days[d] && monthData.days[d].occupied) occ++;
    }
    return {
      occupiedDays: occ,
      totalDays,
      pct: totalDays > 0 ? Math.round((occ / totalDays) * 100) : 0
    };
  }

  function avgPerNight(monthData) {
    const t = totalsForMonth(monthData);
    let occ = 0;
    Object.values(monthData.days || {}).forEach(d => { if (d.occupied) occ++; });
    return occ > 0 ? Math.round(t.income / occ) : 0;
  }

  /**
   * División entre 3 personas con regla:
   * 1) Suma gastos personales por persona (los compartidos van al pool común)
   * 2) Pool común = ingresos - gastos compartidos
   * 3) Cada persona recibe pool/3
   * 4) A cada persona se le restan sus gastos personales (que pagó de su parte)
   *
   * Resultado: cada uno recibe (pool/3) - gastosPersonalesPropios
   */
  function splitMonth(monthData) {
    let income = 0;
    let sharedExpense = 0;
    const personalExpense = { Juanca: 0, Gaby: 0, Vicky: 0 };

    (monthData.movements || []).forEach(m => {
      const amt = Number(m.amount) || 0;
      if (m.type === 'income') {
        income += amt;
      } else if (m.type === 'expense') {
        if (m.person && m.person !== 'shared' && PEOPLE.includes(m.person)) {
          personalExpense[m.person] += amt;
        } else {
          sharedExpense += amt;
        }
      }
    });

    const pool = income - sharedExpense;
    const perPerson = Math.round(pool / 3);

    const splits = {};
    PEOPLE.forEach(p => {
      splits[p] = {
        share: perPerson,
        personalExpense: personalExpense[p],
        total: perPerson - personalExpense[p]
      };
    });

    return {
      income,
      sharedExpense,
      personalExpense,
      pool,
      perPerson,
      splits,
      totalExpense: sharedExpense + personalExpense.Juanca + personalExpense.Gaby + personalExpense.Vicky
    };
  }

  function monthName(year, month) {
    const names = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    return `${names[month-1]} ${year}`;
  }

  return {
    PEOPLE,
    formatCLP,
    totalsForMonth,
    occupancyForMonth,
    avgPerNight,
    splitMonth,
    monthName
  };
})();
