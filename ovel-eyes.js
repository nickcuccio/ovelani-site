/* Ovel notices you (Dec 12, 2026): his eyes follow the mouse (and glance at each tap on phones), he watches you type and nods along,
   drift back to his usual look-around after 3s idle, he gives a happy hop when clicked, waves when you scroll back to the top, dozes off after 25s idle, smiles at plan buttons, spins if you type "ovel", and stretches when you press and hold him.
   Loaded after ovel.js. Off when reduced motion is set. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@keyframes ovHop{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-9%) scale(1.06,.96)}55%{transform:translateY(0) scale(.97,1.04)}75%{transform:translateY(-3%)}}' +
    '.ov-hop{transform-box:fill-box;transform-origin:50% 100%;animation:ovHop .7s cubic-bezier(.3,.7,.3,1)}' +
    '@media (prefers-reduced-motion:reduce){.ov-hop{animation:none}}';
  document.head.appendChild(st);

  // Happy hop on click (any Ovel face: hero mark, chat button, page heroes)
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('svg');
    if (!t) return;
    var core = t.querySelector('.core, .ovel');
    if (!core || !t.querySelector('.ov-eyes')) return;
    if (window.__ovStretched) { window.__ovStretched = false; return; } // a long press already did the stretch
    core.classList.remove('ov-hop'); void core.getBBox; core.getBoundingClientRect();
    core.classList.add('ov-hop');
    setTimeout(function () { core.classList.remove('ov-hop'); }, 750);
  }, true);

  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var px = 0, py = 0, raf = 0, idle = 0;
  function eyes() { return document.querySelectorAll('.ov-eyes'); }
  function frame() {
    raf = 0;
    eyes().forEach(function (g) {
      var svg = g.ownerSVGElement; if (!svg) return;
      var r = svg.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      var eye = g.querySelector('ellipse'); var rx = eye ? +eye.getAttribute('rx') || 3 : 3;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1;
      var k = Math.min(d / 260, 1) * rx * 0.8;
      g.style.animation = 'none';
      g.style.transition = 'transform .12s ease-out';
      g.style.transform = 'translate(' + (dx / d * k).toFixed(2) + 'px,' + (dy / d * k * 0.7).toFixed(2) + 'px)';
    });
  }
  function track(e) {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(frame);
    clearTimeout(idle);
    idle = setTimeout(function () {
      eyes().forEach(function (g) { g.style.transition = 'transform .5s ease'; g.style.transform = ''; setTimeout(function () { g.style.animation = ''; }, 500); });
    }, 3000);
  }
  // Ovel reads along: when you type in any box, his eyes go to it and he gives a tiny nod per keystroke.
  st.textContent += '@keyframes ovNod{0%,100%{transform:translateY(0)}50%{transform:translateY(4%)}}.ov-nod{transform-box:fill-box;animation:ovNod .22s ease-out}';
  var nodT = 0;
  document.addEventListener('input', function (e) {
    var f = e.target; if (!f || !/^(INPUT|TEXTAREA)$/.test(f.tagName) || f.type === 'password') return;
    var r = f.getBoundingClientRect();
    track({ clientX: r.left + Math.min(r.width * 0.25 + (f.value || '').length * 7, r.width - 10), clientY: r.top + r.height / 2 });
    if (Date.now() - nodT < 180) return; nodT = Date.now();
    document.querySelectorAll('.ov-eyes').forEach(function (g) {
      var core = g.ownerSVGElement && g.ownerSVGElement.querySelector('.core, .ovel'); if (!core) return;
      core.classList.remove('ov-nod'); void core.getBoundingClientRect(); core.classList.add('ov-nod');
    });
  }, true);

  // Hello again: scroll far down, come back to the top, and Ovel gives a little wiggle wave.
  st.textContent += '@keyframes ovWave{0%,100%{transform:rotate(0)}20%{transform:rotate(-9deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-6deg)}80%{transform:rotate(4deg)}}.ov-wave{transform-box:fill-box;transform-origin:50% 90%;animation:ovWave .9s ease-in-out}' +
    // Dozing: after 25s with no input his eyes close to sleepy slits and a small z floats up; any input wakes him.
    '.ov-doze .ov-eyes{animation:none!important;transform:none!important}.ov-doze .ov-eye{animation:none!important;transform-box:fill-box;transform-origin:50% 50%;transform:scaleY(.16)!important;transition:transform .6s ease}' +
    '.ov-eye{transition:transform .15s ease}' +
    '@keyframes ovZ{0%{opacity:0;transform:translate(0,0) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translate(14px,-26px) scale(1.1)}}' +
    '.ov-z{position:fixed;pointer-events:none;font:800 22px/1 system-ui,sans-serif;color:#E8651A;z-index:60;animation:ovZ 2.4s ease-out forwards}';
  var deep = false;
  addEventListener('scroll', function () {
    var y = scrollY;
    if (y > 900) deep = true;
    else if (y < 60 && deep) {
      deep = false;
      document.querySelectorAll('.ov-eyes').forEach(function (g) {
        var svg = g.ownerSVGElement; if (!svg) return;
        var r = svg.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        var core = svg.querySelector('.core, .ovel') || svg;
        core.classList.remove('ov-wave'); void core.getBoundingClientRect(); core.classList.add('ov-wave');
        setTimeout(function () { core.classList.remove('ov-wave'); }, 950);
      });
    }
  }, { passive: true });
  var dozeT = 0, zT = 0;
  function visibleFaces() {
    var out = [];
    document.querySelectorAll('.ov-eyes').forEach(function (g) {
      var svg = g.ownerSVGElement; if (!svg) return;
      var r = svg.getBoundingClientRect(); if (r.width > 30 && r.bottom > 0 && r.top < innerHeight) out.push(svg);
    });
    return out;
  }
  function puffZ() {
    visibleFaces().slice(0, 1).forEach(function (svg) {
      var r = svg.getBoundingClientRect(), z = document.createElement('span');
      z.className = 'ov-z'; z.textContent = 'z'; z.setAttribute('aria-hidden', 'true');
      z.style.left = (r.right - r.width * 0.2) + 'px'; z.style.top = (r.top + r.height * 0.15) + 'px';
      document.body.appendChild(z); setTimeout(function () { z.remove(); }, 2500);
    });
  }
  function wake() {
    clearTimeout(dozeT); clearInterval(zT); zT = 0;
    document.querySelectorAll('.ov-doze').forEach(function (s) { s.classList.remove('ov-doze'); });
    dozeT = setTimeout(function () {
      if (document.hidden) return wake();
      visibleFaces().forEach(function (svg) { svg.classList.add('ov-doze'); });
      puffZ(); zT = setInterval(puffZ, 2600);
    }, 25000);
  }
  ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { addEventListener(ev, wake, { passive: true }); });
  wake();

  // Happy eyes: hover or focus a plan button and Ovel squints with a big smile.
  st.textContent += '.ov-happy .ov-eyes{animation:none!important}.ov-happy .ov-eye{animation:none!important;transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(.38) translateY(-2px)!important;transition:transform .18s ease}' +
    '.ovc-face ellipse[rx="4.5"]{transform-box:fill-box;transform-origin:50% 100%;transition:transform .18s ease}.ovc-face.ov-happy ellipse[rx="4.5"]{transform:scaleY(.38) translateY(-2px)}' +
    '@keyframes ovcHop{0%,100%{translate:0 0}35%{translate:0 -10px}60%{translate:0 0}80%{translate:0 -3px}}.ovc-btn:has(.ov-happy){animation:ovcHop .7s cubic-bezier(.3,.7,.3,1)}.ovc-btn:has(.ov-happy) .ovc-face{transform:scale(1.15);transition:transform .2s}' +
    '@keyframes ovSpin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(200deg) scale(1.12)}100%{transform:rotate(360deg) scale(1)}}.ov-spin{transform-box:fill-box;transform-origin:50% 50%;animation:ovSpin .9s cubic-bezier(.5,0,.3,1)}' +
    '@keyframes ovBit{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}' +
    '.ov-bit{position:fixed;width:12px;height:8px;border-radius:50%;pointer-events:none;z-index:70;animation:ovBit 1.1s cubic-bezier(.2,.7,.3,1) forwards}';
  var PLAN = 'a[href*="buy.stripe.com"],a[href*="#pricing"],a[href$="/pricing"],a[href*="/es/#pricing"]';
  function happy(on) { visibleFaces().concat([].slice.call(document.querySelectorAll('.ovc-face'))).forEach(function (svg) { svg.classList.toggle('ov-happy', on); }); }
  ['pointerover', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest(PLAN)) happy(true); }, true); });
  ['pointerout', 'focusout'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest(PLAN)) happy(false); }, true); });
  // Secret: type "ovel" anywhere outside a text box and Ovel spins with a burst of tiny ovals.
  var keys = '';
  document.addEventListener('keydown', function (e) {
    var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    keys = (keys + (e.key || '')).toLowerCase().slice(-4);
    if (keys !== 'ovel') return; keys = '';
    var faces = visibleFaces(); if (!faces.length) return;
    faces.forEach(function (svg) { var core = svg.querySelector('.core, .ovel') || svg; core.classList.remove('ov-spin'); void core.getBoundingClientRect(); core.classList.add('ov-spin'); setTimeout(function () { core.classList.remove('ov-spin'); }, 950); });
    var r = faces[0].getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, C = ['#E8651A', '#F4A261', '#1F1A17', '#FFD3B0'];
    for (var i = 0; i < 26; i++) {
      var b = document.createElement('i'), a = Math.random() * 6.283, d = 70 + Math.random() * 130;
      b.className = 'ov-bit'; b.setAttribute('aria-hidden', 'true');
      b.style.left = cx + 'px'; b.style.top = cy + 'px'; b.style.background = C[i % 4];
      b.style.setProperty('--x', Math.cos(a) * d + 'px'); b.style.setProperty('--y', Math.sin(a) * d + 'px'); b.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
      document.body.appendChild(b); setTimeout(function (x) { x.remove(); }.bind(null, b), 1200);
    }
  });

  // A circle, stretching further: press and hold Ovel and he stretches wide like a rubber band; let go and he boings back.
  st.textContent += '@keyframes ovBoing{0%{scale:var(--sx) var(--sy)}30%{scale:.86 1.12}50%{scale:1.07 .95}70%{scale:.97 1.03}100%{scale:1 1}}' +
    '.ov-boing{animation:ovBoing .7s cubic-bezier(.3,.7,.3,1)}.ov-stretchy{cursor:grab;touch-action:manipulation}';
  document.querySelectorAll('.ov-eyes').forEach(function (g) { var v = g.ownerSVGElement; if (v && v.getBoundingClientRect().width > 60) v.classList.add('ov-stretchy'); });
  var hold = null;
  document.addEventListener('pointerdown', function (e) {
    var svg = e.target.closest && e.target.closest('svg'); if (!svg || !svg.querySelector('.ov-eyes')) return;
    if (svg.getBoundingClientRect().width < 60) return; // not the tiny chat-button face
    var t0 = performance.now(); svg.classList.remove('ov-boing'); svg.style.transformOrigin = '50% 50%';
    hold = { svg: svg, raf: 0, sx: 1, sy: 1, t0: t0 };
    (function grow(now) {
      if (!hold) return;
      var k = Math.min(Math.max(now - t0 - 120, 0) / 1100, 1), e2 = 1 - Math.pow(1 - k, 2);
      hold.sx = 1 + .6 * e2; hold.sy = 1 - .2 * e2;
      svg.style.scale = hold.sx.toFixed(3) + ' ' + hold.sy.toFixed(3); // scale composes with any running float animation
      hold.raf = requestAnimationFrame(grow);
    })(t0);
  });
  function letGo() {
    if (!hold) return; var h = hold; hold = null; cancelAnimationFrame(h.raf);
    if (performance.now() - h.t0 > 260) window.__ovStretched = true;
    h.svg.style.setProperty('--sx', h.sx); h.svg.style.setProperty('--sy', h.sy); h.svg.style.scale = '';
    void h.svg.getBoundingClientRect(); h.svg.classList.add('ov-boing');
    setTimeout(function () { h.svg.classList.remove('ov-boing'); }, 720);
    setTimeout(function () { window.__ovStretched = false; }, 400);
  }
  ['pointerup', 'pointercancel', 'blur'].forEach(function (ev) { addEventListener(ev, letGo); });
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerdown', track, { passive: true }); // phones: eyes glance at each tap
})();
