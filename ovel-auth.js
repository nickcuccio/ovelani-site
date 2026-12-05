/* Ovel sign-in: Sign in with Google, then sync the user's Ovel data (accounts, chats, drafts) across devices.
   Pages that require sign-in include this file in <head> with data-require="1". */
(function () {
  "use strict";
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev";
  var CLIENT_ID = "249384028281-eojq9h3n9i3a93olrs3prt8p2kc3r5bb.apps.googleusercontent.com";
  var SKEY = "ovelauth-session", UKEY = "ovelauth-user", IDKEY = "ovelauth-uid";
  var script = document.currentScript;
  var REQUIRE = script && script.getAttribute("data-require") === "1";
  var es = /^es/i.test(document.documentElement.lang || "");
  var T = es ? {
    title: "Inicia sesión para usar Ovel",
    sub: "Tus cuentas, chats y borradores se guardan en tu cuenta y te siguen en todos tus dispositivos.",
    note: "Solo usamos tu nombre y correo para tu cuenta de Ovel. <a href=\"/privacy.html\">Privacidad</a>",
    err: "No se pudo iniciar sesión. Inténtalo de nuevo.",
    out: "Cerrar sesión", back: "Volver a Ovelani", home: "/es/",
    or: "o usa tu correo", emailph: "tu@correo.com", send: "Enviarme un enlace", sent: "Listo. Revisa tu correo y toca el enlace para entrar (revisa también spam).", bad: "Escribe un correo válido.", again: "Abre el enlace en el mismo dispositivo donde lo pediste, o pide uno nuevo.", ask: "Confirma tu correo para terminar de entrar:", limit: "Demasiados intentos. Inténtalo más tarde.",
    usepw: "Usar contraseña", uselink: "Usar enlace por correo", pwph: "Contraseña (8+ caracteres)", signin: "Entrar", create: "Crear cuenta", forgot: "¿Olvidaste tu contraseña?", verify: "Te enviamos un correo para confirmar tu dirección. Confírmala y luego entra.", exists: "Ese correo ya tiene cuenta. Usa Entrar.", badlogin: "Correo o contraseña incorrectos.", weak: "Usa al menos 8 caracteres.", resetsent: "Si hay una cuenta con ese correo, te enviamos un enlace para cambiar la contraseña."
  } : {
    title: "Sign in to use Ovel",
    sub: "Your accounts, chats and drafts are saved to your account and follow you on every device.",
    note: "We only use your name and email for your Ovel account. <a href=\"/privacy.html\">Privacy</a>",
    err: "Sign-in didn't work. Please try again.",
    out: "Sign out", back: "Back to Ovelani", home: "/",
    or: "or use your email", emailph: "you@email.com", send: "Email me a sign-in link", sent: "Done. Check your email and tap the link to sign in (check spam too).", bad: "Enter a valid email.", again: "Open the link on the same device where you asked for it, or request a new one.", ask: "Confirm your email to finish signing in:", limit: "Too many tries. Please try again later.",
    usepw: "Use a password instead", uselink: "Email me a link instead", pwph: "Password (8+ characters)", signin: "Sign In", create: "Create Account", forgot: "Forgot password?", verify: "We sent you an email to confirm your address. Confirm it, then sign in.", exists: "That email already has an account. Use Sign In.", badlogin: "Wrong email or password.", weak: "Use at least 8 characters.", resetsent: "If there's an account with that email, we sent a link to reset the password."
  };

  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function session() {
    var s = get(SKEY);
    if (!s || typeof s !== "string") return null;
    try {
      var p = JSON.parse(decodeURIComponent(escape(atob(s.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")))));
      return p.exp > Date.now() ? s : null;
    } catch (e) { return null; }
  }
  function syncKeys() {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^ovel[-_]/.test(k)) out.push(k); } } catch (e) {}
    return out;
  }
  function snapshot() { var d = {}; syncKeys().forEach(function (k) { d[k] = localStorage.getItem(k); }); return d; }
  function clearLocal() { syncKeys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); }
  function post(body) {
    return fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
  }

  /* ---- sync ---- */
  var last = "", timer = null;
  function push() {
    var s = session(); if (!s) return Promise.resolve();
    var d = snapshot(), str = JSON.stringify(d);
    if (str === last || str.length > 380000) return Promise.resolve();
    return post({ task: "sync_put", session: s, data: d }).then(function (r) { if (r.ok) last = str; if (r.j && r.j.error === "signed_out") signOut(true); }).catch(function () {});
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(push, 15000); }
  function pull() {
    var s = session(); if (!s) return Promise.resolve(false);
    return post({ task: "sync_get", session: s }).then(function (r) {
      if (!r.ok) { if (r.j && r.j.error === "signed_out") signOut(true); return false; }
      var d = r.j && r.j.data; var changed = false;
      if (d && typeof d === "object") Object.keys(d).forEach(function (k) {
        if (/^ovel[-_]/.test(k) && typeof d[k] === "string" && localStorage.getItem(k) !== d[k]) { try { localStorage.setItem(k, d[k]); changed = true; } catch (e) {} }
      });
      last = JSON.stringify(snapshot());
      if (changed) try { window.dispatchEvent(new Event("ovel-synced")); } catch (e) {}
      return changed;
    }).catch(function () { return false; });
  }
  if (session()) {
    var origSet = Storage.prototype.setItem, origRemove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { origSet.apply(this, arguments); if (this === window.localStorage && /^ovel[-_]/.test(k)) schedule(); };
    Storage.prototype.removeItem = function (k) { origRemove.apply(this, arguments); if (this === window.localStorage && /^ovel[-_]/.test(k)) schedule(); };
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") push(); });
  }

  /* ---- sign out ---- */
  function signOut(silent) {
    var done = function () { clearLocal(); try { localStorage.removeItem(SKEY); localStorage.removeItem(UKEY); } catch (e) {} try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) {} location.reload(); };
    if (silent) return done();
    push().then(done, done);
  }

  /* ---- sign-in screen ---- */
  function loadGsi(cb) {
    if (window.google && google.accounts && google.accounts.id) return cb();
    var g = document.createElement("script"); g.src = "https://accounts.google.com/gsi/client"; g.async = true; g.onload = cb; document.head.appendChild(g);
  }
  function showGate() {
    var st = document.createElement("style");
    st.textContent = "#ovelAuth{position:fixed;inset:0;z-index:9999;background:#F6EFE3;display:flex;align-items:center;justify-content:center;padding:24px;font-family:Inter,system-ui,sans-serif;color:#1F1A17}" +
      "#ovelAuth .c{max-width:420px;width:100%;text-align:center}#ovelAuth h1{font:600 30px/1.15 Sora,Inter,sans-serif;letter-spacing:-.03em;margin:18px 0 10px}" +
      "#ovelAuth p{color:#3A322C;margin:0 0 22px;line-height:1.55}#ovelAuth .g{display:flex;justify-content:center;min-height:44px}#ovelAuth small{display:block;margin-top:18px;color:#6B5F55;font-size:13px}" +
      "#ovelAuth .or{display:flex;align-items:center;gap:10px;color:#6B5F55;font-size:13px;margin:18px 0 12px}#ovelAuth .or:before,#ovelAuth .or:after{content:'';flex:1;height:1px;background:#E0D2BA}" +
      "#ovelAuth form{display:flex;flex-direction:column;gap:10px;max-width:300px;margin:0 auto}#ovelAuth input{min-height:46px;border:1px solid #E0D2BA;border-radius:999px;padding:0 18px;font:16px Inter,sans-serif;background:#FFFDF9;color:#1F1A17}" +
      "#ovelAuth form button{min-height:46px;border:0;border-radius:999px;background:#E8651A;color:#1F1A17;font:600 15px Inter,sans-serif;cursor:pointer}#ovelAuth form button.ghost{background:transparent;border:1.5px solid #1F1A17}#ovelAuth [hidden]{display:none!important}#ovelAuth .ok{color:#14623f;font-size:14px;margin:10px 0 0}" +
      "#ovelAuth a{color:#B8470C}#ovelAuth .err{color:#B42318;font-size:14px;min-height:20px;margin:12px 0 0}#ovelAuth .back{display:inline-block;margin-top:14px;font-weight:600}";
    document.head.appendChild(st);
    var d = document.createElement("div"); d.id = "ovelAuth"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "ovelAuthT");
    d.innerHTML = '<div class="c"><svg width="96" height="64" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="70" rx="94" ry="62" fill="none" stroke="#E8651A" stroke-width="3" opacity=".3"/><ellipse cx="100" cy="70" rx="70" ry="46" fill="none" stroke="#E8651A" stroke-width="5" opacity=".6"/><ellipse cx="100" cy="70" rx="40" ry="26" fill="#E8651A"/><ellipse cx="89" cy="66" rx="4.5" ry="6" fill="#1F1A17"/><ellipse cx="111" cy="66" rx="4.5" ry="6" fill="#1F1A17"/><path d="M90 79 Q100 87 110 79" fill="none" stroke="#1F1A17" stroke-width="3" stroke-linecap="round"/></svg>' +
      '<h1 id="ovelAuthT">' + T.title + '</h1><p>' + T.sub + '</p><div class="g" id="ovelAuthBtn"></div><div id="ovelEmail" hidden><div class="or">' + T.or + '</div><form id="ovelEmailF"><label for="ovelEmailI" style="position:absolute;left:-9999px">Email</label><input id="ovelEmailI" type="email" autocomplete="email" required placeholder="' + T.emailph + '"><label for="ovelPwI" style="position:absolute;left:-9999px">Password</label><input id="ovelPwI" type="password" autocomplete="current-password" minlength="8" placeholder="' + T.pwph + '" hidden><button type="submit" id="ovelEmailGo">' + T.send + '</button><button type="button" id="ovelCreate" class="ghost" hidden>' + T.create + '</button></form><p style="margin:10px 0 0;font-size:14px"><a href="#" id="ovelMode">' + T.usepw + '</a><span id="ovelForgotW" hidden> · <a href="#" id="ovelForgot">' + T.forgot + '</a></span></p></div><p class="err" id="ovelAuthErr" aria-live="polite"></p><small>' + T.note + '</small><a class="back" href="' + T.home + '">' + T.back + '</a></div>';
    (document.body || document.documentElement).appendChild(d);
    post({ task: "auth_config" }).then(function (r) { if (r.ok && r.j.email) document.getElementById("ovelEmail").hidden = false; }).catch(function () {});
    var pwMode = false;
    function msg(t, ok) { var e = document.getElementById("ovelAuthErr"); e.className = ok ? "ok" : "err"; e.textContent = t; }
    var ERR = { verify_email: T.verify, email_exists: T.exists, bad_login: T.badlogin, weak_password: T.weak, limit_user: T.limit, bad_email: T.bad };
    document.getElementById("ovelMode").addEventListener("click", function (e) {
      e.preventDefault(); pwMode = !pwMode;
      document.getElementById("ovelPwI").hidden = !pwMode; document.getElementById("ovelPwI").required = pwMode;
      document.getElementById("ovelCreate").hidden = !pwMode; document.getElementById("ovelForgotW").hidden = !pwMode;
      document.getElementById("ovelEmailGo").textContent = pwMode ? T.signin : T.send;
      this.textContent = pwMode ? T.uselink : T.usepw; msg("");
    });
    function pw(mode) {
      var em = document.getElementById("ovelEmailI").value.trim(), p = document.getElementById("ovelPwI").value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg(T.bad); return; }
      if (mode !== "reset" && p.length < 8) { msg(T.weak); return; }
      msg("");
      post({ task: "email_pw", mode: mode, email: em, password: mode === "reset" ? "" : p }).then(function (r) {
        if (mode === "reset") { msg(T.resetsent, true); return; }
        if (r.ok && r.j.session) { finish(r, null); return; }
        var code = r.j && r.j.error; msg(ERR[code] || T.err, code === "verify_email");
      }).catch(function () { msg(T.err); });
    }
    document.getElementById("ovelCreate").addEventListener("click", function () { pw("signup"); });
    document.getElementById("ovelForgot").addEventListener("click", function (e) { e.preventDefault(); pw("reset"); });
    document.getElementById("ovelEmailF").addEventListener("submit", function (e) {
      e.preventDefault();
      if (pwMode) { pw("signin"); return; }
      var em = document.getElementById("ovelEmailI").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg(T.bad); return; }
      msg("");
      try { localStorage.setItem("ovelauth-email", em); } catch (x) {}
      post({ task: "email_start", email: em, back: location.pathname }).then(function (r) {
        if (r.ok) msg(T.sent, true); else msg((r.j && r.j.error === "limit_user") ? T.limit : T.err);
      }).catch(function () { msg(T.err); });
    });
    loadGsi(function () {
      google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onCredential, auto_select: true, itp_support: true });
      google.accounts.id.renderButton(document.getElementById("ovelAuthBtn"), { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width: 300, locale: es ? "es" : "en" });
      google.accounts.id.prompt();
    });
  }
  function finish(r, err) {
    if (!r.ok || !r.j.session) { if (err) err.textContent = (r.j && r.j.error === "bad_link") ? T.again : T.err; return; }
    var p = JSON.parse(decodeURIComponent(escape(atob(r.j.session.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")))));
    if (get(IDKEY) && get(IDKEY) !== p.sub) clearLocal();
    set(SKEY, r.j.session); set(UKEY, r.j.user); set(IDKEY, p.sub);
    pull().then(function () { return push(); }).then(function () { location.replace(location.pathname + location.hash); });
  }
  function onEmailLink() {
    var q = new URLSearchParams(location.search);
    if (q.get("mode") !== "signIn" || !q.get("oobCode")) return false;
    var em = ""; try { em = localStorage.getItem("ovelauth-email") || ""; } catch (x) {}
    if (!em) em = (window.prompt(T.ask) || "").trim();
    if (!em) return false;
    post({ task: "email_finish", email: em, oobCode: q.get("oobCode") }).then(function (r) { finish(r, document.getElementById("ovelAuthErr")); }).catch(function () {});
    return true;
  }
  function onCredential(resp) {
    var err = document.getElementById("ovelAuthErr"); if (err) err.textContent = "";
    post({ task: "auth", credential: resp.credential }).then(function (r) { finish(r, err); }).catch(function () { if (err) err.textContent = T.err; });
  }

  window.OvelAuth = {
    user: function () { return session() ? get(UKEY) : null; },
    session: session,
    signOut: function () { signOut(false); },
    labels: T,
    mount: function (el) {
      var u = this.user(); if (!el || !u) return;
      el.innerHTML = ''; var sp = document.createElement("span"); sp.textContent = u.email || u.name || "";
      sp.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px;display:inline-block;vertical-align:middle";
      var b = document.createElement("button"); b.type = "button"; b.textContent = T.out;
      b.style.cssText = "background:none;border:0;color:#B8470C;font:600 13px Inter,sans-serif;text-decoration:underline;cursor:pointer;min-height:36px;padding:0 0 0 8px";
      b.addEventListener("click", function () { signOut(false); });
      el.appendChild(sp); el.appendChild(b);
    }
  };
  function autoMount() { [].forEach.call(document.querySelectorAll("[data-ovel-user]"), function (el) { window.OvelAuth.mount(el); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoMount); else autoMount();

  if (REQUIRE) {
    if (session()) {
      // Signed in: refresh from the account once per page load, then show the page.
      pull().then(function (changed) { if (changed && !sessionStorage.getItem("ovelauth-pulled")) { sessionStorage.setItem("ovelauth-pulled", "1"); location.reload(); } else { sessionStorage.removeItem("ovelauth-pulled"); } });
    } else {
      var lock = function () {
        if (document.getElementById("ovelAuth")) return;
        document.documentElement.classList.add("ovel-locked");
        var css = document.createElement("style"); css.textContent = "html.ovel-locked body>*:not(#ovelAuth){visibility:hidden!important}html.ovel-locked body{overflow:hidden!important}";
        document.head.appendChild(css);
        var startGate = function () { showGate(); onEmailLink(); };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startGate); else startGate();
      };
      var TKEY = "ovtrial-used", tried = false; try { tried = !!localStorage.getItem(TKEY); } catch (e) { tried = true; }
      if (script.getAttribute("data-trial") === "1" && !tried && !/[?&](oobCode|mode)=/.test(location.search)) trialMode(lock, TKEY); else lock();
    }
  }

  /* One try without an account (tool pages with data-trial="1"): the first run goes through as a trial; anything after asks to sign in. */
  function trialMode(lock, TKEY) {
    var TT = es ? { top: "Pruébalo una vez sin cuenta.", topb: "Inicia sesión para guardar, compartir y seguir usando Ovel.", done: "Ese fue tu intento sin cuenta. Inicia sesión para seguir: más resultados, cambios, guardar y compartir.", busy: "Ovel tiene muchas pruebas hoy. Inicia sesión para usarlo ahora.", btn: "Iniciar sesión" }
                  : { top: "Try it once, no account needed.", topb: "Sign in to save, share and keep using Ovel.", done: "That was your try without an account. Sign in to keep going: more results, changes, saving and sharing.", busy: "Ovel has a lot of tries today. Sign in to use it now.", btn: "Sign In" };
    var bar = null;
    function banner(msg, strong) {
      if (!bar) {
        var st = document.createElement("style");
        st.textContent = "#ovelTrial{position:sticky;top:0;z-index:60;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;padding:10px 16px;background:#1F1A17;color:#FBF5EA;font:14px/1.4 Inter,system-ui,sans-serif;text-align:center}#ovelTrial b{color:#F6B27A}#ovelTrial button{min-height:36px;border:0;border-radius:999px;background:#E8651A;color:#1F1A17;font:600 14px Inter,sans-serif;padding:0 16px;cursor:pointer}";
        document.head.appendChild(st);
        bar = document.createElement("div"); bar.id = "ovelTrial"; bar.setAttribute("role", "status");
        document.body.insertBefore(bar, document.body.firstChild);
      }
      bar.innerHTML = "<span>" + (strong ? "<b>" + strong + "</b> " : "") + msg + '</span><button type="button">' + TT.btn + "</button>";
      bar.querySelector("button").addEventListener("click", lock);
    }
    function mark() { try { localStorage.setItem(TKEY, String(Date.now())); } catch (e) {} }
    var TASKS = ["proofread", "formula", "sow", "swot", "quote", "onboard", "agenda", "proposal", "meeting", "followup", "plan", "jobpost", "reply", "social"];
    var nf = window.fetch;
    window.fetch = function (url, opt) {
      var u = String(url && url.url || url || "");
      if (u.indexOf(RELAY) === 0 && opt && typeof opt.body === "string" && !session()) {
        var b = null; try { b = JSON.parse(opt.body); } catch (e) {}
        if (b && b.task && TASKS.indexOf(b.task) >= 0) {
          var used = false; try { used = !!localStorage.getItem(TKEY); } catch (e) { used = true; }
          if (used) { lock(); return Promise.reject(new Error("signed_out")); }
          b.trial = true; mark();
          opt = Object.assign({}, opt, { body: JSON.stringify(b) });
          return nf.call(window, url, opt).then(function (r) {
            if (r.status === 401) { r.clone().json().then(function (j) { if (j && j.trial === "busy") { banner(TT.busy); try { localStorage.removeItem(TKEY); } catch (e) {} } lock(); }).catch(lock); }
            else if (r.ok) setTimeout(function () { banner(TT.done); }, 400);
            return r;
          });
        }
        if (b && b.task && b.session === "" && /^(refine|share_create|sync_put|remember)$/.test(b.task)) { lock(); return Promise.reject(new Error("signed_out")); }
      }
      return nf.apply(window, arguments);
    };
    var go = function () { banner(TT.topb, TT.top); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  }
})();
