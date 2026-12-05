/* Share Link: turn a finished tool result into a read-only link a client can open (ovelani.com/share/#id, kept 90 days). */
(function () {
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev/";
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function mount() {
    var copy = document.getElementById("aiCopy"), out = document.getElementById("aiText");
    if (!copy || !out || document.getElementById("aiShare")) return;
    var es = (document.documentElement.lang || "").slice(0, 2) === "es";
    var T = es ? { btn: "Compartir Enlace", busy: "Creando enlace…", copy: "Copiar", copied: "¡Copiado!", note: "Cualquiera con el enlace puede verlo durante 90 días. Revísalo antes de enviarlo.", fail: "No se pudo crear el enlace. Inicia sesión e inténtalo de nuevo.", limit: "Llegaste al límite de enlaces de hoy." }
                : { btn: "Share Link", busy: "Making link…", copy: "Copy", copied: "Copied!", note: "Anyone with the link can view it for 90 days. Check it before you send it.", fail: "Couldn't make a link. Sign in and try again.", limit: "You've hit today's link limit." };
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "aiShare"; b.textContent = T.btn;
    var after = document.getElementById("tplSave") || document.getElementById("aiWord") || copy;
    after.parentNode.insertBefore(b, after.nextSibling);
    var box = document.createElement("div"); box.className = "sharebox"; box.hidden = true;
    box.innerHTML = '<div class="sharerow"><input readonly id="shareUrl" aria-label="Link"><button type="button" class="btn dark" id="shareCopy">' + T.copy + '</button></div><p class="sharenote"></p>';
    b.parentNode.parentNode.insertBefore(box, b.parentNode.nextSibling);
    var inp = box.querySelector("#shareUrl"), note = box.querySelector(".sharenote");
    box.querySelector("#shareCopy").addEventListener("click", function () {
      var c = this; inp.select(); if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(function () { c.textContent = T.copied; setTimeout(function () { c.textContent = T.copy; }, 1800); });
    });
    var lastText = "", lastUrl = "";
    b.addEventListener("click", function () {
      var text = (out.innerText || out.textContent || "").trim(); if (!text) return;
      if (text === lastText && lastUrl) { box.hidden = false; return; }
      var s = (window.OvelAuth && OvelAuth.session && OvelAuth.session()) || get("ovelauth-session");
      var title = ((document.getElementById("aiCtx") || {}).value || "").trim();
      var tool = ((document.querySelector("h1") || {}).textContent || "").replace(/\.$/, "").trim();
      b.disabled = true; b.textContent = T.busy;
      fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "share_create", session: s || "", text: text, title: (function () { var f = text.split("\n")[0].replace(/^[#*\s]+|[*\s]+$/g, ""); return f.length > 3 && f.length <= 100 ? f : (title || tool.replace(/^AI\s+|\s+con IA$/i, "")); })(), lang: es ? "es" : "en" }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          box.hidden = false;
          if (res.ok && res.j.url) { lastText = text; lastUrl = res.j.url; inp.value = res.j.url; note.textContent = T.note; inp.select(); }
          else { inp.value = ""; note.textContent = res.j && res.j.error === "limit_user" ? T.limit : T.fail; }
        })
        .catch(function () { box.hidden = false; note.textContent = T.fail; })
        .then(function () { b.disabled = false; b.textContent = T.btn; });
    });
    var css = document.createElement("style");
    css.textContent = ".sharebox{margin:0 0 12px}.sharebox[hidden]{display:none}.sharerow{display:flex;gap:8px}.sharerow input{flex:1;min-width:0;padding:9px 12px;border:1px solid var(--line,#E0D2BA);border-radius:10px;font:14px Inter,system-ui,sans-serif;background:#fff}.sharenote{margin:6px 2px 0;font-size:13px;color:#6B5F55}";
    document.head.appendChild(css);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
