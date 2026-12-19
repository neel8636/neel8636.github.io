/* Film: one route through a plant, nine stops. One scroll gesture moves one stop on a clock. Text lives in HTML; this file moves the camera, the tote and the station objects. */
(function () {
  var root = document.documentElement, film = document.getElementById('film'), stage = document.querySelector('.stage'), canvas = document.getElementById('scene');
  var beats = Array.prototype.slice.call(document.querySelectorAll('.beat')), nameEl = document.getElementById('name'), idEl = document.getElementById('ident'), links = Array.prototype.slice.call(document.querySelectorAll('.route a'));
  var Q = new URLSearchParams(location.search), mq = window.matchMedia('(prefers-reduced-motion: reduce)'), reduce = mq.matches || Q.get('reduce') === '1', NS = 8;
  if (mq.addEventListener) mq.addEventListener('change', function (e) { reduce = e.matches; });
  var rl = document.getElementById('resume'), rn = document.getElementById('resume-note');
  rl.addEventListener('click', function (e) { e.preventDefault(); fetch(rl.getAttribute('href'), { method: 'HEAD' }).then(function (r) { if (r.ok) window.open(rl.href, '_blank'); else rn.hidden = false; }, function () { rn.hidden = false; }); });
  // ---- Stops: one gesture moves one stop. Every move is the same fixed-length clip, played start to finish on a clock.
  // a = where the camera lands and text appears; u = where the station's own action has finished; tb = seconds that action takes.
  var STOPS = [{ id: 'scan', u: 0.3, a: 0.3, tb: 0 }, { id: 'receiving', u: 1.76, a: 1.17, tb: 3.0 }, { id: 'vision', u: 2.6, a: 2.17, tb: 2.0 }, { id: 'line-side', u: 3.75, a: 3.19, tb: 3.5 }, { id: 'robotics', u: 4.5, a: 4.19, tb: 1.6 }, { id: 'shelf-1', u: 5.3, a: 5.09, tb: 0.9 }, { id: 'shelf-2', u: 5.75, a: 5.6, tb: 0.7 }, { id: 'inspection', u: 6.8, a: 6.17, tb: 3.0 }, { id: 'shipping', u: 7.84, a: 7.17, tb: 4.0 }];
  var BEAT = [null, '1', '2', '3', '4', '5a', '5b', '6', '7'], LINKOF = [0, 1, 2, 3, 4, 5, 5, 6, 7];
  var LAST = STOPS.length - 1, DUR = 1.4, HOLD = 0.4, FADE = 0.3, cur = 0, mv = null, fade = null, queuedTo = null, holdT = 9, uNow = STOPS[0].u, uForce = null, introT = 0, READY = 4.4, warm = false, moves = [];
  window.__moves = moves;
  function stopOfHash() { var h = location.hash.replace('#', ''); for (var i = 0; i <= LAST; i++) if (STOPS[i].id === h) return i; return -1; }
  function setHash(i) { try { if (location.hash !== '#' + STOPS[i].id) history.pushState({ stop: i }, '', '#' + STOPS[i].id); } catch (e) {} }
  (function () { var i = stopOfHash(); if (i > 0) { cur = i; uNow = STOPS[i].a; introT = 99; if (!reduce && STOPS[i].tb > 0) mv = { from: i, to: i, phase: 'B', tB: 0, rec: null }; else uNow = STOPS[i].u; } })();
  function filmU() { if (uForce !== null) return uForce; if (Q.get('u')) return +Q.get('u'); return uNow; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function busy() { return !!mv || !!fade || holdT < HOLD; }
  // A move: fixed duration, eased, never shortened, never interrupted.
  function startMove(to, noPush) { var S = STOPS[to], fwd = to > cur; mv = { from: cur, to: to, u0: uNow, target: fwd ? S.a : S.u, fwd: fwd, t: 0, phase: 'A', noPush: !!noPush, w0: performance.now(), ms: 0, mx: 0, n: 0, step: 0 }; }
  // A jump across more than one stop (strip link, back button): fade out, cut, fade in. The stop's own action still plays in full.
  function startJump(to, noPush) { fade = { t: 0, to: to, done: false, noPush: !!noPush }; canvas.style.opacity = 0; }
  function cut(to, noPush) { mv = null; fade = null; cur = to; uNow = STOPS[to].u; holdT = 9; if (!noPush) setHash(to); }
  function go(to, noPush) { if (to < 0 || to > LAST || to === cur) return; introT = Math.max(introT, 99); if (reduce) cut(to, noPush); else if (Math.abs(to - cur) === 1) startMove(to, noPush); else startJump(to, noPush); }
  // Returns false only when the gesture should fall through to normal page scrolling (forward at the last stop).
  function gesture(dir) {
    if (!warm && !reduce) return true; if (cur === 0 && introT < READY && !reduce) return true;
    if (dir > 0 && cur === LAST && !(mv && mv.phase === 'A') && !fade) return false;
    if (busy() && !reduce) { if (queuedTo === null) { var base = mv && mv.phase === 'A' ? mv.to : fade ? fade.to : cur, q = base + dir; if (q >= 0 && q <= LAST) queuedTo = q; } return true; }
    var to = cur + dir; if (to < 0) return true; if (to > LAST) return false; go(to); return true;
  }
  function stepMove(dt, raw) {
    if (fade) { fade.t += dt; if (!fade.done && fade.t >= FADE) { var S0 = STOPS[fade.to], back = fade.to < cur; cur = fade.to; uNow = back ? S0.u : S0.a; fade.done = true; canvas.style.opacity = 1; if (!fade.noPush) setHash(cur); mv = !back && S0.tb > 0 ? { from: cur, to: cur, phase: 'B', tB: 0, rec: null } : null; holdT = 0; } if (fade.t >= FADE * 2) fade = null; }
    if (mv && mv.phase === 'A') {
      mv.t += dt; if (raw > 0) { mv.ms += raw * 1000; mv.mx = Math.max(mv.mx, raw * 1000); mv.n++; } var k = Math.min(1, mv.t / DUR), un = mv.u0 + (mv.target - mv.u0) * ease(k); mv.step = Math.max(mv.step, Math.abs(un - uNow)); uNow = un;
      if (k >= 1) { cur = mv.to; var rec = { from: mv.from, to: mv.to, wallMs: performance.now() - mv.w0, clockS: mv.t, frames: mv.n, avgMs: mv.n ? mv.ms / mv.n : 0, worstMs: mv.mx, maxStep: mv.step, action: STOPS[cur].tb > 0 && mv.fwd ? 'playing' : 'none' }; moves.push(rec); if (!mv.noPush) setHash(cur); holdT = 0; mv = mv.fwd && STOPS[cur].tb > 0 ? { from: mv.from, to: cur, phase: 'B', tB: 0, rec: rec } : null; }
    } else if (mv) { var S = STOPS[mv.to]; mv.tB += dt; var kb = Math.min(1, mv.tB / S.tb); uNow = S.a + (S.u - S.a) * kb; if (kb >= 1) { if (mv.rec) mv.rec.action = 'played in full'; mv = null; } }
    if (!mv) holdT += dt;
    if (queuedTo !== null && !busy()) { var q = queuedTo; queuedTo = null; go(q); }
  }
  // Which text block shows: the old stop's text leaves as a move starts; the new stop's text arrives over the last 0.3 s.
  function textStop() { if (fade) return fade.done ? cur : -1; if (mv && mv.phase === 'A') return mv.t >= DUR - FADE ? mv.to : -1; return cur; }
  function captured() { return (window.scrollY || window.pageYOffset || 0) <= 1 && !Q.get('u'); }
  function below() { return film.offsetTop + film.offsetHeight; }
  // Wheel and trackpad: one swipe, with its whole momentum tail, is one gesture.
  var wLast = 0, wAbs = 0, wGest = 0, wRelease = false;
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return; var now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1), ab = Math.abs(dy), gap = now - wLast;
    var fresh = ab >= 2 && (gap > 180 || (gap > 50 && ab >= 40 && ab >= wAbs * 0.95)) && now - wGest > 200; wLast = now; wAbs = ab;
    if (!captured()) { if (fresh) wRelease = true; return; }
    if (fresh) { wGest = now; wRelease = !gesture(dy > 0 ? 1 : -1); }
    if (!wRelease && e.cancelable) e.preventDefault();
  }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (!captured() || e.altKey || e.ctrlKey || e.metaKey) return; var t = e.target, tag = t && t.tagName || ''; if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0; if (!dir) return; if (k === ' ' && /^(A|BUTTON)$/.test(tag)) return;
    if (gesture(dir)) e.preventDefault();
  });
  // Touch: one swipe is one stop; the page never half-scrolls while the film is on screen.
  var ty = null, tFired = false;
  function swipe(dir) { var sm = reduce ? 'auto' : 'smooth'; if (!captured()) { window.scrollTo({ top: dir > 0 ? below() : 0, behavior: sm }); return; } if (!gesture(dir)) window.scrollTo({ top: below(), behavior: sm }); }
  stage.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; tFired = false; }, { passive: true });
  stage.addEventListener('touchmove', function (e) { if (ty === null) return; if (e.cancelable) e.preventDefault(); var dy = e.touches[0].clientY - ty; if (!tFired && Math.abs(dy) > 36) { tFired = true; swipe(dy < 0 ? 1 : -1); } }, { passive: false });
  stage.addEventListener('touchend', function () { ty = null; });
  // Links and history: wait for the current move, then go.
  function goTo(i, noPush) { if (i < 0 || i > LAST) return; if (!captured()) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); if (reduce) { if (i !== cur) cut(i, noPush); return; } if (busy() || !warm) { if (i !== (mv && mv.phase === 'A' ? mv.to : cur)) queuedTo = i; return; } if (i === cur) { if (!noPush) setHash(i); return; } go(i, noPush); }
  window.__goTo = goTo; window.__stop = function () { return { cur: cur, moving: !!(mv && mv.phase === 'A'), action: !!(mv && mv.phase === 'B'), fade: !!fade, u: uNow, hash: location.hash, queued: queuedTo, warm: warm }; };
  var LINKSTOP = [0, 1, 2, 3, 4, 5, 7, 8];
  links.forEach(function (a, i) { a.setAttribute('href', '#' + STOPS[LINKSTOP[i]].id); a.addEventListener('click', function (e) { e.preventDefault(); goTo(LINKSTOP[i]); }); });
  Array.prototype.forEach.call(document.querySelectorAll('a[data-u]'), function (a) { var uu = +a.getAttribute('data-u'), best = 0; STOPS.forEach(function (S, i) { if (Math.abs(S.u - uu) < Math.abs(STOPS[best].u - uu)) best = i; }); a.setAttribute('href', '#' + STOPS[best].id); a.addEventListener('click', function (e) { e.preventDefault(); goTo(best); }); });
  window.addEventListener('popstate', function () { var i = stopOfHash(); if (i < 0) { if (!location.hash || location.hash === '#top' || location.hash === '#film') i = 0; else return; } goTo(i, true); });
  var curLink = -1;
  // Text mirror: which block shows, from film position u and the opening clock T.
  function setBeats(u, T, ts) {
    var s = Math.floor(u), p = u - s, on = null, big = false, id = false, scan = false;
    if (ts === undefined) { if (s === 0) { if (p < 0.85 && T >= 3.0) { id = true; big = T < 4.4; } scan = p < 0.85 && T < 3.0; } else if (s === 5) { if (p > 0.075 && p < 0.425) on = '5a'; else if (p > 0.575 && p < 0.925) on = '5b'; } else if (p > 0.15 && p < 0.85) on = '' + s; }
    else { if (ts === 0) { if (T >= 3.0) { id = true; big = T < 4.4; } else scan = true; } else if (ts > 0) on = BEAT[ts]; s = ts >= 0 ? LINKOF[ts] : curLink; }
    for (var i = 0; i < beats.length; i++) { var a = beats[i].id === 'b-' + on; beats[i].classList.toggle('on', a); beats[i].setAttribute('aria-hidden', a ? 'false' : 'true'); }
    var sm = document.getElementById('scanmsg'); if (sm) sm.classList.toggle('on', scan); idEl.classList.toggle('on', id); idEl.setAttribute('aria-hidden', id ? 'false' : 'true'); nameEl.classList.toggle('big', big); stage.classList.toggle('txt', !!on);
    if (s !== curLink) { curLink = s; links.forEach(function (l, k) { if (k === s) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); }); }
    return on || (id ? 'id' : null);
  }
  function fallback() { root.classList.add('no3d'); introT = 99; warm = true; var lt = performance.now(); (function loop(now) { requestAnimationFrame(loop); var d = Math.min(0.05, Math.max(0, (now - lt) / 1000)) || 0; lt = now; stepMove(d, 0); setBeats(filmU(), 99, textStop()); })(lt); }
  if (!window.THREE) return fallback();
  var CLR = 0x1d2023, dirty = 9, hemiK = 1; var renderer; try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: !!Q.get('u') }); } catch (e) { return fallback(); }

  var phone = window.matchMedia('(max-width: 760px), (pointer: coarse) and (max-width: 1000px)').matches || Q.get('lite') === '1';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(CLR, 1);
  scene = new THREE.Scene(); var camera = new THREE.PerspectiveCamera(33.4, 1, 0.05, 60); scene.fog = new THREE.Fog(col(CLR), 7, 24);
  initKit(); makeLabel(); SCR.val = screenTex(1280, 720, drawVal); SCR.vis = screenTex(1024, 768, drawVis); SCR.val.draw({ rows: 0 }); SCR.vis.draw({ n: 0 });
  LAB.draw({ name: 0, role: 0, builds: 0, qty: 0 });
  var W = buildWorld(phone), tote = W.tote, bot = W.robot;

  // Environment to reflect: a procedural industrial interior (stand-in until an HDRI is supplied).
  (function () { var pm = new THREE.PMREMGenerator(renderer), E = new THREE.Scene();
    E.add(new THREE.Mesh(new THREE.BoxGeometry(14, 6, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.075, 0.082, 0.092), side: THREE.BackSide })));
    function pan(w, h, x, y, z, rx, ry, r, g, b) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.setRGB(r, g, b); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); E.add(m); }
    for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b += 2) pan(1.2, 0.16, a * 4, 2.95, b * 2.2, PI / 2, 0, 6, 6.2, 6.6);
    pan(3.6, 2.4, -4.4, 2.2, 3.4, 0, 2.2, 8, 8.2, 8.6); pan(3.6, 2.4, 4.4, 2.2, -3.4, 0, 2.2 + PI, 6, 6.1, 6.4); pan(0.5, 3.2, 6.9, 0.6, -2.5, 0, PI / 2, 3.0, 3.4, 4.0); pan(5, 2.2, 6.9, 1.2, 1.5, 0, PI / 2, 0.9, 0.95, 1.05); pan(8, 2.4, 0, 1.2, 6.9, 0, 0, 0.8, 0.82, 0.88); pan(6, 1.4, 0, -0.4, 6.9, 0, 0, 0.6, 0.6, 0.65);
    scene.environment = pm.fromScene(E, 0.02).texture;
    // Supplied industrial-interior HDRI (1K) replaces the procedural rig as soon as it has loaded; the rig stays as the fallback.
    // The .hdr is served as two lossless PNGs (RGB mantissa and exponent) because the host does not serve .hdr files.
    var im1 = new Image(), im2 = new Image(), got = 0, K = +(Q.get('envk') || 0.75);
    function px(im) { var c = cv(im.naturalWidth, im.naturalHeight), x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }
    function ready() { if (++got < 2) return; try { var w = im1.naturalWidth, h = im1.naturalHeight, a = px(im1), e = px(im2), out = new Float32Array(w * h * 4);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4, ex = e[i], f = ex ? Math.pow(2, ex - 136) * K : 0, o = ((h - 1 - y) * w + x) * 4; out[o] = Math.min(40, a[i] * f); out[o + 1] = Math.min(40, a[i + 1] * f); out[o + 2] = Math.min(40, a[i + 2] * f); out[o + 3] = 1; }
      var t = new THREE.DataTexture(out, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
      scene.environment = pm.fromEquirectangular(t).texture; t.dispose(); window.ENVOK = 1; dirty = 9; if (Q.get('u')) setTimeout(function () { frame(performance.now()); }, 30); } catch (err) { window.ENVOK = -1; } }
    im1.onload = im2.onload = ready; im1.onerror = im2.onerror = function () { window.ENVOK = -1; };
    if (Q.get('env') !== '0') { im1.src = 'env-1k-rgb.png'; im2.src = 'env-1k-exp.png'; } else window.ENVOK = -1; })();
  var hemi = new THREE.HemisphereLight(0xa3adb9, 0x191c20, 0.4); scene.add(hemi);
  // Look: background and accent can be switched at run time (see the picker in index.html).
  window.__sceneTheme = function (t) { if (!t) return; CLR = t.clear; renderer.setClearColor(CLR, 1); scene.fog.color.copy(col(CLR)); M.wall.color.copy(col(t.wall)); M.floor.color.setScalar(t.floor); hemiK = t.hemi / 0.4; dirty = 9; var cc = col(CLR); (W.wallMats || []).forEach(function (m) { m.color.copy(col(t.wall)); }); if (W.ceil) W.ceil.color.copy(cc); if (W.pools) { var pk = t.floor > 2 ? 0 : t.floor < 1 ? 0.6 : 1; W.pools[0].color.setRGB(0.055 * pk, 0.062 * pk, 0.072 * pk); W.pools[1].color.setRGB(0.075 * pk, 0.064 * pk, 0.05 * pk); } M.line.color.copy(col(t.floor > 2 ? 0x8f959c : 0x8f959c)); if (W.aoM) W.aoM.opacity = 1; renderer.toneMappingExposure = t.exp;
    var a = col(t.accent); M.teal.color.copy(a).multiplyScalar(1.7); BEAMU.uBC.value.copy(a); window.ACC = t.accentCss;
    try { W.shelf.glow.forEach(function (g) { g.material.color.copy(col(t.accent)).multiplyScalar(0.5); }); } catch (e) {}
    REDRAW.forEach(function (f) { try { f(); } catch (e) {} }); if (Q.get('u')) setTimeout(function () { frame(performance.now()); }, 30); };
  setTimeout(function () { window.__sceneTheme(window.__theme); }, 0);
  var key = new THREE.DirectionalLight(0xffffff, 1.6); scene.add(key); scene.add(key.target); key.castShadow = true; key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.003; key.shadow.radius = 5; key.shadow.camera.near = 0.5; key.shadow.camera.far = 14;
  var rim = new THREE.DirectionalLight(0xd4e2ff, 1.0); scene.add(rim); scene.add(rim.target);
  var spot = new THREE.SpotLight(0xffffff, 1.0, 9, 0.3, 0.9, 1); scene.add(spot); scene.add(spot.target);

  // Per-station light: key and rim offsets from the focal point, colour temperature, focal spot, shadow extent.
  var COOL = [0.84, 0.91, 1], WARM = [1, 0.9, 0.77], DAY = [1, 0.98, 0.95];
  var LS = [
    { ko: [-2.2, 2.6, 2.4], ro: [1.8, 1.6, -2.2], t: [1, 0.96, 0.91], ki: 1.1, ri: 0.8, so: [-0.6, 0.9, 1.6], si: 0, sr: 0.9, he: 0.1 },
    { ko: [-2.2, 2.8, 2.6], ro: [2.2, 1.6, -2.4], t: COOL, ki: 1.1, ri: 0.6, so: [-0.5, 1.2, 1.8], si: 0.9, sr: 1.8, he: 0.17 },
    { ko: [-2.2, 2.8, 2.4], ro: [2.2, 1.4, -2.2], t: COOL, ki: 1.1, ri: 0.6, so: [-0.8, 0.5, 1.4], si: 0.9, sr: 1.3, he: 0.16 },
    { ko: [2.6, 3.0, 2.2], ro: [-2.4, 2.2, -2.0], t: COOL, ki: 1.15, ri: 0.7, so: [3.2, 1.4, 0.6], si: 0.8, sr: 2.6, he: 0.19 },
    { ko: [2.4, 2.8, 2.4], ro: [-2.2, 1.2, -1.8], t: [0.95, 0.93, 0.9], ki: 1.15, ri: 0.6, so: [1.8, 1.2, 1.4], si: 0.8, sr: 1.7, he: 0.16 },
    { ko: [2.2, 3.0, -2.8], ro: [-2.4, 2.4, 1.6], t: WARM, ki: 1.15, ri: 0.7, so: [0.4, 1.0, -3.4], si: 0.9, sr: 2.6, he: 0.18 },
    { ko: [2.0, 2.6, -2.2], ro: [-2.6, 1.0, 0.4], t: WARM, ki: 1.15, ri: 0.8, so: [0.6, 0.8, -1.2], si: 0.9, sr: 0.9, he: 0.16 },
    { ko: [2.2, 2.8, -2.6], ro: [-2.6, 1.6, 2.2], t: DAY, ki: 1.1, ri: 0.7, so: [0.8, 1.0, -2.2], si: 0.8, sr: 2.4, he: 0.19 }
  ];
  // Camera: p position, c focal centre, f lens (vertical fov), ox how far right of centre the focal object sits, h a hold (camera still while text is up).
  var CK = [
    { u: 0, p: [-0.117, 0.952, 1.077], c: [-0.2, 0.89, 0.2], f: 16.1, ox: 0.209, h: 1 }, { u: 0.84, p: [-0.117, 0.952, 1.077], c: [-0.2, 0.89, 0.2], f: 16.1, ox: 0.209, h: 1 },
    { u: 1.0, p: [0.5, 1.6, 1.7], c: [2.1, 0.95, 0], f: 30, ox: 0.1 },
    { u: 1.15, p: [2.75, 1.15, 1.5], c: [3.0, 1.2, -0.78], f: 26, ox: 0.14, h: 1 }, { u: 1.85, p: [2.75, 1.15, 1.5], c: [3.0, 1.2, -0.78], f: 26, ox: 0.14, h: 1 },
    { u: 2.0, p: [3.9, 1.65, 1.6], c: [5.0, 1.0, 0], f: 30, ox: 0.1 },
    { u: 2.15, p: [5.0, 1.62, 0.95], c: [5.66, 1.33, -0.02], f: 26, ox: 0.2, h: 1 }, { u: 2.85, p: [5.0, 1.62, 0.95], c: [5.66, 1.33, -0.02], f: 26, ox: 0.2, h: 1 },
    { u: 2.96, p: [6.6, 2.0, 2.5], c: [8.0, 0.75, 0], f: 33.4, ox: 0.08 }, { u: 3.07, p: [11.8, 1.9, 3.3], c: [10.4, 0.8, 0.1], f: 33.4, ox: 0.1 },
    { u: 3.17, p: [15.3, 1.3, 0.6], c: [10.75, 0.95, 0], f: 33.4, ox: 0.225, h: 1 }, { u: 3.85, p: [15.3, 1.3, 0.6], c: [10.75, 0.95, 0], f: 33.4, ox: 0.225, h: 1 },
    { u: 4.02, p: [13.2, 0.7, 1.15], c: [11.2, 0.42, 0], f: 30, ox: 0.12 },
    { u: 4.17, p: [16.3, 1.0, 2.7], c: [13.1, 0.78, 1.9], f: 33.4, ox: 0.2, h: 1 }, { u: 4.85, p: [16.3, 1.0, 2.7], c: [13.1, 0.78, 1.9], f: 33.4, ox: 0.2, h: 1 },
    { u: 4.98, p: [14.4, 1.5, 2.4], c: [12.4, 0.8, 4.4], f: 33.4, ox: 0.08 },
    { u: 5.075, p: [10.55, 1.25, 1.5], c: [10.2, 1.2, 5.5], f: 37, ox: 0.16, h: 1 }, { u: 5.925, p: [10.55, 1.25, 1.5], c: [10.2, 1.2, 5.5], f: 37, ox: 0.16, h: 1 },
    { u: 6.03, p: [8.3, 1.45, 2.3], c: [7.4, 0.8, 4.6], f: 33.4, ox: 0.1 },
    { u: 6.15, p: [6.55, 1.25, 4.25], c: [6.3, 1.07, 4.9], f: 46, ox: 0.12, h: 1 }, { u: 6.85, p: [6.55, 1.25, 4.25], c: [6.3, 1.07, 4.9], f: 46, ox: 0.12, h: 1 },
    { u: 7.0, p: [5.3, 1.45, 3.0], c: [4.4, 0.8, 5.0], f: 31, ox: 0.1 },
    { u: 7.15, p: [5.3, 1.45, 2.2], c: [3.6, 0.85, 5.4], f: 33, ox: 0.14, h: 1 }, { u: 7.84, p: [5.3, 1.45, 2.2], c: [3.6, 0.85, 5.4], f: 33, ox: 0.14, h: 1 },
    { u: 7.97, p: [3.85, 1.425, 4.97], c: [3.85, 1.205, 5.654], f: 16, ox: 0.16, h: 1 }, { u: 8.01, p: [3.85, 1.425, 4.97], c: [3.85, 1.205, 5.654], f: 16, ox: 0.16, h: 1 }
  ];
  if (Q.get('cam')) { var cq = Q.get('cam').split(',').map(Number), si = +Q.get('ck'); CK.forEach(function (k) { if (k.h && Math.floor(k.u + 0.2) === si) { k.p = cq.slice(0, 3); k.c = cq.slice(3, 6); if (cq[6]) k.f = cq[6]; if (cq[7] !== undefined) k.ox = cq[7]; } }); }
  var CV = []; CK.forEach(function (k) { CV.push([k.u, k.p[0], k.p[1], k.p[2], k.c[0], k.c[1], k.c[2], k.f, k.ox, k.h ? 1 : 0]); });
  // Hermite interpolation through the keys; holds have zero velocity, via points carry it through.
  function camAt(u, out) {
    var i = 0; while (i < CV.length - 2 && u > CV[i + 1][0]) i++; var a = CV[i], b = CV[i + 1], du = b[0] - a[0], t = Math.min(1, Math.max(0, (u - a[0]) / du)), t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    for (var j = 1; j <= 8; j++) { var ma = a[9] || i === 0 ? 0 : (b[j] - CV[i - 1][j]) / (b[0] - CV[i - 1][0]), mb = b[9] || i + 2 >= CV.length ? 0 : (CV[i + 2][j] - a[j]) / (CV[i + 2][0] - a[0]); out[j] = h00 * a[j] + h10 * du * ma + h01 * b[j] + h11 * du * mb; }
    return out;
  }
  function track(keys) { return function (u, out) { var i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++; var a = keys[i], b = keys[i + 1], t = sstep(a[0], b[0], u); for (var j = 1; j < a.length; j++) out[j] = mix(a[j], b[j], t); return out; }; }
  // The tote's route: distance along scan table, conveyor, decline and flow lane.
  var PATH = [[0, 0.75], [6.7, 0.75], [9.2, 0.455], [10.415, 0.348]], PLEN = [0], pi;
  for (pi = 1; pi < PATH.length; pi++) PLEN.push(PLEN[pi - 1] + Math.sqrt(Math.pow(PATH[pi][0] - PATH[pi - 1][0], 2) + Math.pow(PATH[pi][1] - PATH[pi - 1][1], 2)));
  function slope(i) { return Math.atan2(PATH[i + 1][1] - PATH[i][1], PATH[i + 1][0] - PATH[i][0]); }
  function pathAt(s, out) { var i = 0; while (i < PATH.length - 2 && s > PLEN[i + 1]) i++; var t = Math.min(1, Math.max(0, (s - PLEN[i]) / (PLEN[i + 1] - PLEN[i]))); out.x = mix(PATH[i][0], PATH[i + 1][0], t); out.y = mix(PATH[i][1], PATH[i + 1][1], t); var pt = slope(i), ds = s - PLEN[i], de = PLEN[i + 1] - s; if (i > 0 && ds < 0.2) pt = mix(mix(slope(i - 1), pt, 0.5), pt, ds / 0.2); if (i < PATH.length - 2 && de < 0.2) pt = mix(mix(slope(i + 1), pt, 0.5), pt, de / 0.2); out.pitch = pt; return out; }
  var TD = track([[0, 0], [0.88, 0], [1.12, 3.2], [1.80, 3.2], [2.12, 5.62], [2.84, 5.62], [3.62, PLEN[3]], [9, PLEN[3]]]);
  var RB = track([[0, 12.1, -2.6, PI / 2], [3.84, 12.1, -2.6, PI / 2], [3.90, 12.1, 0, PI / 2], [3.93, 12.1, 0, 0], [3.98, 11.2, 0, 0], [4.10, 11.2, 0, 0], [4.165, 13.1, 0, 0], [4.19, 13.1, 0, PI / 2], [4.25, 13.1, 1.9, PI / 2], [4.86, 13.1, 1.9, PI / 2], [4.94, 13.1, 4.5, PI / 2], [4.97, 13.1, 4.5, PI], [5.07, 10.1, 4.5, PI], [5.46, 10.1, 4.5, PI], [5.56, 9.2, 4.5, PI], [5.9, 9.2, 4.5, PI], [6.02, 7.4, 4.3, PI], [6.08, 5.6, 4.3, PI], [6.13, 5.6, 5.6, PI], [6.88, 5.6, 5.6, PI], [7.1, 2.95, 4.8, PI], [9, 2.95, 4.8, PI]]);

  // Depth of field at half resolution, mild bloom. Off on phones, and switched off for good if the frame rate drops below 50.
  var dofOn = !phone && Q.get('dof') !== '0', dofForce = Q.get('dof') === '1', post = null, W_ = 1, H_ = 1, portrait = false;
  function makePost() {
    var pr = renderer.getPixelRatio(), w = Math.max(2, Math.floor(W_ * pr)), h = Math.max(2, Math.floor(H_ * pr)), hw = w >> 1, hh = h >> 1, o = {};
    var RT = renderer.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget;
    o.a = new RT(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }); o.a.texture.encoding = THREE.sRGBEncoding; if (o.a.samples !== undefined) o.a.samples = 4;
    function rt() { return new THREE.WebGLRenderTarget(hw, hh, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false }); }
    o.d = new THREE.WebGLRenderTarget(hw, hh, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); o.h1 = rt(); o.h2 = rt();
    o.dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    o.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); o.sc = new THREE.Scene(); o.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); o.q.frustumCulled = false; o.sc.add(o.q);
    var vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
    o.down = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: o.a.texture }, tD: { value: o.d.texture }, uF: { value: 2 }, uS: { value: 1 }, uN: { value: 0.05 }, uFar: { value: 60 } }, vertexShader: vs, fragmentShader: '#include <packing>\nvarying vec2 vUv;uniform sampler2D tC;uniform sampler2D tD;uniform float uF;uniform float uS;uniform float uN;uniform float uFar;void main(){float d=-perspectiveDepthToViewZ(unpackRGBAToDepth(texture2D(tD,vUv)),uN,uFar);float coc=clamp((abs(d-uF)-0.16*uF)/(uF*1.1),0.0,1.0)*uS;gl_FragColor=vec4(texture2D(tC,vUv).rgb,coc);}' });
    o.blur = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, uD: { value: new THREE.Vector2() } }, vertexShader: vs, fragmentShader: 'varying vec2 vUv;uniform sampler2D tC;uniform vec2 uD;void main(){vec4 c=texture2D(tC,vUv);float r=0.35+c.a*2.6;vec4 s=c*0.227;float w=0.227;for(int i=1;i<5;i++){float k=i==1?0.194:i==2?0.122:i==3?0.054:0.016;vec2 o=uD*float(i)*r;vec4 a=texture2D(tC,vUv+o),b=texture2D(tC,vUv-o);s+=(a+b)*k;w+=2.0*k;}gl_FragColor=s/w;}' });
    o.comp = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: o.a.texture }, tB: { value: o.h1.texture } }, vertexShader: vs, fragmentShader: 'varying vec2 vUv;uniform sampler2D tC;uniform sampler2D tB;void main(){vec4 c=texture2D(tC,vUv);vec4 b=texture2D(tB,vUv);vec3 col=mix(c.rgb,b.rgb,smoothstep(0.02,0.5,b.a));col+=max(b.rgb-0.78,0.0)*0.55;gl_FragColor=vec4(col,1.0);}' });
    o.hw = hw; o.hh = hh; return o;
  }
  function killPost() { if (post) { [post.a, post.d, post.h1, post.h2].forEach(function (t) { t.dispose(); }); post = null; } }
  function resize() { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W_ = w; H_ = h; portrait = w / h < 1; renderer.setSize(w, h, false); camera.aspect = w / h; killPost(); }
  resize(); window.addEventListener('resize', resize); if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  function draw(focus, str) {
    if (!dofOn) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
    if (!post) post = makePost(); var o = post;
    renderer.setRenderTarget(o.a); renderer.render(scene, camera);
    scene.overrideMaterial = o.dm; var bg = scene.background, cc = renderer.getClearAlpha(); renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(o.d); renderer.render(scene, camera); scene.overrideMaterial = null; renderer.setClearColor(CLR, 1);
    o.down.uniforms.uF.value = focus; o.down.uniforms.uS.value = str; o.down.uniforms.uN.value = camera.near; o.down.uniforms.uFar.value = camera.far; o.q.material = o.down; renderer.setRenderTarget(o.h1); renderer.render(o.sc, o.cam);
    o.q.material = o.blur; o.blur.uniforms.tC.value = o.h1.texture; o.blur.uniforms.uD.value.set(1 / o.hw, 0); renderer.setRenderTarget(o.h2); renderer.render(o.sc, o.cam);
    o.blur.uniforms.tC.value = o.h2.texture; o.blur.uniforms.uD.value.set(0, 1 / o.hh); renderer.setRenderTarget(o.h1); renderer.render(o.sc, o.cam);
    o.q.material = o.comp; renderer.setRenderTarget(null); renderer.render(o.sc, o.cam);
  }

  renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false; var lastU = -1, msAvg = 0, fpsEl = null;
  var cu = filmU(), last = performance.now(), labKey = '', cam = [], tr = [], rbv = [], pa = {}, la = [], Y = new THREE.Vector3(0, 1, 0), F3 = new THREE.Vector3(), slow = 0, frames = 0, lampKey = '', DARK = [1, 4, 7, 10, 13], dayBase = new THREE.Color(2.6, 2.65, 2.7);
  function lerpLS(u, k) { var a = u - 0.5, i = Math.max(0, Math.min(NS - 2, Math.floor(a))), t = sstep(0.35, 0.65, a - i), A = LS[i][k], B = LS[i + 1][k]; if (typeof A === 'number') return mix(A, B, t); la[0] = mix(A[0], B[0], t); la[1] = mix(A[1], B[1], t); la[2] = mix(A[2], B[2], t); return la; }
  function prewarm() {
    var fc = [], hid = []; scene.traverse(function (o) { if (o.frustumCulled) { fc.push(o); o.frustumCulled = false; } if (!o.visible) { hid.push(o); o.visible = true; } });
    var wm = [M.teal, M.off, M.red].map(function (m) { var t = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), m); t.position.set(0, -5, 0); scene.add(t); return t; });
    try { var rt = new THREE.WebGLRenderTarget(16, 16); renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); rt.dispose(); } catch (e) {}
    wm.forEach(function (t) { scene.remove(t); }); fc.forEach(function (o) { o.frustumCulled = true; }); hid.forEach(function (o) { o.visible = false; }); warm = true; dirty = 9;
  }
  function frame(now) {
    if (!Q.get('u')) requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    var dt = Math.max(0, Math.min((now - last) / 1000, 0.034)) || 0, raw = (now - last) / 1000; last = now; introT += dt;
    var r = film.getBoundingClientRect(); if (r.bottom < -40 && !Q.get('u')) return;
    if (!warm && window.ENVOK) prewarm();
    stepMove(dt, raw); cu = filmU();
    var u = cu, s = Math.floor(u), p = u - s, Tc = reduce || Q.get('u') ? (Q.get('t') ? +Q.get('t') : 99) : introT, time = now / 1000;
    setBeats(u, Tc, uForce === null && !Q.get('u') ? textStop() : undefined);
    // tote: label, beam, position
    var L = { name: 1, role: 1, builds: 1, qty: u < 1.74 ? 1 : 2 };
    if (s === 0 && Tc < 9) { L.qty = Tc < 2.8 ? 0 : 1; L.name = Tc >= 3.0 ? 1 : 0; L.role = Tc >= 4.4 ? 1 : 0; L.builds = Tc >= 5.2 ? 1 : 0; }
    var k2 = '' + L.name + L.role + L.builds + L.qty; if (k2 !== labKey) { labKey = k2; LAB.draw(L); }
    BEAMU.uBOn.value = (s === 0 && Tc > 0.8 && Tc < 3.0) ? Math.sin(Math.min(1, (Tc - 0.8) / 2.2) * PI) * 0.6 + 0.4 : 0; BEAMU.uBY.value = 0.75 + mix(0.176, 0.150, sstep(0.8, 2.8, Tc)); BEAMU.uBX.value = 0;
    RB(u, rbv); var lift = sstep(3.99, 4.03, u) - sstep(4.11, 4.15, u) + sstep(4.3, 4.45, u); bot.g.position.set(rbv[1], 0, rbv[2]); bot.g.rotation.y = rbv[3]; bot.plate.position.y = -0.05 * (1 - lift);
    if (u < 4.03) { TD(u, tr); pathAt(tr[1], pa); tote.position.set(pa.x, pa.y, 0); tote.rotation.set(0, 0, pa.pitch); }
    else if (u < 4.10) { var q = sstep(4.03, 4.10, u); tote.position.set(mix(10.415, 11.2, q), mix(0.348, 0.3195, Math.min(1, q * 3)), 0); tote.rotation.set(0, 0, mix(-0.0873, 0, Math.min(1, q * 2.2))); }
    else { tote.position.set(rbv[1], 0.3195 - 0.05 * (1 - lift), rbv[2]); tote.rotation.set(0, rbv[3], 0); }
    W.flow.stop.visible = u < 3.99;
    // station 1: validation report; station 2: camera view
    SCR.val.draw(u < 1.12 || u > 2.3 ? { rows: 0 } : { rows: u < 1.2 ? 0 : u < 1.32 ? 1 : u < 1.44 ? 2 : u < 1.56 ? 3 : 4, done: u >= 1.72 });
    SCR.vis.draw({ n: u < 2.2 || u > 2.95 ? 0 : u < 2.3 ? 1 : u < 2.42 ? 2 : 3 });
    // station 3: 15 pick lamps, five go dark one at a time, ours turns teal on arrival
    var nd = u < 3.2 ? 0 : Math.min(5, 1 + Math.floor((u - 3.2) / 0.07)), lk = nd + (u >= 3.62 ? 't' : ''); if (lk !== lampKey) { lampKey = lk; for (var li = 0; li < 15; li++) { var di = DARK.indexOf(li); W.flow.lamps[li].material = li === 2 && u >= 3.62 ? M.teal : di >= 0 && di < nd ? M.off : M.red; } }
    // station 5: light strips; 6: probe; 7: lid, printer, door
    var s0 = u > 5.14 && u < 5.5, s1 = u > 5.64 && u < 5.96; W.shelf.strips[0].material = s0 ? M.teal : M.off; W.shelf.strips[1].material = s1 ? M.teal : M.off; W.shelf.glow[0].visible = s0; W.shelf.glow[1].visible = s1;
    W.bench.probe.position.y = W.bench.top + 0.03 * (1 - sstep(6.25, 6.4, u) + sstep(6.62, 6.76, u));
    var lidUp = sstep(7.18, 7.3, u) - sstep(7.42, 7.52, u); tote.lid.position.y = 0.31 + lidUp * 0.2; tote.lid.rotation.x = lidUp * 0.38; tote.lid.position.z = -lidUp * 0.16; tote.inside.visible = lidUp > 0.001;
    var feed = sstep(7.45, 7.7, u); W.printer.label.position.y = mix(-0.08, 0.078, feed); W.printer.cursor.visible = feed > 0.98 && ((time % 1.1) < 0.6 || reduce || !!Q.get('u'));
    var open = sstep(7.5, 7.84, u); W.door.panels.position.y = open * 3.0;
    // camera
    camAt(u, cam); var fov = cam[7], ox = cam[8], asp = camera.aspect;
    if (portrait) { fov = Math.min(72, 2 * Math.atan(Math.tan(fov * PI / 360) * Math.min(2.6, 1.07 / asp)) * 180 / PI); ox = 0; }
    camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(cam[1], cam[2], cam[3]); F3.set(cam[4], cam[5], cam[6]); camera.lookAt(F3);
    if (ox) camera.rotateOnWorldAxis(Y, Math.atan(2 * ox * Math.tan(fov * PI / 360) * asp)); if (portrait) camera.rotateX(fov * PI / 180 * 0.22);
    // light follows the focal point
    var t = lerpLS(u, 't'), ko, he = lerpLS(u, 'he'); key.color.setRGB(t[0], t[1], t[2]); spot.color.setRGB(t[0], t[1], t[2]); key.intensity = lerpLS(u, 'ki');
    ko = lerpLS(u, 'ko'); key.position.set(F3.x + ko[0], F3.y + ko[1], F3.z + ko[2]); key.target.position.copy(F3);
    ko = lerpLS(u, 'ro'); rim.position.set(F3.x + ko[0], F3.y + ko[1], F3.z + ko[2]); rim.target.position.copy(F3); var gw = sstep(3.9, 4.3, u) * (1 - open * 0.7); rim.color.setRGB(mix(0.83, 1.0, gw), mix(0.886, 0.82, gw), mix(1.0, 0.52, gw)); rim.intensity = lerpLS(u, 'ri') + open * 0.9 + gw * 0.25;
    ko = lerpLS(u, 'so'); spot.position.set(F3.x + ko[0], F3.y + ko[1], F3.z + ko[2]); spot.target.position.copy(F3); spot.intensity = lerpLS(u, 'si'); hemi.intensity = (he + open * 0.12) * hemiK;
    var sr = lerpLS(u, 'sr'), scm = key.shadow.camera; if (Math.abs(scm.right - sr) > 0.01) { scm.left = -sr; scm.right = sr; scm.top = sr; scm.bottom = -sr; scm.updateProjectionMatrix(); }
    LAB.mat.emissive.setScalar(s === 0 ? 0 : 0.1);
    if (Math.abs(u - lastU) > 1e-5 || (s === 0 && Tc < 7) || lidUp > 0 && lidUp < 1) dirty = 3; lastU = u; if (dirty > 0) { dirty--; renderer.shadowMap.needsUpdate = true; }
    renderer.info.reset(); var fd = camera.position.distanceTo(F3); if (s >= 1 && u < 7.84) fd *= mix(0.8, 1, sstep(0.12, 0.3, p));
    if (!Q.get('norender')) draw(fd, 1 - 0.88 * sstep(6.0, 6.15, u) * (1 - sstep(6.85, 7.0, u)));
    // frame-rate guard for depth of field
    if (dofOn && !dofForce && !Q.get('u')) { frames++; if (frames > 90) { slow = raw > 1 / 50 ? slow + 1 : Math.max(0, slow - 2); if (slow > 75) { dofOn = false; killPost(); } } }
    if (raw > 0 && raw < 1) msAvg = msAvg ? msAvg * 0.95 + raw * 50 : raw * 1000; window.__stat = { ms: msAvg, dof: dofOn, calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
    if (Q.get('fps') === '1') { if (!fpsEl) { fpsEl = document.createElement('p'); fpsEl.style.cssText = 'position:fixed;z-index:9;right:8px;bottom:8px;margin:0;font:500 13px/1.4 monospace;color:#fff;background:#000;padding:4px 8px'; document.body.appendChild(fpsEl); } fpsEl.textContent = msAvg.toFixed(1) + ' ms/frame · depth of field ' + (dofOn ? 'on' : 'off') + (moves.length ? ' · last move ' + moves[moves.length - 1].from + '>' + moves[moves.length - 1].to + ': ' + (moves[moves.length - 1].wallMs / 1000).toFixed(2) + ' s, ' + moves[moves.length - 1].avgMs.toFixed(1) + ' ms avg, ' + moves[moves.length - 1].worstMs.toFixed(0) + ' ms worst' : ''); }
    window.DONE = (window.DONE || 0) + 1;
  }
  var V3 = new THREE.Vector3();
  window.__at = function (uu) { uForce = uu; cu = uu; frame(performance.now()); V3.copy(tote.position); V3.y += 0.16; var w = [V3.x, V3.y, V3.z]; V3.project(camera); uForce = null; return { p: w, n: [V3.x, V3.y, V3.z], r: [bot.g.position.x, bot.g.position.z] }; };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { labKey = ''; REDRAW.forEach(function (f) { f(); }); if (Q.get('u')) setTimeout(function () { frame(performance.now()); }, 50); });
  if (Q.get('u')) { frame(performance.now()); window.addEventListener('resize', function () { frame(performance.now()); }); } else requestAnimationFrame(frame);
})();
