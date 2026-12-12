/* Ovel notices you (Dec 12, 2026): his eyes follow the mouse (and glance at each tap on phones),
   drift back to his usual look-around after 3s idle, and he gives a happy hop when clicked.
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
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerdown', track, { passive: true }); // phones: eyes glance at each tap
})();
