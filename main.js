/* ===========================================================
   main.js  - things shared by all three chapters:
   1) the twinkling night sky   2) the blue spider lilies
   3) moving from one chapter (scene) to the next
   =========================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. NIGHT SKY: stars, embers, a shooting star ---------- */
  var canvas = document.getElementById('sky');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, stars = [], embers = [], shoot = null, nextShoot = 4000;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function buildSky() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = Math.round((W * H) / 6500);
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: rand(0, W), y: rand(0, H * 0.92),
        r: rand(0.3, 1.5), phase: rand(0, 6.28), speed: rand(0.6, 2.2),
        rgb: Math.random() < 0.18 ? '255,130,130' : '225,220,220'
      });
    }
    embers = [];
    for (var j = 0; j < 28; j++) {
      embers.push({
        x: rand(0, W), y: rand(0, H), r: rand(1, 2.8),
        vy: rand(0.12, 0.4), drift: rand(0, 6.28),
        rgb: Math.random() < 0.7 ? '209,26,26' : '111,176,255'
      });
    }
  }

  function drawSky(t) {
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = reduceMotion ? 0.7 : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t / 1000 * s.speed + s.phase));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + s.rgb + ',' + a.toFixed(3) + ')';
      ctx.arc(s.x, s.y, s.r, 0, 6.283);
      ctx.fill();
      if (s.r > 1.1) {                       /* the bigger stars get a soft glow */
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + s.rgb + ',' + (a * 0.12).toFixed(3) + ')';
        ctx.arc(s.x, s.y, s.r * 4, 0, 6.283);
        ctx.fill();
      }
    }

    if (reduceMotion) return;

    for (var k = 0; k < embers.length; k++) {
      var e = embers[k];
      e.y -= e.vy;
      e.x += Math.sin(t / 2000 + e.drift) * 0.25;
      if (e.y < -10) { e.y = H + 10; e.x = rand(0, W); }
      var glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 6);
      glow.addColorStop(0, 'rgba(' + e.rgb + ',.55)');
      glow.addColorStop(1, 'rgba(' + e.rgb + ',0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 6, 0, 6.283); ctx.fill();
    }

    if (!shoot && t > nextShoot) {
      shoot = { x: rand(W * 0.2, W * 0.9), y: rand(0, H * 0.25), life: 0 };
    }
    if (shoot) {
      shoot.life += 1; shoot.x -= 9; shoot.y += 4;
      var fade = 1 - shoot.life / 55;
      var grad = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x + 90, shoot.y - 40);
      grad.addColorStop(0, 'rgba(236,231,231,' + Math.max(fade, 0) + ')');
      grad.addColorStop(1, 'rgba(236,231,231,0)');
      ctx.strokeStyle = grad; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x + 90, shoot.y - 40); ctx.stroke();
      if (shoot.life > 55) { shoot = null; nextShoot = t + rand(6000, 12000); }
    }
  }

  function loop(t) { drawSky(t); requestAnimationFrame(loop); }

  buildSky();
  if (reduceMotion) { drawSky(0); } else { requestAnimationFrame(loop); }

  /* ---------- 2. BLUE SPIDER LILIES ---------- */
  var svg = document.getElementById('lilies');
  var NS = 'http://www.w3.org/2000/svg';

  /* a tiny seeded random generator, so the flowers look the same every time */
  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function f(n) { return n.toFixed(1); }

  function makeLily(cx, cy, scale, rnd) {
    var g = el('g', {});
    var flower = el('g', { transform: 'translate(' + f(cx) + ' ' + f(cy) + ') rotate(' + f((rnd() - .5) * 24) + ')' });

    /* curling petals */
    var i, th, L, w, curl, dx, dy, nx, ny, d;
    for (i = 0; i < 6; i++) {
      th = (-90 + (i - 2.5) * 50 + (rnd() - .5) * 14) * Math.PI / 180;
      L = (34 + rnd() * 16) * scale; w = L * 0.2; curl = L * (i % 2 ? 0.38 : -0.38);
      dx = Math.cos(th); dy = Math.sin(th); nx = -dy; ny = dx;
      d = 'M0 0 C' +
        f(dx * L * .35 + nx * w) + ' ' + f(dy * L * .35 + ny * w) + ' ' +
        f(dx * L * .75 + nx * (w * .7 + curl * .3)) + ' ' + f(dy * L * .75 + ny * (w * .7 + curl * .3)) + ' ' +
        f(dx * L + nx * curl) + ' ' + f(dy * L + ny * curl) +
        ' C' +
        f(dx * L * .8 + nx * (-w * .6 + curl * .6)) + ' ' + f(dy * L * .8 + ny * (-w * .6 + curl * .6)) + ' ' +
        f(dx * L * .3 - nx * w) + ' ' + f(dy * L * .3 - ny * w) + ' 0 0Z';
      flower.appendChild(el('path', {
        d: d, fill: 'url(#lilyGrad)', stroke: 'rgba(205,228,255,.75)', 'stroke-width': .8 * Math.max(scale, .8)
      }));
    }

    /* long curved stamens with glowing tips */
    for (i = 0; i < 10; i++) {
      th = (-90 + (i - 4.5) * 17 + (rnd() - .5) * 10) * Math.PI / 180;
      L = (52 + rnd() * 26) * scale;
      dx = Math.cos(th); dy = Math.sin(th); nx = -dy; ny = dx;
      var side = i % 2 ? 1 : -1;
      var ex = dx * L + nx * L * .12 * side, ey = dy * L + ny * L * .12 * side - L * .08;
      flower.appendChild(el('path', {
        d: 'M0 0 Q' + f(dx * L * .5 + nx * L * .26 * side) + ' ' + f(dy * L * .5 + ny * L * .26 * side) + ' ' + f(ex) + ' ' + f(ey),
        fill: 'none', stroke: '#7fb6ff', 'stroke-width': .9, 'stroke-linecap': 'round', opacity: .9
      }));
      flower.appendChild(el('circle', { cx: f(ex), cy: f(ey), r: f(1.7 * Math.max(scale, .8)), fill: '#e8f1ff' }));
    }

    /* the stem is drawn by the caller; flower goes on top */
    g.appendChild(flower);
    return g;
  }

  function buildLilies() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var h = svg.clientHeight || 300;
    var w = svg.clientWidth || window.innerWidth;
    var vw = w * (300 / h);
    svg.setAttribute('viewBox', '0 0 ' + f(vw) + ' 300');
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');

    var defs = el('defs', {});
    var grad = el('linearGradient', { id: 'lilyGrad', x1: 0, y1: 0, x2: 1, y2: 1 });
    grad.appendChild(el('stop', { offset: '0%',   'stop-color': '#1d3a99' }));
    grad.appendChild(el('stop', { offset: '60%',  'stop-color': '#3f78e0' }));
    grad.appendChild(el('stop', { offset: '100%', 'stop-color': '#8fc2ff' }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    var rnd = seeded(26);                          /* 26 = the day you met :) */
    var count = Math.max(5, Math.round(vw / 90));
    var order = [];
    for (var i = 0; i < count; i++) order.push(i);

    order.forEach(function (n) {
      var x = (n + .5) * vw / count + (rnd() - .5) * 26;
      var edge = Math.abs(x - vw / 2) / (vw / 2);                 /* 0 centre ... 1 edge */
      var scale = 0.85 + edge * 0.5 + rnd() * 0.25;               /* bigger at the sides */
      var stemH = 95 + rnd() * 80 + edge * 20;
      var cy = Math.max(110, 300 - stemH);
      var off = (rnd() - .5) * 30;

      var lily = el('g', { 'class': 'sway', style: 'transform-origin:' + f(x) + 'px 300px;--d:' + f(-rnd() * 6) + 's' });
      lily.appendChild(el('path', {
        d: 'M' + f(x) + ' ' + f(cy) + ' Q' + f(x + off * .2) + ' ' + f((cy + 300) / 2) + ' ' + f(x + off) + ' 305',
        fill: 'none', stroke: '#1f3a35', 'stroke-width': 2.6 * scale, 'stroke-linecap': 'round'
      }));
      lily.appendChild(makeLily(x, cy, scale, rnd));
      svg.appendChild(lily);
    });
  }

  buildLilies();

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { buildSky(); buildLilies(); }, 200);
  });

  /* ---------- 3. SCENE SWITCHING ----------
     goToScene(2) fades Page 1 out and Page 2 in.  The other
     chapters call this too (e.g. when the hug is done -> goToScene(3)). */
  function goToScene(n) {
    var next = document.getElementById('scene' + n);
    var current = document.querySelector('.scene.active');
    if (!next || next === current) return;

    if (current) {
      current.classList.add('leaving');
      current.classList.remove('active');
      setTimeout(function () { current.classList.remove('leaving'); }, 1100);
    }
    next.classList.add('active');
    document.dispatchEvent(new CustomEvent('scenechange', { detail: n }));
  }
  window.goToScene = goToScene;

  document.getElementById('play').addEventListener('click', function () { goToScene(2); });

  /* handy for testing: yoursite/#scene3 jumps straight to chapter 3 */
  var m = /^#scene([123])$/.exec(window.location.hash);
  if (m && m[1] !== '1') {
    document.getElementById('scene1').classList.remove('active');
    document.getElementById('scene' + m[1]).classList.add('active');
    document.dispatchEvent(new CustomEvent('scenechange', { detail: +m[1] }));
  }
})();
