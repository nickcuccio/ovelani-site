/* Easy taps on phones: every button and link is at least 44px tall and
   wide, taps respond at once, and a press shows right away.
   Inline links inside sentences get a bigger invisible hit area (padding)
   so the text layout does not move. */
(function () {
  var MIN = 44, HL = "rgba(232,101,26,.18)";
  var css = "footer{padding-bottom:max(96px,calc(24px + env(safe-area-inset-bottom)))!important}html{touch-action:manipulation;-webkit-tap-highlight-color:" + HL + "}" +
    "@media (pointer:coarse),(max-width:700px){" +
    "a,button,summary,select,label,[role=button],input[type=submit],input[type=button]{touch-action:manipulation}" +
    "a:active,button:active,summary:active,[role=button]:active,.btn:active{opacity:.72;transition:opacity 0s}" +
    "input:not([type=checkbox]):not([type=radio]),select,textarea{min-height:" + MIN + "px;font-size:max(16px,1em)}" +
    ".btn+a:not(.btn){white-space:nowrap;display:inline-block;margin-top:10px}#langSel,select{min-height:" + MIN + "px!important}.fbw-btn{min-width:" + MIN + "px!important}input[type=checkbox],input[type=radio]{width:22px;height:22px}}";
  var st = document.createElement("style"); st.id = "tap-css"; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  var phone = function () { return window.matchMedia("(pointer:coarse),(max-width:700px)").matches; };
  var SKIP = "#ccA,.ovc-panel,.ovc-panel *,svg *,[data-tap-skip]";
  function inText(el, s) {
    if (s.display !== "inline") return false;
    var p = el.parentElement; if (!p) return false;
    var t = (p.textContent || "").trim().length, own = (el.textContent || "").trim().length;
    return t > own + 8;
  }
  function fix() {
    if (!phone()) return;
    document.querySelectorAll("a[href],button,summary,[role=button],input[type=submit],input[type=button]").forEach(function (el) {
      if (el.__tap || el.closest(SKIP)) return;
      var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      var s = getComputedStyle(el); if (s.position === "fixed") return;
      var needH = Math.max(0, MIN - r.height), needW = Math.max(0, MIN - r.width);
      if (!needH && !needW) return;
      el.__tap = 1;
      var par = el.parentElement, sole = par && (par.textContent || "").trim() === (el.textContent || "").trim();
      if (s.display === "inline" && sole && !/flex|grid/.test(getComputedStyle(par).display)) {
        // the only thing on its line: give it real space so neighbours never overlap
        var q = (Math.ceil(needH / 2) + 1); el.style.display = "inline-block"; el.style.paddingTop = q + "px"; el.style.paddingBottom = q + "px";
        if (needW) el.style.minWidth = MIN + "px";
      } else if (s.display === "inline") {
        // links inside or beside other text keep their size: padding them made their tap areas
        // overlap the next link or button, so a tap could open the wrong one (Dec 5, 2026)
        el.__tap = 0; return;
      } else {
        if (needH) { el.style.minHeight = MIN + "px"; if (/^(block|inline-block|list-item)$/.test(s.display)) { var p2 = (Math.ceil(needH / 2) + 1); el.style.paddingTop = (parseFloat(s.paddingTop) + p2) + "px"; el.style.paddingBottom = (parseFloat(s.paddingBottom) + p2) + "px"; } }
        if (needW) el.style.minWidth = MIN + "px";
        if (/flex/.test(s.display)) { el.style.alignItems = "center"; if (needW) el.style.justifyContent = "center"; }
      }
    });
  }
  function run() { fix(); setTimeout(fix, 1200); setTimeout(fix, 3500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
