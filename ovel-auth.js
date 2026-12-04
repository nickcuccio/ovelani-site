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
    out: "Cerrar sesión", back: "Volver a Ovelani", home: "/es/"
  } : {
    title: "Sign in to use Ovel",
    sub: "Your accounts, chats and drafts are saved to your account and follow you on every device.",
    note: "We only use your name and email for your Ovel account. <a href=\"/privacy.html\">Privacy</a>",
    err: "Sign-in didn't work. Please try again.",
    out: "Sign out", back: "Back to Ovelani", home: "/"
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
      "#ovelAuth a{color:#B8470C}#ovelAuth .err{color:#B42318;font-size:14px;min-height:20px;margin:12px 0 0}#ovelAuth .back{display:inline-block;margin-top:14px;font-weight:600}";
    document.head.appendChild(st);
    var d = document.createElement("div"); d.id = "ovelAuth"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "ovelAuthT");
    d.innerHTML = '<div class="c"><svg width="96" height="64" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="70" rx="94" ry="62" fill="none" stroke="#E8651A" stroke-width="3" opacity=".3"/><ellipse cx="100" cy="70" rx="70" ry="46" fill="none" stroke="#E8651A" stroke-width="5" opacity=".6"/><ellipse cx="100" cy="70" rx="40" ry="26" fill="#E8651A"/><ellipse cx="89" cy="66" rx="4.5" ry="6" fill="#1F1A17"/><ellipse cx="111" cy="66" rx="4.5" ry="6" fill="#1F1A17"/><path d="M90 79 Q100 87 110 79" fill="none" stroke="#1F1A17" stroke-width="3" stroke-linecap="round"/></svg>' +
      '<h1 id="ovelAuthT">' + T.title + '</h1><p>' + T.sub + '</p><div class="g" id="ovelAuthBtn"></div><p class="err" id="ovelAuthErr" aria-live="polite"></p><small>' + T.note + '</small><a class="back" href="' + T.home + '">' + T.back + '</a></div>';
    (document.body || document.documentElement).appendChild(d);
    loadGsi(function () {
      google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onCredential, auto_select: true, itp_support: true });
      google.accounts.id.renderButton(document.getElementById("ovelAuthBtn"), { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width: 300, locale: es ? "es" : "en" });
      google.accounts.id.prompt();
    });
  }
  function onCredential(resp) {
    var err = document.getElementById("ovelAuthErr"); if (err) err.textContent = "";
    post({ task: "auth", credential: resp.credential }).then(function (r) {
      if (!r.ok || !r.j.session) { if (err) err.textContent = T.err; return; }
      var p = JSON.parse(decodeURIComponent(escape(atob(r.j.session.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")))));
      if (get(IDKEY) && get(IDKEY) !== p.sub) clearLocal();   // a different person on this device: don't mix data
      set(SKEY, r.j.session); set(UKEY, r.j.user); set(IDKEY, p.sub);
      pull().then(function () { return push(); }).then(function () { location.reload(); });
    }).catch(function () { if (err) err.textContent = T.err; });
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
      document.documentElement.classList.add("ovel-locked");
      var css = document.createElement("style"); css.textContent = "html.ovel-locked body>*:not(#ovelAuth){visibility:hidden!important}html.ovel-locked body{overflow:hidden!important}";
      document.head.appendChild(css);
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showGate); else showGate();
    }
  }
})();
