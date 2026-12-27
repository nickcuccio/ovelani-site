/* Site-wide accessibility settings and keyboard navigation. */
(function () {
  'use strict';
  var IS_OVEL = true, KEY = "ovel-a11y", CHECKS = ["dys","hc","rm"], OPTIONS = [{"key":"size","value":1,"cls":"a11y-z1"},{"key":"size","value":2,"cls":"a11y-z2"},{"key":"dys","cls":"a11y-dys"},{"key":"hc","cls":"a11y-hc"},{"key":"rm","cls":"a11y-rm"}], TEXT = {"en":{"title":"Accessibility and reading","lead":"Settings are saved in this browser and sync when you’re signed in. Your device’s reduced-motion preference is respected.","skip":"Skip to content","size":"Text size","normal":"Standard","large":"Large","larger":"Extra large","dys":"Easy reading (clear font and spacing)","hc":"High contrast","rm":"Reduce motion","reset":"Reset","close":"Close"},"es":{"title":"Accesibilidad y lectura","lead":"Los ajustes se guardan en este navegador y se sincronizan al iniciar sesión. Se respeta la preferencia de movimiento reducido del dispositivo.","skip":"Saltar al contenido","size":"Tamaño del texto","normal":"Estándar","large":"Grande","larger":"Muy grande","dys":"Lectura fácil (letra clara y espaciado)","hc":"Alto contraste","rm":"Menos movimiento","reset":"Restablecer","close":"Cerrar"}}, THEME_CSS = "html.a11y-z1 body{zoom:1.15}html.a11y-z2 body{zoom:1.3}@media(max-width:520px){html.a11y-z1 body{zoom:1.08}html.a11y-z2 body{zoom:1.16}html.a11y-z1 .chatbar,html.a11y-z2 .chatbar{flex-wrap:wrap}html.a11y-z1 #chatIn,html.a11y-z2 #chatIn{flex:1 1 100%;order:-1;min-width:0}}\nhtml.a11y-dys body,html.a11y-dys input,html.a11y-dys textarea,html.a11y-dys select,html.a11y-dys button,html.a11y-dys h1,html.a11y-dys h2,html.a11y-dys h3,html.a11y-dys h4{font-family:Verdana,Tahoma,'Segoe UI',sans-serif!important;letter-spacing:.035em!important;word-spacing:.12em!important}html.a11y-dys p,html.a11y-dys li,html.a11y-dys label{line-height:1.75!important}html.a11y-dys pre,html.a11y-dys code,html.a11y-dys pre *,html.a11y-dys code *{font-family:ui-monospace,Menlo,Consolas,monospace!important;letter-spacing:0!important;word-spacing:0!important}\nhtml.a11y-hc{--muted:#3A322C!important;--line:#736052!important;--orange:#B8470C!important;--body:#1F1A17!important}html.a11y-hc a{text-decoration:underline!important}html.a11y-hc ::placeholder{color:#5A4E45!important;opacity:1}\nhtml.a11y-rm *,html.a11y-rm *::before,html.a11y-rm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}\n.a11y-trigger--icon{color:#1F1A17;background:#FFFDF9;border-color:#8C7B6B;border-radius:50%}";

  var root = document.documentElement, dialog, last, state = {};
  if (document.getElementById("site-a11y-style")) return;
  function language() { return (root.lang || "en").slice(0, 2).toLowerCase() === "es" ? "es" : "en"; }
  function get() {
    try { var raw = localStorage.getItem(KEY); if (raw !== null) { var value = JSON.parse(raw); if (value && typeof value === "object" && !Array.isArray(value)) state = value; } }
    catch (e) {}
    return state;
  }
  function apply(s) {
    if (!s || typeof s !== "object") s = {};
    state = s;
    OPTIONS.forEach(function (o) { root.classList.toggle(o.cls, o.value === undefined ? !!s[o.key] : s[o.key] === o.value); });
  }
  function save(s) {
    apply(s);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    if (IS_OVEL && window.OvelAuth && typeof window.OvelAuth.push === "function") { try { window.OvelAuth.push(); } catch (e) {} }
  }
  apply(get());
  var style = document.createElement("style");
  style.id = "site-a11y-style";
  style.textContent = THEME_CSS + [
    ".a11y-skip{position:fixed;left:12px;top:12px;z-index:2147483647;transform:translateY(calc(-100% - 24px));background:#111;color:#fff!important;padding:12px 16px;border-radius:8px;text-decoration:none;font:700 16px/1.3 system-ui,sans-serif}",
    ".a11y-skip:focus{transform:none}",
    ":focus-visible{outline:3px solid #1464ce!important;outline-offset:3px!important;box-shadow:0 0 0 5px #fff!important}",
    "@media(forced-colors:active){:focus-visible{outline:3px solid Highlight!important;box-shadow:none!important}}",
    ".a11y-trigger{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:7px 12px;border:1px solid currentColor;border-radius:9px;background:transparent;color:inherit;font:600 14px/1.3 system-ui,sans-serif;cursor:pointer;max-width:100%;white-space:normal}",
    ".a11y-trigger svg{width:22px;height:22px;flex:none}.a11y-trigger--icon{padding:7px;flex:0 0 44px}",
    ".a11y-standalone{padding:12px;text-align:center}.a11y-modal{box-sizing:border-box;width:min(440px,calc(100% - 24px));max-width:calc(100% - 24px);max-height:calc(100% - 24px);overflow:auto;margin:auto;padding:20px;background:#fff;color:#171717;border:2px solid #555;border-radius:16px;box-shadow:0 12px 40px #0005;font:16px/1.5 system-ui,sans-serif;text-align:left}",
    ".a11y-modal:not([open]){display:none}.a11y-modal::backdrop{background:rgba(0,0,0,.6)}.a11y-modal h2{color:#171717;font:700 20px/1.3 system-ui,sans-serif;margin:0 0 8px}.a11y-modal p{color:#333;margin:0 0 12px}.a11y-setting{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #aaa;color:#171717;font:inherit}",
    ".a11y-setting input[type=checkbox]{width:24px;height:24px;flex:none;accent-color:#125c42}.a11y-setting label{flex:1;cursor:pointer;color:#171717}.a11y-setting select{max-width:100%;min-height:44px;color:#171717;background:#fff;border:1px solid #555;border-radius:6px;padding:5px;font:inherit}",
    ".a11y-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}.a11y-actions button,.a11y-actions a{min-height:44px;padding:7px 12px;border:1px solid #555;border-radius:8px;background:#fff;color:#171717;font:600 15px/1.3 system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center}.a11y-actions a{text-decoration:underline}",
    "html.a11y-modal-open{overflow:hidden}html.ovel-locked body>#site-a11y-dialog[open]{visibility:visible!important}",
    "@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}"
  ].join("");
  (document.head || root).appendChild(style);

  function element(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function idFor(el, prefix) { if (el.id && document.getElementById(el.id) === el) return el.id; var n = 1, id; do { id = prefix + n++; } while (document.getElementById(id)); el.id = id; return id; }
  function target() {
    return document.querySelector("main,[role=main]") || document.querySelector("#scroll,header.hero,.main") || document.querySelector("h1") || document.querySelector("#app,.w,.box");
  }
  function fix() {
    // Never override an author's name, or assume a missing image description is decorative.
    document.querySelectorAll("label:not([for])").forEach(function (label) {
      if (label.control || label.querySelector("input,select,textarea")) return;
      var f = label.nextElementSibling;
      if (f && f.matches("input:not([type=hidden]),select,textarea") && !f.getAttribute("aria-labelledby")) label.htmlFor = idFor(f, "a11y-field-");
    });
    document.querySelectorAll("input:not([type=hidden]),select,textarea").forEach(function (f) {
      if (f.hasAttribute("data-a11y-placeholder") && f.getAttribute("aria-label") === f.getAttribute("data-a11y-placeholder")) {
        var updated = (f.getAttribute("placeholder") || "").trim();
        if (updated) { f.setAttribute("aria-label",updated); f.setAttribute("data-a11y-placeholder",updated); }
      }
      if (f.hasAttribute("aria-label") || f.hasAttribute("aria-labelledby") || f.title || (f.labels && f.labels.length)) return;
      if (f.matches("input[type=submit],input[type=reset],input[type=button],input[type=image],input[type=checkbox],input[type=radio]")) return;
      // A label wrapping an output before its actual input can accidentally label the output.
      var name = "";
      var wrap = f.closest("label");
      if (wrap && wrap.querySelectorAll("input:not([type=hidden]),select,textarea").length === 1) {
        var copy = wrap.cloneNode(true);
        copy.querySelectorAll("input,select,textarea,output,button,svg").forEach(function (n) { n.remove(); });
        name = copy.textContent.trim();
      }
      if (!name) name = f.getAttribute("placeholder");
      if (!name && f.closest("td,th") && f.closest("table")) {
        var cell = f.closest("td,th"), row = cell.parentElement, table = f.closest("table");
        var header = table.querySelector("thead th:nth-child(" + (Array.prototype.indexOf.call(row.children,cell) + 1) + ")");
        var rowHeader = row.querySelector("th[scope=row]");
        name = [rowHeader && rowHeader.textContent, header && header.textContent].filter(Boolean).join(" ").trim();
      }
      if (name && name.trim()) { f.setAttribute("aria-label", name.trim()); if (f.getAttribute("placeholder")) f.setAttribute("data-a11y-placeholder",name.trim()); }
    });
    document.querySelectorAll("button,a[href],[role=button]").forEach(function (b) {
      if (b.hasAttribute("aria-label") || b.hasAttribute("aria-labelledby") || b.textContent.trim() || b.querySelector("img[alt]:not([alt=''])")) return;
      var name = b.getAttribute("title") || b.getAttribute("data-label");
      if (name && name.trim()) b.setAttribute("aria-label", name.trim());
    });
    if (IS_OVEL) {
      var gate = document.querySelector("#ovelAuth .c");
      if (gate && !gate.querySelector(".a11y-trigger")) addButton(gate,false);
    }
    if (IS_OVEL) document.querySelectorAll("nav.tabs a").forEach(function (a) {
      if (a.classList.contains("on")) a.setAttribute("aria-current", "page");
      else if (a.getAttribute("aria-current") === "page") a.removeAttribute("aria-current");
    });
  }
  function setLabels() {
    var t = TEXT[language()];
    document.querySelectorAll(".a11y-trigger").forEach(function (b) { b.setAttribute("aria-label", t.title); if (!b.classList.contains("a11y-trigger--icon")) b.querySelector("span").textContent = t.title; });
    var skip = document.querySelector(".a11y-skip"); if (skip) skip.textContent = t.skip;
    fix();
    if (dialog && dialog.open) draw();
  }
  function draw() {
    var t = TEXT[language()], s = get();
    dialog.replaceChildren();
    var title = element("h2", "", t.title); title.id = "a11y-title"; dialog.appendChild(title);
    dialog.appendChild(element("p", "", t.lead));
    if (IS_OVEL) {
      var row = element("div", "a11y-setting"), label = element("label", "", t.size), select = element("select");
      select.id = "a11y-text-size"; label.htmlFor = select.id;
      [t.normal,t.large,t.larger].forEach(function (name,i) { var opt = element("option", "", name); opt.value = String(i); select.appendChild(opt); });
      select.value = String([0,1,2].includes(s.size) ? s.size : 0);
      select.addEventListener("change", function () { var v = Object.assign({},get()); v.size = Number(select.value); save(v); });
      row.append(label,select); dialog.appendChild(row);
    }
    CHECKS.forEach(function (key) {
      var row = element("div","a11y-setting"), input = element("input"), label = element("label","",t[key]);
      input.type = "checkbox"; input.id = "a11y-option-" + key; input.checked = !!s[key]; label.htmlFor = input.id;
      input.addEventListener("change", function () { var v = Object.assign({},get()); v[key] = input.checked; save(v); });
      row.append(input,label); dialog.appendChild(row);
    });
    var actions = element("div","a11y-actions"), reset = element("button","",t.reset), close = element("button","",t.close);
    reset.type = close.type = "button";
    reset.addEventListener("click", function () { save({}); draw(); dialog.querySelector("[data-reset]").focus(); });
    reset.setAttribute("data-reset","");
    close.addEventListener("click", function () { dialog.close(); });
    actions.append(reset,close);
    var more=element("a","",IS_OVEL ? (language()==="es" ? "Ayuda de accesibilidad" : "Accessibility help") : t.more);
    more.href=IS_OVEL ? (language()==="es" ? "/es/confianza.html#accessibility" : "/trust.html#accessibility") : "/accessibility"; actions.appendChild(more);
    dialog.appendChild(actions);
  }
  function open(from) {
    if (!dialog || dialog.open || typeof dialog.showModal !== "function") return;
    last = from || document.activeElement; draw(); dialog.showModal(); root.classList.add("a11y-modal-open");
    var first = dialog.querySelector("select,input,button"); if (first) first.focus();
  }
  function addButton(host, iconOnly) {
    if (!host) return false;
    var btn = element("button","a11y-trigger" + (iconOnly ? " a11y-trigger--icon" : ""));
    btn.type = "button"; btn.setAttribute("aria-haspopup","dialog"); btn.setAttribute("aria-controls","site-a11y-dialog"); btn.setAttribute("aria-label",TEXT[language()].title);
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5M9 21l3-6 3 6"/></svg>';
    if (!iconOnly) btn.appendChild(element("span","",TEXT[language()].title));
    btn.addEventListener("click",function () { open(btn); });
    host.appendChild(btn); return true;
  }
  function mount() {
    if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
    var main = target();
    if (main && !document.querySelector(".a11y-skip")) {
      var skip = element("a","a11y-skip",TEXT[language()].skip);
      skip.href = "#" + idFor(main,"a11y-main-");
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex","-1");
      skip.addEventListener("click",function (event) { event.preventDefault(); main.focus({preventScroll:true}); main.scrollIntoView({block:"start",behavior:"instant"}); });
      document.body.insertBefore(skip,document.body.firstChild);
    }
    dialog = element("dialog","a11y-modal"); dialog.id="site-a11y-dialog"; dialog.setAttribute("aria-labelledby","a11y-title");
    document.body.appendChild(dialog);
    dialog.addEventListener("close",function () { root.classList.remove("a11y-modal-open"); if (last && last.isConnected) last.focus(); });
    dialog.addEventListener("click",function (e) { if (e.target === dialog) { var b=dialog.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close(); } });
    var added = false;
    if (IS_OVEL) {
      [document.querySelector("header.top"),document.querySelector(".main > .top"),document.querySelector("#side .sfoot")].forEach(function (host) { if (addButton(host,true)) added=true; });
    } else {
      var lang = document.getElementById("langselWrap");
      if (lang && lang.parentElement) { var wrap=element("span","a11y-wrap"); lang.after(wrap); added=addButton(wrap,false); }
    }
    if (!added) {
      var holder = element("div","a11y-standalone"), footer = document.querySelector("footer,[role=contentinfo]");
      (footer || document.body).appendChild(holder); addButton(holder,false);
    }
    fix();
    var pending = false;
    new MutationObserver(function () { if (pending) return; pending=true; setTimeout(function () { pending=false; fix(); },150); }).observe(document.body,{childList:true,subtree:true});
    new MutationObserver(setLabels).observe(root,{attributes:true,attributeFilter:["lang"]});
    window.addEventListener("hashchange",function () { setTimeout(fix,0); });
    window.addEventListener("storage",function (e) { if (e.key === KEY || e.key === null) { state={}; apply(get()); if(dialog.open) draw(); } });
    window.addEventListener("ovel-synced",function () { state={}; apply(get()); if(dialog.open) draw(); });
  }
  if (IS_OVEL) window.OvelA11y = {open: function(){open();},apply:apply};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",mount,{once:true}); else mount();
})();
