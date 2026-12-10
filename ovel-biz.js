/* Ovel "Run the Business" playbooks (app Tools tab, EN + ES).
   Each playbook is a short form. Numbers are worked out on the device first (no AI cost),
   then the filled-in brief goes to Ovel chat, which already knows the account profile.
   Last inputs per playbook are kept in localStorage "ovel-biz" (synced with the account). */
(function () {
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var K = "ovel-biz";
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} if (window.OvelAuth && OvelAuth.push) try { OvelAuth.push(); } catch (e) {} }
  function num(v) { var n = parseFloat(String(v || "").replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : NaN; }
  function money(n) { return (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString(es ? "es-US" : "en-US", { maximumFractionDigits: n % 1 && Math.abs(n) < 100 ? 2 : 0 }); }
  function pct(n) { return (n * 100).toFixed(1).replace(/\.0$/, "") + "%"; }

  var T = es ? {
    title: "Dirige el Negocio", lead: "Jugadas listas para el día a día. Llena lo que sepas y Ovel hace el resto con los datos de tu cuenta.",
    run: "Pedírselo a Ovel", back: "Volver", numbers: "Tus números", need: "Llena los campos marcados.", ask: "Lo que quiero de Ovel:",
    pb: [
      { id: "price", name: "Revisar un precio", lead: "Margen, punto de equilibrio y ganancia al mes.", f: [["cost", "Costo por unidad o servicio ($)", "ej. 40", 1, "n"], ["price", "Precio de venta ($)", "ej. 95", 1, "n"], ["fixed", "Gastos fijos al mes ($)", "ej. 6,000", 0, "n"], ["units", "Ventas al mes (unidades)", "ej. 150", 0, "n"], ["what", "Qué vendes", "ej. limpieza profunda de casas", 0]],
        q: "Revisa mi precio con estos números. Dime si el margen es sano para mi tipo de negocio, el precio que recomiendas y por qué, cómo subir el margen sin perder clientes, y 3 pasos para esta semana." },
      { id: "cash", name: "Cuánto me dura el efectivo", lead: "Meses de caja y un plan de 13 semanas.", f: [["cash", "Efectivo en el banco ($)", "ej. 25,000", 1, "n"], ["rev", "Ingresos al mes ($)", "ej. 18,000", 1, "n"], ["costs", "Gastos al mes ($)", "ej. 21,000", 1, "n"], ["notes", "Algo que venga (pagos grandes, temporada)", "ej. seguro anual de $3,000 en marzo", 0, "t"]],
        q: "Con estos números, dame un plan de caja de 13 semanas: qué cobrar primero, qué recortar o mover, y metas semanales de efectivo. Señala el riesgo más grande." },
      { id: "kpi", name: "Revisión semanal de números", lead: "Qué cambió, por qué y qué hacer.", f: [["now", "Números de esta semana", "ej. ventas $12,400; clientes nuevos 9; reseñas 4", 1, "t"], ["last", "Semana pasada (opcional)", "ej. ventas $10,900; clientes nuevos 6", 0, "t"]],
        q: "Compara estas semanas. Dime qué cambió y la causa más probable, qué número vigilar, y 3 acciones con dueño para la próxima semana. Corto y claro." },
      { id: "sop", name: "Escribir un procedimiento (SOP)", lead: "Pasos claros que cualquiera puede seguir.", f: [["task", "La tarea", "ej. abrir la tienda en la mañana", 1], ["how", "Cómo se hace hoy (en tus palabras)", "Habla o escribe los pasos como salgan", 1, "t"]],
        q: "Convierte esto en un procedimiento estándar: objetivo, quién lo hace, herramientas, pasos numerados, lista de revisión final y errores comunes. Marca los pasos que la IA o una automatización pueden hacer." },
      { id: "hire", name: "Contratar a alguien", lead: "Anuncio, entrevista y primer mes.", f: [["role", "El puesto", "ej. recepcionista medio tiempo", 1], ["pay", "Horario y pago", "ej. 25 h/semana, $18/h", 0], ["must", "Lo que debe saber hacer", "ej. agenda, llamadas, español e inglés", 0, "t"]],
        q: "Escribe el anuncio del puesto, 5 preguntas de entrevista con lo que sería una buena respuesta, y un plan de los primeros 30 días. Lenguaje justo e inclusivo." },
      { id: "comp", name: "Ver a la competencia", lead: "Tabla de posición y cómo destacar.", f: [["us", "Tu negocio en una línea", "ej. panadería artesanal en Paterson", 1], ["them", "Competidores (nombres o sitios web)", "ej. dulcesmaria.com, La Mejor Bakery", 1, "t"]],
        q: "Haz una tabla de posición (precio, oferta, para quién, fuerza, debilidad) con lo que sepas o veas en sus sitios. Luego 3 formas concretas de diferenciarme. Si no puedes ver un sitio, dilo." },
      { id: "mkt", name: "Plan de marketing de 30 días", lead: "Un calendario que sí puedes cumplir.", f: [["offer", "Qué quieres vender más", "ej. planes mensuales de mantenimiento", 1], ["who", "Para quién", "ej. dueños de casa en el norte de NJ", 0], ["where", "Dónde publicas hoy", "ej. Instagram, Google, correo", 0]],
        q: "Dame un plan de 30 días: una meta medible, 4 semanas con publicaciones y acciones por día (máximo 20 minutos al día), un correo para clientes actuales y cómo medir si funcionó." },
      { id: "faq", name: "Preguntas frecuentes", lead: "Para tu sitio y para responder rápido.", f: [["qs", "Lo que más te preguntan (o pega correos)", "ej. horario, precios, si atienden fines de semana…", 1, "t"]],
        q: "Arma una sección de preguntas frecuentes para mi sitio (pregunta y respuesta corta) y, aparte, respuestas listas para copiar en correo o mensaje. Usa un tono cálido y claro." },
      { id: "decide", name: "Tomar una decisión", lead: "Opciones lado a lado, con puntaje.", f: [["choice", "La decisión", "ej. ¿contratar o subcontratar el marketing?", 1], ["opts", "Opciones", "ej. A: contratar; B: agencia; C: hacerlo con Ovel", 1, "t"], ["care", "Lo que más importa", "ej. costo, tiempo, control", 0]],
        q: "Haz una matriz de decisión con criterios ponderados y puntaje por opción, los riesgos de cada una, si es una puerta de dos vías (se puede revertir) y tu recomendación con el primer paso." }
    ],
    calc: {
      price: function (v) { var c = num(v.cost), p = num(v.price), f = num(v.fixed), u = num(v.units); if (!(c >= 0) || !(p > 0)) return ""; var m = p - c, o = ["Margen por venta: " + money(m) + " (" + pct(m / p) + " del precio)", "Recargo sobre el costo: " + (c > 0 ? pct(m / c) : "—")]; if (f > 0 && m > 0) o.push("Punto de equilibrio: " + Math.ceil(f / m).toLocaleString() + " ventas al mes"); if (f >= 0 && u > 0) o.push("Ganancia al mes con " + u.toLocaleString() + " ventas: " + money(u * m - (f || 0))); return o.join("\n"); },
      cash: function (v) { var c = num(v.cash), r = num(v.rev), g = num(v.costs); if (!(c >= 0) || !(r >= 0) || !(g >= 0)) return ""; var n = g - r; return n <= 0 ? "Flujo de caja positivo: ganas " + money(-n) + " al mes." : "Pierdes " + money(n) + " al mes. El efectivo dura unos " + (c / n).toFixed(1) + " meses (" + Math.floor(c / n * 4.33) + " semanas)."; }
    }
  } : {
    title: "Run the Business", lead: "Ready-made plays for the everyday work. Fill in what you know and Ovel does the rest, using your account's details.",
    run: "Ask Ovel", back: "Back", numbers: "Your numbers", need: "Fill in the marked fields.", ask: "What I want from Ovel:",
    pb: [
      { id: "price", name: "Check a price", lead: "Margin, break-even and profit a month.", f: [["cost", "Cost per unit or job ($)", "e.g. 40", 1, "n"], ["price", "Your price ($)", "e.g. 95", 1, "n"], ["fixed", "Fixed costs a month ($)", "e.g. 6,000", 0, "n"], ["units", "Sales a month (units)", "e.g. 150", 0, "n"], ["what", "What you sell", "e.g. deep house cleaning", 0]],
        q: "Check my price with these numbers. Tell me if the margin is healthy for my kind of business, the price you'd charge and why, how to raise the margin without losing customers, and 3 steps for this week." },
      { id: "cash", name: "Cash runway", lead: "Months of cash and a 13-week plan.", f: [["cash", "Cash in the bank ($)", "e.g. 25,000", 1, "n"], ["rev", "Money in a month ($)", "e.g. 18,000", 1, "n"], ["costs", "Money out a month ($)", "e.g. 21,000", 1, "n"], ["notes", "Anything coming up (big bills, seasons)", "e.g. $3,000 yearly insurance in March", 0, "t"]],
        q: "With these numbers, give me a 13-week cash plan: what to collect first, what to cut or move, and a weekly cash target. Call out the biggest risk." },
      { id: "kpi", name: "Weekly numbers review", lead: "What changed, why, and what to do.", f: [["now", "This week's numbers", "e.g. sales $12,400; new customers 9; reviews 4", 1, "t"], ["last", "Last week (optional)", "e.g. sales $10,900; new customers 6", 0, "t"]],
        q: "Compare these weeks. Tell me what changed and the most likely cause, which number to watch, and 3 actions with an owner for next week. Short and clear." },
      { id: "sop", name: "Write an SOP", lead: "Clear steps anyone can follow.", f: [["task", "The task", "e.g. opening the shop in the morning", 1], ["how", "How it's done today, in your words", "Talk or type the steps as they come", 1, "t"]],
        q: "Turn this into a standard operating procedure: goal, who does it, tools, numbered steps, a final checklist and common mistakes. Mark the steps AI or an automation could do." },
      { id: "hire", name: "Hire someone", lead: "Job post, interview and first month.", f: [["role", "The role", "e.g. part-time front desk", 1], ["pay", "Hours and pay", "e.g. 25 hrs/week, $18/hr", 0], ["must", "What they must be able to do", "e.g. scheduling, phones, English and Spanish", 0, "t"]],
        q: "Write the job post, 5 interview questions with what a strong answer sounds like, and a first-30-days plan. Fair, inclusive language." },
      { id: "comp", name: "Size up competitors", lead: "A position table and how to stand out.", f: [["us", "Your business in one line", "e.g. craft bakery in Paterson", 1], ["them", "Competitors (names or websites)", "e.g. sweetmaria.com, Best Bakery", 1, "t"]],
        q: "Make a position table (price, offer, who it's for, strength, weakness) from what you know or can see on their sites. Then 3 concrete ways I can stand out. If you can't see a site, say so." },
      { id: "mkt", name: "30-day marketing plan", lead: "A calendar you can actually keep.", f: [["offer", "What you want to sell more of", "e.g. monthly maintenance plans", 1], ["who", "Who it's for", "e.g. homeowners in North Jersey", 0], ["where", "Where you post today", "e.g. Instagram, Google, email", 0]],
        q: "Give me a 30-day plan: one measurable goal, 4 weeks of posts and actions by day (20 minutes a day at most), one email for current customers, and how to tell if it worked." },
      { id: "faq", name: "Customer FAQ", lead: "For your site and fast replies.", f: [["qs", "What people ask most (or paste emails)", "e.g. hours, prices, weekend visits…", 1, "t"]],
        q: "Build an FAQ section for my website (question and short answer) and, separately, ready-to-paste replies for email or text. Warm, clear tone." },
      { id: "decide", name: "Make a decision", lead: "Options side by side, scored.", f: [["choice", "The decision", "e.g. hire or outsource marketing?", 1], ["opts", "Options", "e.g. A: hire; B: agency; C: do it with Ovel", 1, "t"], ["care", "What matters most", "e.g. cost, time, control", 0]],
        q: "Make a decision matrix with weighted criteria and a score per option, the risks of each, whether it's a two-way door (easy to undo), and your pick with the first step." }
    ],
    calc: {
      price: function (v) { var c = num(v.cost), p = num(v.price), f = num(v.fixed), u = num(v.units); if (!(c >= 0) || !(p > 0)) return ""; var m = p - c, o = ["Margin per sale: " + money(m) + " (" + pct(m / p) + " of price)", "Markup on cost: " + (c > 0 ? pct(m / c) : "—")]; if (f > 0 && m > 0) o.push("Break-even: " + Math.ceil(f / m).toLocaleString() + " sales a month"); if (f >= 0 && u > 0) o.push("Profit a month at " + u.toLocaleString() + " sales: " + money(u * m - (f || 0))); return o.join("\n"); },
      cash: function (v) { var c = num(v.cash), r = num(v.rev), g = num(v.costs); if (!(c >= 0) || !(r >= 0) || !(g >= 0)) return ""; var n = g - r; return n <= 0 ? "Cash-flow positive: you keep " + money(-n) + " a month." : "You lose " + money(n) + " a month. Cash lasts about " + (c / n).toFixed(1) + " months (" + Math.floor(c / n * 4.33) + " weeks)."; }
    }
  };

  var css = ".bz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin:10px 0 4px}" +
    ".bz-grid button{text-align:left;font:inherit;background:var(--cream);border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer;min-height:64px;color:var(--ink)}" +
    ".bz-grid button:hover{border-color:var(--orange)}.bz-grid b{display:block;font-size:15px}.bz-grid small{display:block;color:var(--muted);font-size:13px;line-height:1.35;margin-top:2px}" +
    ".bz-form textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--cream);min-height:84px;resize:vertical}" +
    ".bz-form .req::after{content:' *';color:var(--orange)}.bz-calc{white-space:pre-line;background:var(--cream);border:1px dashed var(--orange);border-radius:12px;padding:10px 12px;margin:12px 0 0;font-size:15px}" +
    ".bz-calc b{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--orange);margin:0 0 4px}.bz-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.bz-row .btn{margin:0}" +
    ".bz-back{background:none;border:0;font:inherit;font-weight:600;color:var(--orange);cursor:pointer;padding:8px 0;min-height:44px}.bz-msg{color:#B3261E;font-size:14px}";

  var box, cur = null;
  function grid() {
    cur = null;
    box.querySelector(".bz-body").innerHTML = '<p style="margin:6px 0 0;color:var(--muted);font-size:14px">' + esc(T.lead) + '</p><div class="bz-grid">' +
      T.pb.map(function (p, i) { return '<button type="button" data-i="' + i + '"><b>' + esc(p.name) + "</b><small>" + esc(p.lead) + "</small></button>"; }).join("") + "</div>";
  }
  function form(i) {
    var p = T.pb[i], last = (load()[p.id]) || {}; cur = i;
    var h = '<button type="button" class="bz-back" data-a="back">‹ ' + esc(T.back) + '</button><form class="bz-form" novalidate><h3 style="margin:0 0 4px;font:700 18px Sora,Inter,sans-serif">' + esc(p.name) + "</h3>";
    p.f.forEach(function (f) {
      var id = "bz_" + p.id + "_" + f[0], v = esc(last[f[0]] || "");
      h += '<label for="' + id + '"' + (f[3] ? ' class="req"' : "") + ">" + esc(f[1]) + "</label>" + (f[4] === "t"
        ? '<textarea id="' + id + '" data-k="' + f[0] + '" maxlength="2500" placeholder="' + esc(f[2]) + '">' + v + "</textarea>"
        : '<input id="' + id + '" data-k="' + f[0] + '" maxlength="200" placeholder="' + esc(f[2]) + '"' + (f[4] === "n" ? ' inputmode="decimal"' : "") + ' value="' + v + '">');
    });
    h += '<div class="bz-calc" id="bzCalc" aria-live="polite" hidden></div><div class="bz-row"><button type="submit" class="btn">' + esc(T.run) + '</button><span class="bz-msg" id="bzMsg" role="status"></span></div></form>';
    box.querySelector(".bz-body").innerHTML = h; calc();
    var first = box.querySelector(".bz-form [data-k]"); if (first) first.focus();
  }
  function vals() { var v = {}; [].forEach.call(box.querySelectorAll(".bz-form [data-k]"), function (el) { v[el.getAttribute("data-k")] = el.value.trim(); }); return v; }
  function calc() {
    if (cur == null) return ""; var p = T.pb[cur], fn = T.calc[p.id], el = $("bzCalc"); if (!fn || !el) return "";
    var out = fn(vals()); el.hidden = !out; el.innerHTML = out ? "<b>" + esc(T.numbers) + "</b>" + esc(out) : ""; return out;
  }
  function run() {
    var p = T.pb[cur], v = vals(), miss = p.f.filter(function (f) { return f[3] && !v[f[0]]; });
    if (miss.length) { $("bzMsg").textContent = T.need; var m = box.querySelector('[data-k="' + miss[0][0] + '"]'); if (m) m.focus(); return; }
    var all = load(); all[p.id] = v; save(all);
    var lines = p.f.filter(function (f) { return v[f[0]]; }).map(function (f) { return f[1].replace(/\s*\(\$\)|\s*\(.*?\)$/g, "") + ": " + v[f[0]]; });
    var c = calc(), text = p.name + "\n\n" + lines.join("\n") + (c ? "\n\n" + T.numbers + ":\n" + c : "") + "\n\n" + T.ask + " " + p.q;
    if (location.hash !== "#ovel") location.hash = "#ovel";
    setTimeout(function () { var i = $("chatIn"), s = $("chatSend"); if (!i || !s) return; i.value = text.slice(0, 4900); i.dispatchEvent(new Event("input", { bubbles: true })); s.click(); }, 120);
  }
  function mount() {
    var anchor = $("clientsMount"); if (!anchor || $("bizPlays")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    box = document.createElement("details"); box.className = "practice"; box.id = "bizPlays";
    box.innerHTML = "<summary>" + esc(T.title) + '</summary><div class="bz-body"></div>';
    anchor.parentNode.insertBefore(box, anchor); grid();
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i],[data-a]"); if (!b || !box.contains(b)) return;
      if (b.hasAttribute("data-i")) form(+b.getAttribute("data-i")); else if (b.getAttribute("data-a") === "back") { grid(); box.querySelector("summary").focus(); }
    });
    box.addEventListener("input", function () { var m = $("bzMsg"); if (m) m.textContent = ""; calc(); });
    box.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur != null) { e.preventDefault(); grid(); box.querySelector("summary").focus(); } });
  }
  window.OvelBiz = { open: function (id) { mount(); if (!box) return false; var i = -1; T.pb.forEach(function (p, j) { if (p.id === id) i = j; }); if (i < 0) return false; box.open = true; form(i); return true; }, plays: function () { return T.pb.map(function (p) { return p.id; }); }, calc: T.calc };
  function deep() {
    var q = ""; try { q = new URLSearchParams(location.search).get("play") || ""; } catch (e) {}
    if (q && window.OvelBiz.open(q)) setTimeout(function () { if (box) box.scrollIntoView({ block: "start" }); }, 300);
  }
  function boot() { mount(); deep(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
