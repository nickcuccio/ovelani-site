/* Ovel remembers: after a reply, lasting facts the signed-in user stated about their business
   are saved to their active Ovel business account's notes (synced to their account), with Undo. */
(function () {
  if (window.OvelMemory) return;
  var RELAY = "https://ovel.cuccio-nicholas.workers.dev/";
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function es() { return (document.documentElement.lang || "").slice(0, 2) === "es"; }
  function acct() {
    var list = get("ovel-accounts");
    if (!list || !list.length) { list = [{ id: "default", name: es() ? "Mi Negocio" : "My Business", biz: "", size: "", goal: "", notes: "" }]; set("ovel-accounts", list); }
    var cur = get("ovel-account-active") || list[0].id, a = list[0];
    for (var i = 0; i < list.length; i++) if (list[i].id === cur) a = list[i];
    return { list: list, a: a };
  }
  function notes(v) {
    var x = acct(); if (v === undefined) return x.a.notes || "";
    x.a.notes = String(v).slice(0, 2000); set("ovel-accounts", x.list);
  }
  function css() {
    if (document.getElementById("ovelMemCss")) return;
    var s = document.createElement("style"); s.id = "ovelMemCss";
    s.textContent = ".memnote{display:flex;align-items:center;gap:8px;font:13px/1.4 Inter,system-ui,sans-serif;color:#6B5F55;margin:4px 0 10px 4px}.memnote .memdot{width:8px;height:8px;border-radius:50%;background:#E8651A;flex:none}.memnote a{color:#E8651A}.memnote button{border:0;background:none;color:#E8651A;font:inherit;font-weight:600;cursor:pointer;padding:0}";
    document.head.appendChild(s);
  }
  // said: the user's message. after: element to show the note after.
  function learn(said, after) {
    var s = (window.OvelAuth && OvelAuth.session && OvelAuth.session()) || get("ovelauth-session");
    if (!s || !said || String(said).trim().length < 15) return;
    var before = notes();
    fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "remember", session: s, notes: before, said: String(said).slice(0, 3000) }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var t = j && j.text; if (!t || t === "NONE" || t === before) return;
        notes(t);
        if (!after || !after.parentNode) return;
        css();
        var E = es(), nb = document.createElement("div"); nb.className = "memnote";
        nb.innerHTML = '<span class="memdot"></span><span>' + (E ? "Ovel lo recordará." : "Ovel will remember this.") + ' <a href="' + (E ? "/es/app/" : "/app/") + '#business">' + (E ? "Ver notas" : "See notes") + '</a></span> <button type="button">' + (E ? "Deshacer" : "Undo") + "</button>";
        nb.querySelector("button").addEventListener("click", function () { notes(before); nb.remove(); });
        after.parentNode.insertBefore(nb, after.nextSibling);
      }).catch(function () {});
  }
  window.OvelMemory = { learn: learn, notes: notes };
})();
