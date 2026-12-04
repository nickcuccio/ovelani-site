/* Talk to Ovel: adds a mic button to any textarea/input with data-voice (and exposes OvelVoice.attach).
   Uses the browser's built-in speech recognition (Chrome, Edge, Safari). Hidden where unsupported. */
(function () {
  "use strict";
  if (window.OvelVoice) return;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // iPhones/iPads: website voice is unreliable there, and the keyboard mic already works everywhere, so skip our button.
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (IOS) SR = null;
  var ES = (document.documentElement.lang || "").slice(0, 2) === "es";
  var T = ES ? { start: "Hablar con Ovel", stop: "Dejar de escuchar", listening: "Escuchando… toca para parar", denied: "No se puede usar el micrófono aquí. Toca el micrófono de tu teclado." }
             : { start: "Talk to Ovel", stop: "Stop listening", listening: "Listening… tap to stop", denied: "Can't use the mic here. Tap the mic on your keyboard instead." };
  var css = document.createElement("style");
  css.textContent =
    ".ovv-wrap{position:relative;display:block}" +
    ".ovv-wrap>textarea{display:block;padding-bottom:54px!important;scroll-padding-bottom:54px}" +
    ".ovv-mic{position:absolute;left:11px;bottom:11px;z-index:2;display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;background:#1F1A17;color:#F6EFE3;border-radius:999px;height:34px;padding:0 12px 0 10px;font:600 13px Inter,system-ui,sans-serif}" +
    ".ovv-mic svg{width:16px;height:16px;flex:none}" +
    ".ovv-mic.on{background:#E8651A;color:#1F1A17;animation:ovvp 1.2s ease-in-out infinite}" +
    ".ovv-mic.inline{position:static;height:42px;width:42px;padding:0;justify-content:center;flex:none}" +
    ".ovv-mic.inline span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}" +
    "@keyframes ovvp{0%,100%{box-shadow:0 0 0 0 rgba(232,101,26,.5)}50%{box-shadow:0 0 0 8px rgba(232,101,26,0)}}" +
    "@media print{.ovv-mic{display:none!important}}";
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var active = null;

  function attach(field, opts) {
    if (!SR || !field || field.getAttribute("data-ovv")) return null;
    field.setAttribute("data-ovv", "1");
    opts = opts || {};
    if (!css.parentNode) document.head.appendChild(css);
    var b = document.createElement("button");
    b.type = "button"; b.className = "ovv-mic" + (opts.inline ? " inline" : "");
    b.setAttribute("aria-label", T.start); b.title = T.start;
    b.innerHTML = MIC + "<span>" + T.start + "</span>";
    if (opts.inline) { field.parentNode.insertBefore(b, field.nextSibling); }
    else {
      var w = document.createElement("span"); w.className = "ovv-wrap";
      field.parentNode.insertBefore(w, field); w.appendChild(field); w.appendChild(b);
    }
    var rec = null, base = "", blocked = false;
    function label(on) {
      b.classList.toggle("on", on);
      var txt = on ? (opts.inline ? T.stop : T.listening) : T.start;
      b.setAttribute("aria-label", on ? T.stop : T.start); b.title = on ? T.stop : T.start;
      b.querySelector("span").textContent = txt;
    }
    function stop() { if (rec) { try { rec.stop(); } catch (e) {} } }
    b.addEventListener("click", function () {
      if (rec) { stop(); return; }
      if (active && active !== stop) active();
      rec = new SR();
      rec.lang = opts.lang || (ES ? "es-US" : "en-US");
      rec.continuous = true; rec.interimResults = true;
      base = field.value ? field.value.replace(/\s*$/, " ") : "";
      rec.onresult = function (e) {
        var fin = "", tmp = "";
        for (var i = 0; i < e.results.length; i++) { var r = e.results[i]; if (r.isFinal) fin += r[0].transcript; else tmp += r[0].transcript; }
        field.value = base + fin + tmp;
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.scrollTop = field.scrollHeight;
      };
      rec.onerror = function (e) {
        if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
          blocked = true; field.setAttribute("placeholder", T.denied); b.style.display = "none"; field.focus();
        }
      };
      rec.onend = function () { rec = null; active = null; label(false); field.focus(); if (opts.onend) opts.onend(field.value); };
      try { rec.start(); active = stop; label(true); } catch (e) { rec = null; }
    });
    return b;
  }
  window.OvelVoice = { supported: !!SR, attach: attach };
  function auto() { [].forEach.call(document.querySelectorAll("[data-voice]"), function (el) { attach(el); }); }
  if (document.readyState !== "loading") auto(); else document.addEventListener("DOMContentLoaded", auto);
})();
