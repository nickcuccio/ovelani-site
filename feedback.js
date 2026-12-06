/* Customer feedback widget. One script, any site.
   Use: <script src="/feedback.js" defer></script>
   Options (data attributes on the script tag):
     data-inline="#id"   render the form inside that element instead of a floating button
     data-button="0"     no floating button (use with data-inline, or open it with FeedbackWidget.open())
     data-review-url     optional public review link, offered to everyone after they send (never only to happy customers)
   Language follows <html lang>. Theme and words come from CFG below, so each client gets its own copy. */
(function () {
  if (window.FeedbackWidget) return;
  var CFG = {
    endpoint: "https://ovel.cuccio-nicholas.workers.dev/",
    accent: "#E8651A", accentDark: "#B8470C", ink: "#1F1A17", muted: "#6B5F55", bg: "#FFFDF9", soft: "#F6EFE3", line: "#E0D2BA",
    font: "Inter,system-ui,sans-serif", head: "Sora,Inter,sans-serif",
    zBase: 9980,
    // Links can say where the person came from (?from=brief) and prefill an answer (&pick=...) or a star rating (&r=1-5).
    // Nothing sends until the person taps Send, so email link scanners never file feedback.
    src: {"call": {"en": {"title": "How Was Your Call?", "sub": "A rating and one line help us make the next call better. What was useful, and what was missing?", "ph": "Useful... missing..."}, "es": {"title": "¿Cómo Estuvo la Llamada?", "sub": "Una calificación y una línea nos ayudan a mejorar la próxima llamada. ¿Qué fue útil y qué faltó?", "ph": "Útil... faltó..."}}, "workshop": {"en": {"title": "How Was the Workshop?", "sub": "What will you use first, and what should we change for the next group?", "ph": "I'll use... change..."}, "es": {"title": "¿Cómo Estuvo el Taller?", "sub": "¿Qué usará primero y qué deberíamos cambiar para el próximo grupo?", "ph": "Usaré... cambiaría..."}}, "client": {"en": {"title": "How Is Our Work for You?", "sub": "Tell us what's working, what isn't and what you'd like next. We read every note.", "ph": "What should we keep, fix or add?"}, "es": {"title": "¿Cómo Va Nuestro Trabajo?", "sub": "Cuéntenos qué funciona, qué no y qué le gustaría después. Leemos cada mensaje.", "ph": "¿Qué mantenemos, arreglamos o agregamos?"}}},
    t: {
      en: { btn: "Feedback", title: "How Are We Doing?", sub: "Tell us what works, what doesn't and what you'd like next. We read every note.", rate: "Your rating", kinds: { idea: "Idea", problem: "Problem", praise: "Praise", general: "Other" }, msg: "Your feedback", ph: "What should we know?", name: "Name (optional)", email: "Email (optional)", contact: "You may email me about this", quote: "You may quote my words on the site, with my first name", send: "Send Feedback", sending: "Sending…", thanks: "Thank You!", thanksSub: "Your feedback is in. It helps us decide what to build and fix next.", review: "Want to tell others too? You can leave a public review here:", reviewBtn: "Leave a Review", close: "Close", err: "Couldn't send. Please try again in a minute.", need: "Add a rating or a few words first.", limit: "Thanks, we already got several notes from you today." },
      es: { btn: "Opinión", title: "¿Cómo Lo Estamos Haciendo?", sub: "Cuéntenos qué funciona, qué no y qué le gustaría ver. Leemos cada mensaje.", rate: "Su calificación", kinds: { idea: "Idea", problem: "Problema", praise: "Elogio", general: "Otro" }, msg: "Su opinión", ph: "¿Qué debemos saber?", name: "Nombre (opcional)", email: "Correo (opcional)", contact: "Pueden escribirme sobre esto", quote: "Pueden citar mis palabras en el sitio, con mi nombre de pila", send: "Enviar Opinión", sending: "Enviando…", thanks: "¡Gracias!", thanksSub: "Recibimos su opinión. Nos ayuda a decidir qué crear y mejorar.", review: "¿Quiere contarlo a otros? Puede dejar una reseña pública aquí:", reviewBtn: "Dejar una Reseña", close: "Cerrar", err: "No se pudo enviar. Inténtelo de nuevo en un minuto.", need: "Primero agregue una calificación o unas palabras.", limit: "Gracias, ya recibimos varios mensajes suyos hoy." }
    }
  };
  var me = document.currentScript || document.querySelector('script[src*="feedback.js"]');
  var opt = function (k) { return me && me.getAttribute("data-" + k); };
  var curLang = function () { return (document.documentElement.lang || "en").slice(0, 2) === "es" ? "es" : "en"; };
  var L = CFG.t[curLang()];
  var C = CFG, P = "fbw";
  var U = new URLSearchParams(location.search);
  var FROM = (U.get("from") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 20);
  var PICK = (U.get("pick") || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 120);
  var R0 = Math.round(+U.get("r") || 0); if (!(R0 >= 1 && R0 <= 5)) R0 = 0;

  var css = "." + P + "-btn{position:fixed;right:0;top:50%;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;z-index:" + C.zBase + ";background:" + C.ink + ";color:#fff;border:0;border-radius:0 10px 10px 0;padding:14px 8px;font:600 13px " + C.font + ";letter-spacing:.02em;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;gap:6px}" +
    "." + P + "-btn:hover{background:" + C.accentDark + "}" +
    "." + P + "-btn svg{width:15px;height:15px;transform:rotate(90deg)}" +
    "@media print{." + P + "-btn{display:none}}" +
    "." + P + "-ov{position:fixed;inset:0;z-index:" + (C.zBase + 30) + ";background:rgba(20,16,12,.45);display:flex;align-items:center;justify-content:center;padding:16px}" +
    "." + P + "-card{background:" + C.bg + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:20px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:22px 22px 18px;font:15px/1.5 " + C.font + ";box-shadow:0 20px 60px rgba(0,0,0,.25);position:relative;box-sizing:border-box}" +
    "." + P + "-in{max-width:560px;margin:0 auto;box-shadow:none}" +
    "." + P + "-card *{box-sizing:border-box}" +
    "." + P + "-card form{display:block;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;max-width:none;gap:0}" +
    "." + P + "-card label{grid-template-columns:none;gap:0;text-align:left}" +
    "." + P + "-card input[type=checkbox]{width:auto;height:auto;flex:none;margin:3px 0 0;accent-color:" + C.accent + "}" +
    "." + P + "-card h2{font:700 22px/1.25 " + C.head + ";margin:0 0 4px;letter-spacing:-.01em;color:" + C.ink + "}" +
    "." + P + "-card p{margin:0 0 14px;color:" + C.muted + "}" +
    "." + P + "-x{position:absolute;top:10px;right:12px;background:none;border:0;font-size:24px;line-height:1;color:" + C.muted + ";cursor:pointer;padding:6px}" +
    "." + P + "-lab{display:block;font-weight:600;font-size:14px;margin:12px 0 6px}" +
    "." + P + "-stars{display:flex;gap:4px}" +
    "." + P + "-stars button{background:none;border:0;padding:2px;cursor:pointer;font-size:30px;line-height:1;color:" + C.line + "}" +
    "." + P + "-stars button.on{color:" + (C.star || C.accent) + "}" +
    "." + P + "-kinds{display:flex;flex-wrap:wrap;gap:6px}" +
    "." + P + "-kinds button{border:1px solid " + C.line + ";background:" + C.soft + ";color:" + C.ink + ";border-radius:999px;padding:6px 12px;font:500 14px " + C.font + ";cursor:pointer}" +
    "." + P + "-kinds button.on{background:" + C.ink + ";color:#fff;border-color:" + C.ink + "}" +
    "." + P + "-card textarea,." + P + "-card input[type=text],." + P + "-card input[type=email]{width:100%;border:1px solid " + C.line + ";border-radius:12px;padding:10px 12px;font:15px " + C.font + ";background:#fff;color:" + C.ink + "}" +
    "." + P + "-card textarea{min-height:110px;resize:vertical}" +
    "." + P + "-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}" +
    "@media(max-width:480px){." + P + "-row{grid-template-columns:1fr}}" +
    "." + P + "-card ." + P + "-chk{display:flex;gap:8px;align-items:flex-start;font-size:14px;font-weight:400;color:" + C.muted + ";margin:10px 0 0;cursor:pointer}" +
        "." + P + "-go{margin-top:16px;width:100%;background:" + C.accent + ";color:#fff;border:0;border-radius:999px;padding:13px;font:700 16px " + C.font + ";cursor:pointer}" +
    "." + P + "-go:hover{background:" + C.accentDark + "}" +
    "." + P + "-go[disabled]{opacity:.6;cursor:default}" +
    "." + P + "-err{color:#B42318;font-size:14px;margin-top:8px;min-height:1em}" +
    "." + P + "-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    "." + P + "-rev{display:inline-block;margin-top:6px;background:" + C.ink + ";color:#fff;text-decoration:none;border-radius:999px;padding:10px 18px;font-weight:600}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function build(host, inline, onClose) {
    var lang = curLang(); L = CFG.t[lang];
    var rating = 0, kind = "general", S = (CFG.src[FROM] || {})[lang] || {};
    var card = document.createElement("div");
    card.className = P + "-card" + (inline ? " " + P + "-in" : "");
    card.setAttribute("role", inline ? "region" : "dialog");
    card.setAttribute("aria-label", L.title);
    var kinds = ["idea", "problem", "praise", "general"].map(function (k) { return '<button type="button" data-k="' + k + '"' + (k === kind ? ' class="on"' : "") + ">" + esc(L.kinds[k]) + "</button>"; }).join("");
    var stars = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-n="' + n + '" aria-label="' + n + ' / 5">★</button>'; }).join("");
    card.innerHTML = (inline ? "" : '<button type="button" class="' + P + '-x" aria-label="' + esc(L.close) + '">×</button>') +
      '<form novalidate><h2>' + esc(S.title || L.title) + "</h2><p>" + esc(S.sub || L.sub) + "</p>" +
      '<span class="' + P + '-lab">' + esc(L.rate) + '</span><div class="' + P + '-stars">' + stars + "</div>" +
      '<div class="' + P + '-kinds" style="margin-top:12px">' + kinds + "</div>" +
      '<label class="' + P + '-lab" for="' + P + '-m">' + esc(L.msg) + '</label><textarea id="' + P + '-m" maxlength="2000" placeholder="' + esc(S.ph || L.ph) + '"></textarea>' +
      '<div class="' + P + '-row"><input type="text" maxlength="80" autocomplete="given-name" placeholder="' + esc(L.name) + '" aria-label="' + esc(L.name) + '"><input type="email" maxlength="200" autocomplete="email" placeholder="' + esc(L.email) + '" aria-label="' + esc(L.email) + '"></div>' +
      '<input class="' + P + '-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="' + P + '-chk"><input type="checkbox" data-c="contact"> <span>' + esc(L.contact) + "</span></label>" +
      '<label class="' + P + '-chk"><input type="checkbox" data-c="quote"> <span>' + esc(L.quote) + "</span></label>" +
      '<button class="' + P + '-go" type="submit">' + esc(L.send) + '</button><div class="' + P + '-err" aria-live="polite"></div></form>';
    host.appendChild(card);
    var form = card.querySelector("form"), err = card.querySelector("." + P + "-err"), go = card.querySelector("." + P + "-go");
    card.querySelectorAll("." + P + "-stars button").forEach(function (b) {
      b.onclick = function () { rating = +b.getAttribute("data-n"); card.querySelectorAll("." + P + "-stars button").forEach(function (x) { x.classList.toggle("on", +x.getAttribute("data-n") <= rating); }); };
    });
    card.querySelectorAll("." + P + "-kinds button").forEach(function (b) {
      b.onclick = function () { kind = b.getAttribute("data-k"); card.querySelectorAll("." + P + "-kinds button").forEach(function (x) { x.classList.toggle("on", x === b); }); };
    });
    if (PICK) card.querySelector("textarea").value = PICK;
    if (R0) card.querySelector('[data-n="' + R0 + '"]').click();
    var x = card.querySelector("." + P + "-x"); if (x) x.onclick = onClose;
    form.onsubmit = function (e) {
      e.preventDefault();
      var msg = card.querySelector("textarea").value.trim();
      if (!rating && msg.length < 3) { err.textContent = L.need; return; }
      err.textContent = ""; go.disabled = true; go.textContent = L.sending;
      var ins = card.querySelectorAll("input");
      fetch(C.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        task: "feedback", rating: rating, kind: kind, message: msg, page: location.pathname + (FROM ? "?from=" + FROM : ""), lang: lang,
        name: ins[0].value, email: ins[1].value, website: ins[2].value,
        contact_ok: card.querySelector('[data-c="contact"]').checked, quote_ok: card.querySelector('[data-c="quote"]').checked
      }) }).then(function (r) {
        if (r.status === 429) throw "limit";
        if (!r.ok) throw "err";
        var rv = opt("review-url") || C.reviewUrl;
        card.innerHTML = (inline ? "" : '<button type="button" class="' + P + '-x" aria-label="' + esc(L.close) + '">×</button>') +
          "<h2>" + esc(L.thanks) + "</h2><p>" + esc(L.thanksSub) + "</p>" +
          (rv && /^https:\/\//.test(rv) ? "<p>" + esc(L.review) + '</p><a class="' + P + '-rev" href="' + esc(rv) + '" target="_blank" rel="noopener">' + esc(L.reviewBtn) + "</a>" : "");
        var x2 = card.querySelector("." + P + "-x"); if (x2) x2.onclick = onClose;
      }).catch(function (k) { go.disabled = false; go.textContent = L.send; err.textContent = k === "limit" ? L.limit : L.err; });
    };
    return card;
  }

  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; document.removeEventListener("keydown", onKey); } }
  function onKey(e) { if (e.key === "Escape") close(); }
  function open() {
    if (ov) return;
    ov = document.createElement("div"); ov.className = P + "-ov";
    ov.onclick = function (e) { if (e.target === ov) close(); };
    document.body.appendChild(ov);
    var c = build(ov, false, close);
    document.addEventListener("keydown", onKey);
    var f = c.querySelector(".fbw-stars button"); if (f) f.focus();
  }
  window.FeedbackWidget = { open: open, close: close };

  function start() {
    var inl = opt("inline"), host = inl && document.querySelector(inl), b = null, shown = curLang();
    if (host) build(host, true, function () {});
    if (opt("button") !== "0") {
      b = document.createElement("button");
      b.type = "button"; b.className = P + "-btn"; b.onclick = open; document.body.appendChild(b);
    }
    function label() { if (b) b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' + esc(CFG.t[curLang()].btn); }
    label();
    // Pages that switch language in place: relabel, and redraw an unsent inline form.
    new MutationObserver(function () {
      if (curLang() === shown) return; shown = curLang(); label();
      if (host && host.querySelector("form")) { host.innerHTML = ""; build(host, true, function () {}); }
      if (ov && ov.querySelector("form")) { close(); open(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
