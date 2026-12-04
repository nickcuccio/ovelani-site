/* Ovel, Ovelani's AI mascot. Usage:
   <span data-ovel="listening|thinking|happy" data-size="120"></span>  (auto-rendered)
   Ovel.render(el, mood)  — change mood of an existing element
   Ovel.drawBadge(score, level) — returns a Promise<Blob> PNG "AI Ready" badge */
(function () {
  "use strict";
  var O = "#E8651A", INK = "#1F1A17", FACE = "#FFFDF9";
  var css = [
    ".ovel{display:inline-block;line-height:0}",
    ".ovel svg{width:100%;height:auto;overflow:visible}",
    ".ovel .ov-eye{transform-box:fill-box;transform-origin:center;animation:ovBlink 4.6s infinite}",
    ".ovel .ov-eyes{animation:ovLook 9s ease-in-out infinite}",
    ".ovel .ov-pulse{transform-box:fill-box;transform-origin:center;animation:ovPulse 2.6s ease-out infinite}",
    ".ovel .ov-spin{transform-box:fill-box;transform-origin:center;animation:ovSpin 3.2s linear infinite}",
    ".ovel .ov-dot{animation:ovDot 1.2s ease-in-out infinite}.ovel .ov-dot.d2{animation-delay:.2s}.ovel .ov-dot.d3{animation-delay:.4s}",
    ".ovel .ov-body{transform-box:fill-box;transform-origin:center bottom;animation:ovBob 3.6s ease-in-out infinite}",
    ".ovel.happy .ov-body{animation:ovHop .9s ease-in-out 2}",
    ".ovel .ov-spark{transform-box:fill-box;transform-origin:center;animation:ovSpark 1.4s ease-out infinite}",
    "@keyframes ovBlink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.12)}}",
    "@keyframes ovLook{0%,40%,100%{transform:translateX(0)}48%,58%{transform:translateX(2.5px)}66%,76%{transform:translateX(-2.5px)}}",
    "@keyframes ovPulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.55);opacity:0}}",
    "@keyframes ovSpin{to{transform:rotate(360deg)}}",
    "@keyframes ovDot{0%,100%{opacity:.25}50%{opacity:1}}",
    "@keyframes ovBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}",
    "@keyframes ovHop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-7px) scale(1.04,.97)}70%{transform:translateY(0) scale(1.03,.96)}}",
    "@keyframes ovSpark{0%{opacity:0;transform:scale(.6)}40%{opacity:1}100%{opacity:0;transform:scale(1.2)}}",
    "@media (prefers-reduced-motion:reduce){.ovel *{animation:none!important}}"
  ].join("");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function svg(mood, tone) {
    var BODY = tone === "dark" ? INK : O;
    var rings, face, extra = "";
    if (mood === "thinking") {
      rings = '<ellipse class="ov-spin" cx="60" cy="42" rx="54" ry="37" fill="none" stroke="' + O + '" stroke-width="2.4" stroke-dasharray="12 14" opacity=".6"/>';
      face = '<g><ellipse cx="53" cy="36" rx="4.6" ry="6" fill="' + FACE + '"/><ellipse cx="74" cy="36" rx="4.6" ry="6" fill="' + FACE + '"/></g>' +
             '<path d="M53 54 L67 54" stroke="' + FACE + '" stroke-width="2.8" stroke-linecap="round"/>';
      extra = '<circle class="ov-dot" cx="98" cy="14" r="3" fill="' + O + '"/><circle class="ov-dot d2" cx="106" cy="6" r="2.4" fill="' + O + '"/><circle class="ov-dot d3" cx="112" cy="-1" r="1.8" fill="' + O + '"/>';
    } else if (mood === "happy") {
      rings = '<ellipse cx="60" cy="42" rx="58" ry="40" fill="none" stroke="' + O + '" stroke-width="1.6" opacity=".28"/>' +
              '<ellipse cx="60" cy="42" rx="49" ry="33" fill="none" stroke="' + O + '" stroke-width="2.2" opacity=".55"/>';
      face = '<path d="M44 39 Q48.5 32 53 39" fill="none" stroke="' + FACE + '" stroke-width="2.8" stroke-linecap="round"/>' +
             '<path d="M67 39 Q71.5 32 76 39" fill="none" stroke="' + FACE + '" stroke-width="2.8" stroke-linecap="round"/>' +
             '<path d="M47 49 Q60 64 73 49 Z" fill="' + FACE + '"/>';
      extra = '<path class="ov-spark" d="M8 6 l7 7" stroke="' + O + '" stroke-width="2.6" stroke-linecap="round"/>' +
              '<path class="ov-spark" style="animation-delay:.3s" d="M112 4 l-7 8" stroke="' + O + '" stroke-width="2.6" stroke-linecap="round"/>' +
              '<path class="ov-spark" style="animation-delay:.6s" d="M60 -8 v9" stroke="' + O + '" stroke-width="2.6" stroke-linecap="round"/>';
    } else {
      rings = '<ellipse class="ov-pulse" cx="60" cy="42" rx="40" ry="27" fill="none" stroke="' + O + '" stroke-width="2.4"/>' +
              '<ellipse cx="60" cy="42" rx="52" ry="35" fill="none" stroke="' + O + '" stroke-width="1.8" opacity=".32"/>';
      face = '<g class="ov-eyes"><ellipse class="ov-eye" cx="48.5" cy="38" rx="4.6" ry="6" fill="' + FACE + '"/><ellipse class="ov-eye" cx="71.5" cy="38" rx="4.6" ry="6" fill="' + FACE + '"/></g>' +
             '<path d="M50 51 Q60 59 70 51" fill="none" stroke="' + FACE + '" stroke-width="2.8" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 -12 120 100" aria-hidden="true">' + rings + extra +
      '<g class="ov-body"><ellipse cx="60" cy="42" rx="40" ry="27" fill="' + BODY + '"/>' + face + '</g></svg>';
  }

  function render(el, mood) {
    mood = mood || el.getAttribute("data-ovel") || "listening";
    el.setAttribute("data-ovel", mood);
    el.classList.add("ovel");
    el.classList.toggle("happy", mood === "happy");
    var s = el.getAttribute("data-size"); if (s) el.style.width = s + "px";
    el.innerHTML = svg(mood, el.getAttribute("data-tone"));
    if (!el.hasAttribute("role")) { el.setAttribute("role", "img"); el.setAttribute("aria-label", "Ovel, Ovelani's AI"); }
  }

  function drawBadge(score, level, lang) {
    var ES = lang === "es";
    var c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
    var x = c.getContext("2d");
    x.fillStyle = "#F6EFE3"; x.fillRect(0, 0, 1080, 1080);
    function ell(cx, cy, rx, ry, fill, stroke, w, a) {
      x.save(); x.globalAlpha = a == null ? 1 : a; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = w; x.stroke(); } x.restore();
    }
    ell(1120, -20, 420, 276, null, O, 4, .25); ell(-60, 1110, 360, 236, null, O, 4, .25);
    // Ovel (happy)
    var cx = 540, cy = 300, s = 3.2;
    ell(cx, cy, 58 * s, 40 * s, null, O, 6, .28); ell(cx, cy, 49 * s, 33 * s, null, O, 7, .55);
    ell(cx, cy, 40 * s, 27 * s, O);
    x.strokeStyle = FACE; x.lineWidth = 9; x.lineCap = "round";
    [[-16, -3], [11.5, -3]].forEach(function (e) {
      x.beginPath(); x.moveTo(cx + e[0] * s, cy + e[1] * s); x.quadraticCurveTo(cx + (e[0] + 4.5) * s, cy + (e[1] - 7) * s, cx + (e[0] + 9) * s, cy + e[1] * s); x.stroke();
    });
    x.fillStyle = FACE; x.beginPath(); x.moveTo(cx - 13 * s, cy + 7 * s); x.quadraticCurveTo(cx, cy + 22 * s, cx + 13 * s, cy + 7 * s); x.closePath(); x.fill();
    ell(96, 90, 26, 17, null, O, 6, .55); ell(96, 90, 11, 7.5, O);
    x.textAlign = "left"; x.fillStyle = INK; x.font = "600 46px Sora, Inter, Arial, sans-serif"; x.fillText("ovelani", 136, 106);
    x.textAlign = "center";
    x.fillStyle = "#B8470C"; x.font = "600 34px Inter, Arial, sans-serif";
    x.fillText(ES ? "P R E P A R A C I Ó N   P A R A   L A   I A" : "A I   R E A D I N E S S   S C O R E", 540, 545);
    x.fillStyle = INK; x.font = "700 230px Sora, Inter, Arial, sans-serif"; x.fillText(String(score), 540, 760);
    x.fillStyle = "#6B5F55"; x.font = "500 40px Inter, Arial, sans-serif"; x.fillText(ES ? "de 100" : "out of 100", 540, 815);
    x.fillStyle = O; var lw = Math.max(360, x.measureText(level).width + 140);
    x.font = "600 46px Sora, Inter, Arial, sans-serif"; lw = Math.max(360, x.measureText(level).width + 120);
    x.beginPath(); x.ellipse(540, 900, lw / 2, 52, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = INK; x.fillText(level, 540, 916);
    x.fillStyle = "#3A322C"; x.font = "500 34px Inter, Arial, sans-serif"; x.fillText(ES ? "Revisa el tuyo gratis en ovelani.com/es/app" : "Check yours free at ovelani.com/app", 540, 1020);
    return new Promise(function (res) { c.toBlob(res, "image/png"); });
  }

  window.Ovel = { svg: svg, render: render, drawBadge: drawBadge };
  function init() { document.querySelectorAll("[data-ovel]").forEach(function (el) { render(el); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
