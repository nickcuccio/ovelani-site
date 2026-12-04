/* Ovel attachments: images, PDFs, spreadsheets and text/code files for Ovel chats.
   OvelAttach.mount(bar, {before, lang}) adds a paperclip button and file chips.
   handle.read() -> Promise<[{kind, name, media_type?, data?, text?}]>, handle.names(), handle.clear(). */
(function () {
  "use strict";
  var MAX_FILES = 3, MAX_IMG_SIDE = 1568, MAX_PDF = 3 * 1024 * 1024, MAX_TEXT = 50000, MAX_RAW = 10 * 1024 * 1024;
  var TEXT_EXT = /\.(csv|tsv|txt|md|json|js|ts|py|sql|html|htm|css|xml|gs|vba|bas|sh|yml|yaml|php|log)$/i;
  var SHEET_EXT = /\.(xlsx|xlsm|xls)$/i;
  var T = {
    en: { add: "Attach a file", rm: "Remove", tooMany: "You can attach up to 3 files.", big: "That file is too big. Try one under 3 MB.", type: "Ovel can read images, PDFs, Excel, CSV and text or code files.", fail: "Ovel couldn't read that file." },
    es: { add: "Adjuntar un archivo", rm: "Quitar", tooMany: "Puedes adjuntar hasta 3 archivos.", big: "Ese archivo es muy grande. Prueba uno de menos de 3 MB.", type: "Ovel puede leer imágenes, PDF, Excel, CSV y archivos de texto o código.", fail: "Ovel no pudo leer ese archivo." }
  };
  var css = ".oa-btn{flex:0 0 44px;height:44px;border:0;border-radius:50%;background:transparent;color:#6B5F55;display:grid;place-items:center;cursor:pointer}.oa-btn:hover,.oa-btn:focus-visible{background:rgba(232,101,26,.12);color:#1F1A17}.oa-chips{position:absolute;left:0;right:0;bottom:100%;display:flex;flex-wrap:wrap;gap:6px;padding:0 0 6px}.oa-chips:empty{display:none}.oa-chip{display:inline-flex;align-items:center;gap:6px;max-width:240px;background:#fff;border:1px solid #E5DCCD;border-radius:999px;padding:5px 6px 5px 12px;font:13px/1.2 Inter,system-ui,sans-serif;color:#1F1A17;box-shadow:0 2px 8px rgba(31,26,23,.06)}.oa-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.oa-chip button{border:0;background:#F3ECE0;border-radius:50%;width:22px;height:22px;cursor:pointer;color:#1F1A17;font-size:14px;line-height:1}.oa-msg{position:absolute;left:0;bottom:100%;margin-bottom:44px;background:#1F1A17;color:#FBF6EE;font:13px Inter,system-ui,sans-serif;padding:8px 12px;border-radius:10px;max-width:320px}";
  var styled = false, sheetLib = null;

  function loadSheets() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (sheetLib) return sheetLib;
    sheetLib = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      s.onload = function () { window.XLSX ? ok(window.XLSX) : no(); };
      s.onerror = no; document.head.appendChild(s);
    });
    return sheetLib;
  }
  function b64(file) {
    return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1] || ""); }; r.onerror = no; r.readAsDataURL(file); });
  }
  function image(file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAX_IMG_SIDE / Math.max(w, h));
        var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok({ kind: "image", name: file.name, media_type: "image/jpeg", data: c.toDataURL("image/jpeg", 0.85).split(",")[1] });
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(); };
      img.src = url;
    });
  }
  function readOne(file) {
    var n = file.name || "file";
    if (/^image\//.test(file.type)) return image(file);
    if (file.type === "application/pdf" || /\.pdf$/i.test(n)) {
      if (file.size > MAX_PDF) return Promise.reject("big");
      return b64(file).then(function (d) { return { kind: "pdf", name: n, media_type: "application/pdf", data: d }; });
    }
    if (SHEET_EXT.test(n)) {
      return Promise.all([loadSheets(), file.arrayBuffer()]).then(function (a) {
        var X = a[0], wb = X.read(a[1], { type: "array" }), out = [];
        wb.SheetNames.forEach(function (s) { out.push("Sheet: " + s + "\n" + X.utils.sheet_to_csv(wb.Sheets[s], { blankrows: false })); });
        return { kind: "text", name: n, text: out.join("\n\n").slice(0, MAX_TEXT) };
      });
    }
    if (TEXT_EXT.test(n) || /^text\//.test(file.type)) return file.text().then(function (t) { return { kind: "text", name: n, text: t.slice(0, MAX_TEXT) }; });
    return Promise.reject("type");
  }

  function mount(bar, opt) {
    opt = opt || {};
    var L = T[opt.lang === "es" ? "es" : "en"], files = [];
    if (!styled) { var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); styled = true; }
    if (getComputedStyle(bar).position === "static") bar.style.position = "relative";
    var chips = document.createElement("div"); chips.className = "oa-chips";
    if (opt.flow) { chips.style.position = "static"; chips.style.padding = "4px 0"; bar.parentNode.insertBefore(chips, bar); } else bar.appendChild(chips);
    var input = document.createElement("input"); input.type = "file"; input.multiple = true; input.hidden = true;
    input.accept = "image/*,.pdf,.xlsx,.xlsm,.xls,.csv,.tsv,.txt,.md,.json,.js,.ts,.py,.sql,.html,.css,.xml,.gs,.vba,.bas,.sh,.yml,.yaml";
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "oa-btn"; btn.setAttribute("aria-label", L.add); btn.title = L.add;
    btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-8.5 8.5a5.5 5.5 0 01-7.8-7.8l8.5-8.5a3.7 3.7 0 015.2 5.2l-8.5 8.5a1.8 1.8 0 01-2.6-2.6l7.8-7.8"/></svg>';
    bar.insertBefore(btn, opt.before || bar.firstChild); bar.appendChild(input);
    var msgT;
    function say(t) { var m = bar.querySelector(".oa-msg"); if (!m) { m = document.createElement("div"); m.className = "oa-msg"; m.setAttribute("role", "status"); bar.appendChild(m); } m.textContent = t; clearTimeout(msgT); msgT = setTimeout(function () { m.remove(); }, 4000); }
    function draw() {
      chips.innerHTML = "";
      files.forEach(function (f, i) {
        var c = document.createElement("span"); c.className = "oa-chip";
        c.innerHTML = '<span></span><button type="button" aria-label="' + L.rm + '">×</button>';
        c.firstChild.textContent = "📎 " + f.name;
        c.lastChild.addEventListener("click", function () { files.splice(i, 1); draw(); });
        chips.appendChild(c);
      });
    }
    btn.addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () {
      [].forEach.call(input.files || [], function (f) {
        if (files.length >= MAX_FILES) { say(L.tooMany); return; }
        if (f.size > MAX_RAW) { say(L.big); return; }
        if (!(/^image\//.test(f.type) || /\.pdf$/i.test(f.name) || SHEET_EXT.test(f.name) || TEXT_EXT.test(f.name) || /^text\//.test(f.type))) { say(L.type); return; }
        if (/\.pdf$/i.test(f.name) && f.size > MAX_PDF) { say(L.big); return; }
        files.push(f);
      });
      input.value = ""; draw();
    });
    return {
      count: function () { return files.length; },
      names: function () { return files.map(function (f) { return f.name; }); },
      clear: function () { files = []; draw(); },
      read: function () {
        return Promise.all(files.map(function (f) { return readOne(f).catch(function (e) { say(e === "big" ? L.big : e === "type" ? L.type : L.fail); throw e; }); }));
      }
    };
  }
  window.OvelAttach = { mount: mount };
})();
