/* Saved templates: keep a finished draft (notes, client, result) and reuse it as a starting point.
   Stored in localStorage "ovel-templates", which syncs to the user's Ovel account. */
(function () {
  var KEY = "ovel-templates";
  function all() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function put(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function mount() {
    var f = document.getElementById("aiForm"), ta = document.getElementById("aiIn"), cx = document.getElementById("aiCtx"),
      out = document.getElementById("aiOut"), pre = document.getElementById("aiText"), copy = document.getElementById("aiCopy");
    if (!f || !ta || !pre || !copy || document.getElementById("tplSave")) return;
    var es = (document.documentElement.lang || "").slice(0, 2) === "es";
    var T = es ? { save: "Guardar como Plantilla", name: "Nombre de la plantilla", ok: "Guardar", saved: "Plantilla guardada", mine: "Mis Plantillas", pick: "Elige una plantilla", use: "Usar", del: "Borrar", used: "Plantilla cargada. Cambia los detalles y vuelve a generar." }
               : { save: "Save as Template", name: "Template name", ok: "Save", saved: "Template saved", mine: "My Templates", pick: "Pick a template", use: "Use", del: "Delete", used: "Template loaded. Change the details and run it again." };
    var tool = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    function list() { return (all()[tool] || []).slice(); }
    function store(arr) { var d = all(); if (arr.length) d[tool] = arr; else delete d[tool]; put(d); }

    // Saved-templates bar at the top of the form
    var bar = document.createElement("div");
    bar.className = "tplbar"; bar.id = "tplBar";
    bar.innerHTML = '<span class="tpllab">' + T.mine + '</span><select id="tplPick" aria-label="' + T.mine + '"></select><button type="button" class="btn" id="tplUse">' + T.use + '</button><button type="button" class="btn ghost" id="tplDel">' + T.del + '</button>';
    f.insertBefore(bar, f.firstChild);
    var pick = bar.querySelector("#tplPick");
    function draw() {
      var arr = list(); bar.hidden = !arr.length;
      pick.innerHTML = '<option value="">' + T.pick + '</option>' + arr.map(function (t, i) { return '<option value="' + i + '"></option>'; }).join("");
      arr.forEach(function (t, i) { pick.options[i + 1].textContent = t.n; });
    }
    bar.querySelector("#tplUse").addEventListener("click", function () {
      var t = list()[+pick.value]; if (pick.value === "" || !t) return;
      ta.value = t.i || ""; if (cx) cx.value = t.c || ""; ta.dispatchEvent(new Event("input"));
      if (t.o) { pre.textContent = t.o; out.classList.add("on"); }
      var m = document.getElementById("aiMsg"); if (m) m.textContent = T.used;
      ta.focus();
    });
    bar.querySelector("#tplDel").addEventListener("click", function () {
      if (pick.value === "") return; var arr = list(); arr.splice(+pick.value, 1); store(arr); draw();
    });

    // Save button next to Copy / Download Word
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "tplSave"; b.textContent = T.save;
    var after = document.getElementById("aiWord") || copy;
    after.parentNode.insertBefore(b, after.nextSibling);
    var form = document.createElement("div");
    form.className = "tplname"; form.hidden = true;
    form.innerHTML = '<input id="tplName" maxlength="60" aria-label="' + T.name + '" placeholder="' + T.name + '"><button type="button" class="btn dark" id="tplOk">' + T.ok + '</button>';
    after.parentNode.parentNode.insertBefore(form, after.parentNode.nextSibling);
    var nm = form.querySelector("#tplName");
    b.addEventListener("click", function () {
      if (!pre.textContent.trim()) return;
      var guess = (cx && cx.value.trim()) || ta.value.trim().split(/[\n.]/)[0];
      nm.value = guess.slice(0, 60); form.hidden = false; nm.focus(); nm.select();
    });
    function doSave() {
      var n = nm.value.trim(); if (!n) { nm.focus(); return; }
      var arr = list().filter(function (t) { return t.n !== n; });
      arr.unshift({ n: n, i: ta.value, c: cx ? cx.value : "", o: pre.textContent, d: new Date().toISOString().slice(0, 10) });
      store(arr.slice(0, 25)); draw(); form.hidden = true;
      b.textContent = T.saved; setTimeout(function () { b.textContent = T.save; }, 1800);
    }
    form.querySelector("#tplOk").addEventListener("click", doSave);
    nm.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doSave(); } });
    window.addEventListener("storage", function (e) { if (e.key === KEY) draw(); });
    window.addEventListener("ovel-synced", draw);

    var css = document.createElement("style");
    css.textContent = ".tplbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;padding:10px 12px;border:1px solid var(--line,#E0D2BA);border-radius:14px;background:var(--cream,#F6EFE3)}.tplbar[hidden],.tplname[hidden]{display:none}.tplbar .tpllab{font-weight:600;font-size:14px}.tplbar select{flex:1;min-width:160px;padding:8px 10px;border:1px solid var(--line,#E0D2BA);border-radius:10px;font:inherit;background:#fff}.tplname{display:flex;gap:8px;margin:0 0 12px}.tplname input{flex:1;padding:9px 12px;border:1px solid var(--line,#E0D2BA);border-radius:10px;font:inherit}";
    document.head.appendChild(css);
    draw();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
