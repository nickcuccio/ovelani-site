/* Save to Client: put a finished tool result into a client's folder in Ovel Workspace (as a draft), so each client keeps all its work in one place. */
(function () {
  var KEY = "ovel_workspace_v1";
  function mount() {
    var copy = document.getElementById("aiCopy"), out = document.getElementById("aiText");
    if (!copy || !out || document.getElementById("aiClient")) return;
    var es = (document.documentElement.lang || "").slice(0, 2) === "es";
    var T = es
      ? { btn: "Guardar en Cliente", pick: "Cliente", nw: "+ Cliente nuevo", name: "Nombre del cliente", save: "Guardar", cancel: "Cancelar", done: "Guardado en ", open: "Abrir Workspace", ws: "/es/workspace/", fail: "No se pudo guardar en este navegador.", empty: "Primero crea un resultado." }
      : { btn: "Save to Client", pick: "Client", nw: "+ New client", name: "Client name", save: "Save", cancel: "Cancel", done: "Saved to ", open: "Open Workspace", ws: "/workspace/", fail: "Couldn't save in this browser.", empty: "Make a result first." };
    function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || "null"); if (d && Array.isArray(d.items)) return d; } catch (e) {} return { items: [], sel: null }; }
    function esc(s) { var e = document.createElement("span"); e.textContent = s == null ? "" : String(s); return e.innerHTML; }
    function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "aiClient"; b.textContent = T.btn;
    var after = document.getElementById("aiShare") || document.getElementById("tplSave") || document.getElementById("aiWord") || copy;
    after.parentNode.insertBefore(b, after.nextSibling);
    var box = document.createElement("div"); box.className = "clientbox"; box.hidden = true;
    b.parentNode.parentNode.insertBefore(box, b.parentNode.nextSibling);
    function tool() { return ((document.querySelector("h1") || {}).textContent || "").replace(/\.$/, "").replace(/^AI\s+|\s+con IA$/i, "").trim(); }
    function open() {
      var text = (out.innerText || out.textContent || "").trim();
      if (!text) { box.hidden = false; box.innerHTML = '<p class="clientnote">' + T.empty + "</p>"; return; }
      var d = load(), ctx = ((document.getElementById("aiCtx") || {}).value || "").trim().toLowerCase();
      var pre = d.items.filter(function (x) { return ctx && ((x.name || "").toLowerCase() === ctx || (x.company || "").toLowerCase() === ctx); })[0];
      var sel = pre ? pre.id : (d.sel && d.items.some(function (x) { return x.id === d.sel; }) ? d.sel : (d.items[0] ? d.items[0].id : "__new"));
      box.hidden = false;
      box.innerHTML = '<div class="clientrow"><label>' + T.pick + ' <select id="clSel">' +
        d.items.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === sel ? " selected" : "") + ">" + esc((x.name || "?") + (x.company ? " · " + x.company : "")) + "</option>"; }).join("") +
        '<option value="__new"' + (sel === "__new" ? " selected" : "") + ">" + T.nw + '</option></select></label>' +
        '<input id="clNew" maxlength="80" placeholder="' + T.name + '"' + (sel === "__new" ? "" : " hidden") + ' value="' + esc(sel === "__new" ? ((document.getElementById("aiCtx") || {}).value || "") : "") + '">' +
        '<button type="button" class="btn dark" id="clSave">' + T.save + '</button><button type="button" class="linkish" id="clCancel">' + T.cancel + "</button></div><p class=\"clientnote\" aria-live=\"polite\"></p>";
      var s = box.querySelector("#clSel"), n = box.querySelector("#clNew"), note = box.querySelector(".clientnote");
      s.addEventListener("change", function () { n.hidden = s.value !== "__new"; if (!n.hidden) n.focus(); });
      box.querySelector("#clCancel").addEventListener("click", function () { box.hidden = true; });
      box.querySelector("#clSave").addEventListener("click", function () {
        var d2 = load(), c;
        if (s.value === "__new") {
          var nm = (n.value || "").trim(); if (!nm) { n.focus(); return; }
          c = { id: uid(), name: nm, company: "", email: "", stage: "Lead", notes: "", todos: [], drafts: [] }; d2.items.unshift(c);
        } else c = d2.items.filter(function (x) { return x.id === s.value; })[0];
        if (!c) return;
        (c.drafts = c.drafts || []).unshift({ task: tool(), text: text.slice(0, 12000), at: Date.now() });
        d2.sel = c.id;
        try { localStorage.setItem(KEY, JSON.stringify(d2)); } catch (e) { note.textContent = T.fail; return; }
        box.innerHTML = '<p class="clientnote">' + esc(T.done + (c.name || "")) + '. <a href="' + T.ws + '">' + T.open + " →</a></p>";
      });
    }
    b.addEventListener("click", open);
    var css = document.createElement("style");
    css.textContent = ".clientbox{margin:0 0 12px}.clientbox[hidden]{display:none}.clientrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.clientrow label{display:flex;align-items:center;gap:6px;font-weight:600;font-size:14px}.clientrow select,.clientrow input{padding:9px 12px;border:1px solid var(--line,#E0D2BA);border-radius:10px;font:14px Inter,system-ui,sans-serif;background:#fff;max-width:240px}.clientrow input[hidden]{display:none}.clientrow .linkish{background:none;border:0;font:600 14px Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer;color:inherit}.clientnote{margin:6px 2px 0;font-size:14px;color:#6B5F55}.clientnote a{font-weight:700}";
    document.head.appendChild(css);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else setTimeout(mount, 0);
})();
