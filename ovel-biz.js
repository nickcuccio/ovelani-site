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
  function money(n) { return (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString(es ? "es-US" : "en-US", (n % 1 && Math.abs(n) < 100) ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); }
  function pct(n) { return (n * 100).toFixed(1).replace(/\.0$/, "") + "%"; }

  var T = es ? {
    title: "Dirige el Negocio", lead: "Jugadas listas para el día a día. Llena lo que sepas y Ovel hace el resto con los datos de tu cuenta.",
    run: "Pedírselo a Ovel", back: "Volver", numbers: "Tus números", need: "Llena los campos marcados.", ind: "Por industria", groups: { re: "Bienes raíces", food: "Restaurantes", health: "Administración de salud" }, phi: "Solo administración. No escribas nombres de pacientes ni datos de salud.", ask: "Lo que quiero de Ovel:",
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
        q: "Haz una matriz de decisión con criterios ponderados y puntaje por opción, los riesgos de cada una, si es una puerta de dos vías (se puede revertir) y tu recomendación con el primer paso." },
      { id: "listing", g: "re", name: "Escribir un anuncio", lead: "Texto del anuncio, publicaciones y correo de open house.", f: [["kind", "Tipo de propiedad y zona", "ej. casa de 3 recámaras en Hasbrouck Heights", 1], ["facts", "Recámaras, baños, tamaño, precio", "ej. 3 rec, 2 baños, 1,850 pies², $649,000", 0], ["best", "Lo mejor de la propiedad", "ej. cocina nueva, patio grande, cerca del tren", 1, "t"]],
        q: "Escribe la descripción del anuncio (unas 150 palabras), una versión corta para el MLS, 3 textos para redes y un correo de invitación al open house. Sigue las reglas de vivienda justa: describe la casa, nunca a quién debería vivir ahí." },
      { id: "rental", g: "re", name: "Revisar una renta", lead: "Tasa de capitalización, hipoteca y flujo de caja.", f: [["price", "Precio de compra ($)", "ej. 420,000", 1, "n"], ["down", "Enganche (%)", "ej. 25", 1, "n"], ["rate", "Tasa de la hipoteca (%)", "ej. 7", 1, "n"], ["rent", "Renta al mes ($)", "ej. 3,400", 1, "n"], ["costs", "Impuestos, seguro, HOA y reparaciones al mes ($)", "ej. 1,100", 1, "n"]],
        q: "Revisa esta renta con estos números. Dime si el trato funciona, qué renta o precio lo haría funcionar, los riesgos que no veo y qué preguntar antes de ofertar. No es asesoría financiera: muestra tus cuentas." },
      { id: "menu", g: "food", name: "Ponerle precio a un platillo", lead: "Costo de comida %, precio correcto y ganancia a la semana.", f: [["dish", "El platillo", "ej. pollo a la parmesana", 1], ["cost", "Costo de ingredientes por plato ($)", "ej. 5.80", 1, "n"], ["price", "Precio en el menú ($)", "ej. 19", 1, "n"], ["target", "Costo de comida meta (%)", "ej. 30", 0, "n"], ["plates", "Platos vendidos a la semana", "ej. 120", 0, "n"]],
        q: "Revisa este precio. Dime si el costo de comida es sano, el precio que pondrías y por qué, cómo bajar el costo por plato sin que el cliente lo note, y cómo describirlo en el menú para que se venda." },
      { id: "labor", g: "food", name: "Personal y horarios", lead: "Costo laboral %, ventas por hora y un mejor horario.", f: [["sales", "Ventas a la semana ($)", "ej. 28,000", 1, "n"], ["hours", "Horas del personal a la semana", "ej. 420", 1, "n"], ["wage", "Pago promedio por hora, con impuestos ($)", "ej. 19", 1, "n"], ["busy", "Horas pico y horas flojas", "ej. viernes y sábado en la cena lleno, lunes y martes al mediodía vacío", 0, "t"]],
        q: "Revisa mi costo laboral con estos números. Dime si es sano para un restaurante, dónde mover o recortar turnos, un horario semanal de ejemplo por turno y 3 cambios para probar la próxima semana." },
      { id: "noshow", g: "health", name: "Menos citas perdidas", lead: "Lo que cuestan las faltas y un plan de recordatorios.", f: [["appts", "Citas a la semana", "ej. 180", 1, "n"], ["miss", "Faltas a la semana", "ej. 14", 1, "n"], ["value", "Valor promedio de la consulta ($)", "ej. 120", 1, "n"], ["now", "Cómo recuerdan las citas hoy", "ej. una llamada el día anterior", 0, "t"]],
        q: "Dame un plan para reducir las citas perdidas: calendario de recordatorios (texto, correo, llamada), mensajes listos sin ningún dato de salud, una política de cancelación justa y una lista de espera para llenar huecos. Solo administración." },
      { id: "desk", g: "health", name: "Guiones de recepción", lead: "Guiones y correos para las preguntas de todos los días.", f: [["topic", "La situación", "ej. pacientes nuevos, preguntas de seguro, cobros", 1], ["notes", "Cómo lo maneja tu oficina", "ej. aceptamos la mayoría de planes PPO, el pago es en la cita", 0, "t"]],
        q: "Escribe guiones de recepción para teléfono, plantillas cortas de correo y texto, y una lista de revisión para esta situación. Solo citas, cobros y datos de la oficina: sin consejos médicos y sin información de salud de pacientes." }
    ],
    calc: {
      price: function (v) { var c = num(v.cost), p = num(v.price), f = num(v.fixed), u = num(v.units); if (!(c >= 0) || !(p > 0)) return ""; var m = p - c, o = ["Margen por venta: " + money(m) + " (" + pct(m / p) + " del precio)", "Recargo sobre el costo: " + (c > 0 ? pct(m / c) : "—")]; if (f > 0 && m > 0) o.push("Punto de equilibrio: " + Math.ceil(f / m).toLocaleString() + " ventas al mes"); if (f >= 0 && u > 0) o.push("Ganancia al mes con " + u.toLocaleString() + " ventas: " + money(u * m - (f || 0))); return o.join("\n"); },
      rental: function (v) { var P = num(v.price), d = num(v.down) / 100, r = num(v.rate) / 1200, R = num(v.rent), C = num(v.costs); if (!(P > 0) || !(d >= 0 && d <= 1) || !(r >= 0) || !(R >= 0) || !(C >= 0)) return ""; var L = P * (1 - d), pay = L <= 0 ? 0 : r > 0 ? L * r / (1 - Math.pow(1 + r, -360)) : L / 360, noi = R - C, cf = noi - pay, o = ["Ingreso neto al mes (antes de hipoteca): " + money(noi), "Tasa de capitalización: " + pct(noi * 12 / P), "Pago de hipoteca (30 años): " + money(pay), "Flujo de caja al mes: " + money(cf)]; if (d > 0) o.push("Retorno sobre tu efectivo: " + pct(cf * 12 / (P * d))); return o.join("\n"); },
      menu: function (v) { var c = num(v.cost), p = num(v.price), t = num(v.target) / 100, n = num(v.plates); if (!(c >= 0) || !(p > 0)) return ""; var o = ["Costo de comida: " + pct(c / p) + " del precio", "Ganancia bruta por plato: " + money(p - c)]; if (t > 0 && t < 1) o.push("Precio para llegar a " + pct(t) + ": " + money(c / t)); if (n > 0) o.push("Ganancia bruta a la semana con " + n.toLocaleString() + " platos: " + money((p - c) * n)); return o.join("\n"); },
      labor: function (v) { var s = num(v.sales), h = num(v.hours), w = num(v.wage); if (!(s > 0) || !(h > 0) || !(w >= 0)) return ""; var L = h * w; return ["Costo laboral: " + money(L) + " a la semana (" + pct(L / s) + " de las ventas)", "Ventas por hora de trabajo: " + money(s / h)].join("\n"); },
      noshow: function (v) { var a = num(v.appts), m = num(v.miss), x = num(v.value); if (!(a > 0) || !(m >= 0) || !(x >= 0)) return ""; var w = m * x; return ["Tasa de faltas: " + pct(m / a), "Ingreso perdido: " + money(w) + " a la semana, " + money(w * 4.33) + " al mes, " + money(w * 52) + " al año"].join("\n"); },
      cash: function (v) { var c = num(v.cash), r = num(v.rev), g = num(v.costs); if (!(c >= 0) || !(r >= 0) || !(g >= 0)) return ""; var n = g - r; return n <= 0 ? "Flujo de caja positivo: ganas " + money(-n) + " al mes." : "Pierdes " + money(n) + " al mes. El efectivo dura unos " + (c / n).toFixed(1) + " meses (" + Math.floor(c / n * 4.33) + " semanas)."; }
    }
  } : {
    title: "Run the Business", lead: "Ready-made plays for the everyday work. Fill in what you know and Ovel does the rest, using your account's details.",
    run: "Ask Ovel", back: "Back", numbers: "Your numbers", need: "Fill in the marked fields.", ind: "By industry", groups: { re: "Real estate", food: "Restaurants", health: "Healthcare admin" }, phi: "Admin only. Don't enter patient names or health details.", ask: "What I want from Ovel:",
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
        q: "Make a decision matrix with weighted criteria and a score per option, the risks of each, whether it's a two-way door (easy to undo), and your pick with the first step." },
      { id: "listing", g: "re", name: "Write a listing", lead: "Listing copy, posts and an open-house email.", f: [["kind", "Property type and area", "e.g. 3-bed colonial in Hasbrouck Heights", 1], ["facts", "Beds, baths, size, price", "e.g. 3 bd, 2 ba, 1,850 sq ft, $649,000", 0], ["best", "Best features", "e.g. new kitchen, big backyard, near the train", 1, "t"]],
        q: "Write a listing description (about 150 words), a short version for the MLS remarks, 3 social captions and an open-house invite email. Follow fair housing rules: describe the home, never who should live there." },
      { id: "rental", g: "re", name: "Check a rental deal", lead: "Cap rate, mortgage and cash flow.", f: [["price", "Purchase price ($)", "e.g. 420,000", 1, "n"], ["down", "Down payment (%)", "e.g. 25", 1, "n"], ["rate", "Mortgage rate (%)", "e.g. 7", 1, "n"], ["rent", "Rent a month ($)", "e.g. 3,400", 1, "n"], ["costs", "Taxes, insurance, HOA and repairs a month ($)", "e.g. 1,100", 1, "n"]],
        q: "Check this rental with these numbers. Tell me if the deal works, what rent or price would make it work, the risks I'm not seeing, and questions to ask before an offer. Not financial advice: show your math." },
      { id: "menu", g: "food", name: "Price a menu item", lead: "Food cost %, the right price and profit a week.", f: [["dish", "The dish", "e.g. chicken parm dinner", 1], ["cost", "Ingredient cost per plate ($)", "e.g. 5.80", 1, "n"], ["price", "Menu price ($)", "e.g. 19", 1, "n"], ["target", "Target food cost (%)", "e.g. 30", 0, "n"], ["plates", "Plates sold a week", "e.g. 120", 0, "n"]],
        q: "Check this menu price. Tell me if the food cost is healthy, the price you'd set and why, ways to cut plate cost without guests noticing, and how to describe it on the menu so it sells." },
      { id: "labor", g: "food", name: "Labor and schedule", lead: "Labor %, sales per hour and a better schedule.", f: [["sales", "Sales a week ($)", "e.g. 28,000", 1, "n"], ["hours", "Staff hours a week", "e.g. 420", 1, "n"], ["wage", "Average pay an hour, with taxes ($)", "e.g. 19", 1, "n"], ["busy", "Busy and slow times", "e.g. Fri-Sat dinner slammed, Mon-Tue lunch dead", 0, "t"]],
        q: "Check my labor with these numbers. Tell me if labor cost is healthy for a restaurant, where to move or cut shifts, a sample weekly schedule by daypart, and 3 changes to try next week." },
      { id: "noshow", g: "health", name: "Cut no-shows", lead: "What no-shows cost and a reminder plan.", f: [["appts", "Appointments a week", "e.g. 180", 1, "n"], ["miss", "No-shows a week", "e.g. 14", 1, "n"], ["value", "Average visit value ($)", "e.g. 120", 1, "n"], ["now", "How you remind people today", "e.g. one phone call the day before", 0, "t"]],
        q: "Give me a plan to cut no-shows: a reminder schedule (text, email, call), ready-to-use reminder messages with no health details in them, a fair cancellation policy, and a waitlist to fill open slots. Admin only." },
      { id: "desk", g: "health", name: "Front desk scripts", lead: "Scripts and emails for the questions you get daily.", f: [["topic", "The situation", "e.g. new patient intake, insurance questions, billing", 1], ["notes", "How your office handles it", "e.g. we take most PPO plans, payment due at visit", 0, "t"]],
        q: "Write front desk phone scripts, short email and text templates, and a checklist for this situation. Keep it to scheduling, billing and office details: no medical advice and no patient health information." }
    ],
    calc: {
      price: function (v) { var c = num(v.cost), p = num(v.price), f = num(v.fixed), u = num(v.units); if (!(c >= 0) || !(p > 0)) return ""; var m = p - c, o = ["Margin per sale: " + money(m) + " (" + pct(m / p) + " of price)", "Markup on cost: " + (c > 0 ? pct(m / c) : "—")]; if (f > 0 && m > 0) o.push("Break-even: " + Math.ceil(f / m).toLocaleString() + " sales a month"); if (f >= 0 && u > 0) o.push("Profit a month at " + u.toLocaleString() + " sales: " + money(u * m - (f || 0))); return o.join("\n"); },
      rental: function (v) { var P = num(v.price), d = num(v.down) / 100, r = num(v.rate) / 1200, R = num(v.rent), C = num(v.costs); if (!(P > 0) || !(d >= 0 && d <= 1) || !(r >= 0) || !(R >= 0) || !(C >= 0)) return ""; var L = P * (1 - d), pay = L <= 0 ? 0 : r > 0 ? L * r / (1 - Math.pow(1 + r, -360)) : L / 360, noi = R - C, cf = noi - pay, o = ["Net income a month (before mortgage): " + money(noi), "Cap rate: " + pct(noi * 12 / P), "Mortgage payment (30 years): " + money(pay), "Cash flow a month: " + money(cf)]; if (d > 0) o.push("Cash-on-cash return: " + pct(cf * 12 / (P * d))); return o.join("\n"); },
      menu: function (v) { var c = num(v.cost), p = num(v.price), t = num(v.target) / 100, n = num(v.plates); if (!(c >= 0) || !(p > 0)) return ""; var o = ["Food cost: " + pct(c / p) + " of price", "Gross profit per plate: " + money(p - c)]; if (t > 0 && t < 1) o.push("Price to hit " + pct(t) + ": " + money(c / t)); if (n > 0) o.push("Gross profit a week at " + n.toLocaleString() + " plates: " + money((p - c) * n)); return o.join("\n"); },
      labor: function (v) { var s = num(v.sales), h = num(v.hours), w = num(v.wage); if (!(s > 0) || !(h > 0) || !(w >= 0)) return ""; var L = h * w; return ["Labor cost: " + money(L) + " a week (" + pct(L / s) + " of sales)", "Sales per labor hour: " + money(s / h)].join("\n"); },
      noshow: function (v) { var a = num(v.appts), m = num(v.miss), x = num(v.value); if (!(a > 0) || !(m >= 0) || !(x >= 0)) return ""; var w = m * x; return ["No-show rate: " + pct(m / a), "Lost revenue: " + money(w) + " a week, " + money(w * 4.33) + " a month, " + money(w * 52) + " a year"].join("\n"); },
      cash: function (v) { var c = num(v.cash), r = num(v.rev), g = num(v.costs); if (!(c >= 0) || !(r >= 0) || !(g >= 0)) return ""; var n = g - r; return n <= 0 ? "Cash-flow positive: you keep " + money(-n) + " a month." : "You lose " + money(n) + " a month. Cash lasts about " + (c / n).toFixed(1) + " months (" + Math.floor(c / n * 4.33) + " weeks)."; }
    }
  };

  var css = ".bz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin:10px 0 4px}" +
    ".bz-grid button{text-align:left;font:inherit;background:var(--cream);border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer;min-height:64px;color:var(--ink)}" +
    ".bz-grid button:hover{border-color:var(--orange)}.bz-grid b{display:block;font-size:15px}.bz-grid small{display:block;color:var(--muted);font-size:13px;line-height:1.35;margin-top:2px}" +
    ".bz-form textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--cream);min-height:84px;resize:vertical}" +
    ".bz-form .req::after{content:' *';color:var(--orange)}.bz-calc{white-space:pre-line;background:var(--cream);border:1px dashed var(--orange);border-radius:12px;padding:10px 12px;margin:12px 0 0;font-size:15px}" +
    ".bz-calc b{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--orange);margin:0 0 4px}.bz-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.bz-row .btn{margin:0}" +
    ".bz-back{background:none;border:0;font:inherit;font-weight:600;color:var(--orange);cursor:pointer;padding:8px 0;min-height:44px}.bz-msg{color:#B3261E;font-size:14px}" +
    ".bz-ind{margin:18px 0 4px;font:700 13px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--orange)}.bz-g{margin:10px 0 0}.bz-g>b{font-size:15px}.bz-phi{display:block;color:var(--muted);font-size:13px;margin:4px 0 0}";

  var box, cur = null;
  function grid() {
    cur = null;
    function btn(p, i) { return '<button type="button" data-i="' + i + '"><b>' + esc(p.name) + "</b><small>" + esc(p.lead) + "</small></button>"; }
    var h = '<p style="margin:6px 0 0;color:var(--muted);font-size:14px">' + esc(T.lead) + '</p><div class="bz-grid">' +
      T.pb.map(function (p, i) { return p.g ? "" : btn(p, i); }).join("") + '</div><h4 class="bz-ind">' + esc(T.ind) + "</h4>";
    Object.keys(T.groups).forEach(function (g) {
      h += '<div class="bz-g" id="bz-' + g + '"><b>' + esc(T.groups[g]) + "</b>" + (g === "health" ? '<small class="bz-phi">' + esc(T.phi) + "</small>" : "") + '<div class="bz-grid">' + T.pb.map(function (p, i) { return p.g === g ? btn(p, i) : ""; }).join("") + "</div></div>";
    });
    box.querySelector(".bz-body").innerHTML = h;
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
    if (p.g === "health") h += '<p class="bz-phi">' + esc(T.phi) + "</p>";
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
