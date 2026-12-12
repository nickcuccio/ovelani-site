/* Ovel notices you (Dec 12, 2026): his eyes follow the mouse (and glance at each tap on phones), he watches you type and nods along,
   drift back to his usual look-around after 3s idle, he gives a happy hop when clicked, waves when you scroll back to the top, dozes off after 25s idle, smiles at plan buttons, spins if you type "ovel", stretches when you press and hold him, blushes when petted, peeks up at the bottom of a page, can be dragged around, winks on double-click, can be thrown (bounces off edges), gets dizzy when shaken, and click ripples spread from empty spots.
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
    if (window.__ovStretched) { window.__ovStretched = false; e.preventDefault(); e.stopPropagation(); return; } // after a stretch or a drag, don't also open the chat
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
    '.ov-boing{animation:ovBoing .7s cubic-bezier(.3,.7,.3,1)}.ov-stretchy{cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}.ov-dragging{cursor:grabbing}.ov-below{position:relative;z-index:1}.ov-capgone{opacity:0!important;transform:translateY(6px);transition:opacity .25s,transform .25s}.mark-cap{transition:opacity .35s,transform .35s}.ov-above{position:relative;z-index:3}.ov-above,.ov-above *{pointer-events:none}.ov-above a,.ov-above button,.ov-above input,.ov-above textarea,.ov-above select,.ov-above label{pointer-events:auto}html.ov-nosel,html.ov-nosel *{-webkit-user-select:none!important;user-select:none!important}';
  document.querySelectorAll('.ov-eyes').forEach(function (g) { var v = g.ownerSVGElement; if (v && v.getBoundingClientRect().width > 60) v.classList.add('ov-stretchy'); });
  var hold = null;
  document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.ov-stretchy')) e.preventDefault(); }, true);
  document.addEventListener('pointerdown', function (e) {
    var svg = e.target.closest && e.target.closest('svg'); if (!svg || !svg.querySelector('.ov-eyes')) return;
    if (svg.getBoundingClientRect().width < 60) return; // not the tiny chat-button face
    if (e.button) return; e.preventDefault(); // stops the browser's own drag/select so he can be moved
    var t0 = performance.now(); svg.classList.remove('ov-boing'); svg.style.transformOrigin = '50% 50%';
    hold = { svg: svg, raf: 0, sx: 1, sy: 1, t0: t0, x0: e.clientX, y0: e.clientY, tx: +(svg.dataset.tx || 0), ty: +(svg.dataset.ty || 0), drag: false };
    (function grow(now) {
      if (!hold || hold.drag) return;
      var k = Math.min(Math.max(now - t0 - 120, 0) / 1100, 1), e2 = 1 - Math.pow(1 - k, 2);
      hold.sx = 1 + .6 * e2; hold.sy = 1 - .2 * e2;
      svg.style.scale = hold.sx.toFixed(3) + ' ' + hold.sy.toFixed(3); // scale composes with any running float animation
      hold.raf = requestAnimationFrame(grow);
    })(t0);
  });
  // Move him: press and slide (instead of holding still) and Ovel follows your finger or mouse. He stays where you drop him.
  document.addEventListener('pointermove', function (e) {
    if (!hold) return;
    var dx = e.clientX - hold.x0, dy = e.clientY - hold.y0;
    if (!hold.drag) {
      if (Math.hypot(dx, dy) < 7) return;
      hold.drag = true; cancelAnimationFrame(hold.raf); hold.sx = 1.08; hold.sy = .94;
      hold.svg.style.scale = '1.08 .94'; hold.svg.classList.add('ov-dragging'); lift(hold.svg); capt(hold.svg, true); // the words stay on top, so dragging him never hides them
      var sel = window.getSelection && getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); document.documentElement.classList.add('ov-nosel');
    }
    var tx = hold.tx + dx, ty = hold.ty + dy;
    hold.svg.style.translate = tx.toFixed(1) + 'px ' + ty.toFixed(1) + 'px';
    hold.svg.dataset.ntx = tx; hold.svg.dataset.nty = ty;
    // remember the last moves so a quick release can throw him, and count fast back-and-forth shakes
    var now = performance.now(), tr = hold.trail || (hold.trail = []);
    tr.push([now, e.clientX, e.clientY]); while (tr.length > 2 && now - tr[0][0] > 90) tr.shift();
    var dirx = Math.sign(e.clientX - (hold.lx == null ? e.clientX : hold.lx)); hold.lx = e.clientX;
    if (dirx && hold.dir && dirx !== hold.dir) { (hold.flips = hold.flips || []).push(now); hold.flips = hold.flips.filter(function (t) { return now - t < 900; }); if (hold.flips.length >= 5) { dizzy(hold.svg); hold.flips = []; } }
    if (dirx) hold.dir = dirx;
  }, { passive: true, capture: true });
  function capt(svg, hide) { // the "Meet Ovel." words under him leave while he's away, and come back when he's dropped home
    var box = svg.closest('.mark-wrap') || svg.parentElement, cap = box && box.querySelector('.mark-cap');
    if (cap) cap.classList.toggle('ov-capgone', hide);
  }
  function lift(svg) { // put every neighbouring column (headline, text, buttons) above Ovel's column
    var box = svg.closest('.mark-wrap') || svg.parentElement, row = box.parentElement; if (!row || box.classList.contains('ov-below')) return;
    box.classList.add('ov-below');
    [].forEach.call(row.children, function (k) { if (k !== box) k.classList.add('ov-above'); });
  }
  function letGo() {
    if (!hold) return; var h = hold; hold = null; cancelAnimationFrame(h.raf);
    if (h.drag && Math.hypot(+h.svg.dataset.ntx, +h.svg.dataset.nty) < 50) { h.svg.dataset.ntx = h.svg.dataset.nty = 0; h.svg.style.translate = ''; capt(h.svg, false); } // dropped back home: snap in, words return
    if (h.drag) { h.svg.dataset.tx = h.svg.dataset.ntx; h.svg.dataset.ty = h.svg.dataset.nty; h.svg.classList.remove('ov-dragging'); document.documentElement.classList.remove('ov-nosel'); window.__ovStretched = true; }
    if (h.drag && h.trail && h.trail.length > 1) { // a quick flick throws him
      var a = h.trail[0], z = h.trail[h.trail.length - 1], dt = Math.max(z[0] - a[0], 8);
      if (performance.now() - z[0] < 60) fling(h.svg, (z[1] - a[1]) / dt, (z[2] - a[2]) / dt);
    }
    if (performance.now() - h.t0 > 260) window.__ovStretched = true;
    h.svg.style.setProperty('--sx', h.sx); h.svg.style.setProperty('--sy', h.sy); h.svg.style.scale = '';
    void h.svg.getBoundingClientRect(); h.svg.classList.add('ov-boing');
    setTimeout(function () { h.svg.classList.remove('ov-boing'); }, 720);
    setTimeout(function () { window.__ovStretched = false; }, 400);
  }
  ['pointerup', 'pointercancel', 'blur'].forEach(function (ev) { addEventListener(ev, letGo); });


  // Throw: he keeps flying, bounces off the screen edges and slides to a stop.
  function fling(svg, vx, vy) {
    var sp = Math.hypot(vx, vy); if (sp < 0.6) return;
    var cap = 3.2; if (sp > cap) { vx *= cap / sp; vy *= cap / sp; }
    var tx = +svg.dataset.tx || 0, ty = +svg.dataset.ty || 0, last = performance.now(), core = svg.querySelector('.core, .ovel') || svg;
    capt(svg, true);
    (function step(now) {
      var dt = Math.min(now - last, 32); last = now;
      tx += vx * dt; ty += vy * dt;
      svg.style.translate = tx.toFixed(1) + 'px ' + ty.toFixed(1) + 'px';
      var r = core.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight;
      if (r.left < 0 && vx < 0) { vx = -vx * .72; tx -= r.left; squish(svg, '.8 1.12'); }
      if (r.right > W && vx > 0) { vx = -vx * .72; tx -= r.right - W; squish(svg, '.8 1.12'); }
      if (r.top < 0 && vy < 0) { vy = -vy * .72; ty -= r.top; squish(svg, '1.12 .8'); }
      if (r.bottom > H && vy > 0) { vy = -vy * .72; ty -= r.bottom - H; squish(svg, '1.12 .8'); }
      var f = Math.pow(.9965, dt); vx *= f; vy *= f;
      svg.dataset.tx = svg.dataset.ntx = tx; svg.dataset.ty = svg.dataset.nty = ty;
      if (Math.hypot(vx, vy) > .03 && !hold) requestAnimationFrame(step);
    })(last);
  }
  function squish(svg, sc) { svg.classList.remove('ov-boing'); svg.style.scale = sc; setTimeout(function () { svg.style.scale = ''; svg.style.setProperty('--sx', sc.split(' ')[0]); svg.style.setProperty('--sy', sc.split(' ')[1]); void svg.getBoundingClientRect(); svg.classList.add('ov-boing'); setTimeout(function () { svg.classList.remove('ov-boing'); }, 720); }, 70); }
  // Shake him hard and he gets dizzy for a moment.
  st.textContent += '@keyframes ovDizzy{0%{transform:rotate(0) scale(1,.75)}100%{transform:rotate(360deg) scale(1,.75)}}.ov-dizzy .ov-eye{animation:ovDizzy .45s linear infinite!important;transform-box:fill-box;transform-origin:50% 50%}' +
    '@keyframes ovWob{0%,100%{rotate:0deg}25%{rotate:-7deg}75%{rotate:7deg}}.ov-dizzy .core,.ov-dizzy .ovel{transform-box:fill-box;transform-origin:50% 50%;animation:ovWob .5s ease-in-out 3}';
  st.textContent += '.ov-dizzy .ov-eye{opacity:0}@keyframes ovSpinEye{to{transform:rotate(360deg)}}.ov-spiral{transform-box:fill-box;transform-origin:50% 50%;animation:ovSpinEye .6s linear infinite;fill:none;stroke-linecap:round}';
  function dizzy(svg) {
    if (svg.classList.contains('ov-dizzy')) return; svg.classList.add('ov-dizzy');
    var NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'ov-spirals');
    [].forEach.call(svg.querySelectorAll('.ov-eye'), function (eye) { // swap each eye for a little spinning spiral
      var cx = +eye.getAttribute('cx'), cy = +eye.getAttribute('cy'), R = (+eye.getAttribute('ry') || 4) * 1.15, pts = [];
      for (var a = 0; a <= 6 * Math.PI; a += .3) { var r = R * a / (6 * Math.PI); pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2)); }
      var pl = document.createElementNS(NS, 'polyline'); pl.setAttribute('points', pts.join(' ')); pl.setAttribute('class', 'ov-spiral');
      pl.setAttribute('stroke', eye.getAttribute('fill') || '#1F1A17'); pl.setAttribute('stroke-width', (R / 4).toFixed(2)); g.appendChild(pl);
    });
    var core = svg.querySelector('.core, .ovel') || svg; core.appendChild(g);
    setTimeout(function () { svg.classList.remove('ov-dizzy'); g.remove(); }, 1700);
  }
  // Double-click (or double-tap) Ovel and he winks.
  st.textContent += '.ov-wink{animation:none!important;transform-box:fill-box;transform-origin:50% 50%;transform:scaleY(.12)!important;transition:transform .08s}';
  document.addEventListener('dblclick', function (e) {
    var svg = e.target.closest && e.target.closest('svg'); if (!svg || !svg.querySelector('.ov-eyes')) return;
    var eyes = svg.querySelectorAll('.ov-eye'); var eye = eyes[eyes.length - 1]; if (!eye) return;
    eye.classList.add('ov-wink'); setTimeout(function () { eye.classList.remove('ov-wink'); }, 380);
  }, true);
  // Click the empty part of a section with Ovel in it and an oval ripple spreads out from that spot.
  st.textContent += '@keyframes ovRip{0%{opacity:.9;transform:translate(-50%,-50%) scale(.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(9)}}' +
    '.ov-rip{position:fixed;width:44px;height:28px;border:2px solid #E8651A;border-radius:50%;pointer-events:none;z-index:5;animation:ovRip 1.1s cubic-bezier(.2,.6,.3,1) forwards}' +
    '.ov-rip.b{animation-delay:.14s;opacity:0;border-color:rgba(232,101,26,.5)}';
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest || t.closest('a,button,input,textarea,select,label,svg,video,iframe,img,[role],form,nav,.askbox')) return;
    if ((t.textContent || '').trim() && t.children.length === 0) return; // clicked on words
    if (String(window.getSelection && getSelection())) return;
    var sec = t.closest('section,header,main'); if (!sec || !sec.querySelector('.ov-eyes')) return;
    ['a', 'b'].forEach(function (k) {
      var r = document.createElement('span'); r.className = 'ov-rip' + (k === 'b' ? ' b' : ''); r.setAttribute('aria-hidden', 'true');
      r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r);
      setTimeout(function () { r.remove(); }, 1400);
    });
  });
  // Pet him: rub the pointer back and forth over Ovel (no click) and he blushes, with a few little hearts.
  st.textContent += '.ov-cheek{opacity:0;transition:opacity .35s}.ov-blush .ov-cheek{opacity:.75}.ov-blush .ov-eye{transform-box:fill-box;transform-origin:50% 50%;transform:scaleY(.35)!important;transition:transform .2s}' +
    '@keyframes ovHeart{0%{opacity:0;transform:translate(-50%,0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),-70px) scale(1.1)}}' +
    '.ov-heart{position:fixed;z-index:60;pointer-events:none;color:#E8651A;font:700 18px/1 system-ui,sans-serif;animation:ovHeart 1.4s ease-out forwards}';
  var pet = { svg: null, x: 0, dir: 0, flips: [] };
  function blush(svg) {
    if (svg.classList.contains('ov-blush')) return;
    var core = svg.querySelector('.core, .ovel') || svg, eyesEls = svg.querySelectorAll('.ov-eye'), NS = 'http://www.w3.org/2000/svg';
    if (!svg.querySelector('.ov-cheek') && eyesEls.length === 2) {
      var e0 = eyesEls[0], e1 = eyesEls[1], x0 = +e0.getAttribute('cx'), x1 = +e1.getAttribute('cx'), cy = +e0.getAttribute('cy'), ry = +e0.getAttribute('ry') || 6, gap = (x1 - x0) * .32;
      [[x0 - gap, 1], [x1 + gap, 1]].forEach(function (c) {
        var el = document.createElementNS(NS, 'ellipse'); el.setAttribute('class', 'ov-cheek'); el.setAttribute('cx', c[0]); el.setAttribute('cy', cy + ry * 1.25);
        el.setAttribute('rx', ry * .9); el.setAttribute('ry', ry * .55); el.setAttribute('fill', '#FF8FA3'); (e0.parentNode.parentNode || core).insertBefore(el, e0.parentNode);
      });
    }
    void svg.getBoundingClientRect(); svg.classList.add('ov-blush');
    var r = svg.getBoundingClientRect();
    for (var i = 0; i < 3; i++) (function (i) { setTimeout(function () {
      var h = document.createElement('span'); h.className = 'ov-heart'; h.textContent = '♥'; h.setAttribute('aria-hidden', 'true');
      h.style.left = (r.left + r.width * (.3 + .2 * i)) + 'px'; h.style.top = (r.top + r.height * .15) + 'px'; h.style.setProperty('--dx', ((i - 1) * 18) + 'px');
      document.body.appendChild(h); setTimeout(function () { h.remove(); }, 1500);
    }, i * 220); })(i);
    setTimeout(function () { svg.classList.remove('ov-blush'); }, 2200);
  }
  document.addEventListener('pointermove', function (e) {
    if (e.buttons || e.pointerType === 'touch' || window.__ovDragging) return;
    var svg = e.target.closest && e.target.closest('svg'); if (!svg || !svg.querySelector('.ov-eyes')) { pet.svg = null; return; }
    if (pet.svg !== svg) { pet = { svg: svg, x: e.clientX, dir: 0, flips: [] }; return; }
    var dx = e.clientX - pet.x; if (Math.abs(dx) < 6) return; pet.x = e.clientX;
    var d = dx > 0 ? 1 : -1, now = Date.now();
    if (pet.dir && d !== pet.dir) { pet.flips.push(now); pet.flips = pet.flips.filter(function (t) { return now - t < 1600; }); if (pet.flips.length >= 4) { pet.flips = []; blush(svg); } }
    pet.dir = d;
  }, { passive: true });
  // Reach the bottom of a page and Ovel peeks up from the bottom-left corner to say hi, then ducks back down.
  st.textContent += '#ovPeek{position:fixed;left:22px;bottom:0;width:100px;z-index:55;transform:translateY(105%);transition:transform .55s cubic-bezier(.3,1.5,.5,1);cursor:pointer;line-height:0}' +
    '#ovPeek.up{transform:translateY(24%)}#ovPeek svg{width:100%;height:auto;display:block}#ovPeek .ov-pulse,#ovPeek ellipse[opacity]{display:none}' +
    '@media (max-width:760px){#ovPeek{width:64px;left:14px}}';
  var peek = null, armed = true, peekT = 0;
  function showPeek() {
    if (!window.Ovel || !Ovel.render) return;
    if (!peek) {
      peek = document.createElement('div'); peek.id = 'ovPeek'; peek.setAttribute('aria-hidden', 'true'); Ovel.render(peek, 'listening'); peek.removeAttribute('role');
      peek.addEventListener('click', function () { clearTimeout(peekT); peekT = setTimeout(hidePeek, 1400); });
      document.body.appendChild(peek); void peek.offsetWidth;
    }
    var bar = document.querySelector('.obar'); peek.style.bottom = (bar && bar.offsetHeight && getComputedStyle(bar).display !== 'none') ? bar.offsetHeight + 'px' : '0';
    peek.classList.add('up'); clearTimeout(peekT); peekT = setTimeout(hidePeek, 2800);
  }
  function hidePeek() { if (peek) peek.classList.remove('up'); }
  addEventListener('scroll', function () {
    var left = document.documentElement.scrollHeight - innerHeight - scrollY;
    if (document.documentElement.scrollHeight < innerHeight * 1.6) return; // short pages: skip
    if (armed && left < 40) { armed = false; showPeek(); }
    else if (!armed && left > innerHeight * .8) armed = true;
  }, { passive: true });
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerdown', track, { passive: true }); // phones: eyes glance at each tap
})();
