function ovelBiz() {
  try {
    var list = JSON.parse(localStorage.getItem("ovel-accounts") || "null"); if (!list || !list.length) return "";
    var cur = JSON.parse(localStorage.getItem("ovel-account-active") || "null") || list[0].id, a = list[0];
    for (var i = 0; i < list.length; i++) if (list[i].id === cur) a = list[i];
    if (!a.biz && !a.notes && !a.goal) return "";
    return ["Account: " + a.name, a.biz ? "Business: " + a.biz : "", a.size ? "Size: " + a.size : "", a.goal ? "Main goal: " + a.goal : "", a.notes ? "Notes: " + a.notes : ""].filter(Boolean).join("\n").slice(0, 1500);
  } catch (e) { return ""; }
}
/* Load Ovel memory (saves lasting business facts for signed-in users). */
(function () { if (window.OvelMemory || document.querySelector('script[src^="/ovel-memory.js"]')) return; var m = document.createElement("script"); m.src = "/ovel-memory.js"; m.defer = true; document.head.appendChild(m); })();
/* Ask Ovel: site chat. Talks to the Ovel relay; falls back to the Snapshot form if it's down. */
(function () {
  "use strict";
  if (window.__ovelChat) return; window.__ovelChat = 1;
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev";
  var ES = (document.documentElement.lang || "").slice(0, 2) === "es";
  var T = ES ? {
    samples: [
      ["Pon precio a un proyecto web de $5,000 de tres formas.", "Tres opciones que puedes enviar:\n\nEsencial, $3,800: sitio de 5 páginas, una ronda de cambios, listo en 3 semanas.\nEstándar, $5,000: 8 páginas, formulario de reservas, dos rondas de cambios, listo en 4 semanas.\nPremium, $7,200: todo lo de Estándar más textos, SEO y 30 días de soporte.\n\nLa mayoría elige la del medio. Presenta Estándar primero, con las otras dos al lado."],
      ["Un cliente dice que mi precio es muy alto. ¿Qué respondo?", "Prueba: \"Le entiendo. ¿Con qué lo está comparando?\" Y escucha.\n\nSi es presupuesto: ofrece una primera fase más pequeña, no un descuento.\nSi es valor: une el precio a su resultado, por ejemplo \"Esto le ahorra a su equipo unas 10 horas a la semana.\"\nSi es otra cotización más baja: pregunta qué incluye.\n\nMantén tu precio. Recorta alcance, no tarifa."]
    ],
    btn: "Pregúntale a Ovel", title: "Ovel", sub: "La IA de Ovelani", ph: "Pídele algo a Ovel…", send: "Enviar",
    hi: "¡Hola! Soy Ovel, la IA de Ovelani. Pregúntame lo que quieras o pídeme que haga el trabajo: una propuesta, un correo, publicaciones, la respuesta a una reseña o una revisión de tu sitio web (pega el enlace).",
    chips: ["Revisa mi sitio web", "Escribe una propuesta", "Responde a una reseña", "¿Cómo me ayuda la IA?"],
    snap: "Pide tu Snapshot", snapHref: "/es/#contact", buy: "Pagar de forma segura",
    busy: "Ovel está tomando un respiro. Intenta de nuevo en unos minutos.", err: "Ahora no puedo responder. Pide tu Snapshot o escribe a hello@ovelani.com.",
    limit: "Llegaste al límite de mensajes de hoy. Pide tu Snapshot y te respondemos por correo.",
    close: "Cerrar chat", note: "Ovel es una IA y puede equivocarse.",
    lead: "¿Quieres que te contactemos? Deja tu correo y te escribimos con ideas para tu negocio.", name: "Tu nombre", email: "Tu correo", leadBtn: "Que Me Contacten", later: "Ahora no",
    copy: "Copiar", copied: "¡Copiado!", gate: "Ovel hace esto para tu propio negocio. Crea una cuenta para empezar.", gateBtn: "Crear cuenta", gateIn: "Entrar", gateHref: "/es/app/", plans: "Ver planes", plansHref: "/es/#pricing", more: "Mira otra respuesta de muestra:", sq: "Escribe un correo de seguimiento después de una cotización.", sa: "Asunto: Su cotización para el lunes\n\nHola Ana, gracias por su tiempo hoy. Le adjunto la cotización de $1,850 que hablamos. Si le parece bien, puedo empezar el lunes. Si tiene preguntas, solo responda a este correo.\n\nSaludos,\nCarlos", thanks: "¡Listo! Te escribiremos pronto a ", leadErr: "No se pudo enviar. Escríbenos a hello@ovelani.com.", emailMe: "Que me contacten"
  } : {
    samples: [
      ["Price a $5,000 website project three ways.", "Here are 3 options you can send:\n\nEssential, $3,800: 5-page site, one round of edits, live in 3 weeks.\nStandard, $5,000: 8 pages, booking form, two rounds of edits, live in 4 weeks.\nPremium, $7,200: everything in Standard plus copywriting, SEO setup and 30 days of support.\n\nMost clients pick the middle. Lead with Standard and show the other two beside it."],
      ["A client says my price is too high. What do I say?", "Try: \"I hear you. Can I ask what you're comparing it to?\" Then listen.\n\nIf it's budget: offer a smaller first phase, not a discount.\nIf it's value: tie the price to their result, like \"This saves your team about 10 hours a week.\"\nIf it's a cheaper quote: ask what theirs includes.\n\nHold your price. Cut scope, not rate."]
    ],
    btn: "Ask Ovel", title: "Ovel", sub: "Ovelani's AI", ph: "Ask Ovel to do something…", send: "Send",
    hi: "Hi! I'm Ovel, Ovelani's AI. Ask me anything, or have me do the work: a proposal, an email, social posts, a review reply or a review of your website (paste the link).",
    chips: ["Review my website", "Write a proposal", "Reply to a review", "How can AI help my business?"],
    snap: "Get My Snapshot", snapHref: "/#contact", buy: "Buy securely",
    busy: "Ovel is catching its breath. Please try again in a few minutes.", err: "I can't answer right now. Get your Snapshot or email hello@ovelani.com.",
    limit: "You've hit today's message limit. Get your Snapshot and we'll reply by email.",
    close: "Close chat", note: "Ovel is an AI and can make mistakes.",
    lead: "Want us to follow up? Leave your email and we'll send ideas for your business.", name: "Your name", email: "Your email", leadBtn: "Email Me", later: "Not now",
    copy: "Copy", copied: "Copied!", gate: "Ovel does this for your own business. Create an account to start.", gateBtn: "Create Account", gateIn: "Sign In", gateHref: "/app/", plans: "See Plans", plansHref: "/#pricing", more: "See another sample answer:", sq: "Write a follow-up email after a quote.", sa: "Subject: Your quote for Monday\n\nHi Ana, thanks for your time today. Attached is the $1,850 quote we talked about. If it looks good, I can start Monday. Any questions, just reply to this email.\n\nBest,\nCarlos", thanks: "Got it! We'll email you soon at ", leadErr: "Couldn't send that. Email hello@ovelani.com instead.", emailMe: "Email me"
  };
  function sess() { try { var s = JSON.parse(localStorage.getItem("ovelauth-session") || "null"); if (!s || typeof s !== "string") return null; var p = JSON.parse(decodeURIComponent(escape(atob(s.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))))); return p.exp > Date.now() ? s : null; } catch (e) { return null; } }
  var KEY = ES ? "ovel_chat_es" : "ovel_chat";
  var msgs = [];
  try { msgs = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) {}
  function store() { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-20))); } catch (e) {} }

  var css = document.createElement("style");
  css.textContent =
    ".ovc-btn{position:fixed;right:18px;bottom:18px;z-index:9990;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;background:#FFFDF9;color:#1F1A17;outline:1px solid #E0D2BA;font:600 15px/1 Inter,system-ui,sans-serif;padding:12px 20px 12px 12px;border-radius:50%/50%;min-height:52px;box-shadow:0 8px 24px rgba(31,26,23,.22)}" +
    ".ovc-btn:hover{background:#F6EFE3}.ovc-btn .ovc-face{width:42px;height:30px;display:block}" +
    "body.ovc-tabs .ovc-btn{bottom:84px}" +
    "@media (max-width:560px){.ovc-btn{padding:8px;min-height:0;width:56px;height:44px;justify-content:center;right:12px;bottom:12px;opacity:.95}.ovc-btn span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}body.ovc-tabs .ovc-btn{bottom:78px}}" +
    ".ovc-panel{position:fixed;right:18px;bottom:18px;z-index:9991;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 36px));background:#FFFDF9;border:1px solid #E0D2BA;border-radius:22px;box-shadow:0 16px 48px rgba(31,26,23,.28);display:none;flex-direction:column;overflow:hidden;font:15px/1.5 Inter,system-ui,sans-serif;color:#1F1A17}" +
    ".ovc-panel.on{display:flex}" +
    ".ovc-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#F6EFE3;border-bottom:1px solid #E0D2BA}" +
    ".ovc-head b{font-family:Sora,Inter,sans-serif;font-size:17px;display:block}.ovc-head small{color:#6B5F55}" +
    ".ovc-x{margin-left:auto;border:0;background:transparent;font-size:22px;cursor:pointer;color:#6B5F55;width:40px;height:40px;border-radius:12px}.ovc-x:hover{background:#EADFCB}" +
    ".ovc-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}" +
    ".ovc-m{max-width:85%;padding:10px 13px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word}" +
    ".ovc-m.a{background:#F6EFE3;align-self:flex-start;border-bottom-left-radius:6px}.ovc-m.u{background:#E8651A;color:#1F1A17;align-self:flex-end;border-bottom-right-radius:6px}" +
    ".ovc-m a{color:#B8470C;font-weight:600}" +
    ".ovc-buy{display:inline-block;margin-top:6px;background:#E8651A;color:#1F1A17!important;font-weight:700;text-decoration:none!important;padding:8px 16px;border-radius:999px}" +
    ".ovc-chip:hover{border-color:#6B5F55}.ovc-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}.ovc-chip{border:1px solid #E0D2BA;background:#F6EFE3;border-radius:999px;padding:6px 12px;font:500 13px Inter,sans-serif;cursor:pointer;color:#1F1A17}" +
    ".ovc-form{display:flex;gap:8px;padding:10px;border-top:1px solid #E0D2BA}" +
    ".ovc-form textarea{flex:1;min-width:0;border:1px solid #E0D2BA;background:#F6EFE3;border-radius:20px;padding:10px 14px;font:15px/1.4 Inter,sans-serif;color:#1F1A17;resize:none;max-height:140px;overflow-y:auto}" +
    ".ovc-panel .ovc-form textarea{min-height:44px!important;height:44px;margin:0!important;box-shadow:none!important;width:auto!important}.ovc-form{align-items:flex-end}.ovc-cp{display:block;margin-top:8px;border:1px solid #E0D2BA;background:#FFFDF9;border-radius:999px;padding:5px 12px;font:600 12.5px Inter,sans-serif;color:#1F1A17;cursor:pointer}" +
    ".ovc-form textarea:focus{outline:2px solid #6B5F55;border-color:transparent}" +
    ".ovc-form button{border:0;background:#1F1A17;color:#F6EFE3;border-radius:999px;padding:0 16px;font:600 14px Inter,sans-serif;cursor:pointer;min-height:42px}" +
    ".ovc-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 12px 10px;font-size:12px;color:#6B5F55}" +
    ".ovc-foot a{color:#B8470C;font-weight:600;text-decoration:none}" +
    ".ovc-dots span{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#E8651A;animation:ovcb 1s infinite}.ovc-dots span:nth-child(2){animation-delay:.15s}.ovc-dots span:nth-child(3){animation-delay:.3s}" +
    "@keyframes ovcb{0%,80%,100%{opacity:.3}40%{opacity:1}}" +
    ".ovc-lead{align-self:stretch;background:#FFFDF9;border:1px solid #E0D2BA;border-radius:16px;padding:12px;display:grid;gap:8px}" +
    ".ovc-lead p{margin:0}.ovc-lead input{border:1px solid #E0D2BA;background:#FFFDF9;border-radius:12px;padding:9px 12px;font:15px Inter,sans-serif;color:#1F1A17;min-width:0}" +
    ".ovc-lead input:focus{outline:2px solid #6B5F55;border-color:transparent}.ovc-lead .r{display:flex;gap:8px;flex-wrap:wrap}" +
    ".ovc-lead button{border:0;border-radius:999px;padding:9px 16px;font:600 14px Inter,sans-serif;cursor:pointer;min-height:40px}.ovc-lead .go{background:#E8651A;color:#1F1A17}.ovc-lead .no{background:transparent;color:#6B5F55}" +
    ".ovc-foot .ovc-em{border:0;background:none;padding:0;color:#B8470C;font:600 12px Inter,sans-serif;cursor:pointer}" +
    ".ovc-gate{align-self:stretch;background:#FFFDF9;border:1px solid #E0D2BA;border-left:6px solid #E8651A;border-radius:16px;padding:12px;display:grid;gap:10px}.ovc-gate p{margin:0;font-weight:600}.ovc-gate .r{display:flex;gap:8px;flex-wrap:wrap}.ovc-gate a{border-radius:999px;padding:9px 16px;font:600 14px Inter,sans-serif;text-decoration:none;min-height:40px;display:inline-flex;align-items:center}.ovc-gate .go{background:#E8651A;color:#1F1A17}.ovc-gate .in{border:1.5px solid #1F1A17;color:#1F1A17}.ovc-gate .sm{padding:9px 6px;color:#6B5F55;text-decoration:underline}.ovc-more{width:100%;font:600 12px Inter,sans-serif;color:#6B5F55}" +
    "@media print{.ovc-btn,.ovc-panel{display:none!important}}";
  document.head.appendChild(css);

  function face() {
    return '<svg class="ovc-face" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="70" rx="94" ry="62" fill="none" stroke="#E8651A" stroke-width="7" opacity=".3"/><ellipse cx="100" cy="70" rx="68" ry="45" fill="none" stroke="#E8651A" stroke-width="9" opacity=".6"/><ellipse cx="100" cy="70" rx="42" ry="28" fill="#E8651A"/><ellipse cx="87" cy="65" rx="4.5" ry="6" fill="#FFFDF9"/><ellipse cx="113" cy="65" rx="4.5" ry="6" fill="#FFFDF9"/><path d="M88 79q12 9 24 0" stroke="#FFFDF9" stroke-width="4.5" fill="none" stroke-linecap="round"/></svg>';
  }
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "ovc-btn"; btn.setAttribute("aria-label", T.btn); btn.title = T.btn; btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = face() + "<span>" + T.btn + "</span>";
  var panel = document.createElement("div");
  panel.className = "ovc-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", T.btn);
  panel.innerHTML =
    '<div class="ovc-head"><span data-ovel="happy" data-size="44"></span><span><b>' + T.title + '</b><small>' + T.sub + '</small></span><button type="button" class="ovc-x" aria-label="' + T.close + '">×</button></div>' +
    '<div class="ovc-log" aria-live="polite"></div><div class="ovc-chips"></div>' +
    '<form class="ovc-form"><textarea rows="1" maxlength="5000" placeholder="' + T.ph + '" aria-label="' + T.ph + '"></textarea><button type="submit">' + T.send + '</button></form>' +
    '<div class="ovc-foot"><span>' + T.note + '</span><span><button type="button" class="ovc-em">' + T.emailMe + '</button> · <a href="' + T.snapHref + '">' + T.snap + ' →</a></span></div>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  if (document.querySelector("nav.tabs")) document.body.classList.add("ovc-tabs");
  var log = panel.querySelector(".ovc-log"), chips = panel.querySelector(".ovc-chips"), form = panel.querySelector("form"), input = form.querySelector("textarea");
  function mic() { if (window.OvelVoice) OvelVoice.attach(input, { inline: true, onend: function (v) { if (v.trim()) ask(v); } }); }
  if (window.OvelVoice) mic(); else { var vs = document.createElement("script"); vs.src = "/ovel-voice.js?v=3"; vs.onload = mic; document.head.appendChild(vs); }
  function spk() { if (window.OvelSpeak && OvelSpeak.ok && !panel.querySelector(".ovs-ctl")) panel.querySelector(".ovc-head").insertBefore(OvelSpeak.control(), panel.querySelector(".ovc-x")); }
  if (window.OvelSpeak) spk(); else { var ss = document.createElement("script"); ss.src = "/ovel-speak.js?v=2"; ss.onload = spk; document.head.appendChild(ss); }

  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function linkify(s) {
    var text = String(s == null ? "" : s), out = "", end = 0, m;
    var tokens = /(https?:\/\/[^\s)<>"']+)|(^|[\s(])(\/[a-z0-9\-\/.#]*[a-z0-9\/#])/gi;
    function html(v) { return String(v).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
    while ((m = tokens.exec(text))) {
      out += html(text.slice(end, m.index));
      if (m[3] && !m[3].startsWith("//")) {
        out += html(m[2]) + '<a href="' + html(m[3]) + '">' + html(m[3]) + '</a>';
      } else if (m[1]) {
        var u = null;
        try { u = new URL(m[1]); } catch (e) {}
        var trusted = u && u.protocol === "https:" && !u.username && !u.password && !u.port;
        if (trusted && u.hostname === "buy.stripe.com") {
          out += '<a class="ovc-buy" href="' + html(u.href) + '" rel="noopener">' + html(T.buy || "Buy securely") + ' →</a>';
        } else if (trusted && (u.hostname === "ovelani.com" || u.hostname === "www.ovelani.com")) {
          out += '<a href="' + html(u.href) + '">' + html(m[1]) + '</a>';
        } else { out += html(m[0]); }
      } else { out += html(m[0]); }
      end = tokens.lastIndex;
    }
    return out + html(text.slice(end));
  }
  function addCopy(d, text) {
    if (!text || text.length < 350) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "ovc-cp"; b.textContent = T.copy;
    b.addEventListener("click", function () { try { navigator.clipboard.writeText(text).then(function () { b.textContent = T.copied; }); } catch (e) {} });
    d.appendChild(b);
  }
  function bubble(role, text) {
    var d = document.createElement("div"); d.className = "ovc-m " + (role === "user" ? "u" : "a");
    d.innerHTML = role === "user" ? esc(text) : linkify(text); if (role !== "user") addCopy(d, text); log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function gate() {
    if (log.lastElementChild && log.lastElementChild.classList.contains("ovc-gate")) { log.scrollTop = log.scrollHeight; return; }
    var g = document.createElement("div"); g.className = "ovc-gate";
    g.innerHTML = "<p>" + esc(T.gate) + '</p><div class="r"><a class="go" href="' + T.gateHref + '">' + esc(T.gateBtn) + '</a><a class="in" href="' + T.plansHref + '">' + esc(T.plans) + '</a><a class="sm" href="' + T.gateHref + '">' + esc(T.gateIn) + "</a></div>";
    log.appendChild(g); log.scrollTop = log.scrollHeight;
  }
  var seen = {};
  function sample(q, a) {
    var g = log.querySelector(".ovc-gate"); if (g) g.remove();
    seen[q] = 1; bubble("user", q); var d = bubble("assistant", a); if (window.OvelSpeak && OvelSpeak.ok) d.appendChild(OvelSpeak.listen(a)); gate();
    var left = T.samples.filter(function (x) { return !seen[x[0]]; });
    chips.innerHTML = left.length ? '<span class="ovc-more">' + esc(T.more) + "</span>" + left.map(function (x, k) { return '<button type="button" class="ovc-chip" data-s="' + T.samples.indexOf(x) + '">' + esc(x[0]) + "</button>"; }).join("") : "";
    [].forEach.call(chips.querySelectorAll(".ovc-chip"), function (c) { c.addEventListener("click", function () { var x = T.samples[+c.getAttribute("data-s")]; sample(x[0], x[1]); }); });
  }
  function draw() {
    log.innerHTML = ""; leadShown = false; bubble("assistant", T.hi);
    if (!sess()) { sample(T.sq, T.sa); return; }
    msgs.forEach(function (m) { bubble(m.role, m.content); });
    chips.innerHTML = msgs.length ? "" : T.chips.map(function (c) { return '<button type="button" class="ovc-chip">' + esc(c) + "</button>"; }).join("");
    [].forEach.call(chips.querySelectorAll(".ovc-chip"), function (c) { c.addEventListener("click", function () { ask(c.textContent); }); });
  }
  var LK = KEY + "_lead", leadDone = false, leadShown = false;
  try { leadDone = sessionStorage.getItem(LK) === "1"; } catch (e) {}
  function leadCard() {
    if (leadDone || leadShown) return; leadShown = true;
    var c = document.createElement("form"); c.className = "ovc-lead";
    c.innerHTML = "<p>" + esc(T.lead) + '</p><input name="name" autocomplete="name" placeholder="' + T.name + '" aria-label="' + T.name + '"><input name="email" type="email" required autocomplete="email" placeholder="' + T.email + '" aria-label="' + T.email + '"><input name="botcheck" type="checkbox" style="display:none" tabindex="-1" aria-hidden="true"><div class="r"><button class="go" type="submit">' + T.leadBtn + '</button><button class="no" type="button">' + T.later + "</button></div>";
    log.appendChild(c); log.scrollTop = log.scrollHeight;
    c.querySelector(".no").addEventListener("click", function () { c.remove(); });
    c.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = c.email.value.trim(); if (!em || c.botcheck.checked) return;
      var go = c.querySelector(".go"); go.disabled = true;
      var convo = msgs.map(function (m) { return (m.role === "user" ? "Visitor: " : "Ovel: ") + m.content; }).join("\n\n");
      fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: "83f2fdb6-37b2-49b2-8d1e-ed6f833524c8", subject: "New Ovelani chat lead", from_name: ES ? "Ovelani Website (Chat, Español)" : "Ovelani Website (Chat)",
          name: c.name.value.trim(), email: em, language: ES ? "Spanish" : "English", page: location.pathname, conversation: convo || "(no messages)" }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.success) throw 0;
          leadDone = true; try { sessionStorage.setItem(LK, "1"); } catch (e2) {}
          c.remove(); bubble("assistant", T.thanks + em + ".");
        })
        .catch(function () { go.disabled = false; bubble("assistant", T.leadErr); });
    });
    setTimeout(function () { var i = c.querySelector("input"); if (i) i.focus(); }, 30);
  }
  panel.querySelector(".ovc-em").addEventListener("click", function () { leadShown = false; leadCard(); });
  var busy = false;
  function ask(q) {
    q = (q || "").trim(); if (!q || busy) return;
    if (!sess()) { input.value = ""; gate(); return; }
    busy = true; chips.innerHTML = ""; msgs.push({ role: "user", content: q }); store(); bubble("user", q); input.value = ""; input.style.height = "auto";
    var wait = bubble("assistant", ""); wait.innerHTML = '<span class="ovc-dots"><span></span><span></span><span></span></span>';
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "chat", session: sess(), messages: msgs, page: location.pathname, title: document.title, profile: ovelBiz() }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j.text) {
          msgs.push({ role: "assistant", content: res.j.text }); store(); wait.innerHTML = linkify(res.j.text); addCopy(wait, res.j.text); if (window.OvelMemory) OvelMemory.learn(q, wait); if (window.OvelSpeak) OvelSpeak.reply(wait, res.j.text);
          var nu = msgs.filter(function (m) { return m.role === "user"; }).length;
          if (nu >= 2 || /@|email|correo|contact|price|cost|precio|cuesta|start|empez|sign up|hire|contratar/i.test(q)) leadCard();
        }
        else { msgs.pop(); store(); if (res.j && res.j.error === "signed_out") { wait.remove(); gate(); } else wait.innerHTML = linkify(res.j && res.j.error === "limit_user" ? T.limit : res.j && res.j.error === "busy" ? T.busy : T.err); }
      })
      .catch(function () { msgs.pop(); store(); wait.innerHTML = linkify(T.err); })
      .then(function () { busy = false; log.scrollTop = log.scrollHeight; input.focus(); });
  }
  function open() {
    panel.classList.add("on"); btn.style.display = "none"; draw();
    var av = panel.querySelector("[data-ovel]");
    av.style.cssText = "display:flex;align-items:center;justify-content:center;width:48px;height:36px;border-radius:50%;background:#FFFDF9;flex:none"; av.innerHTML = face();
    setTimeout(function () { input.focus(); }, 50);
  }
  window.OvelChat = { open: open, ask: function (q) { open(); setTimeout(function () { ask(q); }, 60); } };
  // Select any text on the page and an "Ask Ovel" pill pops up above it; tap it and Ovel explains that bit (normal sign-in rules apply).
  (function () {
    var es = /^es/.test(document.documentElement.lang || ""), pill = document.createElement("button"), picked = "";
    pill.type = "button"; pill.className = "ovc-sel"; pill.innerHTML = '<span class="ovc-sel-o" aria-hidden="true"></span>' + (es ? "Pregúntale a Ovel" : "Ask Ovel");
    var css = document.createElement("style");
    css.textContent = ".ovc-sel{position:fixed;z-index:9989;display:none;align-items:center;gap:7px;padding:8px 14px 8px 10px;border:0;border-radius:999px;background:#1F1A17;color:#FFFDF9;font:600 13.5px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 28px -8px rgba(31,26,23,.5);translate:-50% 0;opacity:1;scale:1;transition:opacity .16s,scale .16s,display .16s allow-discrete}" +
      ".ovc-sel.on{display:inline-flex}@starting-style{.ovc-sel.on{opacity:0;scale:.85}}.ovc-sel:hover{background:#E8651A}.ovc-sel:focus-visible{outline:3px solid #E8651A;outline-offset:2px}" +
      ".ovc-sel-o{width:18px;height:12px;border-radius:50%;background:#E8651A;box-shadow:0 0 0 2px rgba(232,101,26,.35)}.ovc-sel:hover .ovc-sel-o{background:#FFFDF9}" +
      ".ovc-sel::after{content:'';position:absolute;left:50%;bottom:-5px;width:10px;height:10px;background:inherit;transform:translateX(-50%) rotate(45deg);border-radius:2px}" +
      "@media print{.ovc-sel{display:none!important}}";
    document.head.appendChild(css); document.body.appendChild(pill);
    function hide() { pill.classList.remove("on"); }
    function check() {
      var s = window.getSelection && getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return hide();
      var t = String(s).replace(/\s+/g, " ").trim(), r = s.getRangeAt(0), el = r.commonAncestorContainer; if (el.nodeType !== 1) el = el.parentElement;
      if (t.length < 3 || t.length > 400 || !el || el.closest("input,textarea,[contenteditable],.ovc-panel,.ovc-sel,nav,header,footer,form")) return hide();
      var b = r.getBoundingClientRect(); if (!b.width) return hide();
      picked = t; pill.style.left = Math.max(70, Math.min(innerWidth - 70, b.left + b.width / 2)) + "px";
      var y = b.top - 46; pill.style.top = (y < 8 ? b.bottom + 12 : y) + "px"; pill.classList.add("on");
    }
    var tm = 0;
    document.addEventListener("selectionchange", function () { clearTimeout(tm); tm = setTimeout(check, 220); });
    addEventListener("scroll", hide, { passive: true }); addEventListener("resize", hide);
    pill.addEventListener("pointerdown", function (e) { e.preventDefault(); }); // keep the selection while clicking
    pill.addEventListener("click", function () {
      hide(); var q = (es ? "Explícame esto en palabras simples: “" : "Explain this in simple terms: “") + picked.slice(0, 400) + "”";
      if (getSelection) getSelection().removeAllRanges(); window.OvelChat.ask(q);
    });
  })();
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#ask-ovel"]');
    if (a) { e.preventDefault(); open(); }
  });
  if (location.hash === "#ask-ovel") setTimeout(open, 300);
  function close() { panel.classList.remove("on"); btn.style.display = ""; btn.focus(); }
  // Move the Ask Ovel button: press and slide it anywhere on screen (mouse or finger); a plain click still opens the chat.
  // It stays on screen and keeps its spot while you browse (this visit only).
  (function () {
    var css = document.createElement("style");
    css.textContent = ".ovc-btn{touch-action:none;-webkit-user-select:none;user-select:none}.ovc-btn.ovc-drag{cursor:grabbing;transition:none;opacity:.88;box-shadow:0 14px 34px rgba(31,26,23,.3)}";
    document.head.appendChild(css);
    var d = null, moved = false, KEY = "ovc-pos";
    function place(x, y) {
      var w = btn.offsetWidth, h = btn.offsetHeight, m = 8;
      x = Math.max(m, Math.min(innerWidth - w - m, x)); y = Math.max(m, Math.min(innerHeight - h - m, y));
      btn.style.left = x + "px"; btn.style.top = y + "px"; btn.style.right = "auto"; btn.style.bottom = "auto";
      return [x, y];
    }
    try { var sp = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (sp) setTimeout(function () { place(sp[0] * innerWidth, sp[1] * innerHeight); }, 0); } catch (e) {}
    btn.addEventListener("pointerdown", function (e) {
      if (e.button) return; e.preventDefault(); var r = btn.getBoundingClientRect();
      d = { x0: e.clientX, y0: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, on: false, id: e.pointerId }; moved = false;
    });
    document.addEventListener("pointermove", function (e) {
      if (!d) return;
      if (!d.on) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 7) return; d.on = true; moved = true; btn.classList.add("ovc-drag"); try { btn.setPointerCapture(d.id); } catch (er) {} }
      place(e.clientX - d.ox, e.clientY - d.oy);
    });
    function end() {
      if (!d) return; var was = d.on; d = null; btn.classList.remove("ovc-drag");
      if (was) { var r = btn.getBoundingClientRect(); try { sessionStorage.setItem(KEY, JSON.stringify([r.left / innerWidth, r.top / innerHeight])); } catch (e) {} }
    }
    document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
    btn.addEventListener("click", function (e) { if (moved) { moved = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    addEventListener("resize", function () { if (btn.style.left) { var r = btn.getBoundingClientRect(); place(r.left, r.top); } });
  })();
  btn.addEventListener("click", open);
  panel.querySelector(".ovc-x").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("on")) close(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
  function grow() { input.style.height = "auto"; input.style.height = Math.min(140, input.scrollHeight) + "px"; }
  input.addEventListener("input", grow);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); } });
})();
