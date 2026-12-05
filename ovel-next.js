/* Next Step: after a tool finishes, offer the tools that usually come next and carry the result over, so a client job flows from one tool to the next. */
(function () {
  var KEY = "ovel-next";
  // id: [EN file, ES file, EN name, ES name]
  var T = {
    plan: ["ai-90-day-plan-generator", "generador-de-plan-de-90-dias", "90-Day Plan", "Plan de 90 Días"],
    job: ["ai-job-description-writer", "redactor-de-ofertas-de-empleo", "Job Description", "Oferta de Empleo"],
    agenda: ["ai-meeting-agenda-maker", "generador-de-agendas-de-reunion", "Meeting Agenda", "Agenda de Reunión"],
    proposal: ["ai-proposal-writer", "redactor-de-propuestas-ia", "Proposal", "Propuesta"],
    quote: ["ai-quote-builder", "generador-de-cotizaciones-ia", "Quote", "Cotización"],
    review: ["ai-review-reply-generator", "respuestas-a-resenas-con-ia", "Review Reply", "Respuesta a Reseña"],
    social: ["ai-social-media-post-generator", "generador-de-publicaciones-para-redes", "Social Posts", "Publicaciones para Redes"],
    spell: ["ai-spell-checker", "corrector-ortografico-ia", "Spell & Grammar Check", "Revisión de Ortografía"],
    onboard: ["client-onboarding-checklist", "lista-de-incorporacion-de-clientes", "Onboarding Checklist", "Lista de Incorporación"],
    excel: ["excel-formula-generator", "generador-de-formulas-excel", "Excel Formula", "Fórmula de Excel"],
    followup: ["follow-up-email-writer", "redactor-de-correos-de-seguimiento", "Follow-Up Email", "Correo de Seguimiento"],
    notes: ["meeting-notes-to-action-items", "notas-de-reunion-a-tareas", "Action Items", "Tareas"],
    sow: ["statement-of-work-generator", "generador-de-declaracion-de-trabajo", "Statement of Work", "Declaración de Trabajo"],
    swot: ["swot-analysis-generator", "generador-de-analisis-foda", "SWOT Analysis", "Análisis FODA"]
  };
  var NEXT = {
    notes: ["followup", "proposal", "agenda"],
    agenda: ["followup"],
    swot: ["plan", "proposal", "social"],
    proposal: ["sow", "quote", "followup"],
    quote: ["proposal", "followup"],
    sow: ["onboard", "followup"],
    onboard: ["agenda", "plan"],
    plan: ["agenda", "job", "social"],
    followup: ["spell"],
    review: ["social", "spell"],
    social: ["spell"],
    job: ["social", "spell"]
  };
  var path = location.pathname.split("/").pop().replace(/\.html$/, "");
  var es = location.pathname.indexOf("/es/") === 0;
  var me = null;
  Object.keys(T).forEach(function (k) { if (T[k][es ? 1 : 0] === path) me = k; });
  if (!me) return;
  var L = es
    ? { head: "Siguiente Paso", sub: "Usa este resultado en otra herramienta:", from: "De mi ", filled: "Rellenamos esto con tu ", filled2: ". Revísalo y pulsa el botón.", clear: "Borrar" }
    : { head: "Next Step", sub: "Use this result in another tool:", from: "From my ", filled: "Filled in from your ", filled2: ". Check it, then press the button.", clear: "Clear" };
  function url(k) { return (es ? "/es/herramientas/" : "/tools/") + T[k][es ? 1 : 0] + ".html"; }
  function name(k) { return T[k][es ? 3 : 2]; }

  var css = document.createElement("style");
  css.textContent = ".nextstep{margin:6px 0 14px;padding:14px 16px;border:1px solid var(--line,#E0D2BA);border-radius:14px;background:#fff}.nextstep b{display:block;margin-bottom:2px}.nextstep p{margin:0 0 10px;font-size:14px;color:#6B5F55}.nextstep .nx{display:flex;flex-wrap:wrap;gap:8px}.nextstep a{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;border:1.5px solid var(--ink,#2B2118);color:var(--ink,#2B2118);text-decoration:none;font-weight:600;font-size:14px}.nextstep a:hover{background:var(--orange,#F28C38)}.nextfill{margin:8px 0 0;padding:10px 12px;border-radius:12px;background:#FFF3E4;font-size:14px}.nextfill button{margin-left:8px;font:inherit;font-size:13px;background:none;border:0;text-decoration:underline;cursor:pointer;color:inherit}";
  document.head.appendChild(css);

  function mountOffer() {
    var out = document.getElementById("aiText"), copy = document.getElementById("aiCopy");
    var list = NEXT[me];
    if (!out || !copy || !list) return;
    var box = document.createElement("div");
    box.className = "nextstep"; box.hidden = true;
    box.innerHTML = "<b>" + L.head + "</b><p>" + L.sub + "</p><div class=\"nx\"></div>";
    var nx = box.querySelector(".nx");
    list.forEach(function (k) {
      var a = document.createElement("a");
      a.href = url(k); a.textContent = name(k) + " →";
      a.addEventListener("click", function () {
        var text = (out.innerText || out.textContent || "").trim();
        if (!text) return;
        var ctx = ((document.getElementById("aiCtx") || {}).value || "").trim();
        try { sessionStorage.setItem(KEY, JSON.stringify({ to: k, from: me, text: (L.from + name(me) + ":\n\n" + text).slice(0, 11500), ctx: ctx.slice(0, 200), t: Date.now() })); } catch (e) {}
      });
      nx.appendChild(a);
    });
    var row = copy.parentNode;
    row.parentNode.insertBefore(box, row.nextSibling);
    function check() { box.hidden = (out.textContent || "").trim().length < 40; }
    new MutationObserver(check).observe(out, { childList: true, characterData: true, subtree: true });
    check();
  }

  function receive() {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!d || d.to !== me || !T[d.from] || Date.now() - d.t > 30 * 60 * 1000) return;
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    var ta = document.getElementById("aiIn"), cx = document.getElementById("aiCtx");
    if (!ta) return;
    var out = document.getElementById("aiOut"), pre = document.getElementById("aiText"), msg = document.getElementById("aiMsg");
    if (pre) pre.textContent = "";
    if (out) out.classList.remove("on");
    if (msg) msg.textContent = "";
    var max = parseInt(ta.getAttribute("maxlength") || "12000", 10);
    ta.value = String(d.text || "").slice(0, max);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    if (cx && d.ctx) { cx.value = d.ctx; cx.dispatchEvent(new Event("input", { bubbles: true })); }
    var n = document.createElement("p");
    n.className = "nextfill"; n.setAttribute("role", "status");
    n.textContent = L.filled + name(d.from) + L.filled2;
    var c = document.createElement("button"); c.type = "button"; c.textContent = L.clear;
    c.addEventListener("click", function () { ta.value = ""; ta.dispatchEvent(new Event("input", { bubbles: true })); n.remove(); ta.focus(); });
    n.appendChild(c);
    var lab = ta.closest("label") || ta;
    lab.parentNode.insertBefore(n, lab);
    try { n.scrollIntoView({ block: "center" }); } catch (e) {}
  }

  function start() { mountOffer(); setTimeout(receive, 0); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
