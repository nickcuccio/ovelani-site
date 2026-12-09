/* Ovel app: Scheduled tab. The user sets Ovel tasks to run daily, on weekdays, weekly or monthly.
   Ovel runs a due task when the app is open on this device (no server-side cron, so no hidden AI costs)
   and keeps the results here. Schedules sync in "ovel-sched"; results stay on this device in "ovs-runs". */
(function () {
  "use strict";
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev", K = "ovel-sched", KR = "ovs-runs", KU = "ovs-unread";
  var T = es ? {
    add: "Nueva tarea programada", name: "Nombre", what: "¿Qué debe hacer Ovel?", whatPh: "Ej.: Revisa mis clientes y dime a quién debo darle seguimiento hoy, con un borrador corto para cada uno.",
    freq: "Frecuencia", fr: [["daily", "Todos los días"], ["weekdays", "De lunes a viernes"], ["weekly", "Cada semana"], ["monthly", "Cada mes"]],
    day: "Día", days: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], dom: "Día del mes", time: "Hora", slack: "Enviar el resultado a Slack",
    save: "Guardar", cancel: "Cancelar", edit: "Editar", del: "Borrar", delq: "¿Borrar esta tarea programada?", run: "Ejecutar ahora", on: "Activa", off: "En pausa",
    next: "Próxima", last: "Última", never: "Aún no", running: "Ovel está trabajando…", results: "Resultados recientes", none: "Aún no hay resultados. Tus tareas aparecen aquí cuando Ovel las ejecuta.",
    empty: "Aún no tienes tareas programadas. Empieza con una de estas:", copy: "Copiar", copied: "¡Copiado!", show: "Ver", hide: "Ocultar", clear: "Borrar resultados",
    signin: "Inicia sesión para que Ovel ejecute tus tareas.", limit: "Llegaste al límite de hoy. Ovel lo intentará mañana.", fail: "Ovel no pudo ejecutar esta tarea. Lo intentará de nuevo.",
    note: "Ovel ejecuta las tareas pendientes cuando abres la app en este dispositivo y guarda aquí los resultados.", at: "a las",
    presets: [
      ["Planear mi semana", "weekly", 1, 8, "Planea mi semana: con mis clientes, pendientes y fechas, dame las 5 cosas más importantes en orden, a quién contactar y qué preparar."],
      ["Seguimientos de hoy", "weekdays", 1, 9, "Revisa mis clientes y prospectos y dime a quién debo darle seguimiento hoy y por qué, con un mensaje corto listo para enviar a cada uno."],
      ["Reportes del viernes", "weekly", 5, 14, "Para cada cliente activo, escribe un reporte semanal breve listo para enviar: avances, próximos pasos y lo que necesito de ellos."],
      ["Cierre del mes", "monthly", 1, 9, "Revisa facturas pendientes, horas sin facturar e igualas. Dime qué cobrar, a quién facturar y escribe recordatorios de pago amables."]
    ]
  } : {
    add: "New scheduled task", name: "Name", what: "What should Ovel do?", whatPh: "e.g. Check my clients and tell me who to follow up with today, with a short draft for each one.",
    freq: "How often", fr: [["daily", "Every day"], ["weekdays", "Weekdays"], ["weekly", "Every week"], ["monthly", "Every month"]],
    day: "Day", days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], dom: "Day of month", time: "Time", slack: "Send the result to Slack",
    save: "Save", cancel: "Cancel", edit: "Edit", del: "Delete", delq: "Delete this scheduled task?", run: "Run now", on: "On", off: "Paused",
    next: "Next", last: "Last", never: "Not yet", running: "Ovel is working…", results: "Recent results", none: "No results yet. Your tasks show up here when Ovel runs them.",
    empty: "No scheduled tasks yet. Start with one of these:", copy: "Copy", copied: "Copied!", show: "View", hide: "Hide", clear: "Clear results",
    signin: "Sign in so Ovel can run your tasks.", limit: "You've hit today's limit. Ovel will try again tomorrow.", fail: "Ovel couldn't run this task. It will try again.",
    note: "Ovel runs due tasks when you open the app on this device and keeps the results here.", at: "at",
    presets: [
      ["Plan my week", "weekly", 1, 8, "Plan my week: using my clients, open items and dates, give me the 5 most important things in order, who to contact and what to prepare."],
      ["Today's follow-ups", "weekdays", 1, 9, "Check my clients and prospects and tell me who to follow up with today and why, with a short message ready to send to each."],
      ["Friday client updates", "weekly", 5, 14, "For each active client, write a short weekly update ready to send: progress, next steps and anything I need from them."],
      ["Month-end close", "monthly", 1, 9, "Check unpaid invoices, unbilled hours and retainers. Tell me what to collect and who to bill, and write polite payment reminders."]
    ]
  };
  var css = "#schedApp .sc-note{color:#6B5F55;font-size:13.5px;margin:0 0 12px}#schedApp .sc-card{background:#FFFDF9;border:1px solid #E0D2BA;border-radius:18px;padding:14px 16px;margin:0 0 12px}#schedApp .sc-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;flex-wrap:wrap}#schedApp .sc-top b{font-family:Sora,Inter,sans-serif;font-size:16px}#schedApp .sc-meta{color:#6B5F55;font-size:13px;margin:4px 0}#schedApp .sc-pill{font:600 12px Inter,sans-serif;border-radius:999px;padding:3px 10px;border:1px solid #E0D2BA;background:#F6EFE3;cursor:pointer;color:#1F1A17;min-height:28px}#schedApp .sc-pill.on{background:#E6F4EA;border-color:#BFE3C9;color:#1F7A3A}#schedApp .sc-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#schedApp button.b{font:600 13px Inter,sans-serif;border:1px solid #E0D2BA;background:#FFFDF9;border-radius:999px;padding:7px 14px;cursor:pointer;color:#1F1A17;min-height:36px}#schedApp button.b.pri{background:#1F1A17;color:#F6EFE3;border-color:#1F1A17}#schedApp .sc-pre{display:grid;gap:8px;margin:8px 0 14px}#schedApp .sc-pre button{text-align:left;font:14px Inter,sans-serif;border:1px dashed #E0D2BA;background:#FFFDF9;border-radius:14px;padding:10px 14px;cursor:pointer;color:#1F1A17}#schedApp .sc-pre small{display:block;color:#6B5F55;font-size:12.5px}#schedApp form{display:grid;gap:8px}#schedApp label{font:600 13px Inter,sans-serif;color:#3A322C}#schedApp input,#schedApp select,#schedApp textarea{font:15px Inter,sans-serif;border:1px solid #E0D2BA;border-radius:12px;padding:9px 12px;background:#FFFDF9;color:#1F1A17;width:100%;box-sizing:border-box}#schedApp textarea{min-height:90px;resize:vertical}#schedApp .sc-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}#schedApp .sc-out{white-space:pre-wrap;background:#F6EFE3;border-radius:12px;padding:10px 12px;font-size:14px;margin-top:8px;max-height:420px;overflow:auto}#schedApp .sc-err{color:#B42318}#schedApp .sc-h{font:700 13px Inter,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:#B8470C;margin:18px 0 8px}#schedApp .sc-chk{display:flex;gap:8px;align-items:center;font-weight:500}#schedApp .sc-chk input{width:auto}@media(max-width:420px){#schedApp .sc-row{grid-template-columns:1fr 1fr}}";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v, sync) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} if (sync && window.OvelAuth && OvelAuth.push) try { OvelAuth.push(); } catch (e) {} }
  function list() { var l = jget(K, []); return Array.isArray(l) ? l : []; }
  function save(l) { jset(K, l, true); }
  function runs() { var r = jget(KR, []); return Array.isArray(r) ? r : []; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  // A slot is the planned run time on a given day. Due = the latest past slot is newer than the last run.
  function fits(s, d) {
    var w = d.getDay();
    if (s.freq === "weekdays") return w > 0 && w < 6;
    if (s.freq === "weekly") return w === +s.dow;
    if (s.freq === "monthly") return d.getDate() === Math.min(+s.dom || 1, 28);
    return true;
  }
  function slotOn(s, d) { var x = new Date(d); x.setHours(+s.hour || 0, 0, 0, 0); return x; }
  function prevSlot(s, now) { for (var i = 0; i < 40; i++) { var d = new Date(now); d.setDate(d.getDate() - i); if (!fits(s, d)) continue; var x = slotOn(s, d); if (x <= now) return x; } return null; }
  function nextSlot(s, now) { for (var i = 0; i < 40; i++) { var d = new Date(now); d.setDate(d.getDate() + i); if (!fits(s, d)) continue; var x = slotOn(s, d); if (x > now) return x; } return null; }
  function due(s, now) { if (!s.on) return null; var p = prevSlot(s, now); if (!p) return null; var since = Math.max(Date.parse(s.last || 0) || 0, Date.parse(s.made || 0) || 0); return p.getTime() > since ? p : null; }
  function when(d) { return d ? d.toLocaleString(es ? "es" : "en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : T.never; }
  function freqText(s) {
    var f = T.fr.filter(function (x) { return x[0] === s.freq; })[0], h = new Date(2000, 0, 1, +s.hour || 0).toLocaleTimeString(es ? "es" : "en-US", { hour: "numeric", minute: "2-digit" });
    return (f ? f[1] : "") + (s.freq === "weekly" ? " · " + T.days[+s.dow] : s.freq === "monthly" ? " · " + T.dom.toLowerCase() + " " + (+s.dom || 1) : "") + " " + T.at + " " + h;
  }

  var busy = {}, open = {}, editing = null, msg = {};
  function soft() { if (!editing) draw(); }
  function runOne(s) {
    var ses = (window.OvelAuth && OvelAuth.session && OvelAuth.session()) || "";
    if (!ses) { msg[s.id] = T.signin; soft(); return Promise.resolve(false); }
    busy[s.id] = 1; msg[s.id] = ""; soft();
    var today = new Date().toLocaleDateString(es ? "es" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    var content = s.prompt + "\n\n(" + (es ? "Tarea programada de Ovel, " : "Scheduled Ovel task, ") + today + ".)";
    return fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "chat", session: ses, page: location.pathname + "#sched", title: "Ovelani App", profile: window.OvelAcct && OvelAcct.profile ? OvelAcct.profile() : "", messages: [{ role: "user", content: content.slice(0, 5500) }] }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw r.status; return j; }); })
      .then(function (j) {
        var text = String(j.text || "").trim(); if (!text) throw 0;
        var l = list(), x = l.filter(function (y) { return y.id === s.id; })[0]; if (x) { x.last = new Date().toISOString(); save(l); }
        var r = runs(); r.unshift({ sid: s.id, name: s.name, at: new Date().toISOString(), text: text.slice(0, 6000) }); jset(KR, r.slice(0, 30));
        jset(KU, (+jget(KU, 0) || 0) + 1); open["r0"] = 1;
        if (s.slack && window.OvelConnect && OvelConnect.slack) OvelConnect.slack("*" + s.name + "*\n" + text);
        delete busy[s.id]; badge(); soft(); return true;
      })
      .catch(function (st) { delete busy[s.id]; msg[s.id] = st === 401 ? T.signin : st === 429 ? T.limit : T.fail; soft(); return false; });
  }
  var sweeping = false;
  function sweep() {
    if (sweeping) return; var now = new Date(), q = list().filter(function (s) { return due(s, now) && !busy[s.id]; }).slice(0, 3);
    if (!q.length || !(window.OvelAuth && OvelAuth.session && OvelAuth.session())) return;
    sweeping = true;
    q.reduce(function (p, s) { return p.then(function (ok) { return ok === false ? false : runOne(s); }); }, Promise.resolve(true)).then(function () { sweeping = false; });
  }
  function badge() {
    var a = document.querySelector('nav.tabs a[data-v="sched"]'); if (!a) return;
    var n = +jget(KU, 0) || 0, b = a.querySelector(".sc-dot");
    if (n && location.hash !== "#sched") { if (!b) { b = document.createElement("span"); b.className = "sc-dot"; b.style.cssText = "position:absolute;top:4px;margin-left:18px;min-width:16px;height:16px;border-radius:8px;background:#E8651A;color:#fff;font:700 10px/16px Inter,sans-serif;text-align:center;padding:0 4px"; a.style.position = "relative"; a.appendChild(b); } b.textContent = n > 9 ? "9+" : n; }
    else if (b) b.remove();
    if (location.hash === "#sched" && n) jset(KU, 0);
  }

  function form(s) {
    s = s || { name: "", prompt: "", freq: "weekdays", dow: 1, dom: 1, hour: 9, on: 1 };
    var hasSlack = false; try { hasSlack = !!localStorage.getItem("ovc-slack"); } catch (e) {}
    var hours = ""; for (var h = 5; h <= 22; h++) hours += '<option value="' + h + '"' + (+s.hour === h ? " selected" : "") + ">" + new Date(2000, 0, 1, h).toLocaleTimeString(es ? "es" : "en-US", { hour: "numeric", minute: "2-digit" }) + "</option>";
    return '<form class="sc-card" id="scForm"><label for="scN">' + T.name + '</label><input id="scN" maxlength="80" required value="' + esc(s.name) + '"><label for="scP">' + T.what + '</label><textarea id="scP" maxlength="2000" required placeholder="' + esc(T.whatPh) + '">' + esc(s.prompt) + "</textarea>" +
      '<div class="sc-row"><div><label for="scF">' + T.freq + '</label><select id="scF">' + T.fr.map(function (f) { return '<option value="' + f[0] + '"' + (s.freq === f[0] ? " selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select></div>" +
      '<div id="scDw"><label for="scD">' + T.day + '</label><select id="scD">' + T.days.map(function (d, i) { return '<option value="' + i + '"' + (+s.dow === i ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></div>" +
      '<div id="scMw"><label for="scM">' + T.dom + '</label><input id="scM" type="number" min="1" max="28" value="' + (+s.dom || 1) + '"></div>' +
      '<div><label for="scH">' + T.time + '</label><select id="scH">' + hours + "</select></div></div>" +
      (hasSlack ? '<label class="sc-chk"><input type="checkbox" id="scS"' + (s.slack ? " checked" : "") + "> " + T.slack + "</label>" : "") +
      '<div class="sc-btns"><button class="b pri" type="submit">' + T.save + '</button><button class="b" type="button" data-a="cancel">' + T.cancel + "</button></div></form>";
  }
  function syncFreq() { var f = $("scF"); if (!f) return; $("scDw").hidden = f.value !== "weekly"; $("scMw").hidden = f.value !== "monthly"; }

  function draw() {
    var root = $("schedApp"); if (!root) return;
    var l = list(), now = new Date(), r = runs(), html = '<p class="sc-note">' + T.note + "</p>";
    if (editing) html += form(editing === "new" ? null : l.filter(function (s) { return s.id === editing; })[0]);
    else html += '<p><button class="b pri" type="button" data-a="new">+ ' + T.add + "</button></p>";
    if (!l.length && !editing) html += '<p class="sc-note">' + T.empty + '</p><div class="sc-pre">' + T.presets.map(function (p, i) { return '<button type="button" data-a="preset" data-i="' + i + '"><b>' + esc(p[0]) + "</b><small>" + esc(freqText({ freq: p[1], dow: p[2], dom: 1, hour: p[3] })) + "</small></button>"; }).join("") + "</div>";
    l.forEach(function (s) {
      html += '<div class="sc-card" data-id="' + esc(s.id) + '"><div class="sc-top"><b>' + esc(s.name) + '</b><button type="button" class="sc-pill' + (s.on ? " on" : "") + '" data-a="toggle" aria-pressed="' + (s.on ? "true" : "false") + '">' + (s.on ? T.on : T.off) + "</button></div>" +
        '<div class="sc-meta">' + esc(freqText(s)) + "</div>" +
        '<div class="sc-meta">' + T.next + ": " + esc(s.on ? when(due(s, now) || nextSlot(s, now)) : "—") + " · " + T.last + ": " + esc(s.last ? when(new Date(s.last)) : T.never) + "</div>" +
        (busy[s.id] ? '<div class="sc-meta">' + T.running + "</div>" : "") + (msg[s.id] ? '<div class="sc-meta sc-err">' + esc(msg[s.id]) + "</div>" : "") +
        '<div class="sc-btns"><button class="b" type="button" data-a="run"' + (busy[s.id] ? " disabled" : "") + ">" + T.run + '</button><button class="b" type="button" data-a="edit">' + T.edit + '</button><button class="b" type="button" data-a="del">' + T.del + "</button></div></div>";
    });
    html += '<div class="sc-h">' + T.results + "</div>";
    if (!r.length) html += '<p class="sc-note">' + T.none + "</p>";
    r.slice(0, 12).forEach(function (x, i) {
      html += '<div class="sc-card"><div class="sc-top"><b>' + esc(x.name) + '</b><span class="sc-meta">' + esc(when(new Date(x.at))) + '</span></div><div class="sc-btns"><button class="b" type="button" data-a="show" data-i="' + i + '">' + (open["r" + i] ? T.hide : T.show) + '</button><button class="b" type="button" data-a="copy" data-i="' + i + '">' + T.copy + "</button></div>" + (open["r" + i] ? '<div class="sc-out">' + esc(x.text) + "</div>" : "") + "</div>";
    });
    if (r.length) html += '<p><button class="b" type="button" data-a="clear">' + T.clear + "</button></p>";
    root.innerHTML = html; syncFreq();
  }

  function mount() {
    var root = $("schedApp"); if (!root) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    root.addEventListener("change", function (e) { if (e.target.id === "scF") syncFreq(); });
    root.addEventListener("submit", function (e) {
      e.preventDefault(); var l = list(), s = editing === "new" ? null : l.filter(function (x) { return x.id === editing; })[0];
      var v = { name: $("scN").value.trim().slice(0, 80), prompt: $("scP").value.trim().slice(0, 2000), freq: $("scF").value, dow: +$("scD").value, dom: Math.max(1, Math.min(28, +$("scM").value || 1)), hour: +$("scH").value, slack: $("scS") && $("scS").checked ? 1 : 0 };
      if (!v.name || !v.prompt) return;
      if (s) Object.assign(s, v); else l.push(Object.assign({ id: uid(), on: 1, made: new Date().toISOString() }, v));
      save(l.slice(0, 20)); editing = null; draw();
    });
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), card = b.closest("[data-id]"), id = card && card.getAttribute("data-id"), l = list(), s = l.filter(function (x) { return x.id === id; })[0];
      if (a === "new") { editing = "new"; draw(); $("scN").focus(); }
      if (a === "cancel") { editing = null; draw(); }
      if (a === "preset") { var p = T.presets[+b.getAttribute("data-i")]; l.push({ id: uid(), name: p[0], freq: p[1], dow: p[2], dom: 1, hour: p[3], prompt: p[4], on: 1, made: new Date().toISOString() }); save(l); draw(); }
      if (a === "toggle" && s) { s.on = s.on ? 0 : 1; if (s.on) s.made = new Date().toISOString(); save(l); draw(); }
      if (a === "edit" && s) { editing = s.id; draw(); }
      if (a === "del" && s && confirm(T.delq)) { save(l.filter(function (x) { return x.id !== id; })); draw(); }
      if (a === "run" && s) runOne(s);
      if (a === "show") { var k = "r" + b.getAttribute("data-i"); open[k] = !open[k]; draw(); }
      if (a === "copy") { var x = runs()[+b.getAttribute("data-i")]; if (x && navigator.clipboard) navigator.clipboard.writeText(x.text).then(function () { b.textContent = T.copied; setTimeout(function () { b.textContent = T.copy; }, 1500); }); }
      if (a === "clear") { jset(KR, []); open = {}; draw(); }
    });
    draw(); badge();
    window.addEventListener("hashchange", function () { badge(); if (location.hash === "#sched") draw(); });
    setTimeout(sweep, 3500); setInterval(function () { sweep(); if (location.hash === "#sched" && !editing) draw(); }, 5 * 60 * 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) sweep(); });
  }
  window.OvelSched = { due: due, nextSlot: nextSlot, prevSlot: prevSlot, sweep: sweep };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
