/* Instant AI Snapshot: Ovel writes the Snapshot on the page, and the form still reaches hello@ovelani.com. */
(function () {
  "use strict";
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev";
  var W3 = "https://api.web3forms.com/submit";
  function sess() { try { var s = JSON.parse(localStorage.getItem("ovelauth-session") || "null"); if (!s || typeof s !== "string") return null; var p = JSON.parse(decodeURIComponent(escape(atob(s.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))))); return p.exp > Date.now() ? s : null; } catch (e) { return null; } }
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }

  ready(function () {
    var forms = [].filter.call(document.querySelectorAll("form"), function (f) {
      var s = f.querySelector('input[name="subject"]'); return s && s.value === "New Ovelani AI Snapshot request";
    });
    if (!forms.length) return;
    var css = document.createElement("style");
    css.textContent =
      ".ovs-box{background:#FFFDF9;border:1px solid #E0D2BA;border-radius:22px;padding:22px;color:#1F1A17}" +
      ".ovs-box h3{font-family:Sora,Inter,sans-serif;font-size:22px;margin:6px 0 4px;letter-spacing:-.02em}" +
      ".ovs-box .ovs-text{white-space:pre-wrap;font-size:16px;line-height:1.65;margin:14px 0 0}" +
      ".ovs-box .ovs-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}" +
      ".ovs-box button,.ovs-box a.ovs-a{border:0;border-radius:999px;padding:10px 18px;min-height:44px;font:600 15px Inter,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}" +
      ".ovs-box .ovs-p{background:#E8651A;color:#1F1A17}.ovs-box .ovs-d{background:#1F1A17;color:#F6EFE3}.ovs-box a.ovs-g{background:transparent;border:1.5px solid #1F1A17;color:#1F1A17}" +
      ".ovs-note{color:#6B5F55;font-size:14px;margin:8px 0 0}" +
      ".ovs-wait{display:flex;align-items:center;gap:14px}.ovs-wait p{margin:0}" +
      "@media print{body *{visibility:hidden}.ovs-box,.ovs-box *{visibility:visible}.ovs-box{position:absolute;left:0;top:0;border:0}.ovs-row{display:none!important}}";
    document.head.appendChild(css);
    forms.forEach(enhance);
  });

  function enhance(form) {
    var ES = (form.querySelector('input[name="language"]') || {}).value === "Spanish" || (document.documentElement.lang || "").slice(0, 2) === "es";
    var T = ES ? {
      gateT: "Recibimos tus datos.", gateP: "Crea una cuenta para ver tu Snapshot aquí mismo.", gateBtn: "Crear cuenta", gateIn: "Entrar", gateHref: "/es/app/",
      wait: "Ovel está escribiendo tu Snapshot…", wait2: "Tarda unos 20 segundos.",
      title: "Tu AI Snapshot", copy: "Copiar", copied: "¡Copiado!", print: "Guardar como PDF", plan: "Ver un Plan de Ejemplo", planHref: "/sample-plan.html",
      note: "Te enviamos una copia a tu correo.", offerT: "¿Quieres el plan completo, paso a paso?", offerP: "Tu Plan de Negocio con IA: herramientas, costos y un plan de 90 días hecho para tu negocio, listo en 48 horas.", buy: "Obtén Mi Plan, $149", setup: "O deja que lo instalemos por ti ($299) →"
    } : {
      gateT: "We got your details.", gateP: "Create an account to see your Snapshot right here.", gateBtn: "Create Account", gateIn: "Sign In", gateHref: "/app/",
      wait: "Ovel is writing your Snapshot…", wait2: "This takes about 20 seconds.",
      title: "Your AI Snapshot", copy: "Copy", copied: "Copied!", print: "Save as PDF", plan: "See a Sample Plan", planHref: "/sample-plan.html",
      note: "A copy is on its way to your inbox.", offerT: "Want the Full Step-by-Step Plan?", offerP: "Your AI Business Plan: tools, costs and a 90-day plan built for your business, delivered in 48 hours.", buy: "Get My Plan, $149", setup: "Or have us set it up for you ($299) →"
    };
    form.addEventListener("submit", function (e) {
      if (form.botcheck && form.botcheck.checked) return;
      if (!window.fetch || !window.JSON) return; // old browser: normal post
      e.preventDefault();
      var fd = new FormData(form), data = {};
      fd.forEach(function (v, k) { if (k !== "botcheck") data[k] = String(v); });
      var redirect = data.redirect; delete data.redirect;

      var box = document.createElement("div"); box.className = "ovs-box"; box.setAttribute("aria-live", "polite");
      box.innerHTML = '<div class="ovs-wait"><span class="ovs-ovel" style="display:block;width:96px"></span><div><p><b>' + T.wait + '</b></p><p class="ovs-note">' + T.wait2 + "</p></div></div>";
      form.style.display = "none"; form.parentNode.insertBefore(box, form.nextSibling);
      if (window.Ovel && Ovel.render) Ovel.render(box.querySelector(".ovs-ovel"), "thinking");
      box.scrollIntoView({ behavior: "smooth", block: "center" });

      var lines = ["Name: " + (data.name || ""), "Company: " + (data.business || ""), "Website: " + (data.website || "(none)"),
        "Industry: " + (data.industry || ""), "Company size: " + (data.company_size || ""),
        "What takes their time / what they want to grow: " + (data.message || "(not given)")];
      if (data.audience) lines.push("audience: " + data.audience);
      if (data.practice) lines.push("Practice: " + data.practice);
      if (data.readiness_score) lines.push("Readiness score: " + data.readiness_score);
      lines.push("language: " + (ES ? "Spanish" : "English"));

      var S = sess();
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
      (S ? fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl ? ctl.signal : undefined,
        body: JSON.stringify({ task: "snapshot", session: S, input: lines.join("\n"), context: "AI Snapshot request from the Ovelani website" }) })
        .then(function (r) { return r.json().then(function (j) { return r.ok && j.text ? j.text : ""; }); })
        .catch(function () { return ""; }) : Promise.resolve(""))
        .then(function (snap) {
          clearTimeout(timer);
          data.instant_snapshot = snap || (S ? "(not generated: write and email a Snapshot as usual)" : "(no account yet: invite them to create an account at ovelani.com/app/)");
          return fetch(W3, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
            .then(function (r) { return r.json(); }).catch(function () { return { success: false }; })
            .then(function (res) { if (res && res.success && window.gtag) window.gtag("event", "generate_lead", { lead_type: "ai_snapshot" }); return { snap: snap, sent: res && res.success }; });
        })
        .then(function (o) {
          if (!o.snap && !S) {
            box.innerHTML = '<span class="ovs-ovel" style="display:block;width:90px"></span><h3>' + T.gateT + '</h3><p style="margin:8px 0 0">' + T.gateP + '</p><div class="ovs-row"><a class="ovs-a ovs-p" href="' + T.gateHref + '">' + T.gateBtn + '</a><a class="ovs-a ovs-g" href="' + T.gateHref + '">' + T.gateIn + "</a></div>";
            if (window.Ovel && Ovel.render) Ovel.render(box.querySelector(".ovs-ovel"), "happy");
            return;
          }
          if (!o.snap) {
            if (o.sent && redirect) { location.href = redirect; return; }
            form.style.display = ""; box.remove(); if (redirect) { var h = document.createElement("input"); h.type = "hidden"; h.name = "redirect"; h.value = redirect; form.appendChild(h); } HTMLFormElement.prototype.submit.call(form); return;
          }
          box.innerHTML = '<span class="ovs-ovel" style="display:block;width:90px"></span><h3>' + T.title + '</h3><div class="ovs-text"></div>' +
            (o.sent ? '<p class="ovs-note">' + T.note + "</p>" : "") +
            '<div class="ovs-row"><button type="button" class="ovs-p">' + T.copy + '</button><button type="button" class="ovs-d">' + T.print + '</button><a class="ovs-a ovs-g" href="' + T.planHref + '">' + T.plan + "</a></div>"+
            '<div class="ovs-offer" style="margin-top:18px;padding:18px 20px;border:1px solid #E0D2BA;border-left:6px solid #E8651A;border-radius:18px;background:#FFFDF9"><b style="display:block;font-size:17px;margin-bottom:4px">' + T.offerT + '</b><p style="margin:0 0 12px">' + T.offerP + '</p><a href="https://buy.stripe.com/28E00k3Bp8Wt1fQb3n9IQ00" rel="noopener" style="display:inline-block;background:#E8651A;color:#1F1A17;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">' + T.buy + '</a> <a href="https://buy.stripe.com/00wcN61thegN1fQb3n9IQ01" rel="noopener" style="display:inline-block;margin:10px 0 0 6px;color:#C4520F;font-weight:600">' + T.setup + '</a></div>';
          box.querySelector(".ovs-text").textContent = o.snap;
          if (window.Ovel && Ovel.render) Ovel.render(box.querySelector(".ovs-ovel"), "happy");
          var cb = box.querySelector(".ovs-p");
          cb.addEventListener("click", function () { if (navigator.clipboard) navigator.clipboard.writeText(o.snap).then(function () { cb.textContent = T.copied; }); });
          box.querySelector(".ovs-d").addEventListener("click", function () { window.print(); });
          box.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
  }
})();
