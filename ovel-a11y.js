/* Ovel accessibility: reading settings (text size, dyslexia-friendly reading, high contrast, reduce motion)
   plus fixes every page gets (skip link, strong focus rings, names for unlabeled buttons and fields,
   aria-current on the active tab). Settings sync in "ovel-a11y". Load it in <head> without defer so
   the chosen look applies before the page paints. */
(function () {
  "use strict";
  var K = "ovel-a11y", root = document.documentElement;
  function get() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function apply(s) {
    root.classList.toggle("a11y-z1", s.size === 1); root.classList.toggle("a11y-z2", s.size === 2);
    root.classList.toggle("a11y-dys", !!s.dys); root.classList.toggle("a11y-hc", !!s.hc); root.classList.toggle("a11y-rm", !!s.rm);
  }
  apply(get());
  var css = ":focus-visible{outline:3px solid #B8470C!important;outline-offset:2px!important;border-radius:6px}" +
    ".a11y-skip{position:fixed;left:12px;top:-60px;z-index:99999;background:#1F1A17;color:#FFFDF9!important;padding:10px 16px;border-radius:10px;font:600 15px Inter,sans-serif;text-decoration:none}.a11y-skip:focus{top:12px}" +
    "html.a11y-z1 body{zoom:1.15}html.a11y-z2 body{zoom:1.3}@media (max-width:520px){html.a11y-z1 body{zoom:1.08}html.a11y-z2 body{zoom:1.16}html.a11y-z1 .chatbar,html.a11y-z2 .chatbar{flex-wrap:wrap}html.a11y-z1 #chatIn,html.a11y-z2 #chatIn{flex:1 1 100%;order:-1;min-width:0}}" +
    "html.a11y-dys body,html.a11y-dys input,html.a11y-dys textarea,html.a11y-dys select,html.a11y-dys button,html.a11y-dys h1,html.a11y-dys h2,html.a11y-dys h3,html.a11y-dys h4{font-family:Verdana,Tahoma,'Segoe UI',sans-serif!important;letter-spacing:.035em!important;word-spacing:.12em!important}" +
    "html.a11y-dys p,html.a11y-dys li,html.a11y-dys .b,html.a11y-dys .cx-out,html.a11y-dys .sc-out,html.a11y-dys .mn-out,html.a11y-dys label{line-height:1.75!important;text-align:left!important}html.a11y-dys em,html.a11y-dys i{font-style:normal!important}" +
    "html.a11y-dys pre,html.a11y-dys code,html.a11y-dys pre *,html.a11y-dys code *{font-family:ui-monospace,Menlo,Consolas,monospace!important;letter-spacing:0!important;word-spacing:0!important}" +
    "html.a11y-hc{--muted:#3A322C!important;--line:#8C7B6B!important;--orange:#B8470C!important;--body:#1F1A17!important}html.a11y-hc body{color:#1F1A17}html.a11y-hc a{text-decoration:underline!important}html.a11y-hc ::placeholder{color:#5A4E45!important;opacity:1}" +
    "html.a11y-rm *,html.a11y-rm *::before,html.a11y-rm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}" +
    ".a11y-btn{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid #E0D2BA;background:#FFFDF9;color:#1F1A17;cursor:pointer;flex:0 0 40px;padding:0}.a11y-btn svg{width:22px;height:22px}" +
    ".a11y-dlg{position:fixed;inset:0;z-index:9999;background:rgba(31,26,23,.35);display:flex;align-items:flex-end;justify-content:center}.a11y-dlg[hidden]{display:none}.a11y-pn{background:#FFFDF9;color:#1F1A17;border-radius:22px 22px 0 0;padding:18px 20px calc(18px + env(safe-area-inset-bottom));width:100%;max-width:460px;box-shadow:0 -8px 30px rgba(31,26,23,.15);font:15px Inter,sans-serif}" +
    "@media(min-width:700px){.a11y-dlg{align-items:center}.a11y-pn{border-radius:22px}}.a11y-pn h2{font:700 18px Sora,Inter,sans-serif;margin:0 0 4px;display:flex;justify-content:space-between;align-items:center}.a11y-pn p{color:#6B5F55;font-size:13.5px;margin:0 0 12px}" +
    ".a11y-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #EADFCB}.a11y-row b{font-weight:600;display:block}.a11y-row small{color:#6B5F55;font-size:12.5px}" +
    ".a11y-seg{display:flex;border:1px solid #E0D2BA;border-radius:999px;overflow:hidden}.a11y-seg button{border:0;background:#FFFDF9;padding:8px 13px;font:600 14px Inter,sans-serif;cursor:pointer;color:#1F1A17;min-width:44px;min-height:40px}.a11y-seg button[aria-pressed=true]{background:#1F1A17;color:#F6EFE3}" +
    ".a11y-sw{position:relative;width:52px;height:30px;border-radius:15px;border:2px solid #8C7B6B;background:#EADFCB;cursor:pointer;flex:0 0 52px;padding:0}.a11y-sw::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#FFFDF9;box-shadow:0 1px 3px rgba(0,0,0,.25)}.a11y-sw[aria-checked=true]{background:#1F7A3A;border-color:#1F7A3A}.a11y-sw[aria-checked=true]::after{left:25px}" +
    ".a11y-x{border:1px solid #E0D2BA;background:#FFFDF9;border-radius:999px;padding:6px 14px;font:600 13px Inter,sans-serif;cursor:pointer;color:#1F1A17;min-height:36px}";
  var es = (root.lang || "").slice(0, 2) === "es";
  var T = es ? { btn: "Accesibilidad y lectura", title: "Accesibilidad", lead: "Ajusta cómo se ve y se lee Ovel. Se guarda en tu cuenta.", size: "Tamaño del texto", dys: "Lectura fácil", dysS: "Letra clara, más espacio entre letras y líneas. Ayuda con la dislexia.", hc: "Alto contraste", hcS: "Texto más oscuro, bordes más fuertes, enlaces subrayados.", rm: "Menos movimiento", rmS: "Quita animaciones y transiciones.", close: "Cerrar", skip: "Saltar al contenido" }
    : { btn: "Accessibility and reading", title: "Accessibility", lead: "Change how Ovel looks and reads. Saved to your account.", size: "Text size", dys: "Easy reading", dysS: "Clear letters, more space between letters and lines. Helps with dyslexia.", hc: "High contrast", hcS: "Darker text, stronger borders, underlined links.", rm: "Reduce motion", rmS: "Turns off animations and transitions.", close: "Close", skip: "Skip to content" };
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5M9 21l3-6 3 6"/></svg>';
  function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} apply(s); if (window.OvelAuth && OvelAuth.push) try { OvelAuth.push(); } catch (e) {} }

  // ---------- Fixes for every page ----------
  function nameOf(el) { return (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.textContent || "").trim(); }
  function fix(scope) {
    (scope || document).querySelectorAll("button,a[href],[role=button]").forEach(function (b) {
      if (!nameOf(b) && !b.querySelector("img[alt]:not([alt=''])")) { var t = b.getAttribute("title") || b.getAttribute("data-label"); if (t) b.setAttribute("aria-label", t); }
      b.querySelectorAll("svg:not([aria-hidden])").forEach(function (s) { if (nameOf(b)) s.setAttribute("aria-hidden", "true"); });
    });
    (scope || document).querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,select").forEach(function (f) {
      if (f.getAttribute("aria-label") || f.getAttribute("aria-labelledby") || (f.id && document.querySelector('label[for="' + f.id + '"]')) || f.closest("label")) return;
      var p = f.getAttribute("placeholder") || f.getAttribute("title"); if (p) f.setAttribute("aria-label", p.replace(/[…\.]+$/, ""));
    });
    (scope || document).querySelectorAll("img:not([alt])").forEach(function (i) { i.setAttribute("alt", ""); });
  }
  function current() {
    document.querySelectorAll("nav.tabs a").forEach(function (a) { if (a.classList.contains("on")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }

  // ---------- Settings panel ----------
  var dlg, last;
  function sw(k, label, sub, s) { return '<div class="a11y-row"><span id="a11y-l-' + k + '"><b>' + label + "</b><small>" + sub + '</small></span><button type="button" class="a11y-sw" role="switch" data-k="' + k + '" aria-checked="' + (!!s[k]) + '" aria-labelledby="a11y-l-' + k + '"></button></div>'; }
  function draw() {
    var s = get();
    dlg.innerHTML = '<div class="a11y-pn" role="dialog" aria-modal="true" aria-labelledby="a11y-t"><h2><span id="a11y-t">' + T.title + '</span><button type="button" class="a11y-x" data-close>' + T.close + "</button></h2><p>" + T.lead + "</p>" +
      '<div class="a11y-row"><b id="a11y-sz">' + T.size + '</b><div class="a11y-seg" role="group" aria-labelledby="a11y-sz">' + ["A", "A+", "A++"].map(function (x, i) { return '<button type="button" data-size="' + i + '" aria-pressed="' + ((s.size || 0) === i) + '">' + x + "</button>"; }).join("") + "</div></div>" +
      sw("dys", T.dys, T.dysS, s) + sw("hc", T.hc, T.hcS, s) + sw("rm", T.rm, T.rmS, s) + "</div>";
  }
  function open() { last = document.activeElement; draw(); dlg.hidden = false; var f = dlg.querySelector("button"); if (f) f.focus(); }
  function close() { dlg.hidden = true; if (last && last.focus) last.focus(); }
  function mount() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    // Skip link to the main content.
    var main = document.querySelector("main,#scroll,.main"); if (main) { if (!main.id) main.id = "main"; if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1"); var sk = document.createElement("a"); sk.className = "a11y-skip"; sk.href = "#" + main.id; sk.textContent = T.skip; sk.addEventListener("click", function (e) { e.preventDefault(); main.focus(); }); document.body.insertBefore(sk, document.body.firstChild); }
    dlg = document.createElement("div"); dlg.className = "a11y-dlg"; dlg.hidden = true; document.body.appendChild(dlg);
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest("[data-close]")) return close();
      var b = e.target.closest("button"); if (!b) return; var s = get();
      if (b.hasAttribute("data-size")) { s.size = +b.getAttribute("data-size"); save(s); draw(); dlg.querySelector('[data-size="' + s.size + '"]').focus(); }
      if (b.hasAttribute("data-k")) { var k = b.getAttribute("data-k"); s[k] = !s[k]; save(s); draw(); dlg.querySelector('[data-k="' + k + '"]').focus(); }
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "Tab") { var f = dlg.querySelectorAll("button"), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    // Buttons: app header, Ovel Code top bar (phone) and sidebar footer (desktop).
    [document.querySelector("header.top"), document.querySelector(".main > .top"), document.querySelector("#side .sfoot")].forEach(function (host) {
      if (!host) return; var b = document.createElement("button"); b.type = "button"; b.className = "a11y-btn"; b.setAttribute("aria-label", T.btn); b.setAttribute("aria-haspopup", "dialog"); b.innerHTML = ICON; b.addEventListener("click", open);
      if (host.matches(".sfoot")) { b.style.marginBottom = "4px"; host.insertBefore(b, host.firstChild); }
      else if (host.matches("header.top")) { var wrap = host.querySelector(".a11y-end") || host.lastElementChild; host.insertBefore(b, wrap && wrap.id === "installBtn" ? wrap : null); }
      else host.insertBefore(b, host.lastElementChild);
    });
    fix(); current();
    window.addEventListener("hashchange", function () { setTimeout(current, 0); });
    var pend = false; new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; fix(); current(); }, 400); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("storage", function (e) { if (e.key === K) apply(get()); });
  }
  // Follow the device's own reduced-motion setting until the user picks.
  try { if (get().rm == null && window.matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("a11y-rm"); } catch (e) {}
  window.OvelA11y = { open: function () { if (dlg) open(); }, apply: apply };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
