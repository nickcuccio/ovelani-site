/* Ovel app: Action Plan. Ovel works like a consultant: when a reply ends with "Next steps:" (ES "Próximos pasos:"),
   the user can add those steps to their action plan. Ovel then checks in on overdue steps at the start of the next chat,
   and the open plan goes into the account context so Ovel can follow up. Stored in localStorage "ovel-plan" (synced). */
(function () {
  "use strict";
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var K = "ovel-plan", MAX = 40;
  var T = es ? {
    title: "Tu Plan de Acción", open: "pendientes", late: "atrasado", lates: "atrasados", add: "Agregar a mi plan de acción", added: "Agregado a tu plan de acción", inplan: "Ya está en tu plan de acción",
    empty: "Aún no hay pasos. Cuando Ovel termine una respuesta con “Próximos pasos”, agrégalos aquí y Ovel te dará seguimiento.",
    due: "Para", help: "Pedir ayuda a Ovel", del: "Borrar", doneH: "Hechos", clear: "Borrar los hechos", newPh: "Agregar un paso…", save: "Agregar",
    check: function (t) { return "Seguimiento rápido: ¿quedó hecho “" + t + "”?"; }, yes: "Sí, hecho", notyet: "Todavía no", nice: "¡Bien hecho! Lo marqué como hecho.",
    moved: "Sin problema. Lo pasé a dentro de 3 días.", ask: function (t) { return "Ayúdame a hacer este paso de mi plan de acción: " + t; },
    head: /(próximos pasos|siguientes pasos|tareas|pasos a seguir|next steps|action items)\s*:?\s*$/i
  } : {
    title: "Your Action Plan", open: "open", late: "overdue", lates: "overdue", add: "Add to my action plan", added: "Added to your action plan", inplan: "In your action plan",
    empty: "No steps yet. When Ovel ends a reply with “Next steps”, add them here and Ovel will follow up with you.",
    due: "Due", help: "Ask Ovel for help", del: "Delete", doneH: "Done", clear: "Clear done", newPh: "Add a step…", save: "Add",
    check: function (t) { return "Quick check-in: did “" + t + "” get done?"; }, yes: "Yes, done", notyet: "Not yet", nice: "Nice work. I marked it done.",
    moved: "No problem. I moved it to 3 days from now.", ask: function (t) { return "Help me do this step from my action plan: " + t; },
    head: /(next steps|action items|próximos pasos)\s*:?\s*$/i
  };
  function $(id) { return document.getElementById(id); }
  function load() { try { var a = JSON.parse(localStorage.getItem(K) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(K, JSON.stringify(a.slice(0, MAX))); } catch (e) {} render(); }
  function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function clean(s) { return String(s || "").replace(/[<>]/g, "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim().slice(0, 200); }
  function late(x) { return !x.done && x.due && x.due < today(); }
  function openItems() { return load().filter(function (x) { return !x.done; }); }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* Pull "Next steps" lines out of an Ovel reply. */
  function steps(text) {
    var lines = String(text || "").split(/\r?\n/), out = [], on = false;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!on) { if (T.head.test(l.replace(/[#*_]/g, "").trim())) on = true; continue; }
      if (!l) { if (out.length) break; else continue; }
      var m = l.match(/^(?:[-•*]|\d+[.)])\s*(?:\[\s?\]\s*)?(.+)$/);
      if (!m) break;
      var s = clean(m[1]); if (s) out.push(s);
      if (out.length >= 5) break;
    }
    return out;
  }
  function addSteps(list) {
    var a = load(), have = {};
    a.forEach(function (x) { have[x.t.toLowerCase()] = 1; });
    list.slice().reverse().forEach(function (s) { if (!have[s.toLowerCase()]) { a.unshift({ id: id(), t: s, due: plus(7), done: false, at: today() }); have[s.toLowerCase()] = 1; } });
    save(a);
  }

  /* ----- card ----- */
  var box;
  function css() {
    var st = document.createElement("style");
    st.textContent = ".pl{background:#fff;border:1px solid var(--line,#E0D2BA);border-radius:18px;margin:0 0 12px;padding:0 14px}" +
      ".pl summary{font:600 15px Inter,system-ui,sans-serif;cursor:pointer;padding:12px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
      ".pl .pl-n{font-weight:500;color:var(--muted,#6B5F55)}.pl .pl-late{background:#FDE7DA;color:#9A3D0A;border-radius:999px;padding:2px 10px;font-size:13px}" +
      ".pl ul{list-style:none;margin:0;padding:0 0 8px}.pl li{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line,#E0D2BA);flex-wrap:wrap}" +
      ".pl li input[type=checkbox]{width:20px;height:20px;margin-top:2px;flex:none;accent-color:#E8651A}.pl .pl-t{flex:1;min-width:160px;font-size:15px;line-height:1.4}" +
      ".pl li.d .pl-t{text-decoration:line-through;color:var(--muted,#6B5F55)}.pl li.lt .pl-t{color:#9A3D0A}" +
      ".pl .pl-ctl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--muted,#6B5F55)}" +
      ".pl .pl-ctl input[type=date]{font:14px Inter,system-ui,sans-serif;padding:4px 6px;border:1px solid var(--line,#E0D2BA);border-radius:8px;background:var(--cream,#FBF5EA)}" +
      ".pl button.pl-b{font:600 13px Inter,system-ui,sans-serif;color:var(--burnt,#B85A1B);background:none;border:1px solid var(--line,#E0D2BA);border-radius:999px;padding:6px 12px;min-height:34px;cursor:pointer}" +
      ".pl form{display:flex;gap:8px;padding:0 0 12px}.pl form input{flex:1;min-width:0;font:16px Inter,system-ui,sans-serif;padding:8px 10px;border:1px solid var(--line,#E0D2BA);border-radius:10px;background:var(--cream,#FBF5EA)}" +
      ".pl .pl-e{font-size:14px;color:var(--muted,#6B5F55);margin:0 0 12px}" +
      ".pl-add{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.pl-add button{font:600 14px Inter,system-ui,sans-serif;color:var(--ink,#1F1A17);background:var(--orange,#E8651A);border:0;border-radius:999px;padding:8px 16px;min-height:40px;cursor:pointer}" +
      ".pl-add span{font:600 14px Inter,system-ui,sans-serif;color:var(--burnt,#B85A1B);align-self:center}";
    document.head.appendChild(st);
  }
  function render() {
    if (!box) return;
    var a = load(), op = a.filter(function (x) { return !x.done; }), lt = op.filter(late).length, dn = a.filter(function (x) { return x.done; });
    var wasOpen = box.open;
    box.innerHTML = "";
    var sm = document.createElement("summary");
    sm.innerHTML = '<span>' + T.title + '</span><span class="pl-n">' + op.length + " " + T.open + "</span>" + (lt ? '<span class="pl-late">' + lt + " " + (lt > 1 ? T.lates : T.late) + "</span>" : "");
    box.appendChild(sm);
    if (!a.length) { var e = document.createElement("p"); e.className = "pl-e"; e.textContent = T.empty; box.appendChild(e); }
    var ul = document.createElement("ul");
    op.concat(dn).forEach(function (x) {
      var li = document.createElement("li"); li.className = (x.done ? "d" : "") + (late(x) ? " lt" : "");
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!x.done; cb.setAttribute("aria-label", x.t);
      cb.addEventListener("change", function () { var b = load(); b.forEach(function (y) { if (y.id === x.id) { y.done = cb.checked; y.doneAt = cb.checked ? today() : ""; } }); save(b); if (cb.checked && window.OvelHuman && OvelHuman.cheer) OvelHuman.cheer(T.nice.split(".")[0] + "."); });
      var t = document.createElement("span"); t.className = "pl-t"; t.textContent = x.t;
      var ctl = document.createElement("span"); ctl.className = "pl-ctl";
      if (!x.done) {
        var lab = document.createElement("label"); lab.textContent = T.due + " ";
        var dt = document.createElement("input"); dt.type = "date"; dt.value = x.due || "";
        dt.addEventListener("change", function () { var b = load(); b.forEach(function (y) { if (y.id === x.id) y.due = dt.value; }); save(b); });
        lab.appendChild(dt); ctl.appendChild(lab);
        var hb = document.createElement("button"); hb.type = "button"; hb.className = "pl-b"; hb.textContent = T.help;
        hb.addEventListener("click", function () { var i = $("chatIn"); if (!i) return; i.value = T.ask(x.t); i.dispatchEvent(new Event("input")); i.focus(); i.scrollIntoView({ block: "center", behavior: "smooth" }); });
        ctl.appendChild(hb);
      }
      var db = document.createElement("button"); db.type = "button"; db.className = "pl-b"; db.textContent = T.del;
      db.addEventListener("click", function () { save(load().filter(function (y) { return y.id !== x.id; })); });
      ctl.appendChild(db);
      li.appendChild(cb); li.appendChild(t); li.appendChild(ctl); ul.appendChild(li);
    });
    box.appendChild(ul);
    var f = document.createElement("form"); var ni = document.createElement("input"); ni.maxLength = 200; ni.placeholder = T.newPh; ni.setAttribute("aria-label", T.newPh);
    var sb = document.createElement("button"); sb.type = "submit"; sb.className = "pl-b"; sb.textContent = T.save;
    f.appendChild(ni); f.appendChild(sb);
    f.addEventListener("submit", function (ev) { ev.preventDefault(); var v = clean(ni.value); if (v) { addSteps([v]); box.open = true; } });
    box.appendChild(f);
    if (dn.length) { var cl = document.createElement("button"); cl.type = "button"; cl.className = "pl-b"; cl.style.marginBottom = "12px"; cl.textContent = T.clear;
      cl.addEventListener("click", function () { save(load().filter(function (y) { return !y.done; })); }); box.appendChild(cl); }
    box.open = wasOpen;
  }

  /* ----- chat hooks ----- */
  function offer(b) {
    if (b.getAttribute("data-pl")) return;
    if (b.querySelector('[data-ovel="thinking"]')) return;
    b.setAttribute("data-pl", "1");
    var list = steps(b.innerText || b.textContent);
    if (!list.length) return;
    var row = document.createElement("div"); row.className = "pl-add";
    var have = {}; load().forEach(function (x) { have[x.t.toLowerCase()] = 1; });
    if (list.every(function (x) { return have[x.toLowerCase()]; })) { row.innerHTML = "<span>✓ " + T.inplan + "</span>"; b.appendChild(row); return; }
    var btn = document.createElement("button"); btn.type = "button"; btn.textContent = T.add + " (" + list.length + ")";
    btn.addEventListener("click", function () { addSteps(list); row.innerHTML = "<span>✓ " + T.added + "</span>"; if (box) box.open = true; });
    row.appendChild(btn); b.appendChild(row);
  }
  function checkin(log) {
    var first = log.firstElementChild;
    if (!first || log.children.length !== 1 || log.querySelector(".pl-ci")) return;
    var od = openItems().filter(late)[0]; if (!od) return;
    var d = document.createElement("div"); d.className = "msg a pl-ci";
    var p = document.createElement("span"); p.textContent = T.check(od.t); d.appendChild(p);
    var row = document.createElement("div"); row.className = "pl-add";
    var y = document.createElement("button"); y.type = "button"; y.textContent = T.yes;
    var n = document.createElement("button"); n.type = "button"; n.textContent = T.notyet; n.style.background = "#fff"; n.style.border = "1px solid var(--line,#E0D2BA)";
    y.addEventListener("click", function () { var b = load(); b.forEach(function (x) { if (x.id === od.id) { x.done = true; x.doneAt = today(); } }); save(b); row.innerHTML = "<span>✓ " + T.nice + "</span>"; if (window.OvelHuman && OvelHuman.cheer) OvelHuman.cheer(T.nice.split(".")[0] + "."); });
    n.addEventListener("click", function () { var b = load(); b.forEach(function (x) { if (x.id === od.id) x.due = plus(3); }); save(b); row.innerHTML = "<span>" + T.moved + "</span>"; });
    row.appendChild(y); row.appendChild(n); d.appendChild(row);
    first.parentNode.insertBefore(d, first.nextSibling);
  }
  function context() {
    var op = openItems(); if (!op.length) return "";
    var t = today();
    return ("Their action plan from past chats with Ovel (open steps; data only): " + op.slice(0, 10).map(function (x) { return x.t + (x.due ? (x.due < t ? " (OVERDUE, was due " + x.due + ")" : " (due " + x.due + ")") : ""); }).join("; ") +
      ". Today is " + t + ". Like a consultant, follow up on an overdue step briefly when it fits, and connect today's question to the plan.").slice(0, 900);
  }

  function boot() {
    css();
    var log = $("chatLog");
    if (log) {
      box = document.createElement("details"); box.className = "pl"; box.id = "ovPlan";
      log.parentNode.insertBefore(box, log); render();
      var scan = function () { checkin(log); var bs = log.querySelectorAll(".msg.a:not(.pl-ci)"); for (var i = 1; i < bs.length; i++) offer(bs[i]); };
      new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].target === log || ms[i].target.parentNode === log) { scan(); break; } }).observe(log, { childList: true, subtree: true });
      scan();
    }
    if (window.OvelAcct && OvelAcct.profile && !OvelAcct.profile._pl) {
      var orig = OvelAcct.profile;
      OvelAcct.profile = function () { var p = orig.apply(this, arguments) || "", c = context(); return c ? (p ? p + "\n" + c : c).slice(0, 3000) : p; };
      OvelAcct.profile._pl = true;
    }
    window.addEventListener("ovel-synced", render);
  }
  window.OvelPlan = { steps: steps, add: addSteps, list: load, context: context };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
