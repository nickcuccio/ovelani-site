/* Ovel, a little more human (app EN + ES). $0: runs on the device.
   - Greets you by first name (Google name, or what you tell Ovel to call you: localStorage "ovel-callme", synced)
     and offers to pick up your last chat (from Past Chats).
   - Sends your first name with the account profile so replies can use it.
   - Face: the chat mascot thinks while Ovel works and hops when the answer lands; friendly status lines while waiting.
   - OvelHuman.cheer(text): a small celebrate toast (used when an invoice is paid or a client is won). */
(function () {
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var CK = "ovel-callme";
  function g(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function $(id) { return document.getElementById(id); }
  var T = es ? {
    morning: "Buenos días", afternoon: "Buenas tardes", evening: "Buenas noches", hi: "Hola",
    me: "Soy Ovel.", ask: "¿Cómo te llamo?", save: "Listo", ph: "Tu nombre",
    last: function (t) { return "La última vez trabajamos en “" + t + "”. ¿Lo retomamos o empezamos algo nuevo?"; },
    fresh: "¿En qué te ayudo hoy?", pick: "Retomar donde lo dejamos",
    wait: ["Leyendo lo que me diste…", "Pensándolo bien…", "Haciendo las cuentas…", "Ya casi…"],
    nice: "¡Bien hecho!"
  } : {
    morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", hi: "Hi",
    me: "I'm Ovel.", ask: "What should I call you?", save: "Done", ph: "Your name",
    last: function (t) { return "Last time we worked on “" + t + "”. Want to pick that back up, or start something new?"; },
    fresh: "What are we working on today?", pick: "Pick up where we left off",
    wait: ["Reading what you sent…", "Thinking it through…", "Running the numbers…", "Almost there…"],
    nice: "Nice work!"
  };

  function name() {
    var c = g(CK); if (typeof c === "string" && c.trim()) return c.trim().slice(0, 30);
    var u = window.OvelAuth && OvelAuth.user ? OvelAuth.user() : null;
    var n = u && u.name ? String(u.name).trim().split(/\s+/)[0] : "";
    var loc = u && u.email ? String(u.email).split("@")[0].toLowerCase() : "";
    // Email sign-ins fill the name with the part before the @ (e.g. "hello"): never greet with that.
    if (!n || /@|\d|[._]/.test(n) || n.toLowerCase() === loc || /^(hello|hi|info|admin|contact|support|team|office|sales|mail|me|owner|billing|accounts?|hola|ventas|oficina)$/i.test(n)) return "";
    return n.slice(0, 30);
  }
  function lastChat() {
    var lang = es ? "es" : "en", base = "ovel-app-past-" + lang;
    var key = window.OvelAcct && OvelAcct.key ? OvelAcct.key(base) : base;
    var p = (g(key) || [])[0];
    if (!p || !p.title || Date.now() - (p.t || 0) > 21 * 864e5) return "";
    var t = String(p.title).replace(/\s+/g, " ").trim();
    return t.length > 60 ? t.slice(0, 57).replace(/\s+\S*$/, "") + "…" : t;
  }
  function hello() {
    var h = new Date().getHours(), n = name();
    var w = h < 5 ? T.hi : h < 12 ? T.morning : h < 18 ? T.afternoon : T.evening;
    return n ? w + ", " + n + "." : T.hi + ". " + T.me;
  }
  function text() { var l = lastChat(); return hello() + " " + (l ? T.last(l) : T.fresh); }

  /* Greeting bubble: the app draws "C.hi" first; we replace it whenever the chat is (re)drawn with no messages yet. */
  function greet(b) {
    if (!b || b.getAttribute("data-hu") === "1") return;
    b.setAttribute("data-hu", "1");
    var log = $("chatLog"); var empty = log && log.children.length === 1;
    b.textContent = empty ? text() : hello() + " " + T.fresh;
    var row = document.createElement("div"); row.className = "hu-row";
    if (empty && lastChat()) {
      var pk = document.createElement("button"); pk.type = "button"; pk.className = "hu-btn"; pk.textContent = T.pick;
      pk.addEventListener("click", function () {
        var past = $("pastBox"), btn = $("chatPast");
        if (past && past.hidden && btn) btn.click();
        var o = document.querySelector("#pastList .pastopen[data-i='0']"); if (o) o.click();
      });
      row.appendChild(pk);
    }
    if (!name() && window.OvelAuth && OvelAuth.session && OvelAuth.session()) {
      var lab = document.createElement("label"); lab.className = "hu-ask"; lab.textContent = T.ask + " ";
      var inp = document.createElement("input"); inp.maxLength = 30; inp.placeholder = T.ph; inp.setAttribute("aria-label", T.ask);
      var ok = document.createElement("button"); ok.type = "button"; ok.className = "hu-btn"; ok.textContent = T.save;
      function keep() { var v = inp.value.replace(/[<>]/g, "").trim(); if (!v) return inp.focus(); try { localStorage.setItem(CK, JSON.stringify(v)); } catch (e) {} b.removeAttribute("data-hu"); greet(b); }
      ok.addEventListener("click", keep); inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); keep(); } });
      lab.appendChild(inp); lab.appendChild(ok); row.appendChild(lab);
    }
    if (row.children.length) b.appendChild(row);
  }

  /* Waiting: rotate a few plain status lines under the thinking mascot. */
  function waiting(b) {
    if (b.getAttribute("data-hw")) return; b.setAttribute("data-hw", "1");
    var s = document.createElement("span"); s.className = "hu-wait"; s.setAttribute("aria-live", "polite"); b.appendChild(s);
    var i = 0, t0 = setTimeout(step, 2200), iv;
    function step() { if (!s.isConnected) return stop(); s.textContent = T.wait[Math.min(i++, T.wait.length - 1)]; iv = iv || setInterval(step, 3500); }
    function stop() { clearTimeout(t0); clearInterval(iv); }
  }
  function face(mood) { var f = $("chatOvel"); if (f && window.Ovel && f.getAttribute("data-ovel") !== mood) Ovel.render(f, mood); }

  function cheer(msg) {
    var d = document.createElement("div"); d.className = "hu-toast"; d.setAttribute("role", "status");
    d.innerHTML = '<span data-ovel="happy" data-size="40" style="display:inline-block;width:40px"></span><span></span>';
    d.lastChild.textContent = msg || T.nice; document.body.appendChild(d);
    if (window.Ovel) Ovel.render(d.firstChild, "happy");
    setTimeout(function () { d.classList.add("out"); }, 2600); setTimeout(function () { d.remove(); }, 3100);
  }

  function boot() {
    var st = document.createElement("style");
    st.textContent = ".hu-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}" +
      ".hu-btn{font:600 14px Inter,system-ui,sans-serif;color:var(--burnt,#B85A1B);background:#fff;border:1px solid var(--line,#E0D2BA);border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer}" +
      ".hu-btn:hover{border-color:var(--orange,#E8651A)}.hu-ask{font-size:14px;width:100%;display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
      ".hu-ask input{font:16px Inter,system-ui,sans-serif;padding:8px 10px;border:1px solid var(--line,#E0D2BA);border-radius:10px;width:140px;background:var(--cream,#FBF5EA)}" +
      ".hu-wait{display:block;font-size:13px;color:var(--muted,#6B5F55);margin-top:2px;min-height:1em}" +
      ".hu-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line,#E0D2BA);border-radius:999px;padding:6px 18px 6px 8px;box-shadow:0 8px 24px rgba(31,26,23,.12);font:600 15px Inter,system-ui,sans-serif;transition:opacity .4s}" +
      ".hu-toast.out{opacity:0}";
    document.head.appendChild(st);

    if (window.OvelAcct && OvelAcct.profile && !OvelAcct.profile._hu) {
      var orig = OvelAcct.profile;
      OvelAcct.profile = function () {
        var p = orig.apply(this, arguments) || "", n = name();
        return n ? ("The user's first name is " + n + ". Use it now and then, like a colleague would, not in every reply.\n" + p).slice(0, 3000) : p;
      };
      OvelAcct.profile._hu = true;
    }

    var log = $("chatLog"); if (!log) return;
    var scan = function () {
      var first = log.firstElementChild;
      if (first && first.classList.contains("a")) greet(first);
      var th = log.querySelector('.msg.a [data-ovel="thinking"]');
      if (th) { waiting(th.parentNode); face("thinking"); }
      else if ($("chatOvel") && $("chatOvel").getAttribute("data-ovel") === "thinking") face("happy");
    };
    new MutationObserver(scan).observe(log, { childList: true, subtree: true });
    scan();
  }
  window.OvelHuman = { name: name, hello: hello, cheer: cheer };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
