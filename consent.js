/* Ovelani cookie consent + Google Analytics 4 (Consent Mode v2).
   - EEA, UK and Switzerland: analytics off until the visitor accepts.
   - Everywhere else: analytics on, the visitor can decline at any time.
   - Global Privacy Control (browser "do not sell or share") is always honored as Only Necessary.
   - No ads cookies, ever. Choice is kept in localStorage "ovel-consent".
   - Reopen the banner with any element that has [data-cookie-settings] or window.ovelCookieSettings(). */
(function () {
  "use strict";
  if (window.__ovelConsent) return; window.__ovelConsent = 1;
  var GA = "G-VW9HK3838Y", KEY = "ovel-consent";
  var EU = ["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH"];
  var path = location.pathname;
  /* Owner-only and embed pages stay untracked. */
  var skip = /^\/(stats|feedback-inbox|careers-inbox)(\/|$)|^\/embed\/tool/.test(path);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  var off = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  function d(o, extra) { var r = {}; for (var k in off) r[k] = off[k]; for (k in o) r[k] = o[k]; for (k in extra || {}) r[k] = extra[k]; return r; }
  var gpc = navigator.globalPrivacyControl === true;
  gtag("consent", "default", d({ analytics_storage: "denied" }, { region: EU, wait_for_update: 500 }));
  gtag("consent", "default", d({ analytics_storage: gpc ? "denied" : "granted" }));

  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === "granted" || saved === "denied") gtag("consent", "update", d({ analytics_storage: saved }));

  if (!skip) {
    /* Send only the page path (plus campaign tags), never query strings like sign-in links. */
    var q = new URLSearchParams(location.search), keep = new URLSearchParams();
    q.forEach(function (v, k) { if (/^utm_/.test(k)) keep.set(k, v); });
    var loc = location.origin + path + (keep.toString() ? "?" + keep.toString() : "");
    gtag("js", new Date());
    gtag("config", GA, { page_location: loc, page_referrer: document.referrer ? document.referrer.split("?")[0] : "", allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA;
    document.head.appendChild(s);
  }

  var T = {
    en: { msg: "We use cookies to see which pages help people most. No ads, no selling.", yes: "Accept", no: "Only Necessary", more: "Cookie Policy", url: "/cookies.html", set: "Cookie settings", label: "Cookie choice" },
    es: { msg: "Usamos cookies para ver qué páginas ayudan más. Sin anuncios, sin vender datos.", yes: "Aceptar", no: "Solo Necesarias", more: "Política de Cookies", url: "/es/cookies.html", set: "Configurar cookies", label: "Preferencia de cookies" }
  };
  function lang() { return (document.documentElement.lang || "en").slice(0, 2) === "es" ? "es" : "en"; }

  var box;
  function css() {
    if (document.getElementById("ovck-css")) return;
    var st = document.createElement("style"); st.id = "ovck-css";
    st.textContent =
      "#ovck{position:fixed;z-index:9995;left:50%;bottom:18px;transform:translateX(-50%);width:min(620px,calc(100vw - 360px));min-width:420px;background:#1F1A17;color:#F6EFE3;border-radius:18px;padding:12px 14px 12px 18px;display:flex;align-items:center;gap:14px;font:14px/1.45 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(31,26,23,.28)}" +
      "#ovck p{margin:0;flex:1}#ovck a{color:#F6EFE3;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}" +
      "#ovck .b{display:flex;gap:8px;flex:none}#ovck .b button{min-width:150px}" +
      "#ovck button{font:600 14px Inter,system-ui,sans-serif;border-radius:999px;padding:9px 16px;min-height:40px;cursor:pointer;border:1px solid #F6EFE3}" +
      "#ovck .y{background:#E8651A;border-color:#E8651A;color:#1F1A17}#ovck .n{background:transparent;color:#F6EFE3}" +
      "#ovck button:focus-visible,#ovck a:focus-visible{outline:2px solid #E8651A;outline-offset:2px}" +
      "@media (max-width:1100px) and (min-width:641px){#ovck{bottom:84px;width:min(620px,calc(100vw - 48px));min-width:0}}" +
      /* Phone: slim bar at the top, away from the thumb zone and the chat button. */
      "@media (max-width:640px){#ovck{top:0;bottom:auto;left:0;right:0;transform:none;width:auto;min-width:0;border-radius:0 0 16px 16px;padding:10px 12px;gap:10px;font-size:13px;flex-wrap:wrap}#ovck p{flex:1 1 100%}#ovck .b{flex:1 1 100%}#ovck .b button{flex:1 1 0;min-width:0;min-height:38px;padding:7px 10px;font-size:13px}}" +
      "@media (prefers-reduced-motion:no-preference){#ovck{animation:ovckIn .25s ease-out}}@keyframes ovckIn{from{opacity:0}to{opacity:1}}" +
      ".ovck-set{background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer;text-decoration:none}.ovck-set:hover{text-decoration:underline}";
    document.head.appendChild(st);
  }
  function render() {
    if (!box) return;
    var t = T[lang()];
    box.setAttribute("aria-label", t.label);
    box.innerHTML = '<p>' + t.msg + ' <a href="' + t.url + '">' + t.more + '</a></p><div class="b"><button type="button" class="n">' + t.no + '</button><button type="button" class="y">' + t.yes + '</button></div>';
    box.querySelector(".y").onclick = function () { choose("granted"); };
    box.querySelector(".n").onclick = function () { choose("denied"); };
  }
  function show() {
    css();
    if (box) { box.querySelector(".y").focus(); return; }
    box = document.createElement("div"); box.id = "ovck"; box.setAttribute("role", "region");
    render(); document.body.appendChild(box);
  }
  function hide() { if (box) { box.remove(); box = null; } }
  function choose(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    gtag("consent", "update", d({ analytics_storage: v }));
    if (v === "denied") clearGa();
    hide();
  }
  function clearGa() {
    var host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (/^_ga/.test(n)) ["", ";domain=." + host, ";domain=" + host].forEach(function (dm) { document.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + dm; });
    });
  }
  window.ovelCookieSettings = function () { show(); };

  function footerLink() {
    var span = document.querySelector("footer .fbottom span");
    if (!span || span.querySelector(".ovck-set")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "ovck-set"; b.setAttribute("data-cookie-settings", "");
    b.textContent = T[lang()].set;
    span.appendChild(document.createTextNode(" · ")); span.appendChild(b);
  }
  function ready() {
    css(); footerLink();
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-cookie-settings]");
      if (t) { e.preventDefault(); show(); }
    });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || skip || !window.gtag) return;
      var host = ""; try { host = new URL(a.href, location.href).hostname.toLowerCase(); } catch (err) {}
      var bp = ""; try { bp = new URL(a.href, location.href).pathname; } catch (err) {}
      if (host === "calendly.com" || /\.calendly\.com$/.test(host) || (host === location.hostname && /^\/(book|es\/reservar)(\.html)?$/.test(bp))) {
        gtag("event", "booking_link_click", { page_path: path });
      } else if (host === "buy.stripe.com" || host === "checkout.stripe.com") {
        // Label the offer, not the checkout URL; a click is not a payment.
        var offers = {
          "/28E00k3Bp8Wt1fQb3n9IQ00": "ai_plan",
          "/00wcN61thegN1fQb3n9IQ01": "setup",
          "/9B614o7RF2y52jUefz9IQ02": "partner_monthly"
        };
        var offer = host === "buy.stripe.com" && Object.prototype.hasOwnProperty.call(offers, bp) ? offers[bp] : "other";
        gtag("event", "checkout_link_click", { merchant: "stripe", offer: offer, page_path: path, lang: lang() });
      }
    });
    if (!skip && saved !== "granted" && saved !== "denied" && !gpc) show();
    new MutationObserver(function () { render(); var b = document.querySelector(".ovck-set"); if (b) b.textContent = T[lang()].set; })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
