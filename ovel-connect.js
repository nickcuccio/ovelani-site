/* Ovel app: Connectors. Excel and CSV (open, ask Ovel to change it, download .xlsx), Gmail and Outlook
   (send a result as a draft), Calendar (private iCal link -> upcoming meetings -> prep) and Slack (incoming webhook).
   Secret links stay on this device only (keys start with "ovc-", which never sync). Choices sync in "ovel-connect". */
(function () {
  "use strict";
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev", PREF = "ovel-connect", KI = "ovc-ical", KS = "ovc-slack";
  var T = es ? {
    title: "Conectores", lead: "Conecta Ovel con las herramientas que ya usas. Tus enlaces privados se quedan en este dispositivo.",
    xl: "Excel, Google Sheets y CSV", gd: "Abrir de Google Drive", gdSave: "Guardar en Google Drive", gdSaved: "Guardado en tu Drive", gdOpen: "Abrir en Google Sheets", gdErr: "No pudimos conectar con Google Drive. Intenta de nuevo.", gdWait: "Conectando con Google…", xlD: "Abre una hoja y pídele a Ovel que la limpie, la ordene, agregue columnas o te explique los números. Descarga el resultado en .xlsx.",
    open: "Abrir una hoja", rows: "filas", cols: "columnas", sheet: "Hoja", ask: "¿Qué hago con esta hoja?", askPh: "Ej.: agrega una columna Total = Cantidad × Precio, ordena por fecha y marca las facturas vencidas", askB: "Pedirle a Ovel", working: "Ovel está trabajando…",
    dl: "Descargar .xlsx", keep: "Seguir con esta versión", imp: "Importar como clientes", updated: "Hoja actualizada", rowsN: "filas", long: "La hoja es muy larga para una sola respuesta. Prueba con menos filas o pide un resumen.", noTable: "",
    hint: "Si pido un cambio, responde con una línea de lo que cambió y la hoja completa en CSV.",
    mail: "Gmail y Outlook", mailD: "Agrega botones para enviar cualquier resultado como borrador de correo.", gm: "Gmail", ol: "Outlook",
    cal: "Calendario", calD: "Pega el enlace privado iCal de Google Calendar, Outlook o iCloud. Ovel te muestra tus próximas reuniones y las prepara con tus clientes.",
    calHow: "¿Dónde está? Google: Configuración > tu calendario > Dirección secreta en formato iCal. Outlook: Configuración > Calendarios compartidos > Publicar > ICS.",
    calPh: "https://calendar.google.com/calendar/ical/…/basic.ics", save: "Guardar", rm: "Quitar", refresh: "Actualizar", none: "No hay reuniones en los próximos 14 días.", loading: "Leyendo tu calendario…",
    calErr: "No pudimos leer ese calendario. Revisa que sea el enlace privado iCal (.ics).", badCal: "Usa un enlace iCal de Google Calendar, Outlook o iCloud.", prep: "Preparar", agenda: "Agenda", meetT: "Reunión",
    today: "Hoy", tom: "Mañana", allDay: "Todo el día",
    sl: "Slack", slD: "Pega un webhook entrante de Slack para enviar resultados a un canal.", slPh: "https://hooks.slack.com/services/…", badSl: "Usa un enlace que empiece con https://hooks.slack.com/", test: "Probar", testMsg: "Ovel está conectado a este canal.", sent: "Enviado a Slack", slB: "Slack",
    soon: "Próximamente", soonL: ["Microsoft 365 y OneDrive", "HubSpot", "Notion"],
    on: "Activado", signin: "Inicia sesión para usar este conector.", limit: "Llegaste al límite de hoy. Intenta mañana.", fail: "Ovel no pudo hacerlo ahora. Intenta en un minuto.", bad: "No pudimos leer ese archivo. Prueba un .xlsx o .csv.",
    clip: "El texto completo está copiado. Pégalo en el correo.", privacy: "Cómo usamos tus datos"
  } : {
    title: "Connectors", lead: "Connect Ovel to the tools you already use. Your private links stay on this device.",
    xl: "Excel, Google Sheets and CSV", gd: "Open from Google Drive", gdSave: "Save to Google Drive", gdSaved: "Saved to your Drive", gdOpen: "Open in Google Sheets", gdErr: "We couldn't reach Google Drive. Try again.", gdWait: "Connecting to Google…", xlD: "Open a sheet and ask Ovel to clean it up, sort it, add columns or explain the numbers. Download the result as .xlsx.",
    open: "Open a sheet", rows: "rows", cols: "columns", sheet: "Sheet", ask: "What should Ovel do with this sheet?", askPh: "e.g. Add a Total column = Qty x Price, sort by date and flag overdue invoices", askB: "Ask Ovel", working: "Ovel is working…",
    dl: "Download .xlsx", keep: "Keep working on this version", imp: "Import as clients", updated: "Updated sheet", rowsN: "rows", long: "This sheet is too long for one reply. Try fewer rows or ask for a summary.", noTable: "",
    hint: "If I ask for a change, reply with one line on what changed and the full sheet as CSV.",
    mail: "Gmail and Outlook", mailD: "Add buttons that send any result as an email draft.", gm: "Gmail", ol: "Outlook",
    cal: "Calendar", calD: "Paste the private iCal link from Google Calendar, Outlook or iCloud. Ovel shows your next meetings and preps them with your clients.",
    calHow: "Where is it? Google: Settings > your calendar > Secret address in iCal format. Outlook: Settings > Shared calendars > Publish > ICS.",
    calPh: "https://calendar.google.com/calendar/ical/…/basic.ics", save: "Save", rm: "Remove", refresh: "Refresh", none: "No meetings in the next 14 days.", loading: "Reading your calendar…",
    calErr: "We couldn't read that calendar. Check it's the private iCal (.ics) link.", badCal: "Use an iCal link from Google Calendar, Outlook or iCloud.", prep: "Prep", agenda: "Agenda", meetT: "Meeting",
    today: "Today", tom: "Tomorrow", allDay: "All day",
    sl: "Slack", slD: "Paste a Slack incoming webhook to send results to a channel.", slPh: "https://hooks.slack.com/services/…", badSl: "Use a link that starts with https://hooks.slack.com/", test: "Test", testMsg: "Ovel is connected to this channel.", sent: "Sent to Slack", slB: "Slack",
    soon: "Coming soon", soonL: ["Microsoft 365 and OneDrive", "HubSpot", "Notion"],
    on: "On", signin: "Sign in to use this connector.", limit: "You've hit today's limit. Try again tomorrow.", fail: "Ovel couldn't do that right now. Try again in a minute.", bad: "We couldn't read that file. Try an .xlsx or .csv.",
    clip: "The full text is copied. Paste it into the email.", privacy: "How we use your data"
  };
  var css = "#connectors .cx-lead{color:#6B5F55;font-size:14px;margin:4px 0 12px}#connectors .cx-c{border-top:1px solid #E0D2BA;padding:12px 0}#connectors .cx-h{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}#connectors .cx-h b{font-family:Sora,Inter,sans-serif;font-size:15px}#connectors .cx-on{font:600 12px Inter,sans-serif;color:#1F7A3A;background:#E6F4EA;border-radius:999px;padding:2px 9px}#connectors .cx-d{color:#6B5F55;font-size:13.5px;margin:4px 0 8px}#connectors .cx-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}#connectors input[type=url],#connectors textarea,#connectors select{font:15px Inter,sans-serif;border:1px solid #E0D2BA;border-radius:12px;padding:9px 12px;background:#FFFDF9;color:#1F1A17;flex:1 1 220px;min-width:0}#connectors textarea{width:100%;min-height:70px;resize:vertical}#connectors .cx-b{font:600 13px Inter,sans-serif;border:1px solid #E0D2BA;background:#FFFDF9;border-radius:999px;padding:7px 14px;cursor:pointer;color:#1F1A17;min-height:36px}#connectors .cx-b.pri{background:#1F1A17;color:#F6EFE3;border-color:#1F1A17}#connectors .cx-l{font:600 13px Inter,sans-serif;background:none;border:0;color:#B8470C;cursor:pointer;padding:4px 0}#connectors .cx-m{color:#6B5F55;font-size:13px;margin:6px 0}#connectors .cx-err{color:#B42318}#connectors .cx-tw{overflow:auto;max-height:240px;border:1px solid #E0D2BA;border-radius:12px;margin:8px 0}#connectors table{border-collapse:collapse;font-size:12.5px;min-width:100%}#connectors td,#connectors th{border-bottom:1px solid #EADFCB;padding:5px 8px;text-align:left;white-space:nowrap;max-width:220px;overflow:hidden;text-overflow:ellipsis}#connectors th{background:#F6EFE3;position:sticky;top:0}#connectors .cx-out{white-space:pre-wrap;background:#F6EFE3;border-radius:12px;padding:10px 12px;font-size:14px;margin:8px 0}#connectors .cx-ev{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:7px 0;border-top:1px dashed #EADFCB}#connectors .cx-ev:first-child{border-top:0}#connectors .cx-ev small{color:#6B5F55;display:block}#connectors .cx-day{font:700 12px Inter,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#B8470C;margin:10px 0 2px}#connectors .cx-soon{display:flex;flex-wrap:wrap;gap:6px}#connectors .cx-soon span{font-size:12.5px;border:1px dashed #E0D2BA;border-radius:999px;padding:4px 10px;color:#6B5F55}#connectors label.cx-t{display:inline-flex;gap:6px;align-items:center;font-size:14px;margin-right:14px;min-height:36px;cursor:pointer}.cx-send{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.cx-send[hidden]{display:none}.cx-send button{font:600 13px Inter,sans-serif;border:1px solid #E0D2BA;background:#FFFDF9;border-radius:999px;padding:7px 14px;cursor:pointer;color:#1F1A17;min-height:36px}.cx-note{font-size:13px;color:#6B5F55;margin-top:6px}";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function put(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
  function prefs() { try { return JSON.parse(get(PREF) || "{}") || {}; } catch (e) { return {}; } }
  function setPref(k, v) { var p = prefs(); p[k] = v ? 1 : 0; put(PREF, JSON.stringify(p)); if (window.OvelAuth && OvelAuth.push) try { OvelAuth.push(); } catch (e) {} sendBar(); }
  function session() { return (window.OvelAuth && OvelAuth.session && OvelAuth.session()) || ""; }
  function errText(st) { return st === 401 ? T.signin : st === 429 ? T.limit : T.fail; }

  // ---------- Excel and CSV ----------
  var lib = null, book = null, bookName = "", sheetName = "", lastCsv = "";
  function sheets() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (lib) return lib;
    lib = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      s.onload = function () { window.XLSX ? ok(window.XLSX) : no(); };
      s.onerror = function () { lib = null; no(); }; document.head.appendChild(s);
    });
    return lib;
  }
  function readBook(file) {
    if (!file || file.size > 5e6) return Promise.reject("big");
    return sheets().then(function (X) {
      return /\.(csv|tsv|txt)$/i.test(file.name) ? file.text().then(function (t) { return X.read(t, { type: "string" }); }) : file.arrayBuffer().then(function (b) { return X.read(b, { type: "array" }); });
    });
  }
  function ws() { return book && book.Sheets[sheetName]; }
  function aoa(s) { return window.XLSX.utils.sheet_to_json(s, { header: 1, blankrows: false, defval: "" }); }
  function table(rows) {
    var head = rows[0] || [], body = rows.slice(1, 9), w = Math.min(10, Math.max.apply(null, rows.slice(0, 9).map(function (r) { return r.length; }).concat([1])));
    function cells(r, tag) { var o = ""; for (var i = 0; i < w; i++) o += "<" + tag + ">" + esc(r[i] == null ? "" : r[i]) + "</" + tag + ">"; return "<tr>" + o + "</tr>"; }
    return '<div class="cx-tw"><table>' + cells(head, "th") + body.map(function (r) { return cells(r, "td"); }).join("") + "</table></div>";
  }
  function drawSheet() {
    var box = $("cxX"); if (!book) { box.innerHTML = ""; return; }
    var rows = aoa(ws()), w = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
    box.innerHTML = (book.SheetNames.length > 1 ? '<div class="cx-row"><label for="cxSh" class="cx-m">' + T.sheet + '</label><select id="cxSh">' + book.SheetNames.map(function (n) { return "<option" + (n === sheetName ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("") + "</select></div>" : "") +
      '<div class="cx-m"><b>' + esc(bookName) + "</b> · " + rows.length + " " + T.rows + " · " + w + " " + T.cols + "</div>" + table(rows) +
      '<label class="cx-m" for="cxQ">' + T.ask + '</label><textarea id="cxQ" maxlength="2000" placeholder="' + esc(T.askPh) + '"></textarea>' +
      '<div class="cx-row"><button type="button" class="cx-b pri" id="cxGo">' + T.askB + '</button><button type="button" class="cx-b" id="cxDl">' + T.dl + '</button><button type="button" class="cx-b" id="cxGs">' + T.gdSave + "</button>" + (window.OvelClients && OvelClients.importCsv ? '<button type="button" class="cx-b" id="cxImp">' + T.imp + "</button>" : "") + '</div><div id="cxAns" aria-live="polite"></div>';
    var sh = $("cxSh"); if (sh) sh.addEventListener("change", function () { sheetName = sh.value; drawSheet(); });
    $("cxGo").addEventListener("click", askSheet);
    $("cxDl").addEventListener("click", function () { download(); });
    $("cxGs").addEventListener("click", function () { driveSave(book); });
    if ($("cxImp")) $("cxImp").addEventListener("click", function () { OvelClients.importCsv(window.XLSX.utils.sheet_to_csv(ws(), { blankrows: false })); });
  }
  function download() { var base = bookName.replace(/\.[^.]+$/, "") || "sheet"; window.XLSX.writeFile(book, base + "-ovel.xlsx", { compression: true }); }
  function csvBlock(t) { var m = String(t).match(/```(?:csv)?[ \t]*\n([\s\S]*?)```/i); return m ? m[1].trim() : ""; }
  function askSheet() {
    var q = $("cxQ").value.trim(), ans = $("cxAns"); if (!q) { $("cxQ").focus(); return; }
    var csv = window.XLSX.utils.sheet_to_csv(ws(), { blankrows: false });
    var go = $("cxGo"); go.disabled = true; ans.innerHTML = '<p class="cx-m">' + T.working + "</p>";
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "chat", mode: "sheet", session: session(), page: location.pathname, profile: window.OvelAcct && OvelAcct.profile ? String(OvelAcct.profile() || "").slice(0, 3000) : "", messages: [{ role: "user", content: q + "\n\n(" + T.hint + ")" }], files: [{ kind: "text", name: bookName + " - " + sheetName, text: csv.slice(0, 50000) }] }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw r.status; return j; }); })
      .then(function (j) {
        go.disabled = false;
        var text = String(j.text || ""), block = csvBlock(text), note = text.replace(/```(?:csv)?[ \t]*\n[\s\S]*?```/i, "").trim();
        if (!block && /```(?:csv)?[ \t]*\n/i.test(text)) { ans.innerHTML = '<p class="cx-m cx-err">' + T.long + "</p>"; return; }
        lastCsv = block;
        var html = note ? '<div class="cx-out">' + esc(note) + "</div>" : "";
        if (block) {
          var nb = window.XLSX.read(block, { type: "string" }), nw = nb.Sheets[nb.SheetNames[0]], rows = aoa(nw);
          html += '<div class="cx-m"><b>' + T.updated + "</b> · " + rows.length + " " + T.rowsN + (j.stop === "max_tokens" ? ' · <span class="cx-err">' + T.long + "</span>" : "") + "</div>" + table(rows) +
            '<div class="cx-row"><button type="button" class="cx-b pri" id="cxDl2">' + T.dl + '</button><button type="button" class="cx-b" id="cxGs2">' + T.gdSave + '</button><button type="button" class="cx-b" id="cxKeep">' + T.keep + "</button></div>";
          ans.innerHTML = html;
          var swap = function () { book.Sheets[sheetName] = nw; };
          $("cxDl2").addEventListener("click", function () { var old = book.Sheets[sheetName]; swap(); download(); book.Sheets[sheetName] = old; });
          $("cxKeep").addEventListener("click", function () { swap(); drawSheet(); });
          $("cxGs2").addEventListener("click", function () { var nb2 = { SheetNames: book.SheetNames.slice(), Sheets: Object.assign({}, book.Sheets) }; nb2.Sheets[sheetName] = nw; driveSave(nb2); });
        } else ans.innerHTML = html || '<p class="cx-m">' + T.fail + "</p>";
      })
      .catch(function (st) { go.disabled = false; ans.innerHTML = '<p class="cx-m cx-err">' + esc(errText(st)) + "</p>"; });
  }

  // ---------- Google Drive and Sheets (Picker + drive.file: Ovel only sees files the user picks) ----------
  var GID = "249384028281-eojq9h3n9i3a93olrs3prt8p2kc3r5bb.apps.googleusercontent.com", GKEY = "AIzaSyDjVoxkMC_qli-xa8jcpN8dEpNpLzPUB3E", GAPP = "249384028281";
  var XMIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", GSHEET = "application/vnd.google-apps.spreadsheet", gTok = "", gExp = 0, gLoad = null, gOk = false;
  function addScript(src, test) { return new Promise(function (ok, no) { if (test()) return ok(); var s = document.createElement("script"); s.src = src; s.async = true; s.onload = function () { test() ? ok() : no(); }; s.onerror = no; document.head.appendChild(s); }); }
  function gReady() {
    if (!gLoad) gLoad = Promise.all([
      addScript("https://accounts.google.com/gsi/client", function () { return !!(window.google && google.accounts && google.accounts.oauth2); }),
      addScript("https://apis.google.com/js/api.js", function () { return !!window.gapi; }).then(function () { return new Promise(function (ok) { gapi.load("picker", ok); }); })
    ]).then(function () { gOk = true; }, function (e) { gLoad = null; throw e; });
    return gLoad;
  }
  function gToken() {
    if (gTok && Date.now() < gExp) return Promise.resolve(gTok);
    return new Promise(function (ok, no) {
      var tc = google.accounts.oauth2.initTokenClient({ client_id: GID, scope: "https://www.googleapis.com/auth/drive.file",
        callback: function (r) { if (!r || r.error || !r.access_token) return no(r); gTok = r.access_token; gExp = Date.now() + (Math.max(120, +r.expires_in || 3600) - 60) * 1000; ok(gTok); },
        error_callback: no });
      tc.requestAccessToken({ prompt: gTok ? "" : "consent" });
    });
  }
  function gMsg(t, err) { var m = $("cxGdM"); if (m) { m.className = "cx-m" + (err ? " cx-err" : ""); m.innerHTML = t; } }
  function drivePick() {
    if (!gOk) { gMsg(T.gdWait); gReady().then(function () { gMsg(""); }, function () { gMsg(T.gdErr, 1); }); return; }
    gToken().then(function (tok) {
      var view = new google.picker.DocsView().setIncludeFolders(true).setMimeTypes([GSHEET, XMIME, "application/vnd.ms-excel", "text/csv"].join(","));
      new google.picker.PickerBuilder().setOAuthToken(tok).setDeveloperKey(GKEY).setAppId(GAPP).setLocale(es ? "es" : "en").addView(view)
        .setCallback(function (d) { if (d.action === google.picker.Action.PICKED && d.docs && d.docs[0]) driveLoad(d.docs[0]); }).build().setVisible(true);
    }, function () { gMsg(T.gdErr, 1); });
  }
  function driveLoad(f) {
    var isG = f.mimeType === GSHEET, url = "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(f.id) + (isG ? "/export?mimeType=" + encodeURIComponent(XMIME) : "?alt=media");
    gMsg(T.gdWait);
    Promise.all([sheets(), fetch(url, { headers: { Authorization: "Bearer " + gTok } }).then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); })])
      .then(function (a) { if (a[1].byteLength > 5e6) throw "big"; book = a[0].read(a[1], { type: "array" }); bookName = String(f.name || "sheet").replace(/\.(xlsx|xls|csv)$/i, "") + ".xlsx"; sheetName = book.SheetNames[0]; draw(); }, function () { gMsg(T.gdErr, 1); });
  }
  function driveSave(wb) {
    if (!gOk) { gReady(); return gMsg(T.gdWait); }
    gToken().then(function (tok) {
      var bytes = window.XLSX.write(wb, { type: "array", bookType: "xlsx", compression: true }), meta = { name: (bookName.replace(/\.[^.]+$/, "") || "Sheet") + " (Ovel)", mimeType: GSHEET };
      var fd = new FormData(); fd.append("metadata", new Blob([JSON.stringify(meta)], { type: "application/json" })); fd.append("file", new Blob([bytes], { type: XMIME }));
      gMsg(T.gdWait);
      return fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink", { method: "POST", headers: { Authorization: "Bearer " + tok }, body: fd })
        .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
        .then(function (j) { gMsg(T.gdSaved + (j.webViewLink && /^https:\/\/docs\.google\.com\//.test(j.webViewLink) ? ' · <a href="' + esc(j.webViewLink) + '" target="_blank" rel="noopener">' + T.gdOpen + " ↗</a>" : "")); });
    }).catch(function () { gMsg(T.gdErr, 1); });
  }

  // ---------- Email drafts and Slack on tool results ----------
  function draftParts(t) {
    var m = String(t).match(/^[ \t]*\**(?:Subject|Asunto)\**[ \t]*:\**[ \t]*(.+)$/im), sub = m ? m[1].replace(/\*+/g, "").trim() : "";
    var body = m ? String(t).replace(m[0], "").trim() : String(t).trim();
    return { sub: sub.slice(0, 200), body: body };
  }
  function openDraft(kind) {
    var t = ($("toolOut") || {}).textContent || ""; if (!t.trim()) return;
    var p = draftParts(t), cut = p.body.length > 6000, body = cut ? p.body.slice(0, 6000) + "\n…" : p.body;
    if (cut && navigator.clipboard) { navigator.clipboard.writeText(p.body).catch(function () {}); note(T.clip); }
    var u = kind === "gm" ? "https://mail.google.com/mail/?view=cm&fs=1&su=" + encodeURIComponent(p.sub) + "&body=" + encodeURIComponent(body)
      : "https://outlook.office.com/mail/deeplink/compose?subject=" + encodeURIComponent(p.sub) + "&body=" + encodeURIComponent(body);
    window.open(u, "_blank", "noopener");
  }
  function slack(text, done) {
    var u = get(KS); if (!u) return;
    fetch(u, { method: "POST", mode: "no-cors", body: new URLSearchParams({ payload: JSON.stringify({ text: String(text).slice(0, 39000) }) }) })
      .then(function () { done && done(true); }, function () { done && done(false); });
  }
  function note(msg) { var bar = $("cxSend"); if (!bar) return; var n = bar.querySelector(".cx-note"); if (!n) { n = document.createElement("div"); n.className = "cx-note"; bar.appendChild(n); } n.textContent = msg; setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 5000); }
  function sendBar() {
    var copy = $("toolCopy"); if (!copy) return;
    var bar = $("cxSend");
    if (!bar) {
      bar = document.createElement("div"); bar.className = "cx-send"; bar.id = "cxSend";
      bar.innerHTML = '<button type="button" data-k="gm">' + T.gm + ' ↗</button><button type="button" data-k="ol">' + T.ol + ' ↗</button><button type="button" data-k="sl">' + T.slB + " ↗</button>";
      var row = copy.parentNode; row.parentNode.insertBefore(bar, row.nextSibling);
      bar.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-k]"); if (!b) return; var k = b.getAttribute("data-k");
        if (k === "sl") return slack(($("toolOut") || {}).textContent || "", function (ok) { note(ok ? T.sent : T.fail); });
        openDraft(k);
      });
    }
    var p = prefs(), any = false;
    [["gm", p.gmail], ["ol", p.outlook], ["sl", !!get(KS)]].forEach(function (x) { var b = bar.querySelector('[data-k="' + x[0] + '"]'); b.hidden = !x[1]; if (x[1]) any = true; });
    bar.hidden = !any;
  }

  // ---------- Calendar (private iCal link) ----------
  var WIN = { "Eastern Standard Time": "America/New_York", "Central Standard Time": "America/Chicago", "Mountain Standard Time": "America/Denver", "US Mountain Standard Time": "America/Phoenix", "Pacific Standard Time": "America/Los_Angeles", "Alaskan Standard Time": "America/Anchorage", "Hawaiian Standard Time": "Pacific/Honolulu", "Atlantic Standard Time": "America/Halifax", "SA Western Standard Time": "America/Puerto_Rico", "GMT Standard Time": "Europe/London", "Romance Standard Time": "Europe/Paris", "W. Europe Standard Time": "Europe/Berlin", "Central Standard Time (Mexico)": "America/Mexico_City", "SA Pacific Standard Time": "America/Bogota", "Argentina Standard Time": "America/Argentina/Buenos_Aires", "E. South America Standard Time": "America/Sao_Paulo", "Pacific SA Standard Time": "America/Santiago", "UTC": "UTC" };
  function tzOff(ms, tz) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }), o = {};
    f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; });
    return Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second) - ms;
  }
  function pdate(p, v) {
    var m = String(v || "").trim().match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); if (!m) return null;
    var y = +m[1], mo = +m[2] - 1, d = +m[3], h = +(m[4] || 0), mi = +(m[5] || 0), s = +(m[6] || 0);
    if (!m[4]) return { d: new Date(y, mo, d), all: true };
    if (m[7]) return { d: new Date(Date.UTC(y, mo, d, h, mi, s)) };
    var tz = ((p || "").match(/TZID=("?)([^;:"]+)\1/) || [])[2];
    if (tz) { tz = WIN[tz] || tz; try { var g = Date.UTC(y, mo, d, h, mi, s), t = g - tzOff(g, tz); t = g - tzOff(t, tz); return { d: new Date(t) }; } catch (e) {} }
    return { d: new Date(y, mo, d, h, mi, s) };
  }
  function prop(b, n) { var m = b.match(new RegExp("^" + n + "((?:;[^:\\n]*)?):(.*)$", "m")); return m ? { p: m[1], v: m[2] } : null; }
  function unesc(v) { return String(v || "").replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim(); }
  function parseIcs(text, from, to) {
    var src = String(text).replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, ""), blocks = src.split("BEGIN:VEVENT").slice(1).map(function (b) { return b.split("END:VEVENT")[0]; });
    var out = [], moved = {};
    blocks.forEach(function (b) { var r = prop(b, "RECURRENCE-ID"), u = prop(b, "UID"); if (r && u) { var d = pdate(r.p, r.v); if (d) moved[u.v + "|" + d.d.getTime()] = 1; } });
    blocks.forEach(function (b) {
      var st = prop(b, "STATUS"); if (st && /CANCELLED/i.test(st.v)) return;
      var s = prop(b, "DTSTART"), start = s && pdate(s.p, s.v); if (!start) return;
      var e = prop(b, "DTEND"), end = e && pdate(e.p, e.v), dur = end ? Math.max(0, end.d - start.d) : start.all ? 864e5 : 36e5;
      var uid = (prop(b, "UID") || {}).v || "", ev = { title: unesc((prop(b, "SUMMARY") || {}).v) || T.meetT, where: unesc((prop(b, "LOCATION") || {}).v).slice(0, 120), desc: unesc((prop(b, "DESCRIPTION") || {}).v).slice(0, 600), all: !!start.all, dur: dur };
      var ex = {}; (b.match(/^EXDATE[^:\n]*:.*$/gm) || []).forEach(function (l) { var i = l.indexOf(":"), p = l.slice(0, i); l.slice(i + 1).split(",").forEach(function (v) { var d = pdate(p, v); if (d) ex[d.d.getTime()] = 1; }); });
      var rr = prop(b, "RRULE"), isOverride = !!prop(b, "RECURRENCE-ID");
      times(start.d, dur, rr && !isOverride ? rr.v : "", from, to).forEach(function (t) {
        if (ex[t.getTime()] || (!isOverride && rr && moved[uid + "|" + t.getTime()])) return;
        out.push(Object.assign({ at: t }, ev));
      });
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  function times(start, dur, rule, from, to) {
    var hit = function (d) { return d < to && d.getTime() + dur > from.getTime(); };
    if (!rule) return hit(start) ? [start] : [];
    var r = {}; rule.split(";").forEach(function (kv) { var a = kv.split("="); r[a[0].toUpperCase()] = a[1] || ""; });
    var iv = Math.max(1, +r.INTERVAL || 1), count = r.COUNT ? +r.COUNT : 1e9, until = r.UNTIL ? (pdate("", r.UNTIL) || {}).d : null, out = [], n = 0;
    var days = r.BYDAY ? r.BYDAY.split(",").map(function (x) { return ["SU", "MO", "TU", "WE", "TH", "FR", "SA"].indexOf(x.slice(-2)); }).filter(function (x) { return x >= 0; }).sort() : null;
    function add(d) { if (d < start) return true; if ((until && d > until) || n >= count || d >= to) return false; n++; if (hit(d)) out.push(d); return true; }
    for (var k = 0; k < 6000; k++) {
      var base = new Date(start), go = true;
      if (r.FREQ === "WEEKLY") {
        (days && days.length ? days : [start.getDay()]).forEach(function (wd) { if (!go) return; var d = new Date(start); d.setDate(start.getDate() - start.getDay() + k * iv * 7 + wd); go = add(d); });
      } else if (r.FREQ === "DAILY") { base.setDate(start.getDate() + k * iv); go = add(base); }
      else if (r.FREQ === "MONTHLY") { base.setMonth(start.getMonth() + k * iv); if (base.getDate() === start.getDate()) go = add(base); }
      else if (r.FREQ === "YEARLY") { base.setFullYear(start.getFullYear() + k * iv); go = add(base); }
      else return hit(start) ? [start] : [];
      if (!go) break;
    }
    return out;
  }
  function dayLabel(d) {
    var t = new Date(); t.setHours(0, 0, 0, 0); var x = new Date(d); x.setHours(0, 0, 0, 0); var diff = Math.round((x - t) / 864e5);
    return diff === 0 ? T.today : diff === 1 ? T.tom : d.toLocaleDateString(es ? "es" : "en-US", { weekday: "short", month: "short", day: "numeric" });
  }
  var events = [];
  function drawEvents() {
    var box = $("cxEv"); if (!box) return;
    if (!events.length) { box.innerHTML = '<p class="cx-m">' + T.none + "</p>"; return; }
    var html = "", last = "";
    events.slice(0, 30).forEach(function (e, i) {
      var dl = dayLabel(e.at); if (dl !== last) { html += '<div class="cx-day">' + esc(dl) + "</div>"; last = dl; }
      var cl = window.OvelClients && OvelClients.match ? OvelClients.match(e.title + " " + e.desc + " " + e.where) : null;
      html += '<div class="cx-ev"><div><b>' + esc(e.title) + "</b><small>" + (e.all ? T.allDay : e.at.toLocaleTimeString(es ? "es" : "en-US", { hour: "numeric", minute: "2-digit" })) + (e.where ? " · " + esc(e.where) : "") + (cl ? " · " + esc(cl.name) : "") + '</small></div><button type="button" class="cx-b' + (cl ? " pri" : "") + '" data-ev="' + i + '"' + (cl ? ' data-cl="' + esc(cl.id) + '"' : "") + ">" + (cl ? T.prep : T.agenda) + " →</button></div>";
    });
    box.innerHTML = html;
  }
  function loadCal() {
    var u = get(KI), box = $("cxEv"); if (!u || !box) return;
    box.innerHTML = '<p class="cx-m">' + T.loading + "</p>";
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "ical", session: session(), url: u }) })
      .then(function (r) {
        if (!r.ok || /json/.test(r.headers.get("content-type") || "")) throw r.ok ? 0 : r.status;
        return r.text();
      })
      .then(function (t) { var from = new Date(); from.setHours(0, 0, 0, 0); events = parseIcs(t, from, new Date(from.getTime() + 14 * 864e5)).filter(function (e) { return e.all || e.at.getTime() + e.dur > Date.now(); }); drawEvents(); })
      .catch(function (st) { box.innerHTML = '<p class="cx-m cx-err">' + esc(st === 401 || st === 429 ? errText(st) : T.calErr) + "</p>"; });
  }
  function calOk(u) { try { var x = new URL(u.replace(/^webcal:/i, "https:")); return x.protocol === "https:" && /^(calendar\.google\.com|outlook\.office365\.com|outlook\.office\.com|outlook\.live\.com|p\d+-caldav\.icloud\.com|p\d+-calendars\.icloud\.com)$/.test(x.hostname); } catch (e) { return false; } }

  // ---------- Card ----------
  function link(id, kind) {
    var have = !!get(kind === "cal" ? KI : KS);
    return have ? '<div class="cx-row"><button type="button" class="cx-b" data-x="' + kind + '-rm">' + T.rm + "</button>" + (kind === "cal" ? '<button type="button" class="cx-b" data-x="cal-go">' + T.refresh + "</button>" : '<button type="button" class="cx-b" data-x="sl-test">' + T.test + "</button>") + "</div>"
      : '<div class="cx-row"><input type="url" inputmode="url" id="' + id + '" maxlength="600" autocomplete="off" spellcheck="false" placeholder="' + esc(kind === "cal" ? T.calPh : T.slPh) + '"><button type="button" class="cx-b pri" data-x="' + kind + '-save">' + T.save + "</button></div>";
  }
  function draw() {
    var d = $("connectors"); if (!d) return; var p = prefs(), on = '<span class="cx-on">' + T.on + "</span>";
    d.innerHTML = "<summary>" + T.title + "</summary>" + '<p class="cx-lead">' + T.lead + ' <a href="/privacy.html#connectors">' + T.privacy + "</a></p>" +
      '<div class="cx-c"><div class="cx-h"><b>' + T.xl + "</b>" + (book ? on : "") + '</div><p class="cx-d">' + T.xlD + '</p><div class="cx-row"><button type="button" class="cx-b pri" data-x="xl-open">' + T.open + '</button><button type="button" class="cx-b" data-x="gd-open">' + T.gd + '</button><input type="file" id="cxF" accept=".xlsx,.xlsm,.xls,.csv,.tsv" hidden></div><div id="cxGdM" class="cx-m" aria-live="polite"></div><div id="cxX"></div></div>' +
      '<div class="cx-c"><div class="cx-h"><b>' + T.mail + "</b>" + (p.gmail || p.outlook ? on : "") + '</div><p class="cx-d">' + T.mailD + '</p><label class="cx-t"><input type="checkbox" data-p="gmail"' + (p.gmail ? " checked" : "") + "> " + T.gm + '</label><label class="cx-t"><input type="checkbox" data-p="outlook"' + (p.outlook ? " checked" : "") + "> " + T.ol + "</label></div>" +
      '<div class="cx-c"><div class="cx-h"><b>' + T.cal + "</b>" + (get(KI) ? on : "") + '</div><p class="cx-d">' + T.calD + "</p>" + (get(KI) ? "" : '<p class="cx-m">' + T.calHow + "</p>") + link("cxCal", "cal") + '<div id="cxEv"></div></div>' +
      '<div class="cx-c"><div class="cx-h"><b>' + T.sl + "</b>" + (get(KS) ? on : "") + '</div><p class="cx-d">' + T.slD + "</p>" + link("cxSl", "sl") + '<div id="cxSlM" class="cx-m" aria-live="polite"></div></div>' +
      '<div class="cx-c"><div class="cx-h"><b>' + T.soon + '</b></div><div class="cx-soon">' + T.soonL.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div></div>";
    if (book) drawSheet();
    if (get(KI) && d.open) { if (events.length) drawEvents(); else loadCal(); }
  }
  function mount() {
    var pr = $("practice"); if (!pr || $("connectors")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement("details"); d.className = "practice"; d.id = "connectors";
    pr.parentNode.insertBefore(d, pr);
    draw();
    d.addEventListener("toggle", function () { if (d.open) gReady().catch(function () {}); if (d.open && get(KI) && !events.length) loadCal(); });
    d.addEventListener("change", function (e) {
      var t = e.target;
      if (t.id === "cxF") { var f = t.files && t.files[0]; if (!f) return; readBook(f).then(function (b) { book = b; bookName = f.name; sheetName = b.SheetNames[0]; draw(); }, function () { $("cxX").innerHTML = '<p class="cx-m cx-err">' + T.bad + "</p>"; }); return; }
      if (t.getAttribute("data-p")) { setPref(t.getAttribute("data-p"), t.checked); draw(); }
    });
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-x],[data-ev]"); if (!b) return;
      if (b.hasAttribute("data-ev")) {
        var ev = events[+b.getAttribute("data-ev")], cid = b.getAttribute("data-cl");
        if (cid && OvelClients.prep(cid)) return;
        var when = (ev.all ? dayLabel(ev.at) : ev.at.toLocaleString(es ? "es" : "en-US", { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) + ", " + Math.round(ev.dur / 6e4) + " min";
        if (window.OvelOpenTool) OvelOpenTool("agenda", [ev.title, when, ev.where, ev.desc].filter(Boolean).join("\n"), T.meetT);
        return;
      }
      var x = b.getAttribute("data-x");
      if (x === "xl-open") { var fi = $("cxF"); fi.value = ""; fi.click(); }
      if (x === "gd-open") drivePick();
      if (x === "cal-save") { var v = $("cxCal").value.trim(); if (!calOk(v)) { $("cxEv").innerHTML = '<p class="cx-m cx-err">' + T.badCal + "</p>"; return; } put(KI, v); events = []; draw(); loadCal(); }
      if (x === "cal-rm") { put(KI, ""); events = []; draw(); }
      if (x === "cal-go") { events = []; loadCal(); }
      if (x === "sl-save") { var s = $("cxSl").value.trim(); if (!/^https:\/\/hooks\.slack\.com\/(services|workflows|triggers)\/[A-Za-z0-9/_-]+$/.test(s)) { $("cxSlM").textContent = T.badSl; return; } put(KS, s); draw(); sendBar(); }
      if (x === "sl-rm") { put(KS, ""); draw(); sendBar(); }
      if (x === "sl-test") slack(T.testMsg, function (ok) { $("cxSlM").textContent = ok ? T.sent : T.fail; });
    });
    sendBar();
  }
  window.OvelConnect = {
    sheetCsv: function (file) { return readBook(file).then(function (b) { return window.XLSX.utils.sheet_to_csv(b.Sheets[b.SheetNames[0]], { blankrows: false }); }); },
    rows: function (file) { return (/\.(csv|tsv|txt)$/i.test(file.name) ? file.text().then(function (t) { return sheets().then(function (X) { return X.read(t, { type: "string", raw: true }); }); }) : readBook(file)).then(function (b) { return window.XLSX.utils.sheet_to_json(b.Sheets[b.SheetNames[0]], { header: 1, raw: false, dateNF: "yyyy-mm-dd", blankrows: false, defval: "" }); }); },
    parseIcs: parseIcs, slack: slack
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
