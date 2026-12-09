/* Ovel Code for builders: Builder mode (senior, concise answers with file paths), a GitHub connector
   (read a repo's files into the chat, review a pull request, open a pull request from Ovel's files)
   and quick actions for reviews, tests, error logs and starter templates.
   The GitHub token is optional (private repos and pull requests), kept on this device only ("occ-gh"). */
(function () {
  "use strict";
  var es = (document.documentElement.lang || "").slice(0, 2) === "es";
  var KD = "ovel-code-dev", KG = "occ-gh", KR = "occ-repo", API = "https://api.github.com";
  var T = es ? {
    mode: "Modo desarrollador", nf: "archivos", gh: "GitHub", review: "Revisar PR o diff", tests: "Escribir pruebas", fix: "Arreglar un error", a11y: "Revisar accesibilidad", tpl: "Plantillas",
    a11yPh: "Pega HTML, JSX, CSS o un componente. Vacío = revisa los archivos elegidos de GitHub.", a11yNeed: "Pega código o elige archivos en GitHub primero.",
    a11yQ: "Haz una auditoría de accesibilidad WCAG 2.2 nivel AA del código adjunto o pegado abajo. Revisa: texto alternativo, contraste de color (da la proporción y un color que pase 4.5:1 o 3:1), etiquetas de formularios, orden de encabezados, teclado y foco visible, foco no tapado (2.4.11), ARIA mal usado, nombres de botones y enlaces, tamaño de objetivo (2.5.8, 24x24 px), movimiento y animaciones, idioma de la página y mensajes de error. Dame una tabla: criterio WCAG, gravedad (bloquea, grave, menor), elemento y corrección. Luego los archivos corregidos completos con su ruta. No inventes problemas que no estén en el código.",
    repo: "Repositorio", repoPh: "dueño/repo o enlace de GitHub", branch: "Rama (opcional)", load: "Cargar", loading: "Leyendo el repositorio…", filter: "Buscar archivos",
    picked: "archivos elegidos", chars: "caracteres", attachNote: "Los archivos elegidos van con cada mensaje.", clear: "Quitar todos",
    token: "Token de GitHub (opcional)", tokenH: "Solo para repos privados y para abrir pull requests. Se guarda solo en este dispositivo. Crea uno de grano fino con acceso a ese repo: Contents y Pull requests (lectura y escritura).", tokenNew: "Crear token", save: "Guardar", rm: "Quitar", saved: "Token guardado en este dispositivo.",
    close: "Cerrar", badRepo: "Escribe dueño/repo, por ejemplo vercel/next.js.", ghErr: "GitHub no respondió", rate: "GitHub limita las lecturas sin token (60 por hora). Agrega un token o intenta más tarde.", notFound: "No encontramos ese repo. Si es privado, agrega un token.",
    prPh: "Enlace del pull request o pega un diff", reviewQ: "Revisa este cambio como un ingeniero senior. Ordena los hallazgos por gravedad (error, seguridad, rendimiento, estilo) con archivo:línea y la corrección.",
    testsQ: "Escribe pruebas para el código adjunto o el que pegue abajo. Usa el framework de pruebas del proyecto (o el más común para ese lenguaje), cubre casos normales, bordes y errores, y dime cómo correrlas.",
    fixQ: "Este es el error o log. Dime la causa raíz primero, luego la corrección exacta (archivos completos con ruta) y cómo evitar que vuelva a pasar:\n\n",
    openPr: "Abrir un pull request", prFiles: "Archivos para el pull request", prNeed: "Carga un repo y agrega un token con permiso de escritura para abrir un pull request.", prMaking: "Creando el pull request…", prDone: "Pull request abierto", prTitle: "Título",
    prConfirm: "Ovel creará una rama nueva y un pull request en", prGo: "Crear pull request", cancel: "Cancelar",
    tpls: [["Página de lanzamiento en Next.js", "Crea una página de lanzamiento en Next.js (App Router, TypeScript, Tailwind) con hero, beneficios, precios y lista de espera que guarda correos en una ruta API. Dame cada archivo completo con su ruta."],
      ["API REST con Node y Express", "Crea una API REST en Node.js con Express y TypeScript: recursos de usuarios y proyectos, validación con zod, manejo de errores, pruebas con Vitest y un Dockerfile. Cada archivo completo con su ruta."],
      ["Servicio en Python con FastAPI", "Crea un servicio en FastAPI con SQLModel y SQLite: CRUD de clientes, autenticación con token, pruebas con pytest y un README corto. Cada archivo completo con su ruta."],
      ["Extensión de Chrome (MV3)", "Crea una extensión de Chrome Manifest V3 con panel lateral que resume la página actual. Incluye manifest.json, service worker, panel y estilos. Cada archivo completo con su ruta."],
      ["GitHub Actions para CI", "Escribe un workflow de GitHub Actions para un proyecto Node: instala con caché, lint, pruebas y build en cada pull request, y despliegue en main. Archivo completo con su ruta."]]
  } : {
    mode: "Builder mode", nf: "files", gh: "GitHub", review: "Review a PR or diff", tests: "Write tests", fix: "Fix an error", a11y: "Accessibility check", tpl: "Templates",
    a11yPh: "Paste HTML, JSX, CSS or a component. Leave empty to check the files you picked from GitHub.", a11yNeed: "Paste code or pick files from GitHub first.",
    a11yQ: "Do a WCAG 2.2 Level AA accessibility audit of the attached code or the code pasted below. Check: alt text, color contrast (give the ratio and a passing color for 4.5:1 or 3:1), form labels, heading order, keyboard use and visible focus, focus not obscured (2.4.11), ARIA misuse, button and link names, target size (2.5.8, 24x24 px), motion and animation, page language and error messages. Give me a table: WCAG criterion, severity (blocker, serious, minor), element and fix. Then the corrected files in full with their paths. Don't invent issues that aren't in the code.",
    repo: "Repository", repoPh: "owner/repo or GitHub link", branch: "Branch (optional)", load: "Load", loading: "Reading the repo…", filter: "Search files",
    picked: "files picked", chars: "characters", attachNote: "Picked files go with each message.", clear: "Clear all",
    token: "GitHub token (optional)", tokenH: "Only for private repos and opening pull requests. Saved on this device only. Make a fine-grained token for that repo with Contents and Pull requests (read and write).", tokenNew: "Make a token", save: "Save", rm: "Remove", saved: "Token saved on this device.",
    close: "Close", badRepo: "Type owner/repo, for example vercel/next.js.", ghErr: "GitHub didn't answer", rate: "GitHub limits reads without a token (60 an hour). Add a token or try later.", notFound: "We couldn't find that repo. If it's private, add a token.",
    prPh: "Pull request link, or paste a diff", reviewQ: "Review this change like a senior engineer. Rank findings by severity (bug, security, performance, style) with file:line and the fix.",
    testsQ: "Write tests for the attached code or the code I paste below. Use the project's test framework (or the most common one for the language), cover normal cases, edge cases and errors, and tell me how to run them.",
    fixQ: "Here is the error or log. Give me the root cause first, then the exact fix (full files with paths), then how to stop it happening again:\n\n",
    openPr: "Open a pull request", prFiles: "Files for the pull request", prNeed: "Load a repo and add a token with write access to open a pull request.", prMaking: "Making the pull request…", prDone: "Pull request opened", prTitle: "Title",
    prConfirm: "Ovel will make a new branch and a pull request in", prGo: "Create pull request", cancel: "Cancel",
    tpls: [["Next.js launch page", "Build a Next.js launch page (App Router, TypeScript, Tailwind) with hero, benefits, pricing and a waitlist that saves emails through an API route. Give me every file in full with its path."],
      ["Node + Express REST API", "Build a Node.js REST API with Express and TypeScript: users and projects resources, zod validation, error handling, Vitest tests and a Dockerfile. Every file in full with its path."],
      ["Python FastAPI service", "Build a FastAPI service with SQLModel and SQLite: clients CRUD, token auth, pytest tests and a short README. Every file in full with its path."],
      ["Chrome extension (MV3)", "Build a Chrome Manifest V3 extension with a side panel that summarizes the current page. Include manifest.json, service worker, panel and styles. Every file in full with its path."],
      ["GitHub Actions CI", "Write a GitHub Actions workflow for a Node project: cached install, lint, tests and build on every pull request, and deploy on main. Full file with its path."]]
  };
  var SKIP = /(^|\/)(node_modules|dist|build|out|\.next|vendor|coverage|\.git|__pycache__|\.venv|venv)\//;
  var BIN = /\.(png|jpe?g|gif|webp|ico|svg|pdf|zip|gz|tgz|mp4|mov|mp3|wav|woff2?|ttf|eot|otf|lock|bin|exe|dll|so|dylib|jar|class|pyc)$|(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/i;
  var css = ".odv{max-width:780px;margin:0 auto 6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}@media(max-width:700px){.odv{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.odv::-webkit-scrollbar{display:none}}.odv button{flex:0 0 auto;font:600 12.5px Inter,sans-serif;border:1px solid var(--line);background:var(--white);border-radius:999px;padding:6px 12px;cursor:pointer;color:var(--ink);min-height:32px}.odv button.on{background:var(--ink);color:var(--cream);border-color:var(--ink)}.odv .cnt{font-size:12px;color:var(--burnt);font-weight:600}.odp{max-width:780px;margin:0 auto 8px;background:var(--white);border:1px solid var(--line);border-radius:16px;padding:12px 14px;max-height:52vh;overflow:auto;font-size:14px}.odp[hidden]{display:none}.odp h3{font:700 15px Sora,Inter,sans-serif;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}.odp label{display:block;font:600 12.5px Inter,sans-serif;color:var(--body);margin:8px 0 3px}.odp input,.odp textarea{font:14px Inter,sans-serif;border:1px solid var(--line);border-radius:10px;padding:8px 10px;width:100%;box-sizing:border-box;background:var(--white);color:var(--ink)}.odp textarea{min-height:90px;font-family:ui-monospace,Menlo,monospace;font-size:12.5px}.odp .row{display:flex;gap:6px}.odp .row input{flex:1}.odp .b{font:600 13px Inter,sans-serif;border:1px solid var(--line);background:var(--white);border-radius:999px;padding:7px 14px;cursor:pointer;color:var(--ink);white-space:nowrap}.odp .b.pri{background:var(--ink);color:var(--cream);border-color:var(--ink)}.odp .m{color:var(--muted);font-size:12.5px;margin:6px 0}.odp .err{color:#B42318}.odp .files{border:1px solid var(--line);border-radius:10px;max-height:220px;overflow:auto;margin-top:6px}.odp .files label{display:flex;gap:8px;align-items:center;font:12.5px ui-monospace,Menlo,monospace;margin:0;padding:5px 8px;border-top:1px solid var(--cream2);cursor:pointer}.odp .files label:first-child{border-top:0}.odp .files input{width:auto}.odp .tp{display:grid;gap:6px}.odp .tp button{text-align:left;font:13.5px Inter,sans-serif;border:1px dashed var(--line);background:var(--white);border-radius:12px;padding:9px 12px;cursor:pointer;color:var(--ink)}.odpr{margin-top:8px}.odpr button{font:600 13px Inter,sans-serif;border:1px solid var(--line);background:var(--white);border-radius:999px;padding:7px 14px;cursor:pointer;color:var(--ink)}.odpr .m{font-size:12.5px;color:var(--muted);margin-top:6px}";

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function put(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
  function on() { return get(KD) === "1"; }
  function tok() { return get(KG); }

  // ---------- GitHub ----------
  var repo = null, tree = [], pick = {}, cache = {};
  function gh(path, opt) {
    opt = opt || {}; var h = { Accept: opt.accept || "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    if (tok()) h.Authorization = "Bearer " + tok(); if (opt.body) h["Content-Type"] = "application/json";
    return fetch(API + path, { method: opt.method || "GET", headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined }).then(function (r) {
      if (!r.ok) { var e = new Error(String(r.status)); e.status = r.status; e.rate = r.headers.get("x-ratelimit-remaining") === "0"; throw e; }
      return opt.text ? r.text() : r.json();
    });
  }
  function ghMsg(e) { return e && e.rate ? T.rate : e && e.status === 404 ? T.notFound : T.ghErr + (e && e.status ? " (" + e.status + ")" : "") + "."; }
  function parseRepo(v) { var m = String(v || "").trim().replace(/\.git$/, "").match(/(?:github\.com\/)?([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:\/(?:tree|pull)\/([^\s?#]+))?/); return m ? { owner: m[1], name: m[2], extra: m[3] || "" } : null; }
  function loadRepo() {
    var r = parseRepo($("odRepo").value), msg = $("odRm"); if (!r) { msg.className = "m err"; msg.textContent = T.badRepo; return; }
    msg.className = "m"; msg.textContent = T.loading;
    var br = $("odBr").value.trim();
    gh("/repos/" + r.owner + "/" + r.name).then(function (info) {
      r.branch = br || info.default_branch; r.def = info.default_branch; r.priv = info.private;
      return gh("/repos/" + r.owner + "/" + r.name + "/git/trees/" + encodeURIComponent(r.branch) + "?recursive=1");
    }).then(function (t) {
      repo = r; pick = {}; cache = {}; put(KR, r.owner + "/" + r.name);
      tree = (t.tree || []).filter(function (x) { return x.type === "blob" && x.size < 150000 && !SKIP.test(x.path) && !BIN.test(x.path); }).slice(0, 4000);
      msg.textContent = r.owner + "/" + r.name + " · " + r.branch + " · " + tree.length + " " + T.nf + (t.truncated ? " (+)" : "");
      drawFiles(); count();
    }).catch(function (e) { msg.className = "m err"; msg.textContent = ghMsg(e); });
  }
  function drawFiles() {
    var box = $("odFiles"); if (!box) return; var q = ($("odQ").value || "").toLowerCase();
    var l = tree.filter(function (x) { return !q || x.path.toLowerCase().indexOf(q) >= 0; }).slice(0, 300);
    box.innerHTML = l.map(function (x) { return '<label><input type="checkbox" data-p="' + esc(x.path) + '"' + (pick[x.path] ? " checked" : "") + ">" + esc(x.path) + "</label>"; }).join("");
    box.hidden = !l.length;
  }
  function count() { var n = Object.keys(pick).length, c = $("odCnt"); if (c) c.textContent = n ? n + " " + T.picked : ""; var p = $("odPk"); if (p) p.textContent = n ? n + " " + T.picked + " · " + T.attachNote : ""; }
  function fileText(path) {
    if (cache[path] != null) return Promise.resolve(cache[path]);
    return gh("/repos/" + repo.owner + "/" + repo.name + "/contents/" + path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(repo.branch), { accept: "application/vnd.github.raw", text: true })
      .then(function (t) { cache[path] = t; return t; });
  }
  // One bundle of the picked files, sent as one attached text file (the server takes up to 3 files).
  function bundle() {
    var paths = Object.keys(pick); if (!paths.length || !repo) return Promise.resolve([]);
    return Promise.all(paths.map(function (p) { return fileText(p).catch(function () { return "(could not read)"; }); })).then(function (texts) {
      var out = "Repository " + repo.owner + "/" + repo.name + " (branch " + repo.branch + ")\n", budget = 48000;
      paths.forEach(function (p, i) { var t = texts[i]; if (budget <= 0) return; var chunk = "\n===== " + p + " =====\n" + t.slice(0, budget); budget -= chunk.length; out += chunk; });
      return [{ kind: "text", name: repo.name + " " + T.nf, text: out.slice(0, 50000) }];
    });
  }
  function prDiff(v) {
    var m = String(v).match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/pull\/(\d+)/);
    if (!m) return Promise.resolve(String(v));
    return gh("/repos/" + m[1] + "/" + m[2] + "/pulls/" + m[3], { accept: "application/vnd.github.diff", text: true }).then(function (d) { return "Pull request " + m[1] + "/" + m[2] + "#" + m[3] + "\n" + d; });
  }

  // ---------- Pull request from Ovel's files ----------
  function filesIn(md) {
    var out = [], re = /```([^\n`]*)\n([\s\S]*?)```/g, m;
    while ((m = re.exec(md))) {
      var info = m[1].trim(), p = (info.match(/(?:^|\s)(?:path|file)=([^\s]+)/) || [])[1];
      if (!p) { var first = m[2].split("\n")[0], f = first.match(/^\s*(?:\/\/|#|--|<!--|\/\*)\s*(?:File|Archivo|Path):\s*([^\s*>]+)/i); if (f) p = f[1]; }
      if (p && !/^\/|\.\./.test(p)) out.push({ path: p.replace(/^\.\//, ""), content: m[2].replace(/\n$/, "") + "\n" });
    }
    var seen = {}; return out.filter(function (x) { if (seen[x.path]) return false; seen[x.path] = 1; return true; }).slice(0, 30);
  }
  function openPr(files, title, box) {
    var r = repo, base = r.def || r.branch, br = "ovel/" + (title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "change") + "-" + Date.now().toString(36), path = "/repos/" + r.owner + "/" + r.name, baseSha;
    box.querySelector(".m").textContent = T.prMaking;
    return gh(path + "/git/ref/heads/" + encodeURIComponent(base))
      .then(function (ref) { baseSha = ref.object.sha; return gh(path + "/git/commits/" + baseSha); })
      .then(function (c) { return gh(path + "/git/trees", { method: "POST", body: { base_tree: c.tree.sha, tree: files.map(function (f) { return { path: f.path, mode: "100644", type: "blob", content: f.content }; }) } }); })
      .then(function (t) { return gh(path + "/git/commits", { method: "POST", body: { message: title, tree: t.sha, parents: [baseSha] } }); })
      .then(function (c) { return gh(path + "/git/refs", { method: "POST", body: { ref: "refs/heads/" + br, sha: c.sha } }); })
      .then(function () { return gh(path + "/pulls", { method: "POST", body: { title: title, head: br, base: base, body: "Files: " + files.map(function (f) { return "`" + f.path + "`"; }).join(", ") + "\n\nDrafted with Ovel Code (ovelani.com/code/). Review before merging." } }); })
      .then(function (pr) { box.innerHTML = '<div class="m">' + T.prDone + ': <a href="' + esc(pr.html_url) + '" target="_blank" rel="noopener">' + esc(r.owner + "/" + r.name + "#" + pr.number) + " ↗</a></div>"; })
      .catch(function (e) { box.querySelector(".m").textContent = ghMsg(e); });
  }
  function after(el, md, q) {
    if (!on()) return; var files = filesIn(md); if (!files.length) return;
    var box = document.createElement("div"); box.className = "odpr";
    box.innerHTML = '<button type="button">' + T.openPr + " (" + files.length + ')</button><div class="m"></div>';
    el.appendChild(box);
    box.querySelector("button").addEventListener("click", function () {
      if (!repo || !tok()) { box.querySelector(".m").textContent = T.prNeed; panel("gh"); return; }
      var title = String(q || "Ovel Code change").split("\n")[0].slice(0, 70);
      box.innerHTML = '<div class="m">' + T.prConfirm + " <b>" + esc(repo.owner + "/" + repo.name) + "</b> (" + esc(repo.def || repo.branch) + "):</div><div class=\"m\">" + files.map(function (f) { return "<code>" + esc(f.path) + "</code>"; }).join(" ") + '</div><label class="m">' + T.prTitle + ' <input value="' + esc(title) + '" maxlength="100" style="width:100%;font:14px Inter,sans-serif;border:1px solid var(--line);border-radius:10px;padding:7px 10px"></label><p><button type="button" data-go>' + T.prGo + '</button> <button type="button" data-no>' + T.cancel + '</button></p><div class="m"></div>';
      box.querySelector("[data-no]").addEventListener("click", function () { box.remove(); after(el, md, q); });
      box.querySelector("[data-go]").addEventListener("click", function () { openPr(files, box.querySelector("input").value.trim() || title, box); });
    });
  }

  // ---------- UI ----------
  function panel(which) {
    var p = $("odP"); if (!which || p.getAttribute("data-w") === which && !p.hidden) { p.hidden = true; p.removeAttribute("data-w"); return; }
    p.hidden = false; p.setAttribute("data-w", which); p.setAttribute("role", "region"); p.setAttribute("aria-label", T[which] || which); var x = '<h3><span>{t}</span><button class="b" type="button" data-a="close">' + T.close + "</button></h3>";
    if (which === "gh") {
      p.innerHTML = x.replace("{t}", T.gh) + '<label for="odRepo">' + T.repo + '</label><div class="row"><input id="odRepo" placeholder="' + T.repoPh + '" value="' + esc(repo ? repo.owner + "/" + repo.name : get(KR)) + '"><input id="odBr" placeholder="' + T.branch + '" style="max-width:150px" value="' + esc(repo && repo.branch !== repo.def ? repo.branch : "") + '"><button class="b pri" type="button" data-a="load">' + T.load + '</button></div><div class="m" id="odRm">' + (repo ? esc(repo.owner + "/" + repo.name + " · " + repo.branch + " · " + tree.length + " " + T.nf) : "") + '</div>' +
        '<input id="odQ" placeholder="' + T.filter + '"><div class="files" id="odFiles" hidden></div><div class="m" id="odPk"></div>' + (Object.keys(pick).length ? '<button class="b" type="button" data-a="clear">' + T.clear + "</button>" : "") +
        '<label for="odTok">' + T.token + '</label><div class="row"><input id="odTok" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" value="' + (tok() ? "••••••••" : "") + '"><button class="b" type="button" data-a="tok">' + (tok() ? T.rm : T.save) + '</button></div><div class="m">' + T.tokenH + ' <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">' + T.tokenNew + " ↗</a></div>";
      drawFiles(); count();
    } else if (which === "review") {
      p.innerHTML = x.replace("{t}", T.review) + '<textarea id="odDiff" placeholder="' + T.prPh + '"></textarea><p><button class="b pri" type="button" data-a="dorev">' + T.review + '</button></p><div class="m" id="odRvM"></div>';
    } else if (which === "fix") {
      p.innerHTML = x.replace("{t}", T.fix) + '<textarea id="odErr" placeholder="TypeError: Cannot read properties of undefined…"></textarea><p><button class="b pri" type="button" data-a="dofix">' + T.fix + "</button></p>";
    } else if (which === "a11y") {
      p.innerHTML = x.replace("{t}", T.a11y) + '<textarea id="odA11y" aria-label="' + T.a11y + '" placeholder="' + T.a11yPh + '"></textarea><p><button class="b pri" type="button" data-a="doa11y">' + T.a11y + '</button></p><div class="m" id="odAyM" role="status"></div>';
    } else if (which === "tpl") {
      p.innerHTML = x.replace("{t}", T.tpl) + '<div class="tp">' + T.tpls.map(function (t, i) { return '<button type="button" data-tpl="' + i + '"><b>' + esc(t[0]) + "</b></button>"; }).join("") + "</div>";
    }
  }
  function send(text) {
    var inp = $("inp"); if (!inp) return; inp.value = text.slice(0, 6000); inp.dispatchEvent(new Event("input", { bubbles: true }));
    var f = $("form"); if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true }));
    $("odP").hidden = true;
  }
  function bar() {
    var b = $("odBar"); if (!b) return;
    b.innerHTML = '<button type="button" data-a="mode" class="' + (on() ? "on" : "") + '" aria-pressed="' + on() + '">' + T.mode + '</button><button type="button" data-a="gh">' + T.gh + ' <span class="cnt" id="odCnt"></span></button><button type="button" data-a="review">' + T.review + '</button><button type="button" data-a="tests">' + T.tests + '</button><button type="button" data-a="fix">' + T.fix + '</button><button type="button" data-a="a11y">' + T.a11y + '</button><button type="button" data-a="tpl">' + T.tpl + "</button>";
    count();
  }
  function mount() {
    var form = $("form"), box = form && form.querySelector(".box"); if (!box) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement("div"); b.className = "odv"; b.id = "odBar"; form.insertBefore(b, box);
    var p = document.createElement("div"); p.className = "odp"; p.id = "odP"; p.hidden = true; form.insertBefore(p, b);
    bar();
    form.addEventListener("click", function (e) {
      var t = e.target.closest("[data-a],[data-tpl]"); if (!t || !form.contains(t)) return; var a = t.getAttribute("data-a");
      if (t.hasAttribute("data-tpl")) { if (!on()) { put(KD, "1"); bar(); } return send(T.tpls[+t.getAttribute("data-tpl")][1]); }
      if (a === "mode") { put(KD, on() ? "" : "1"); if (window.OvelAuth && OvelAuth.push) try { OvelAuth.push(); } catch (er) {} bar(); }
      if (a === "gh" || a === "review" || a === "fix" || a === "a11y" || a === "tpl") panel(a);
      if (a === "close") panel(null);
      if (a === "tests") { if (!on()) { put(KD, "1"); bar(); } var i = $("inp"); i.value = T.testsQ + "\n\n" + (i.value || ""); i.focus(); i.dispatchEvent(new Event("input", { bubbles: true })); }
      if (a === "load") loadRepo();
      if (a === "clear") { pick = {}; panel("gh"); panel("gh"); count(); }
      if (a === "tok") { if (tok()) put(KG, ""); else { var v = $("odTok").value.trim(); if (/^(github_pat_|ghp_|gho_)[A-Za-z0-9_]{20,}$/.test(v)) put(KG, v); } panel(null); panel("gh"); }
      if (a === "dofix") { var er = $("odErr").value.trim(); if (er) { if (!on()) { put(KD, "1"); bar(); } send(T.fixQ + er.slice(0, 5500)); } }
      if (a === "doa11y") { var cd = $("odA11y").value.trim();
        if (!cd && !Object.keys(pick).length) { $("odAyM").textContent = T.a11yNeed; return; }
        if (!on()) { put(KD, "1"); bar(); }
        if (cd.length > 4000) { extra = [{ kind: "text", name: "a11y-check.txt", text: cd.slice(0, 50000) }]; cd = ""; }
        send(T.a11yQ + (cd ? "\n\n" + cd : "")); }
      if (a === "dorev") { var dv = $("odDiff").value.trim(); if (!dv) return; $("odRvM").textContent = T.loading;
        prDiff(dv).then(function (d) { if (!on()) { put(KD, "1"); bar(); } extra = [{ kind: "text", name: "change.diff", text: d.slice(0, 50000) }]; send(T.reviewQ); }, function (e2) { $("odRvM").className = "m err"; $("odRvM").textContent = ghMsg(e2); }); }
    });
    form.addEventListener("change", function (e) { var c = e.target; if (c.matches && c.matches("#odFiles input[data-p]")) { if (c.checked) { if (Object.keys(pick).length >= 25) { c.checked = false; return; } pick[c.getAttribute("data-p")] = 1; } else delete pick[c.getAttribute("data-p")]; count(); } });
    form.addEventListener("input", function (e) { if (e.target.id === "odQ") drawFiles(); });
    form.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("odP").hidden && $("odP").contains(e.target)) { var w = $("odP").getAttribute("data-w"); panel(null); var o = $("odBar").querySelector('[data-a="' + w + '"]'); if (o) o.focus(); return; } if (e.key === "Enter" && e.target.id === "odRepo") { e.preventDefault(); loadRepo(); } }, true);
  }
  var extra = [];
  window.OvelCodeDev = {
    on: on,
    // Files to send with the next message: a pasted or fetched diff, else the picked repo files.
    files: function () { var x = extra; extra = []; return x.length ? Promise.resolve(x) : bundle(); },
    after: after, filesIn: filesIn, parseRepo: parseRepo
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
