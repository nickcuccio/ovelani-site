/* Ovel's voice: reads Ovel's replies aloud with the browser's built-in speech (no cost, no account at a voice company).
   OvelSpeak.reply(el, text)  adds a Listen button to a reply and reads it when the voice is on.
   OvelSpeak.control()        returns the voice button + settings (on/off, voice, speed, preview).
   Settings live in localStorage "ovel-voice" (synced with the Ovel account): {on, rate, en, es}. Off by default. */
(function () {
  "use strict";
  if (window.OvelSpeak) return;
  var S = window.speechSynthesis;
  var KEY = "ovel-voice";
  function lang() { return (document.documentElement.lang || "en").slice(0, 2) === "es" ? "es" : "en"; }
  var T = {
    en: { listen: "Listen", stop: "Stop", voice: "Voice", on: "Voice on", off: "Voice off", settings: "Ovel's voice", readAuto: "Read replies aloud", pick: "Voice", speed: "Speed", preview: "Preview", sample: "Hi, I'm Ovel. This is how I'll sound.", none: "This browser has no voices to pick from." },
    es: { listen: "Escuchar", stop: "Parar", voice: "Voz", on: "Voz activada", off: "Voz apagada", settings: "La voz de Ovel", readAuto: "Leer respuestas en voz alta", pick: "Voz", speed: "Velocidad", preview: "Probar", sample: "Hola, soy Ovel. Así voy a sonar.", none: "Este navegador no tiene voces para elegir." }
  };
  function t(k) { return T[lang()][k]; }
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; } }
  function set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  // Voices: the browser's own, filtered to the page language, best-sounding first.
  var GOOD = /natural|neural|online|premium|enhanced|google|siri|samantha|aria|jenny|guy|ava|allison|daniel|karen|paulina|monica|dalia|jorge|elvira|alvaro|helena|sabina/i;
  function voices(lg) {
    if (!S) return [];
    var all = S.getVoices().filter(function (v) { return (v.lang || "").toLowerCase().slice(0, 2) === lg; });
    var seen = {};
    all = all.filter(function (v) { if (seen[v.name]) return false; seen[v.name] = 1; return true; });
    all.sort(function (a, b) { return (GOOD.test(b.name) ? 1 : 0) - (GOOD.test(a.name) ? 1 : 0) || (b.localService ? 0 : 1) - (a.localService ? 0 : 1); });
    return all.slice(0, 12);
  }
  function chosen(lg) {
    var list = voices(lg), name = get()[lg];
    for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i];
    return list[0] || null;
  }
  function label(v) {
    var n = v.name.replace(/^(Microsoft|Google|Apple)\s+/i, "").replace(/\s*\((Natural|Online|Enhanced|Premium)\)/ig, "").replace(/\s+-\s+.*$/, "");
    return n + " · " + v.lang.replace("_", "-");
  }

  // Speaking: clean the text, split into short pieces (some browsers stop long speech), queue them.
  function clean(x) {
    return String(x || "").replace(/```[\s\S]*?```/g, " ").replace(/https?:\/\/\S+/g, " ").replace(/[*#_`>|]+/g, " ")
      .replace(/\[([^\]]+)\]/g, "$1").replace(/^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim();
  }
  function pieces(x) {
    var out = [], cur = "";
    (x.match(/[^.!?¿¡]+[.!?]*\s*/g) || [x]).forEach(function (s) {
      if ((cur + s).length > 220 && cur) { out.push(cur); cur = ""; }
      cur += s;
    });
    if (cur.trim()) out.push(cur);
    return out;
  }
  var playing = null;
  function stop() { if (S) S.cancel(); if (playing) { playing.classList.remove("on"); playing.querySelector("span").textContent = t("listen"); } playing = null; }
  function speak(text, btn) {
    if (!S) return;
    stop();
    var nes = (String(text).match(/\b(el|la|los|las|que|para|con|una|por|es|tu|su)\b/gi) || []).length,
        nen = (String(text).match(/\b(the|and|to|of|you|is|your|for|with)\b/gi) || []).length;
    var lg = nes > nen * 1.5 ? "es" : nen > nes * 1.5 ? "en" : lang();
    var v = chosen(lg), rate = +get().rate || 1, list = pieces(clean(text));
    if (!list.length) return;
    if (btn) { playing = btn; btn.classList.add("on"); btn.querySelector("span").textContent = t("stop"); }
    list.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(p);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lg === "es" ? "es-US" : "en-US";
      u.rate = rate; u.pitch = 1;
      if (i === list.length - 1) u.onend = u.onerror = function () { if (playing === btn) stop(); };
      S.speak(u);
    });
  }

  var css = document.createElement("style");
  css.textContent =
    ".ovs-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid #E0D2BA;background:#FFFDF9;color:#1F1A17;border-radius:999px;min-height:32px;padding:0 12px;margin:8px 6px 0 0;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}" +
    ".ovs-btn svg{width:16px;height:16px;flex:none}.ovs-btn.on{background:#E8651A;border-color:#E8651A;color:#1F1A17}" +
    ".ovs-ctl{position:relative;display:inline-block}.ovs-ctl>.ovs-btn{margin:0}" +
    ".ovs-ctl>.ovs-btn[aria-pressed=true]{background:#1F1A17;color:#F6EFE3;border-color:#1F1A17}" +
    ".ovs-pop{position:absolute;right:0;top:calc(100% + 8px);z-index:2147483000;width:min(300px,86vw);background:#FFFDF9;border:1px solid #E0D2BA;border-radius:18px;box-shadow:0 14px 40px rgba(31,26,23,.18);padding:14px 16px;text-align:left;color:#1F1A17;font:14px/1.4 Inter,system-ui,sans-serif}" +
    ".ovs-pop b{display:block;font:700 15px Sora,Inter,sans-serif;margin-bottom:8px}.ovs-pop label{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 4px;font-weight:600;font-size:13px}" +
    ".ovs-pop select,.ovs-pop input[type=range]{width:100%;font:inherit;font-size:16px}.ovs-pop select{padding:8px 10px;border:1px solid #E0D2BA;border-radius:12px;background:#F6EFE3}" +
    ".ovs-pop input[type=checkbox]{width:22px;height:22px;accent-color:#E8651A}.ovs-pop .ovs-row{display:flex;gap:8px;margin-top:12px}" +
    ".ovs-pop .ovs-row button{flex:1;min-height:40px;border-radius:999px;border:0;font:600 14px Inter,sans-serif;cursor:pointer;background:#E8651A;color:#1F1A17}.ovs-pop .ovs-row button.k{background:#1F1A17;color:#F6EFE3}";
  document.head.appendChild(css);
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';

  function listenBtn(text) {
    var b = document.createElement("button"); b.type = "button"; b.className = "ovs-btn";
    b.innerHTML = ICON + "<span>" + t("listen") + "</span>";
    b.addEventListener("click", function () { if (playing === b) stop(); else speak(typeof text === "function" ? text() : text, b); });
    return b;
  }
  function reply(el, text) {
    if (!S || !el || !text) return;
    var b = listenBtn(text); el.appendChild(b);
    if (get().on) speak(text, b);
  }
  function control() {
    if (!S) return document.createElement("span");
    var wrap = document.createElement("span"); wrap.className = "ovs-ctl";
    var b = document.createElement("button"); b.type = "button"; b.className = "ovs-btn"; b.setAttribute("aria-haspopup", "dialog");
    var pop = document.createElement("div"); pop.className = "ovs-pop"; pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", t("settings"));
    function paint() { var on = !!get().on; b.setAttribute("aria-pressed", on ? "true" : "false"); b.innerHTML = ICON + "<span>" + (on ? t("on") : t("voice")) + "</span>"; }
    function build() {
      var s = get(), lg = lang(), list = voices(lg), cur = chosen(lg);
      pop.innerHTML = "<b>" + t("settings") + "</b>" +
        '<label>' + t("readAuto") + '<input type="checkbox" class="ovs-on"' + (s.on ? " checked" : "") + "></label>" +
        (list.length ? '<label for="ovsV">' + t("pick") + '</label><select id="ovsV" class="ovs-v">' + list.map(function (v) { return '<option value="' + v.name.replace(/"/g, "&quot;") + '"' + (cur && v.name === cur.name ? " selected" : "") + ">" + label(v).replace(/</g, "&lt;") + "</option>"; }).join("") + "</select>" : "<p>" + t("none") + "</p>") +
        '<label for="ovsR">' + t("speed") + ' <span class="ovs-rv">' + (+s.rate || 1).toFixed(1) + '×</span></label><input id="ovsR" class="ovs-r" type="range" min="0.7" max="1.6" step="0.1" value="' + (+s.rate || 1) + '">' +
        '<div class="ovs-row"><button type="button" class="ovs-p">' + t("preview") + '</button><button type="button" class="k ovs-c">OK</button></div>';
      pop.querySelector(".ovs-on").addEventListener("change", function (e) { var s2 = get(); s2.on = e.target.checked; set(s2); paint(); if (!s2.on) stop(); });
      var sel = pop.querySelector(".ovs-v"); if (sel) sel.addEventListener("change", function () { var s2 = get(); s2[lang()] = sel.value; set(s2); speak(t("sample")); });
      var r = pop.querySelector(".ovs-r"); r.addEventListener("input", function () { pop.querySelector(".ovs-rv").textContent = (+r.value).toFixed(1) + "×"; var s2 = get(); s2.rate = +r.value; set(s2); });
      r.addEventListener("change", function () { speak(t("sample")); });
      pop.querySelector(".ovs-p").addEventListener("click", function () { speak(t("sample")); });
      pop.querySelector(".ovs-c").addEventListener("click", function () { pop.hidden = true; });
    }
    b.addEventListener("click", function (e) { e.stopPropagation(); if (pop.hidden) { build(); pop.hidden = false; } else pop.hidden = true; });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) pop.hidden = true; });
    if (S.onvoiceschanged !== undefined) S.addEventListener("voiceschanged", function () { if (!pop.hidden) build(); });
    wrap.appendChild(b); wrap.appendChild(pop); paint();
    return wrap;
  }
  window.OvelSpeak = { reply: reply, control: control, speak: speak, stop: stop, listen: listenBtn, ok: !!S };
  if (S) { S.getVoices(); window.addEventListener("pagehide", stop); }
})();
