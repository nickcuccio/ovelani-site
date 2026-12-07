/* Ovel spell checker: a "Fix spelling" button for any Ovel text box.
   OvelSpell.mount(textarea, {lang, place:"before"|"after", into:element}) */
(function () {
  "use strict";
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev";
  var T = {
    en: { fix: "Fix spelling", working: "Checking…", undo: "Undo", short: "Type a bit more first.", err: "Couldn't check right now. Try again.", out: "Sign in to use the spell checker.", same: "Looks good. No changes." },
    es: { fix: "Corregir ortografía", working: "Revisando…", undo: "Deshacer", short: "Escribe un poco más primero.", err: "No se pudo revisar ahora. Intenta otra vez.", out: "Entra para usar el corrector.", same: "Todo bien. Sin cambios." }
  };
  var css = ".os-btn{flex:0 0 auto;height:44px;min-width:44px;border:0;border-radius:999px;background:transparent;color:#6B5F55;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 10px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.os-btn:hover,.os-btn:focus-visible{background:rgba(232,101,26,.12);color:#1F1A17}.os-btn[disabled]{opacity:.6;cursor:default}.os-btn .os-t{display:none}.os-btn.os-wide .os-t{display:inline}.os-btn.os-undo{color:#B4480D}.ovv-wrap>.os-btn{position:absolute;right:11px;bottom:11px;z-index:2;height:34px;background:#F6EFE3;color:#1F1A17;border:1px solid #E0D2BA}.ovv-wrap>.os-btn:hover{background:#FBE3D2}.os-tip{position:absolute;left:0;bottom:100%;margin-bottom:44px;background:#1F1A17;color:#FBF6EE;font:13px Inter,system-ui,sans-serif;padding:8px 12px;border-radius:10px;max-width:280px;z-index:5}@media (max-width:520px){.ovv-wrap>.os-btn .os-t{display:none}.ovv-wrap>.os-btn{padding:0 9px}}";
  var styled = false;
  var ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 16l4-11 4 11M4.5 12h5"/><path d="M13 15l3 3 6-7"/></svg>';

  function session() { try { return (window.OvelAuth && OvelAuth.session()) || ""; } catch (e) { return ""; } }

  function mount(ta, opt) {
    if (!ta || ta.dataset.osMounted) return null;
    ta.dataset.osMounted = "1";
    ta.setAttribute("spellcheck", "true");
    opt = opt || {};
    var L = T[opt.lang === "es" ? "es" : "en"];
    if (!styled) { var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); styled = true; }
    var b = document.createElement("button");
    b.type = "button"; b.className = "os-btn" + (opt.wide ? " os-wide" : "");
    b.setAttribute("aria-label", L.fix); b.title = L.fix;
    b.innerHTML = ICON + '<span class="os-t">' + L.fix + "</span>";
    var host = opt.into || ta.parentNode;
    if (opt.place === "after") { if (host.classList && host.classList.contains("ovv-wrap")) host.appendChild(b); else host.insertBefore(b, ta.nextSibling); } else host.insertBefore(b, ta);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    var prev = null, undoT, tipT;
    function tip(t) { var m = host.querySelector(".os-tip"); if (!m) { m = document.createElement("div"); m.className = "os-tip"; m.setAttribute("role", "status"); host.appendChild(m); } m.textContent = t; clearTimeout(tipT); tipT = setTimeout(function () { m.remove(); }, 3500); }
    function label(t, undo) { b.querySelector(".os-t").textContent = t; b.title = t; b.setAttribute("aria-label", t); b.classList.toggle("os-undo", !!undo); }
    function set(v) { ta.value = v; ta.dispatchEvent(new Event("input", { bubbles: true })); }
    b.addEventListener("click", function () {
      if (prev !== null) { set(prev); prev = null; clearTimeout(undoT); label(L.fix); return; }
      var text = ta.value;
      if (text.trim().length < 10) { tip(L.short); return; }
      if (!session()) { tip(L.out); return; }
      b.disabled = true; label(L.working); b.classList.add("os-wide");
      fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "proofread", input: text.slice(0, 12000), session: session() }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j.text) {
            if (res.j.text.trim() === text.trim()) { tip(L.same); label(L.fix); return; }
            prev = text; set(res.j.text);
            label(L.undo, true);
            undoT = setTimeout(function () { prev = null; label(L.fix); if (!opt.wide) b.classList.remove("os-wide"); }, 15000);
          } else { tip(res.j && res.j.error === "signed_out" ? L.out : L.err); label(L.fix); }
        })
        .catch(function () { tip(L.err); label(L.fix); })
        .then(function () { b.disabled = false; if (!opt.wide && prev === null) b.classList.remove("os-wide"); });
    });
    return b;
  }
  function auto() {
    var lang = (document.documentElement.lang || "en").slice(0, 2);
    [].forEach.call(document.querySelectorAll("textarea[data-voice],textarea[data-spell]"), function (ta) {
      if (ta.id === "snapMsg") return;
      mount(ta, { lang: lang, wide: true, place: "after" });
    });
  }
  window.OvelSpell = { mount: mount };
  if (document.readyState === "complete") setTimeout(auto, 50); else window.addEventListener("load", function () { setTimeout(auto, 50); });
})();
