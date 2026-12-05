/* Ovelani careers form. Saves privately through the "ovel" Worker (task "apply"). Language follows <html lang>. */
(function () {
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev/";
  var box = document.getElementById("apply-form"); if (!box) return;
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var T = es ? {
    name: "Nombre", email: "Correo", area: "Área", loc: "Ciudad y país", link: "LinkedIn o portafolio (opcional)",
    note: "¿Qué harías en Ovelani?", noteHint: "Unas líneas bastan. Enlaces a trabajos reales valen más que un currículum.",
    consent: "Acepto que Ovelani guarde mi solicitud en privado hasta un año para considerarme para trabajos. Puedo pedir que la borren en cualquier momento.",
    send: "Enviar Solicitud", sending: "Enviando…",
    ok: "Recibida. Leemos cada solicitud y respondemos en 10 días hábiles.",
    err: "No se pudo enviar. Inténtalo de nuevo o escribe a hello@ovelani.com.", lim: "Demasiados envíos hoy. Inténtalo mañana.",
    need: "Completa nombre, correo, unas líneas (20+ caracteres) y la casilla de privacidad.",
    areas: [["consulting", "Consultoría de IA"], ["engineering", "Ingeniería"], ["sales", "Ventas y Alianzas"], ["design", "Diseño y Contenido"], ["other", "Otra"]]
  } : {
    name: "Name", email: "Email", area: "Area", loc: "City and country", link: "LinkedIn or portfolio (optional)",
    note: "What would you do at Ovelani?", noteHint: "A few lines is plenty. Links to real work beat a resume.",
    consent: "I agree Ovelani may keep my application privately for up to one year to consider me for roles. I can ask for it to be deleted at any time.",
    send: "Send Application", sending: "Sending…",
    ok: "Received. We read every application and reply within 10 business days.",
    err: "Couldn't send. Try again or email hello@ovelani.com.", lim: "Too many sends today. Try again tomorrow.",
    need: "Add your name, email, a few lines (20+ characters) and tick the privacy box.",
    areas: [["consulting", "AI Consulting"], ["engineering", "Engineering"], ["sales", "Sales and Partnerships"], ["design", "Design and Content"], ["other", "Other"]]
  };
  var css = document.createElement("style");
  css.textContent = ".af{background:#FFFDF9;border:1px solid #E0D2BA;border-radius:24px;padding:28px;display:grid;gap:14px;text-align:left}.af .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.af label{display:grid;gap:6px;font-weight:600;font-size:15px;color:#1F1A17}.af input,.af select,.af textarea{font:inherit;font-weight:400;border:1px solid #E0D2BA;border-radius:12px;padding:12px 14px;background:#fff;color:#1F1A17;min-height:48px;width:100%}.af textarea{min-height:130px;resize:vertical}.af input:focus,.af select:focus,.af textarea:focus{outline:2px solid #E8651A;outline-offset:1px}.af small{font-weight:400;color:#6B5F55}.af .ck{display:flex;gap:10px;align-items:flex-start;font-weight:400;font-size:14px;color:#3A322C}.af .ck input{width:22px;min-height:22px;height:22px;flex:none;margin-top:2px;accent-color:#E8651A}.af button{font:inherit;font-weight:600;font-size:17px;border:0;border-radius:999px;padding:15px 28px;background:#E8651A;color:#1F1A17;min-height:52px;cursor:pointer;justify-self:start}.af button:disabled{opacity:.6}.af .msg{margin:0;font-weight:600}.af .hp{position:absolute;left:-9999px}@media(max-width:640px){.af{padding:20px}.af .two{grid-template-columns:1fr}.af button{justify-self:stretch}}";
  document.head.appendChild(css);
  var f = document.createElement("form"); f.className = "af"; f.noValidate = true;
  f.innerHTML = '<div class="two"><label>' + T.name + '<input name="name" autocomplete="name" maxlength="100" required></label><label>' + T.email + '<input name="email" type="email" autocomplete="email" maxlength="200" required></label></div>' +
    '<div class="two"><label>' + T.area + '<select name="area">' + T.areas.map(function (a) { return '<option value="' + a[0] + '">' + a[1] + "</option>"; }).join("") + '</select></label><label>' + T.loc + '<input name="location" autocomplete="address-level2" maxlength="100"></label></div>' +
    '<label>' + T.link + '<input name="link" type="url" placeholder="https://" maxlength="300"></label>' +
    '<label>' + T.note + ' <small>' + T.noteHint + '</small><textarea name="note" maxlength="2000" required></textarea></label>' +
    '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<label class="ck"><input type="checkbox" name="consent"><span>' + T.consent + '</span></label>' +
    '<button type="submit">' + T.send + '</button><p class="msg" role="status" aria-live="polite"></p>';
  box.appendChild(f);
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var g = function (n) { return f.elements[n]; }, msg = f.querySelector(".msg"), b = f.querySelector("button");
    var link = g("link").value.trim(); if (link && !/^https:\/\//.test(link)) link = "https://" + link.replace(/^http:\/\//, "");
    var d = { task: "apply", name: g("name").value.trim(), email: g("email").value.trim(), area: g("area").value, location: g("location").value.trim(), link: link, note: g("note").value.trim(), consent: g("consent").checked, website: g("website").value, lang: es ? "es" : "en", page: location.pathname };
    if (!d.name || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email) || d.note.length < 20 || !d.consent) { msg.style.color = "#B42318"; msg.textContent = T.need; return; }
    b.disabled = true; b.textContent = T.sending; msg.textContent = "";
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) { f.innerHTML = '<p class="msg" role="status" style="color:#1F1A17;font-size:18px">' + T.ok + "</p>"; return; }
        b.disabled = false; b.textContent = T.send; msg.style.color = "#B42318"; msg.textContent = res.j && /^limit/.test(res.j.error) ? T.lim : T.err;
      })
      .catch(function () { b.disabled = false; b.textContent = T.send; msg.style.color = "#B42318"; msg.textContent = T.err; });
  });
})();
