(function () {
  var ES = (chrome.i18n.getUILanguage() || "").slice(0, 2) === "es";
  var ORIGIN = "https://ovelani.com", URL = ORIGIN + (ES ? "/es/app/" : "/app/") + "?src=ext#ovel";
  var f = document.getElementById("ovel"), ready = false;
  function send() {
    if (!ready) return;
    chrome.storage.session.get("pending", function (o) {
      if (!o || !o.pending) return;
      f.contentWindow.postMessage({ ovel: "ask", text: o.pending }, ORIGIN);
      chrome.storage.session.remove("pending");
    });
  }
  f.addEventListener("load", function () { ready = true; setTimeout(send, 400); });
  chrome.storage.onChanged.addListener(function (c, area) { if (area === "session" && c.pending && c.pending.newValue) send(); });
  f.src = URL;
  var tb = document.getElementById("tab"); tb.href = URL; tb.textContent = chrome.i18n.getMessage("tab");
  // If the page can't load (offline), show a link that opens Ovel in a tab.
  setTimeout(function () {
    if (ready) return;
    f.style.display = "none";
    var fb = document.getElementById("fb"); fb.style.display = "block";
    document.getElementById("fbt").textContent = chrome.i18n.getMessage("fallback");
    var a = document.getElementById("fba"); a.href = URL; a.textContent = chrome.i18n.getMessage("open");
  }, 15000);
})();
