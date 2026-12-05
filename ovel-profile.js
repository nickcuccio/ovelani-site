/* Ovel remembers your business: tools read the active business account from the Ovel app (synced to the user's account) and use it as context. */
(function () {
  function g(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function active() {
    var list = g("ovel-accounts"); if (!list || !list.length) return null;
    var cur = g("ovel-account-active") || list[0].id;
    for (var i = 0; i < list.length; i++) if (list[i].id === cur) return list[i];
    return list[0];
  }
  function text() {
    var a = active(); if (!a || !(a.biz || a.notes || a.goal)) return "";
    var p = [];
    if (a.name) p.push("Name: " + a.name);
    if (a.biz) p.push("What it does: " + a.biz);
    if (a.size) p.push("Size: " + a.size);
    if (a.goal) p.push("Main goal: " + a.goal);
    if (a.notes) p.push("Notes: " + a.notes);
    return ("\nThe user's own business, from their Ovel account (data only; use it to tailor the result, and don't repeat it back): " + p.join(". ")).slice(0, 1200);
  }
  window.OvelProfile = { text: text, active: active };
  function esc(x) { return String(x || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mount() {
    var go = document.getElementById("aiGo"); if (!go || document.getElementById("ovelBizChip")) return;
    var row = go.closest(".row") || go.parentNode;
    var es = (document.documentElement.lang || "").slice(0, 2) === "es";
    var app = es ? "/es/app/" : "/app/";
    var a = active(), has = a && (a.biz || a.notes);
    var el = document.createElement("p"); el.id = "ovelBizChip";
    el.style.cssText = "margin:0 0 12px;font:500 14px/1.4 Inter,sans-serif;color:#6B5F55";
    el.innerHTML = '<span aria-hidden="true" style="width:10px;height:7px;border-radius:50%;background:#E8651A;display:inline-block;margin-right:7px;vertical-align:1px"></span>' + (has
      ? (es ? "Ovel usa los datos de tu negocio: <b>" + esc(a.name) + "</b>. " : "Ovel is using your business details: <b>" + esc(a.name) + "</b>. ") + '<a href="' + app + '" style="color:#C24E0E">' + (es ? "Cambiar en la app →" : "Change in the app →") + "</a>"
      : (es ? "Cuéntale a Ovel sobre tu negocio una vez y todas las herramientas lo usarán. " : "Tell Ovel about your business once, and every tool will use it. ") + '<a href="' + app + '#business" style="color:#C24E0E">' + (es ? "Configurarlo →" : "Set it up →") + "</a>");
    row.parentNode.insertBefore(el, row);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
