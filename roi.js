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
    cta: "Ver Planes", href: "/es/#pricing"
  } : {
    h: "What It's Worth to You", lede: "Starting numbers for your industry. Change them to yours.",
    hrs: "hrs/week", share: "Share Ovel can take", rate: "Value of one team hour ($)",
    back: "hours back a month", worth: "a month in time back", plan: "The AI Partner plan is $199 a month (each setup is $299 once).",
    x: function (n) { return "That's about " + n + "x what it costs."; }, note: "An estimate, not a promise. Your plan uses your real numbers.",
    cta: "See Plans", href: "/#pricing"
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
    box.innerHTML = h;
    function calc() {
      var hw = 0; [].forEach.call(box.querySelectorAll("[data-h]"), function (i) { hw += Math.min(num(i.value, 0), 80); });
      var s = num(box.querySelector("[data-s]").value, 50) / 100, r = Math.min(num(box.querySelector("[data-r]").value, 0), 1000);
      var mh = hw * s * 52 / 12, mv = mh * r, x = mv / 199;
      box.querySelector("[data-sv]").textContent = Math.round(s * 100) + "%";
      box.querySelector("[data-oh]").textContent = Math.round(mh);
      box.querySelector("[data-om]").textContent = money(mv);
      box.querySelector("[data-vs]").textContent = T.plan + (x >= 1.5 ? " " + T.x(x >= 10 ? Math.round(x) : Math.round(x * 10) / 10) : "");
    }
    box.addEventListener("input", calc); calc();
  });
})();
