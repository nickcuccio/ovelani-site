/* Industry ROI estimate: <div class="roi" data-rate="35" data-rows='[["Task",6],...]'></div>
   Visitor changes hours, share and hourly value; shows hours and dollars back per month vs. the AI Partner plan. */
(function () {
  "use strict";
  var ES = (document.documentElement.lang || "").slice(0, 2) === "es";
  var T = ES ? {
    h: "Lo Que Vale para Ti", lede: "Números de partida para tu sector. Cámbialos por los tuyos.",
    hrs: "h/semana", share: "Parte que Ovel puede hacer", rate: "Valor de una hora de tu equipo ($)",
    back: "horas al mes de vuelta", worth: "al mes en tiempo recuperado", plan: "El plan AI Partner cuesta $199 al mes (cada configuración, $299 una vez).",
    x: function (n) { return "Eso es unas " + n + " veces su costo."; }, note: "Estimación, no promesa. Tu plan usa tus números reales.",
    cta: "Ver Planes", href: "/es/#pricing",
    mail: "¿Te enviamos esta estimación?", mailSub: "Te escribimos con tus números y un plan para recuperar esas horas, en 1 día hábil.", em: "Tu correo", nm: "Tu nombre (opcional)", send: "Enviármela", ok: "¡Listo! Te escribimos pronto a ", bad: "No se pudo enviar. Escríbenos a hello@ovelani.com.", priv: "Solo para responderte. Nunca vendemos tu correo. Responde \u201cbasta\u201d y no escribimos más."
  } : {
    h: "What It's Worth to You", lede: "Starting numbers for your industry. Change them to yours.",
    hrs: "hrs/week", share: "Share Ovel can take", rate: "Value of one team hour ($)",
    back: "hours back a month", worth: "a month in time back", plan: "The AI Partner plan is $199 a month (each setup is $299 once).",
    x: function (n) { return "That's about " + n + "x what it costs."; }, note: "An estimate, not a promise. Your plan uses your real numbers.",
    cta: "See Plans", href: "/#pricing",
    mail: "Want this estimate by email?", mailSub: "We'll send your numbers and a plan to win those hours back, within 1 business day.", em: "Your email", nm: "Your name (optional)", send: "Email It to Me", ok: "Done! We'll write to you soon at ", bad: "Couldn't send that. Email hello@ovelani.com instead.", priv: "Only used to reply. We never sell your email. Reply \u201cstop\u201d and we won't write again."
  };
  var css = document.createElement("style");
  css.textContent =
    ".roi{background:#FFFDF9;border:1px solid #E0D2BA;border-radius:24px;padding:clamp(20px,3vw,30px);margin:36px 0 0}" +
    ".roi h2{margin:0 0 4px!important}.roi .lede{color:#6B5F55;margin:0 0 16px}" +
    ".roi .row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #EADFCB}" +
    ".roi .row span{flex:1;min-width:0}.roi .row label{display:flex;align-items:center;gap:8px;color:#6B5F55;font-size:14px;white-space:nowrap}" +
    ".roi input[type=number]{width:76px;font:600 16px Inter,sans-serif;padding:8px 10px;border:1px solid #E0D2BA;border-radius:12px;background:#F6EFE3;color:#1F1A17}" +
    ".roi input[type=range]{flex:1;accent-color:#E8651A;max-width:220px}" +
    ".roi .out{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0 10px}" +
    ".roi .big{background:#1F1A17;color:#F6EFE3;border-radius:18px;padding:16px 18px}.roi .big b{display:block;font:700 clamp(26px,4vw,34px) Sora,Inter,sans-serif;color:#E8651A}" +
    ".roi .vs{margin:6px 0 4px;font-weight:600}.roi .fine{color:#6B5F55;font-size:14px;margin:0 0 14px}" +
    ".roi form{margin-top:20px;padding-top:18px;border-top:1px solid #EADFCB;display:grid;gap:10px}.roi form b{font:600 17px Sora,Inter,sans-serif}.roi form p{margin:0;color:#6B5F55;font-size:14px}.roi form .fr{display:flex;gap:10px;flex-wrap:wrap}.roi form input{flex:1;min-width:180px;font:16px Inter,sans-serif;padding:11px 14px;border:1px solid #E0D2BA;border-radius:999px;background:#F6EFE3}.roi form button{border:0;cursor:pointer;font:600 15px Inter,sans-serif;border-radius:999px;padding:11px 20px;background:#1F1A17;color:#F6EFE3}.roi form .priv{font-size:12px}" +
    "@media (max-width:560px){.roi .row{flex-wrap:wrap}.roi .row span{flex-basis:100%}.roi .out{grid-template-columns:1fr}}";
  document.head.appendChild(css);
  function num(v, d) { v = parseFloat(v); return isFinite(v) && v >= 0 ? v : d; }
  function money(n) { return "$" + Math.round(n).toLocaleString(ES ? "es-US" : "en-US"); }
  [].forEach.call(document.querySelectorAll(".roi[data-rows]"), function (box) {
    var rows; try { rows = JSON.parse(box.getAttribute("data-rows")); } catch (e) { return; }
    var rate = num(box.getAttribute("data-rate"), 35), uid = Math.random().toString(36).slice(2, 7);
    var h = '<h2>' + T.h + '</h2><p class="lede">' + T.lede + "</p>";
    rows.forEach(function (r, i) {
      h += '<div class="row"><span id="rl' + uid + i + '">' + r[0] + '</span><label><input type="number" min="0" max="80" step="0.5" value="' + r[1] + '" data-h aria-labelledby="rl' + uid + i + '"> ' + T.hrs + "</label></div>";
    });
    h += '<div class="row"><span id="rs' + uid + '">' + T.share + '</span><label><input type="range" min="10" max="90" step="5" value="50" data-s aria-labelledby="rs' + uid + '"><b data-sv>50%</b></label></div>';
    h += '<div class="row"><span id="rr' + uid + '">' + T.rate + '</span><label><input type="number" min="0" max="1000" step="1" value="' + rate + '" data-r aria-labelledby="rr' + uid + '"></label></div>';
    h += '<div class="out"><div class="big"><b data-oh>0</b>' + T.back + '</div><div class="big"><b data-om>$0</b>' + T.worth + "</div></div>";
    h += '<p class="vs" data-vs></p><p class="fine">' + T.note + '</p><a class="btn" href="' + T.href + '">' + T.cta + "</a>";
    h += '<form novalidate><b>' + T.mail + '</b><p>' + T.mailSub + '</p><div class="fr"><input name="email" type="email" required autocomplete="email" inputmode="email" placeholder="' + T.em + '" aria-label="' + T.em + '"><input name="name" autocomplete="name" placeholder="' + T.nm + '" aria-label="' + T.nm + '"><input name="botcheck" type="checkbox" style="display:none" tabindex="-1" aria-hidden="true"><button type="submit">' + T.send + '</button></div><p class="priv">' + T.priv + ' <a href="' + (ES ? "/privacy.html" : "/privacy.html") + '">' + (ES ? "Privacidad" : "Privacy") + "</a></p></form>";
    box.innerHTML = h;
    var fm = box.querySelector("form");
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = fm.email.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || fm.botcheck.checked) { fm.email.focus(); return; }
      var ind = (document.querySelector("h1") || {}).textContent || document.title, lines = [];
      [].forEach.call(box.querySelectorAll(".row"), function (r) { var i = r.querySelector("input"); lines.push(r.querySelector("span").textContent + ": " + (i ? i.value : "")); });
      lines.push("Hours back a month: " + box.querySelector("[data-oh]").textContent, "Value a month: " + box.querySelector("[data-om]").textContent);
      var btn = fm.querySelector("button"); btn.disabled = true;
      fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({
        access_key: "83f2fdb6-37b2-49b2-8d1e-ed6f833524c8", subject: "New ROI estimate request (" + (ES ? "ES" : "EN") + "): " + ind.replace(/^(AI for|IA para)\s*/i, "").replace(/\.$/, ""),
        from_name: "Ovelani Website", request: "ROI estimate (" + (ES ? "ES" : "EN") + ")", page: location.pathname, name: fm.name.value.trim(), email: em, estimate: lines.join("\n")
      }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.success) throw 0;
        fm.innerHTML = "<p style=\"color:#1F1A17;font-weight:600\">" + T.ok + em.replace(/[<>&"]/g, "") + "</p>";
      }).catch(function () { btn.disabled = false; var p = fm.querySelector(".priv"); p.textContent = T.bad; });
    });
    function calc() {
      var hw = 0; [].forEach.call(box.querySelectorAll("[data-h]"), function (i) { hw += Math.min(num(i.value, 0), 80); });
      var s = num(box.querySelector("[data-s]").value, 50) / 100, r = Math.min(num(box.querySelector("[data-r]").value, 0), 1000);
      var mh = hw * s * 52 / 12, mv = mh * r, x = mv / 199;
      box.querySelector("[data-sv]").textContent = Math.round(s * 100) + "%";
      box.querySelector("[data-oh]").textContent = Math.round(mh);
      box.querySelector("[data-om]").textContent = money(mv);
      box.querySelector("[data-vs]").textContent = T.plan + (x >= 1.5 ? " " + T.x(x >= 10 ? Math.round(x) : Math.round(x * 10) / 10) : "");
    }
    box.addEventListener("input", function (e) { if (!e.target.closest("form")) calc(); }); calc();
  });
})();
