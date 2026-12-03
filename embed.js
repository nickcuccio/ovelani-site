/* Ovelani embeddable AI tools. Usage:
   <script src="https://ovelani.com/embed.js" data-tool="proposal" data-lang="en" async></script>
   Tools: proposal, meeting, followup, plan, jobpost, reply, social. Languages: en, es. */
(function () {
  "use strict";
  var scripts = document.querySelectorAll('script[src*="ovelani.com/embed.js"],script[src="/embed.js"]');
  [].forEach.call(scripts, function (s) {
    if (s.getAttribute("data-ovel-done")) return;
    s.setAttribute("data-ovel-done", "1");
    var tool = s.getAttribute("data-tool") || "proposal", lang = s.getAttribute("data-lang") === "es" ? "es" : "en";
    var f = document.createElement("iframe");
    f.src = "https://ovelani.com/embed/tool.html?tool=" + encodeURIComponent(tool) + "&lang=" + lang;
    f.title = lang === "es" ? "Herramienta de IA gratis de Ovelani" : "Free AI tool by Ovelani";
    f.loading = "lazy";
    f.style.cssText = "width:100%;max-width:640px;height:420px;border:0;display:block;color-scheme:light";
    s.parentNode.insertBefore(f, s.nextSibling);
    window.addEventListener("message", function (e) {
      if (e.source === f.contentWindow && e.data && e.data.ovelEmbed && e.data.h) f.style.height = Math.min(Math.max(e.data.h, 300), 1400) + "px";
    });
  });
})();
