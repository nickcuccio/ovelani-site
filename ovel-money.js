/* Ovel app: Personal Finance tab. Monthly income, bills and goals (synced in "ovel-money"), a bank or card
   export read in the browser (stays on this device in "ovm-tx") and "Ask Ovel about my money".
   Education and planning only: no investment picks, no personal financial, tax or legal advice. */
(function () {
  "use strict";
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev", K = "ovel-money", KT = "ovm-tx";
  var T = es ? {
    note: "Para aprender y planear. No es asesoría financiera, fiscal ni de inversiones.",
    inc: "Ingresos al mes", bills: "Gastos y cuentas al mes", left: "Te queda", rate: "Ahorro",
    split: "Tu plan contra 50/30/20", need: "Necesidades", want: "Gustos", saveT: "Ahorro y deudas", target: "meta",
    soon: "Cuentas de los próximos 7 días", noSoon: "Nada vence en los próximos 7 días.", today: "Hoy", tom: "Mañana", day: "día",
    incT: "Ingresos", incH: "Lo que entra cada mes, después de impuestos.", billT: "Gastos y cuentas", billH: "Renta, servicios, deudas, suscripciones y lo que apartas para ahorrar.", goalT: "Metas",
    goalH: "Lo que quieres juntar y para cuándo.", name: "Nombre", amt: "Monto", due: "Día de pago", type: "Tipo", tgt: "Meta", saved: "Ahorrado", by: "Para (mes)", add: "Agregar", rm: "Quitar",
    perMo: "al mes", reach: "Para lograrlo: ", ahead: "¡Meta cumplida!", late: "Pon una fecha futura.",
    imp: "Importar movimientos del banco", impH: "Sube el archivo CSV o Excel que descargas de tu banco o tarjeta. Se lee en tu navegador y se queda en este dispositivo.", impB: "Elegir archivo", impNone: "No encontramos columnas de fecha, descripción y monto.", impClear: "Borrar movimientos",
    month: "Mes", spent: "Gastado", inT: "Entró", byCat: "Gasto por categoría", top: "Dónde más gastas", rows: "movimientos",
    ask: "Pregúntale a Ovel sobre tu dinero", askPh: "Ej.: ¿Cómo puedo ahorrar $300 más al mes?", askB: "Preguntar", working: "Ovel está pensando…",
    chips: ["¿Cómo ahorro $300 más al mes?", "¿Qué gastos recorto primero?", "¿Voy bien con mis metas?"],
    signin: "Inicia sesión para preguntarle a Ovel.", limit: "Llegaste al límite de hoy. Intenta mañana.", fail: "Ovel no pudo responder ahora. Intenta en un minuto.",
    types: [["need", "Necesidad"], ["want", "Gusto"], ["save", "Ahorro o deuda"]],
    cats: { housing: "Vivienda", utilities: "Servicios", groceries: "Supermercado", dining: "Comida fuera", transport: "Transporte", subscriptions: "Suscripciones", shopping: "Compras", health: "Salud", transfers: "Transferencias", income: "Ingresos", other: "Otros" },
    sys: "Responde como educación financiera general, no como asesoría personal financiera, fiscal o de inversiones. Usa mis números. No recomiendes inversiones, acciones ni productos financieros específicos. Sé breve y práctico.",
    sum: "Mi resumen de dinero (solo datos)"
  } : {
    note: "For learning and planning. Not financial, tax or investment advice.",
    inc: "Monthly income", bills: "Monthly bills and spending", left: "Left over", rate: "Savings rate",
    split: "Your plan vs. 50/30/20", need: "Needs", want: "Wants", saveT: "Savings and debt", target: "target",
    soon: "Bills in the next 7 days", noSoon: "Nothing due in the next 7 days.", today: "Today", tom: "Tomorrow", day: "day",
    incT: "Income", incH: "What comes in each month, after taxes.", billT: "Bills and spending", billH: "Rent, utilities, debt, subscriptions and what you set aside to save.", goalT: "Goals",
    goalH: "What you want to save and by when.", name: "Name", amt: "Amount", due: "Due day", type: "Type", tgt: "Target", saved: "Saved", by: "By (month)", add: "Add", rm: "Remove",
    perMo: "a month", reach: "To get there: ", ahead: "Goal reached!", late: "Pick a future date.",
    imp: "Import bank transactions", impH: "Upload the CSV or Excel file you download from your bank or card. It's read in your browser and stays on this device.", impB: "Choose file", impNone: "We couldn't find date, description and amount columns.", impClear: "Clear transactions",
    month: "Month", spent: "Spent", inT: "Came in", byCat: "Spending by category", top: "Where most of it goes", rows: "transactions",
    ask: "Ask Ovel about your money", askPh: "e.g. How can I save $300 more a month?", askB: "Ask", working: "Ovel is thinking…",
    chips: ["How can I save $300 more a month?", "Which costs should I cut first?", "Am I on track for my goals?"],
    signin: "Sign in to ask Ovel.", limit: "You've hit today's limit. Try again tomorrow.", fail: "Ovel couldn't answer right now. Try again in a minute.",
    types: [["need", "Need"], ["want", "Want"], ["save", "Savings or debt"]],
    cats: { housing: "Housing", utilities: "Utilities", groceries: "Groceries", dining: "Dining out", transport: "Transport", subscriptions: "Subscriptions", shopping: "Shopping", health: "Health", transfers: "Transfers", income: "Income", other: "Other" },
    sys: "Answer as general financial education, not personal financial, tax or investment advice. Use my numbers. Don't recommend specific investments, stocks or financial products. Keep it short and practical.",
    sum: "My money summary (data only)"
  };
  var CAT = [
    ["income", /payroll|salary|direct dep|paycheck|n[oó]mina|sueldo|dep[oó]sito directo/i],
    ["transfers", /transfer|zelle|venmo|paypal|cash app|transferencia/i],
    ["housing", /\brent\b|mortgage|\bhoa\b|alquiler|renta|hipoteca|landlord/i],
    ["utilities", /electric|pse&g|con ?ed|water|verizon|at&t|t-mobile|comcast|xfinity|spectrum|internet|wireless|\bluz\b|\bagua\b/i],
    ["subscriptions", /netflix|spotify|hulu|disney|apple\.com|icloud|google \*|prime video|youtube|adobe|subscription|suscripci/i],
    ["groceries", /grocery|shoprite|stop ?& ?shop|whole foods|trader joe|aldi|costco|kroger|publix|wegmans|supermarket|supermercado|h-?mart|lidl/i],
    ["dining", /restaurant|\bcafe\b|coffee|starbucks|dunkin|mcdonald|chipotle|pizza|doordash|uber ?eats|grubhub|burger|taco|restaurante/i],
    ["transport", /\buber\b|\blyft\b|shell|exxon|\bbp\b|mobil|sunoco|parking|toll|e-?zpass|transit|\bmta\b|gasolina|\bgas\b/i],
    ["health", /pharmacy|\bcvs\b|walgreens|doctor|dental|medical|\bgym\b|fitness|farmacia/i],
    ["shopping", /amazon|amzn|target|best buy|etsy|ebay|walmart|\bshop|store|tienda/i]
  ];
  var css = "#moneyApp .mn-note{color:#6B5F55;font-size:13px;margin:0 0 12px}#moneyApp .mn-tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:0 0 12px}#moneyApp .mn-t{background:#FFFDF9;border:1px solid #E0D2BA;border-radius:16px;padding:12px 14px}#moneyApp .mn-t small{display:block;color:#6B5F55;font-size:12.5px}#moneyApp .mn-t b{font:700 22px Sora,Inter,sans-serif}#moneyApp .mn-t b.neg{color:#B42318}#moneyApp .mn-card{background:#FFFDF9;border:1px solid #E0D2BA;border-radius:18px;padding:14px 16px;margin:0 0 12px}#moneyApp .mn-card h3{font:700 16px Sora,Inter,sans-serif;margin:0 0 4px}#moneyApp .mn-h{color:#6B5F55;font-size:13px;margin:0 0 8px}#moneyApp .mn-bar{display:flex;height:14px;border-radius:7px;overflow:hidden;background:#EADFCB;margin:6px 0}#moneyApp .mn-bar i{display:block;height:100%}#moneyApp .mn-leg{display:flex;flex-wrap:wrap;gap:10px;font-size:13px;color:#3A322C}#moneyApp .mn-leg span:before{content:'';display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;background:var(--c)}#moneyApp .mn-row{display:grid;grid-template-columns:1fr 92px 30px;gap:6px;margin:6px 0;align-items:center}#moneyApp .mn-row.b{grid-template-columns:1fr 84px 64px 30px}#moneyApp .mn-row.b select{grid-column:1/4}#moneyApp .mn-row.g{grid-template-columns:1fr 84px 84px 30px}#moneyApp .mn-row.g input[type=month]{grid-column:1/4}#moneyApp input,#moneyApp select,#moneyApp textarea{font:15px Inter,sans-serif;border:1px solid #E0D2BA;border-radius:10px;padding:8px 10px;background:#FFFDF9;color:#1F1A17;min-width:0;width:100%;box-sizing:border-box}#moneyApp .x{border:0;background:none;color:#B8470C;font-size:20px;cursor:pointer;min-height:36px}#moneyApp button.b{font:600 13px Inter,sans-serif;border:1px solid #E0D2BA;background:#FFFDF9;border-radius:999px;padding:7px 14px;cursor:pointer;color:#1F1A17;min-height:36px}#moneyApp button.b.pri{background:#1F1A17;color:#F6EFE3;border-color:#1F1A17}#moneyApp .mn-li{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px dashed #EADFCB;font-size:14px}#moneyApp .mn-li:first-child{border-top:0}#moneyApp .mn-cat{display:grid;grid-template-columns:110px 1fr 70px;gap:8px;align-items:center;font-size:13.5px;margin:5px 0}#moneyApp .mn-cat i{display:block;height:10px;border-radius:5px;background:#E8651A}#moneyApp .mn-gp{font-size:13px;color:#3A322C;margin:-2px 0 8px}#moneyApp .mn-out{white-space:pre-wrap;background:#F6EFE3;border-radius:12px;padding:10px 12px;font-size:14px;margin-top:8px}#moneyApp .mn-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#moneyApp .mn-chips button{font:13px Inter,sans-serif;border:1px solid #E0D2BA;background:#F6EFE3;border-radius:999px;padding:6px 12px;cursor:pointer;color:#1F1A17}#moneyApp .err{color:#B42318}@media(min-width:700px){#moneyApp .mn-tiles{grid-template-columns:repeat(4,1fr)}#moneyApp .mn-row.b{grid-template-columns:1fr 100px 80px 150px 30px}#moneyApp .mn-row.b select{grid-column:auto}#moneyApp .mn-row.g{grid-template-columns:1fr 100px 100px 150px 30px}#moneyApp .mn-row.g input[type=month]{grid-column:auto}}";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function data() { try { var d = JSON.parse(localStorage.getItem(K) || "{}") || {}; d.inc = d.inc || []; d.bills = d.bills || []; d.goals = d.goals || []; return d; } catch (e) { return { inc: [], bills: [], goals: [] }; } }
  var pushT = null;
  function store(d) { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} clearTimeout(pushT); pushT = setTimeout(function () { if (window.OvelAuth && OvelAuth.push) try { OvelAuth.push(); } catch (e) {} }, 1200); }
  function txs() { try { return JSON.parse(localStorage.getItem(KT) || "[]") || []; } catch (e) { return []; } }
  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? Math.max(0, n) : 0; }
  function money(n) { n = Math.round(n || 0); return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function sum(l) { return l.reduce(function (t, x) { return t + num(x.a); }, 0); }

  function totals(d) {
    var inc = sum(d.inc), by = { need: 0, want: 0, save: 0 };
    d.bills.forEach(function (b) { by[b.t in by ? b.t : "need"] += num(b.a); });
    var out = by.need + by.want + by.save, left = inc - out;
    return { inc: inc, out: out, left: left, by: by, rate: inc ? Math.round((by.save / inc) * 100) : 0 };
  }
  function goalLine(g) {
    var t = num(g.t), s = num(g.s); if (t && s >= t) return T.ahead;
    if (!g.by) return ""; var p = String(g.by).split("-"), now = new Date(), m = (+p[0] - now.getFullYear()) * 12 + (+p[1] - 1 - now.getMonth());
    if (m < 1) return T.late; return T.reach + money(Math.ceil((t - s) / m)) + " " + T.perMo + " · " + m + (es ? " meses" : " months");
  }
  function dueSoon(d) {
    var now = new Date(); now.setHours(0, 0, 0, 0); var out = [];
    d.bills.forEach(function (b) {
      var day = Math.min(28, Math.max(1, parseInt(b.d, 10) || 0)); if (!parseInt(b.d, 10)) return;
      var x = new Date(now.getFullYear(), now.getMonth(), day); if (x < now) x = new Date(now.getFullYear(), now.getMonth() + 1, day);
      var diff = Math.round((x - now) / 864e5); if (diff <= 7) out.push({ b: b, diff: diff, at: x });
    });
    return out.sort(function (a, b) { return a.diff - b.diff; });
  }
  function drawSummary() {
    var d = data(), t = totals(d), box = $("mnSum"); if (!box) return;
    var pct = function (v) { return t.inc ? Math.round((v / t.inc) * 100) : 0; };
    var soon = dueSoon(d);
    box.innerHTML = '<div class="mn-tiles"><div class="mn-t"><small>' + T.inc + "</small><b>" + money(t.inc) + '</b></div><div class="mn-t"><small>' + T.bills + "</small><b>" + money(t.out) + '</b></div><div class="mn-t"><small>' + T.left + '</small><b class="' + (t.left < 0 ? "neg" : "") + '">' + money(t.left) + '</b></div><div class="mn-t"><small>' + T.rate + "</small><b>" + t.rate + "%</b></div></div>" +
      (t.inc ? '<div class="mn-card"><h3>' + T.split + '</h3><div class="mn-bar"><i style="width:' + Math.min(100, pct(t.by.need)) + '%;background:#1F1A17"></i><i style="width:' + Math.min(100, pct(t.by.want)) + '%;background:#E8651A"></i><i style="width:' + Math.min(100, pct(t.by.save)) + '%;background:#1F7A3A"></i></div><div class="mn-leg"><span style="--c:#1F1A17">' + T.need + " " + pct(t.by.need) + "% (" + T.target + ' 50%)</span><span style="--c:#E8651A">' + T.want + " " + pct(t.by.want) + "% (" + T.target + ' 30%)</span><span style="--c:#1F7A3A">' + T.saveT + " " + pct(t.by.save) + "% (" + T.target + " 20%)</span></div></div>" : "") +
      '<div class="mn-card"><h3>' + T.soon + "</h3>" + (soon.length ? soon.map(function (x) { return '<div class="mn-li"><span>' + esc(x.b.n || "—") + " · " + (x.diff === 0 ? T.today : x.diff === 1 ? T.tom : x.at.toLocaleDateString(es ? "es" : "en-US", { weekday: "short", month: "short", day: "numeric" })) + "</span><b>" + money(num(x.b.a)) + "</b></div>"; }).join("") : '<p class="mn-h">' + T.noSoon + "</p>") + "</div>";
    d.goals.forEach(function (g) { var el = document.querySelector('#mnGoals [data-id="' + g.id + '"] + .mn-gp'); if (el) el.textContent = goalLine(g); });
  }

  function row(kind, x) {
    if (kind === "inc") return '<div class="mn-row" data-id="' + x.id + '"><input data-f="n" maxlength="60" placeholder="' + T.name + '" value="' + esc(x.n) + '"><input data-f="a" inputmode="decimal" placeholder="' + T.amt + '" value="' + esc(x.a) + '"><button class="x" type="button" data-rm aria-label="' + T.rm + '">×</button></div>';
    if (kind === "bills") return '<div class="mn-row b" data-id="' + x.id + '"><input data-f="n" maxlength="60" placeholder="' + T.name + '" value="' + esc(x.n) + '"><input data-f="a" inputmode="decimal" placeholder="' + T.amt + '" value="' + esc(x.a) + '"><input data-f="d" inputmode="numeric" maxlength="2" placeholder="' + T.due + '" aria-label="' + T.due + '" value="' + esc(x.d) + '"><select data-f="t" aria-label="' + T.type + '">' + T.types.map(function (t) { return '<option value="' + t[0] + '"' + (x.t === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + '</select><button class="x" type="button" data-rm aria-label="' + T.rm + '">×</button></div>';
    return '<div class="mn-row g" data-id="' + x.id + '"><input data-f="n" maxlength="60" placeholder="' + T.name + '" value="' + esc(x.n) + '"><input data-f="t" inputmode="decimal" placeholder="' + T.tgt + '" aria-label="' + T.tgt + '" value="' + esc(x.t) + '"><input data-f="s" inputmode="decimal" placeholder="' + T.saved + '" aria-label="' + T.saved + '" value="' + esc(x.s) + '"><input data-f="by" type="month" aria-label="' + T.by + '" value="' + esc(x.by) + '"><button class="x" type="button" data-rm aria-label="' + T.rm + '">×</button></div><div class="mn-gp">' + esc(goalLine(x)) + "</div>";
  }
  function drawLists() {
    var d = data();
    [["inc", "mnInc"], ["bills", "mnBills"], ["goals", "mnGoals"]].forEach(function (p) { var el = $(p[1]); if (el) el.innerHTML = d[p[0]].map(function (x) { return row(p[0], x); }).join(""); });
  }

  // ---------- bank import ----------
  function parseDate(v) {
    var s = String(v || "").trim(), m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
    if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) { var a = +m[1], b = +m[2], y = +m[3]; if (y < 100) y += 2000; var mo = es || a > 12 ? b : a, dd = es || a > 12 ? a : b; if (mo > 12) { var t = mo; mo = dd; dd = t; } return y + "-" + ("0" + mo).slice(-2) + "-" + ("0" + dd).slice(-2); }
    if (/^\d{5}$/.test(s)) { var dt = new Date(Date.UTC(1899, 11, 30) + +s * 864e5); return dt.toISOString().slice(0, 10); }
    return "";
  }
  function parseAmt(v) {
    var s = String(v == null ? "" : v).trim(); if (!s) return null; var neg = /^\(.*\)$/.test(s) || /^-|-$/.test(s.replace(/[$€\s]/g, ""));
    s = s.replace(/[()$€\s-]/g, ""); if (/\d\.\d{3},\d{1,2}$/.test(s) || /^\d+,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/,/g, "");
    var n = parseFloat(s); return isFinite(n) ? (neg ? -n : n) : null;
  }
  function cat(n, a) { if (a > 0 && /payroll|salary|direct dep|paycheck|n[oó]mina|sueldo|deposit/i.test(n)) return "income"; for (var i = 0; i < CAT.length; i++) if (CAT[i][1].test(n)) return CAT[i][0]; return a > 0 ? "income" : "other"; }
  function importRows(rows) {
    var hi = -1, h = null;
    for (var i = 0; i < Math.min(rows.length, 15); i++) { var r = rows[i].map(function (x) { return String(x).toLowerCase(); }); if (r.some(function (x) { return /date|fecha|posted/.test(x); })) { hi = i; h = r; break; } }
    if (!h) return false;
    var find = function (re) { for (var j = 0; j < h.length; j++) if (re.test(h[j])) return j; return -1; };
    var cD = find(/date|fecha|posted/), cN = find(/desc|payee|merchant|memo|concepto|detalle|name|nombre|transacci/), cA = find(/^amount|amount$|monto|importe|cantidad|valor/), cO = find(/debit|withdraw|cargo|retiro|money out/), cI = find(/credit|deposit|abono|money in/);
    if (cD < 0 || cN < 0 || (cA < 0 && cO < 0)) return false;
    var out = [];
    rows.slice(hi + 1).forEach(function (r) {
      var d = parseDate(r[cD]), n = String(r[cN] || "").trim().slice(0, 80), a = null;
      if (cA >= 0) a = parseAmt(r[cA]); else { var o = parseAmt(r[cO]), inn = cI >= 0 ? parseAmt(r[cI]) : null; a = (inn ? Math.abs(inn) : 0) - (o ? Math.abs(o) : 0); }
      if (!d || !n || a == null || !a) return; out.push({ d: d, n: n, a: Math.round(a * 100) / 100 });
    });
    if (!out.length) return false;
    if (cA >= 0 && out.every(function (x) { return x.a > 0; })) out.forEach(function (x) { if (!/payment|thank you|pago/i.test(x.n)) x.a = -x.a; });
    out.forEach(function (x) { x.c = cat(x.n, x.a); });
    out.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    try { localStorage.setItem(KT, JSON.stringify(out.slice(0, 3000))); } catch (e) {}
    return true;
  }
  function drawTx() {
    var box = $("mnTx"); if (!box) return; var l = txs();
    if (!l.length) { box.innerHTML = ""; return; }
    var month = l[0].d.slice(0, 7), m = l.filter(function (x) { return x.d.slice(0, 7) === month; }), by = {}, who = {}, spent = 0, came = 0;
    m.forEach(function (x) { if (x.a < 0 && x.c !== "transfers") { spent -= x.a; by[x.c] = (by[x.c] || 0) - x.a; var k = x.n.replace(/[#*\d].*$/, "").trim().slice(0, 30) || x.n.slice(0, 30); who[k] = (who[k] || 0) - x.a; } else if (x.a > 0) came += x.a; });
    var cats = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }), mx = cats.length ? by[cats[0]] : 1;
    var top = Object.keys(who).sort(function (a, b) { return who[b] - who[a]; }).slice(0, 5);
    var lab = new Date(month + "-15").toLocaleDateString(es ? "es" : "en-US", { month: "long", year: "numeric" });
    box.innerHTML = '<p class="mn-h">' + T.month + ": <b>" + esc(lab) + "</b> · " + m.length + " " + T.rows + "</p>" +
      '<div class="mn-tiles"><div class="mn-t"><small>' + T.spent + "</small><b>" + money(spent) + '</b></div><div class="mn-t"><small>' + T.inT + "</small><b>" + money(came) + "</b></div></div>" +
      "<h3>" + T.byCat + "</h3>" + cats.map(function (c) { return '<div class="mn-cat"><span>' + esc(T.cats[c] || c) + '</span><i style="width:' + Math.max(3, Math.round((by[c] / mx) * 100)) + '%"></i><b>' + money(by[c]) + "</b></div>"; }).join("") +
      '<h3 style="margin-top:12px">' + T.top + "</h3>" + top.map(function (k) { return '<div class="mn-li"><span>' + esc(k) + "</span><b>" + money(who[k]) + "</b></div>"; }).join("") +
      '<p style="margin-top:10px"><button class="b" type="button" data-a="txclear">' + T.impClear + "</button></p>";
  }

  // ---------- ask Ovel ----------
  function summaryText() {
    var d = data(), t = totals(d), l = txs(), lines = [];
    lines.push("Monthly income $" + Math.round(t.inc) + ": " + d.inc.map(function (x) { return (x.n || "income") + " $" + num(x.a); }).join(", "));
    lines.push("Monthly bills and spending $" + Math.round(t.out) + " (needs $" + Math.round(t.by.need) + ", wants $" + Math.round(t.by.want) + ", savings/debt $" + Math.round(t.by.save) + "): " + d.bills.map(function (x) { return (x.n || "bill") + " $" + num(x.a) + " (" + (x.t || "need") + (x.d ? ", due day " + x.d : "") + ")"; }).join(", "));
    lines.push("Left over $" + Math.round(t.left) + ". Savings rate " + t.rate + "%.");
    if (d.goals.length) lines.push("Goals: " + d.goals.map(function (g) { return (g.n || "goal") + ": $" + num(g.s) + " of $" + num(g.t) + (g.by ? " by " + g.by : ""); }).join("; "));
    if (l.length) {
      var month = l[0].d.slice(0, 7), by = {}; l.filter(function (x) { return x.d.slice(0, 7) === month && x.a < 0 && x.c !== "transfers"; }).forEach(function (x) { by[x.c] = (by[x.c] || 0) - x.a; });
      lines.push("Bank spending in " + month + ": " + Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (c) { return c + " $" + Math.round(by[c]); }).join(", "));
    }
    return lines.join("\n").slice(0, 3500);
  }
  function ask(q) {
    var out = $("mnAns"), ses = (window.OvelAuth && OvelAuth.session && OvelAuth.session()) || "";
    if (!q) return; if (!ses) { out.innerHTML = '<p class="mn-h err">' + T.signin + "</p>"; return; }
    out.innerHTML = '<p class="mn-h">' + T.working + "</p>"; $("mnGo").disabled = true;
    var content = q + "\n\n" + T.sum + ":\n<money>\n" + summaryText() + "\n</money>\n\n(" + T.sys + ")";
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "chat", session: ses, page: location.pathname + "#money", title: "Ovelani App", messages: [{ role: "user", content: content.slice(0, 5900) }] }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw r.status; return j; }); })
      .then(function (j) { $("mnGo").disabled = false; out.innerHTML = '<div class="mn-out">' + esc(String(j.text || "").trim() || T.fail) + "</div>"; })
      .catch(function (st) { $("mnGo").disabled = false; out.innerHTML = '<p class="mn-h err">' + esc(st === 401 ? T.signin : st === 429 ? T.limit : T.fail) + "</p>"; });
  }

  function mount() {
    var root = $("moneyApp"); if (!root) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root.innerHTML = '<p class="mn-note">' + T.note + '</p><div id="mnSum"></div>' +
      '<div class="mn-card"><h3>' + T.incT + '</h3><p class="mn-h">' + T.incH + '</p><div id="mnInc" data-k="inc"></div><button class="b" type="button" data-add="inc">+ ' + T.add + "</button></div>" +
      '<div class="mn-card"><h3>' + T.billT + '</h3><p class="mn-h">' + T.billH + '</p><div id="mnBills" data-k="bills"></div><button class="b" type="button" data-add="bills">+ ' + T.add + "</button></div>" +
      '<div class="mn-card"><h3>' + T.goalT + '</h3><p class="mn-h">' + T.goalH + '</p><div id="mnGoals" data-k="goals"></div><button class="b" type="button" data-add="goals">+ ' + T.add + "</button></div>" +
      '<div class="mn-card"><h3>' + T.imp + '</h3><p class="mn-h">' + T.impH + '</p><button class="b pri" type="button" data-a="imp">' + T.impB + '</button><input type="file" id="mnF" accept=".csv,.xlsx,.xls,text/csv" hidden><div id="mnImpM" class="mn-h" aria-live="polite"></div><div id="mnTx"></div></div>' +
      '<div class="mn-card"><h3>' + T.ask + '</h3><div class="mn-chips">' + T.chips.map(function (c) { return '<button type="button" data-chip>' + esc(c) + "</button>"; }).join("") + '</div><textarea id="mnQ" maxlength="1000" rows="2" placeholder="' + esc(T.askPh) + '"></textarea><p style="margin:8px 0 0"><button class="b pri" type="button" id="mnGo">' + T.askB + '</button></p><div id="mnAns" aria-live="polite"></div></div>';
    drawLists(); drawSummary(); drawTx();
    root.addEventListener("input", function (e) {
      var f = e.target.getAttribute("data-f"), r = e.target.closest("[data-id]"), k = e.target.closest("[data-k]"); if (!f || !r || !k) return;
      var d = data(), l = d[k.getAttribute("data-k")], x = l.filter(function (y) { return y.id === r.getAttribute("data-id"); })[0]; if (!x) return;
      x[f] = e.target.value.slice(0, 60); store(d); drawSummary();
      if (k.id === "mnGoals") { var gp = r.nextElementSibling; if (gp) gp.textContent = goalLine(x); }
    });
    root.addEventListener("change", function (e) {
      if (e.target.id === "mnF") {
        var file = e.target.files && e.target.files[0], m = $("mnImpM"); if (!file) return;
        if (!window.OvelConnect || !OvelConnect.rows) { m.textContent = T.impNone; return; }
        OvelConnect.rows(file).then(function (rows) { m.textContent = importRows(rows) ? "" : T.impNone; drawTx(); }, function () { m.textContent = T.impNone; });
        return;
      }
      var f = e.target.getAttribute("data-f"); if (f === "t" || f === "by") e.target.dispatchEvent(new Event("input", { bubbles: true }));
    });
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-add")) { var k = b.getAttribute("data-add"), d = data(); if (d[k].length >= 40) return; d[k].push(k === "bills" ? { id: uid(), n: "", a: "", d: "", t: "need" } : k === "goals" ? { id: uid(), n: "", t: "", s: "", by: "" } : { id: uid(), n: "", a: "" }); store(d); drawLists(); var rows = b.previousElementSibling.querySelectorAll("[data-id]"); if (rows.length) rows[rows.length - 1].querySelector("input").focus(); return; }
      if (b.hasAttribute("data-rm")) { var r = b.closest("[data-id]"), kk = b.closest("[data-k]").getAttribute("data-k"), dd = data(); dd[kk] = dd[kk].filter(function (x) { return x.id !== r.getAttribute("data-id"); }); store(dd); drawLists(); drawSummary(); return; }
      if (b.getAttribute("data-a") === "imp") { var fi = $("mnF"); fi.value = ""; fi.click(); return; }
      if (b.getAttribute("data-a") === "txclear") { try { localStorage.removeItem(KT); } catch (er) {} drawTx(); return; }
      if (b.hasAttribute("data-chip")) { $("mnQ").value = b.textContent; ask(b.textContent); return; }
      if (b.id === "mnGo") ask($("mnQ").value.trim());
    });
    window.addEventListener("hashchange", function () { if (location.hash === "#money") { drawLists(); drawSummary(); drawTx(); } });
  }
  window.OvelMoney = { importRows: importRows, parseAmt: parseAmt, parseDate: parseDate, totals: totals };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
