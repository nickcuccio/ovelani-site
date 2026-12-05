/* Download a tool's result as a Word document (opens in Word, Google Docs and Pages). */
(function () {
  function esc(x) { return String(x).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function mount() {
    var copy = document.getElementById("aiCopy"), out = document.getElementById("aiText");
    if (!copy || !out || document.getElementById("aiWord")) return;
    var es = (document.documentElement.lang || "").slice(0, 2) === "es";
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "aiWord"; b.textContent = es ? "Descargar Word" : "Download Word";
    copy.parentNode.insertBefore(b, copy.nextSibling);
    b.addEventListener("click", function () {
      var t = (out.innerText || out.textContent || "").trim(); if (!t) return;
      var title = (document.querySelector("h1") || {}).textContent || "Ovel";
      title = title.replace(/\.$/, "").trim();
      var body = t.split(/\n{2,}/).map(function (blk) {
        var lines = blk.split("\n");
        if (lines.length === 1 && blk.length < 80 && !/[.!?]$/.test(blk)) return "<h2>" + esc(blk.replace(/:$/, "")) + "</h2>";
        return "<p>" + lines.map(esc).join("<br>") + "</p>";
      }).join("\n");
      var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + esc(title) +
        '</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4}h2{font-size:13pt;margin:14pt 0 4pt}p{margin:0 0 8pt}</style></head><body>' + body + "</body></html>";
      var blob = new Blob(["﻿", html], { type: "application/msword" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = title.toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, "-").replace(/^-|-$/g, "") + "-" + new Date().toISOString().slice(0, 10) + ".doc";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
