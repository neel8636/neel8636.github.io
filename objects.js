/* Objects: every item in the plant, built to the revision brief. Static parts are baked per material; moving parts stay live. */
var LAB = {}, SCR = {};

// 2 Label: 100 x 150 mm, the tote's own. NAME / ROLE / BUILDS and the QTY box.
function makeLabel() {
  var LC = cv(1800, 1200), x = LC.getContext('2d'), LT = new THREE.CanvasTexture(LC), bars = [], fib = [], bx = 64, i, last = null;
  LT.encoding = THREE.sRGBEncoding; LT.anisotropy = 8;
  while (bx < 1710) { var bw = 4 + Math.floor(R() * 4) * 4; bars.push([bx, bw]); bx += bw + 4 + Math.floor(R() * 4) * 4; }
  for (i = 0; i < 9000; i++) fib.push([R() * 1800, R() * 1200, rr(1, 5), R() < 0.5]);
  LAB.draw = function (st) {
    last = st; var ink = '#17191c';
    x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillStyle = '#e2e0d9'; x.fillRect(0, 0, 1800, 1200);
    for (i = 0; i < fib.length; i++) { x.fillStyle = fib[i][3] ? 'rgba(255,255,255,.05)' : 'rgba(60,55,45,.035)'; x.fillRect(fib[i][0], fib[i][1], fib[i][2], 1); }
    x.fillStyle = ink; x.fillRect(0, 0, 1800, 150); x.fillStyle = '#e2e0d9'; x.font = '700 76px ' + FONT; x.fillText('ND-0001', 64, 80);
    x.font = '500 44px ' + FONT; x.fillText('QTY', 1330, 80);
    if (st.qty === 1) { x.fillStyle = '#e8a317'; x.fillRect(1450, 30, 290, 92); x.fillStyle = ink; x.font = '700 60px ' + FONT; x.fillText('12', 1472, 78); x.font = '600 30px ' + FONT; x.fillText('SCAN 10', 1570, 78); }
    else if (st.qty === 2) { x.fillStyle = '#e2e0d9'; x.font = '700 60px ' + FONT; x.fillText('10', 1472, 78); x.font = '500 30px ' + FONT; x.fillText('VERIFIED', 1570, 80); }
    x.fillStyle = ink; for (i = 0; i < bars.length; i++) x.fillRect(bars[i][0], 200, bars[i][1], 270);
    x.font = '500 38px ' + FONT; x.fillText('(00) 0 0614141 99999 6 4 1', 64, 506); x.fillRect(64, 548, 1672, 4);
    function f(l, v, y, v2) { x.fillStyle = '#6a6e74'; x.font = '500 30px ' + FONT; x.fillText(l, 64, y); x.fillStyle = ink; x.font = '700 46px ' + FONT; x.fillText(v, 64, y + 52); if (v2) { x.font = '600 34px ' + FONT; x.fillText(v2, 64, y + 104); } }
    if (st.name) f('NAME', 'NEEL ARVIND DESAI', 600);
    if (st.role) f('ROLE', 'PFEP LOGISTICS ENGINEER', 730, 'MACK TRUCKS (VOLVO GROUP)');
    if (st.builds) f('BUILDS', 'TOOLS THAT FIX', 910, 'MATERIAL FLOW');
    LT.needsUpdate = true;
  };
  REDRAW.push(function () { if (last) LAB.draw(last); });
  LAB.mat = beamify(std({ map: LT, emissiveMap: LT, emissive: new THREE.Color(0, 0, 0), roughness: 0.88, metalness: 0, side: THREE.DoubleSide }));
}
function gradTex() { var t = grad(); return t; }

// 15 (part) Spur gear with involute flanks.
function gearShape(N, m, bore, kw) {
  var rp = m * N / 2, ra = rp + m, rf = rp - 1.25 * m, ap = 20 * PI / 180, rbs = rp * Math.cos(ap), half = PI / (2 * N), Pa = 2 * PI / N, sh = new THREE.Shape(), first = true;
  function inv(a) { return Math.tan(a) - a; }
  function th(r) { return half + inv(ap) - inv(Math.acos(Math.min(1, rbs / r))); }
  function pt(r, a) { var X = Math.cos(a) * r, Y = Math.sin(a) * r; if (first) { sh.moveTo(X, Y); first = false; } else sh.lineTo(X, Y); }
  for (var k = 0; k < N; k++) { var c = k * Pa, j, r, t0 = th(rbs), fl = Pa / 2 - t0;
    pt(rf, c - t0 - fl * 0.55); pt(rf + (rbs - rf) * 0.35, c - t0 - fl * 0.12);
    for (j = 0; j <= 6; j++) { r = rbs + (ra - rbs) * j / 6; pt(r, c - th(r)); }
    for (j = 6; j >= 0; j--) { r = rbs + (ra - rbs) * j / 6; pt(r, c + th(r)); }
    pt(rf + (rbs - rf) * 0.35, c + t0 + fl * 0.12); pt(rf, c + t0 + fl * 0.55); }
  sh.closePath();
  if (bore) { var ho = new THREE.Path(), q = Math.sqrt(bore * bore - kw * kw); ho.moveTo(q, kw); ho.lineTo(bore + kw * 1.2, kw); ho.lineTo(bore + kw * 1.2, -kw); ho.lineTo(q, -kw); ho.absarc(0, 0, bore, -Math.asin(kw / bore), Math.asin(kw / bore), true); sh.holes.push(ho); }
  return sh;
}
function gearMat() {
  var tc = cv(512), tx = tc.getContext('2d'); tx.fillStyle = '#808080'; tx.fillRect(0, 0, 512, 512);
  for (var i = 2; i < 256; i++) { var c = 128 + Math.round((R() - 0.5) * 90); tx.strokeStyle = 'rgb(' + c + ',' + c + ',' + c + ')'; tx.lineWidth = 1.1; tx.beginPath(); tx.arc(256, 256, i, 0, PI * 2); tx.stroke(); }
  var tt = new THREE.CanvasTexture(tc); tt.repeat.set(1 / 0.16, 1 / 0.16); tt.offset.set(0.5, 0.5); tt.wrapS = tt.wrapT = THREE.ClampToEdgeWrapping; tt.anisotropy = 8;
  return std({ color: col(0xb7bcc2), roughnessMap: tt, roughness: 0.42, metalness: 1, bumpMap: tt, bumpScale: 0.0001, envMapIntensity: 1.25 });
}

// 1 Tote: 600 x 400 x 300, neutral grey, lid with a rounded lip and a seam under it.
function makeTote(hero) {
  var t = new THREE.Group(), m = hero ? M.poly : M.polyLo, i;
  mesh(rb(0.6, 0.3, 0.4, 0.008, hero ? 8 : 2, 0.035), m, 0, 0.15, 0, t);
  mesh(rb(0.626, 0.042, 0.426, 0.006, hero ? 6 : 2), m, 0, 0.281, 0, t);
  mesh(rb(0.612, 0.02, 0.412, 0.005, hero ? 5 : 1), m, 0, 0.012, 0, t);
  if (hero) [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) { mesh(rb(0.02, 0.258, 0.02, 0.002, 3), m, c[0] * 0.2935, 0.139, c[1] * 0.1935, t); });
  var rx = hero ? [-0.24, -0.18, -0.12, -0.06, 0, 0.06, 0.12, 0.18, 0.24] : [-0.2, -0.1, 0, 0.1, 0.2], rk = hero ? 4 : 1;
  rx.forEach(function (x) { if (!(hero && x < -0.02)) mesh(rb(0.012, 0.21, 0.01, 0.003, rk), m, x, 0.155, 0.2005, t); mesh(rb(0.012, 0.21, 0.01, 0.003, rk), m, x, 0.155, -0.2005, t); });
  [-0.12, 0, 0.12].forEach(function (z) { mesh(rb(0.01, 0.21, 0.012, 0.003, rk), m, 0.3005, 0.155, z, t); mesh(rb(0.01, 0.21, 0.012, 0.003, rk), m, -0.3005, 0.155, z, t); });
  var lid = grp(0, 0.31, 0, t); t.lid = lid;
  box(0.618, 0.0045, 0.418, 0.001, M.polyD, 0, -0.0062, 0, lid, 1);
  mesh(rb(0.632, 0.018, 0.432, 0.008, hero ? 5 : 2), m, 0, 0.0048, 0, lid);
  mesh(rb(0.5, 0.006, 0.3, 0.003, hero ? 3 : 1), m, 0, 0.0158, 0, lid);
  if (hero) {
    [-0.2, 0.2].forEach(function (x) { mesh(rb(0.07, 0.008, 0.02, 0.004, 3), m, x, -0.0025, 0.221, lid); });
    var ao = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.07), new THREE.MeshBasicMaterial({ map: grad(), transparent: true, depthWrite: false })); ao.position.set(0, 0.226, 0.2012); t.add(ao);
    var lg = new THREE.PlaneGeometry(0.15, 0.10, 60, 40), lp = lg.attributes.position;
    for (i = 0; i < lp.count; i++) { var lx = lp.getX(i), ly = lp.getY(i), dx = 0.075 - lx, dy = ly + 0.05, dd = Math.sqrt(dx * dx + dy * dy), e = Math.max(0, 1 - dd / 0.034); if (e > 0) { e = e * e; lp.setZ(i, e * 0.0115); lp.setX(i, lx - e * 0.0045); lp.setY(i, ly + e * 0.0045); } }
    lg.computeVertexNormals(); var label = new THREE.Mesh(lg, LAB.mat); label.castShadow = true; label.receiveShadow = true; label.position.set(-0.2, 0.14, 0.1970); label.rotation.x = 0.0233; t.add(label); t.label = label;
    var ins = grp(0, 0, 0, t); t.inside = ins; ins.visible = false;
    box(0.565, 0.006, 0.365, 0.002, M.foam, 0, 0.3, 0, ins, 1);
    var gm = gearMat();
    [[-0.17, 0.02, 0.0062, 18], [0.0, -0.03, 0.0054, 20], [0.17, 0.03, 0.0062, 18], [0.075, 0.105, 0.0036, 16]].forEach(function (g) { var ge = extr(gearShape(g[3], g[2], g[2] * 2.2, g[2] * 0.5), 0.011, 0.0006, gm, g[0], 0.2935, g[1], ins, 6); ge.rotation.x = -PI / 2; ge.castShadow = false; });
  }
  return t;
}

// 3 Roller conveyor section, local frame: x along travel, roller tops at y = 0.
function conveyor(x0, y0, x1, y1, guide) {
  var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), g = grp(x0, y0, 0); g.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  var n = Math.floor((L - 0.02) / 0.075), s = grp(0, 0, 0, g), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), qz = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)), k;
  var ro = new THREE.InstancedMesh(latheG(prof(0.025, 0.6, 0.004), 20), M.galv, n), hx = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 6), M.steel, n * 2), bd = new THREE.InstancedMesh(new THREE.TorusGeometry(0.0265, 0.0022, 5, 14), M.rubber, Math.max(1, n - 1)), sc = new THREE.Vector3(2.35, 1, 1), q0 = new THREE.Quaternion();
  for (k = 0; k < n; k++) { var x = 0.045 + k * 0.075; m.compose(new THREE.Vector3(x, -0.025, -0.3), qz, one); ro.setMatrixAt(k, m); m.compose(new THREE.Vector3(x, -0.025, 0.3565), qz, one); hx.setMatrixAt(k * 2, m); m.compose(new THREE.Vector3(x, -0.025, -0.3565), qz, one); hx.setMatrixAt(k * 2 + 1, m); if (k < n - 1) { m.compose(new THREE.Vector3(x + 0.0375, -0.025, -0.268), q0, sc); bd.setMatrixAt(k, m); } }
  ro.castShadow = ro.receiveShadow = true; g.add(ro); g.add(hx); g.add(bd);
  [-1, 1].forEach(function (sd) {
    box(L, 0.12, 0.03, 0.004, M.steel, L / 2, -0.075, sd * 0.335, s); box(L, 0.012, 0.05, 0.003, M.steel, L / 2, -0.019, sd * 0.343, s); box(L, 0.012, 0.05, 0.003, M.steel, L / 2, -0.131, sd * 0.343, s);
    for (var bx = 0.25; bx < L; bx += 0.75) { hexHead(0.009, 0.008, M.galv, bx, -0.05, sd * 0.353, s, 'z'); hexHead(0.009, 0.008, M.galv, bx, -0.1, sd * 0.353, s, 'z'); }
    if (guide) { box(L - 0.04, 0.04, 0.012, 0.004, M.alu, L / 2, 0.075, sd * 0.3, s); for (bx = 0.2; bx < L; bx += 0.75) box(0.012, 0.13, 0.012, 0.002, M.galv, bx, 0.03, sd * 0.314, s, 1); }
  });
  merge(s); return g;
}
function legStands(xs, yf) { var g = grp(0, 0, 0); xs.forEach(function (x) { var top = yf(x) - 0.135; [-0.3, 0.3].forEach(function (z) { box(0.05, top, 0.05, 0.005, M.frame, x, top / 2, z, g); rcyl(0.028, 0.018, 0.004, M.galv, x, 0, z, g, 14); box(0.11, 0.008, 0.11, 0.002, M.steel, x, 0.004, z, g, 1); hexHead(0.008, 0.008, M.galv, x - 0.038, 0.012, z + 0.038, g); hexHead(0.008, 0.008, M.galv, x + 0.038, 0.012, z - 0.038, g); }); box(0.04, 0.04, 0.56, 0.004, M.frame, x, top * 0.42, 0, g); box(0.05, 0.05, 0.66, 0.004, M.frame, x, top - 0.025, 0, g); }); return merge(g); }
function photoEye(x, y) { var g = grp(x, y, 0); box(0.022, 0.034, 0.042, 0.003, M.anod, 0, 0.06, -0.376, g); rcyl(0.006, 0.003, 0.001, M.glass, 0, 0.066, -0.355, g, 12).rotation.x = PI / 2; box(0.004, 0.09, 0.03, 0.001, M.galv, 0, 0.02, -0.356, g, 1); box(0.034, 0.034, 0.006, 0.002, M.alu, 0, 0.06, 0.358, g); box(0.004, 0.09, 0.03, 0.001, M.galv, 0, 0.02, 0.356, g, 1); return merge(g); }

// 5 Stored goods: wire-mesh container on a dark plastic pallet.
function wireContainer(p, x, y, z) { var g = grp(x, y, z, p);
  box(1.2, 0.03, 0.8, 0.004, M.polyD, 0, 0.125, 0, g, 1); box(1.2, 0.02, 0.8, 0.004, M.polyD, 0, 0.01, 0, g, 1); [-0.52, 0, 0.52].forEach(function (a) { box(0.14, 0.1, 0.8, 0.004, M.polyD, a, 0.065, 0, g, 1); });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box(0.03, 0.72, 0.03, 0.004, M.galv, c[0] * 0.575, 0.5, c[1] * 0.375, g, 1); });
  [0.155, 0.85].forEach(function (yy) { box(1.18, 0.022, 0.022, 0.004, M.galv, 0, yy, 0.375, g, 1); box(1.18, 0.022, 0.022, 0.004, M.galv, 0, yy, -0.375, g, 1); box(0.022, 0.022, 0.76, 0.004, M.galv, 0.575, yy, 0, g, 1); box(0.022, 0.022, 0.76, 0.004, M.galv, -0.575, yy, 0, g, 1); });
  plane(1.15, 0.7, M.wireC, 0, 0.5, 0.375, g); plane(1.15, 0.7, M.wireC, 0, 0.5, -0.375, g); plane(0.75, 0.7, M.wireC, 0.575, 0.5, 0, g).rotation.y = PI / 2; plane(0.75, 0.7, M.wireC, -0.575, 0.5, 0, g).rotation.y = PI / 2;
  var t = makeTote(false); t.position.set(-0.22, 0.14, 0); g.add(t); return g; }
function codeLabels(n) { var a = []; for (var i = 0; i < n; i++) a.push(std({ map: codeTex(arguments[1] + '-' + (10 + i * 7)), roughness: 0.9, metalness: 0 })); return a; }

// 4 Pallet racking with 5 stored goods.
function racking(x0, n, z, lite) {
  var g = grp(0, 0, 0), H = 4.4, D = 1.0, bay = 2.7, pitch = 2.8, lv = [1.55, 3.0], labs = codeLabels(4, 'A'), i;
  for (i = 0; i <= n; i++) { var x = x0 + i * pitch;
    [-1, 1].forEach(function (sd) { var zz = z + sd * (D / 2 - 0.0375); box(0.1, H, 0.075, 0.006, M.upright, x, H / 2, zz, g); box(0.16, 0.01, 0.15, 0.002, M.steel, x, 0.005, zz, g, 1); hexHead(0.011, 0.012, M.galv, x - 0.058, 0.016, zz, g); hexHead(0.011, 0.012, M.galv, x + 0.058, 0.016, zz, g); });
    var ty = [0.25, 1.35, 2.45, 3.55, 4.25]; ty.forEach(function (yy, j) { box(0.03, 0.03, D - 0.15, 0.003, M.frame, x, yy, z, g, 1); if (j < 4) { var dy = ty[j + 1] - yy, dz = D - 0.15, d = box(0.03, Math.sqrt(dy * dy + dz * dz), 0.03, 0.003, M.frame, x, yy + dy / 2, z, g, 1); d.rotation.x = (j % 2 ? 1 : -1) * Math.atan2(dz, dy); } });
  }
  for (i = 0; i < n; i++) { var cx = x0 + i * pitch + pitch / 2;
    lv.forEach(function (yy, li) {
      [-1, 1].forEach(function (sd) { var zz = z + sd * (D / 2 - 0.012); box(bay, 0.1, 0.05, 0.006, M.beam, cx, yy - 0.05, zz, g); if (sd > 0) { [-1, 1].forEach(function (e) { box(0.012, 0.04, 0.012, 0.002, M.galv, cx + e * (bay / 2 - 0.03), yy - 0.02, zz + 0.03, g, 1); }); plane(0.17, 0.048, labs[(i + li) % 4], cx - 0.85, yy - 0.05, zz + 0.0262, g); } });
      var dk = plane(bay, D - 0.06, M.wire, cx, yy + 0.003, z, g); dk.rotation.x = -PI / 2;
    });
    // goods: floor, level 1, level 2
    if (i % 2 === 0) { wireContainer(g, cx - 0.66, 0, z); if (!lite) wireContainer(g, cx + 0.66, 0, z); } else[-0.9, -0.2, 0.55].forEach(function (a, j) { if (lite && j) return; var t = makeTote(false); t.position.set(cx + a, 0, z + 0.12); g.add(t); if (j !== 1) { var t2 = makeTote(false); t2.position.set(cx + a + 0.01, 0.329, z + 0.12); g.add(t2); } });
    if (i % 2) { wireContainer(g, cx - 0.66, lv[0] + 0.004, z); if (!lite) wireContainer(g, cx + 0.66, lv[0] + 0.004, z); } else[-0.95, -0.28, 0.4, 1.02].forEach(function (a, j) { if (lite && j % 2) return; var t = makeTote(false); t.position.set(cx + a, lv[0] + 0.004, z + 0.14); g.add(t); });
    if (!lite) { if (i % 3 !== 1) wireContainer(g, cx + (i % 2 ? 0.6 : -0.6), lv[1] + 0.004, z); }
  }
  [x0 - 0.32, x0 + n * pitch + 0.32].forEach(function (x) { [-0.5, 0.5].forEach(function (dz) { rcyl(0.04, 0.42, 0.01, M.beam, x, 0, z + dz, g, 14); box(0.14, 0.008, 0.14, 0.002, M.steel, x, 0.004, z + dz, g, 1); }); box(0.07, 0.07, 1.08, 0.02, M.beam, x, 0.4, z, g); });
  return merge(g);
}

// 7 Overhead linear LED fixture on two cables.
function fixture(p, x, y, z, top) { var g = grp(x, y, z, p); box(1.2, 0.05, 0.11, 0.01, M.anod, 0, 0, 0, g); var d = box(1.14, 0.006, 0.08, 0.002, M.white, 0, -0.027, 0, g, 1); d.castShadow = false; [-0.5, 0.5].forEach(function (a) { var c = box(0.003, top - y, 0.003, 0.001, M.steel, a, (top - y) / 2, 0, g, 1); c.castShadow = false; }); return g; }

// Monitors: flat screens drawn on canvas. Invented interfaces, palette only.
function screenTex(w, h, drawFn) { var c = cv(w, h), x = c.getContext('2d'), t = new THREE.CanvasTexture(c), last = {}; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; var o = { tex: t, key: '', draw: function (st) { var k = JSON.stringify(st); if (k === o.key) return; o.key = k; last = st; drawFn(x, st); t.needsUpdate = true; } }; REDRAW.push(function () { o.key = ''; o.draw(last); }); return o; }
function drawVal(x, st) {
  var W = 1280, i; x.fillStyle = '#2B2F33'; x.fillRect(0, 0, W, 720); x.textBaseline = 'middle'; x.textAlign = 'left';
  x.fillStyle = '#F2F3F5'; x.font = '700 50px ' + FONT; x.fillText('Ship notice check', 64, 84);
  x.fillStyle = '#C9CDD2'; x.font = '500 22px ' + FONT; x.textAlign = 'right'; x.fillText('DOCK 3 · NOTICE SN-48213', W - 64, 86); x.textAlign = 'left';
  x.font = '400 30px ' + FONT; x.fillText('Supplier S-0417 · Tote ND-0001', 64, 152);
  var rows = [['01', 'Duplicate IDs', 'None found', 'PASS', 0], ['02', 'Part number', 'Present · PN 21-4407-B', 'PASS', 0], ['03', 'Quantity', 'Declared 12 · scanned 10', 'FLAGGED', 1], ['04', 'Supplier feedback', st.done ? 'Drafted' : 'Drafting', st.done ? 'READY' : 'WAIT', 2]];
  for (i = 0; i < 4; i++) { var y = 212 + i * 120; x.fillStyle = '#454A50'; x.fillRect(64, y, W - 128, 2); if (i >= (st.rows || 0)) continue; var r = rows[i];
    x.fillStyle = '#C9CDD2'; x.font = '500 22px ' + FONT; x.fillText(r[0], 64, y + 62); x.fillStyle = '#F2F3F5'; x.font = '500 36px ' + FONT; x.fillText(r[1], 130, y + 62); x.fillStyle = '#C9CDD2'; x.font = '400 28px ' + FONT; x.fillText(r[2], 560, y + 62);
    x.font = '700 24px ' + FONT; var tw = x.measureText(r[3]).width + (r[4] === 0 ? 62 : 36), cx = W - 64 - tw;
    if (r[4] === 1) { x.fillStyle = '#E8A317'; x.fillRect(cx, y + 36, tw, 52); x.fillStyle = '#17191C'; x.fillText(r[3], cx + 18, y + 63); }
    else if (r[4] === 2 && st.done) { x.fillStyle = (window.ACC || '#1E8C8A'); x.fillRect(cx, y + 36, tw, 52); x.fillStyle = '#17191C'; x.fillText(r[3], cx + 18, y + 63); }
    else { x.strokeStyle = '#454A50'; x.lineWidth = 2; x.strokeRect(cx, y + 36, tw, 52); if (r[4] === 0) { x.fillStyle = '#8A9097'; x.fillRect(cx + 18, y + 54, 16, 16); } x.fillStyle = '#F2F3F5'; x.fillText(r[3], cx + (r[4] === 0 ? 46 : 18), y + 63); } }
  x.fillStyle = '#454A50'; x.fillRect(64, 692, W - 128, 2);
}
function drawVis(x, st) {
  var n = st.n || 0, i; x.fillStyle = '#2B2F33'; x.fillRect(0, 0, 1024, 768); x.textBaseline = 'middle'; x.textAlign = 'left';
  x.fillStyle = '#F2F3F5'; x.font = '700 38px ' + FONT; x.fillText('Camera 1 · live view', 44, 62); x.fillStyle = '#C9CDD2'; x.font = '500 18px ' + FONT; x.textAlign = 'right'; x.fillText('TOTE ND-0001', 980, 64); x.textAlign = 'left';
  var ox = 44, oy = 120; x.fillStyle = '#1D2023'; x.fillRect(ox, oy, 560, 580); x.fillStyle = '#8A9097'; x.fillRect(ox + 50, oy + 80, 460, 420); x.fillStyle = '#7b8087'; x.fillRect(ox + 74, oy + 104, 412, 372);
  x.fillStyle = '#E2E0D9'; x.fillRect(ox + 140, oy + 190, 280, 200); x.fillStyle = '#17191C'; x.fillRect(ox + 140, oy + 190, 280, 26); for (i = 0; i < 44; i++) if ((i * 7) % 5 !== 1) x.fillRect(ox + 156 + i * 5.6, oy + 232, (i * 3) % 4 === 0 ? 4 : 2, 56); x.fillRect(ox + 156, oy + 308, 150, 8); x.fillRect(ox + 156, oy + 330, 210, 8); x.fillRect(ox + 156, oy + 352, 120, 8);
  function reg(a, b, w, h, t) { x.strokeStyle = (window.ACC || '#1E8C8A'); x.lineWidth = 4; x.strokeRect(ox + a, oy + b, w, h); x.font = '500 17px ' + FONT; var tw = x.measureText(t).width + 18; x.fillStyle = '#1D2023'; x.fillRect(ox + a - 2, oy + b - 34, tw, 30); x.fillStyle = '#F2F3F5'; x.fillText(t, ox + a + 7, oy + b - 18); }
  if (n > 0) reg(38, 68, 484, 444, 'PACKAGE · MATCH'); if (n > 1) reg(130, 180, 300, 220, 'LABEL · MATCH'); if (n > 2) reg(148, 224, 264, 72, 'BARCODE · MATCH');
  var L = [['PACKAGE', 'Type 4 of 8 · match'], ['LABEL', 'Position and size · match'], ['BARCODE', '(00) 0 0614141 99999 6 4 1'], ['RESULT', '3 of 3 regions match']];
  for (i = 0; i < 4; i++) { var y = 120 + i * 112; x.fillStyle = '#454A50'; x.fillRect(640, y, 340, 2); if (i < 3 ? n <= i : n < 3) continue; x.fillStyle = '#C9CDD2'; x.font = '500 17px ' + FONT; x.fillText(L[i][0], 640, y + 34); x.fillStyle = '#F2F3F5'; x.font = '500 ' + (i === 2 ? 19 : 23) + 'px ' + FONT; x.fillText(L[i][1], 640, y + 72); }
  x.fillStyle = '#454A50'; x.fillRect(640, 568, 340, 2);
}
function monitor(w, h, tex) { var g = new THREE.Group(); box(w + 0.016, h + 0.022, 0.018, 0.004, M.anod, 0, -0.003, -0.0095, g, 3); var s = plane(w, h, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(0.86, 0.86, 0.86) }), 0, 0, 0.0006, g); s.userData.keep = true; box(0.1, 0.1, 0.012, 0.003, M.anod, 0, 0, -0.024, g); return g; }

// 8 Receiving desk: steel workstation, 24-inch monitor on a clamped arm, low keyboard, handheld scanner in its cradle.
function desk(x, z) {
  var g = grp(x, 0, z), i; box(1.2, 0.03, 0.75, 0.006, M.steel, 0, 0.935, 0, g, 3);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box(0.05, 0.92, 0.05, 0.005, M.frame, c[0] * 0.56, 0.46, c[1] * 0.335, g); rcyl(0.026, 0.014, 0.003, M.galv, c[0] * 0.56, 0, c[1] * 0.335, g, 12); });
  box(1.12, 0.02, 0.66, 0.004, M.steel, 0, 0.22, 0, g); box(1.12, 0.05, 0.03, 0.004, M.frame, 0, 0.89, 0.335, g); box(1.12, 0.05, 0.03, 0.004, M.frame, 0, 0.89, -0.335, g);
  // clamp, post and two-link arm
  box(0.07, 0.09, 0.06, 0.006, M.anod, 0.1, 0.93, -0.36, g); rcyl(0.017, 0.34, 0.003, M.alu, 0.1, 0.95, -0.335, g, 16);
  var a1 = box(0.2, 0.03, 0.04, 0.008, M.anod, 0.06, 1.24, -0.26, g); a1.rotation.y = 1.05; var a2 = box(0.2, 0.03, 0.04, 0.008, M.anod, 0.03, 1.21, -0.1, g); a2.rotation.y = -1.25; rcyl(0.02, 0.04, 0.004, M.anod, 0.01, 1.2, -0.185, g, 14);
  var mo = monitor(0.531, 0.299, SCR.val.tex); mo.position.set(0.05, 1.22, 0.02); mo.rotation.y = -0.1; g.add(mo);
  tube([[0.05, 1.12, -0.012], [0.07, 1.02, -0.05], [0.1, 0.98, -0.2], [0.12, 0.955, -0.3], [0.14, 0.94, -0.38], [0.14, 0.7, -0.39]], 0.004, M.rubber, g, 30);
  // keyboard (low profile) and scanner in cradle with coiled cable
  var kb = box(0.36, 0.012, 0.13, 0.004, M.anod, -0.02, 0.957, 0.24, g); var kc = cv(256, 96), kx = kc.getContext('2d'); kx.fillStyle = '#1a1c1f'; kx.fillRect(0, 0, 256, 96); kx.fillStyle = '#33373c'; for (i = 0; i < 5; i++) for (var j = 0; j < 15; j++) { if (i === 4 && j > 3 && j < 10) { if (j === 4) kx.fillRect(4 + j * 16.6, 6 + i * 17.5, 96, 13); continue; } kx.fillRect(4 + j * 16.6, 6 + i * 17.5, 13.5, 13); }
  var kt = new THREE.CanvasTexture(kc); kt.encoding = THREE.sRGBEncoding; var kp = plane(0.35, 0.122, std({ map: kt, roughness: 0.7 }), -0.02, 0.9635, 0.24, g); kp.rotation.x = -PI / 2;
  var cr = grp(0.42, 0.95, 0.18, g); cr.rotation.y = -0.4; box(0.08, 0.02, 0.1, 0.006, M.anod, 0, 0.01, 0, cr); box(0.06, 0.07, 0.03, 0.008, M.anod, 0, 0.05, -0.03, cr);
  var sg = grp(0, 0.03, 0.0, cr); sg.rotation.x = -0.5; box(0.034, 0.13, 0.04, 0.012, M.polyD, 0, 0.065, 0, sg, 3); var hd = box(0.062, 0.05, 0.09, 0.014, M.polyD, 0, 0.15, 0.022, sg, 3); box(0.046, 0.026, 0.004, 0.002, M.glass, 0, 0.15, 0.068, sg, 1);
  var pts = []; for (i = 0; i <= 80; i++) { var tt = i / 80, an = tt * PI * 2 * 9; pts.push([0.42 + 0.04 + tt * 0.06 + Math.cos(an) * 0.012, 0.965 + Math.sin(an) * 0.012 + 0.004, 0.16 - tt * 0.3]); } tube(pts, 0.0022, M.rubber, g, 260);
  merge(g); return g;
}

// 9 Vision station: T-slot mount bolted to the conveyor frame, smart camera, ring light, light bars. No arch.
function visionStation(x, y) {
  var w = grp(x, y, 0), g = grp(0, 0, 0, w), U = 0.40, i, CB = std({ color: col(0x7b8189), roughness: 0.42, metalness: 0.85 }); g.rotation.y = PI / 2;
  box(0.06, 0.09, 0.05, 0.004, CB, 0, 0, 0, g, 4); for (i = 0; i < 7; i++) box(0.067, 0.0026, 0.057, 0.001, CB, 0, 0.004 + i * 0.0058, 0, g, 1);
  rcyl(0.0075, 0.014, 0.002, M.alu, 0.012, 0.045, -0.008, g, 16); rcyl(0.0055, 0.006, 0.001, M.anod, -0.014, 0.045, -0.008, g, 14);
  var L = grp(0, -0.045, 0, g); L.rotation.x = PI;
  rcyl(0.0215, 0.008, 0.0015, M.anod, 0, 0, 0, L); rcyl(0.019, 0.009, 0.001, M.anod, 0, 0.008, 0, L); rcyl(0.0228, 0.013, 0.0012, M.knurl, 0, 0.016, 0, L, 64); rcyl(0.0195, 0.009, 0.001, M.anod, 0, 0.029, 0, L); rcyl(0.021, 0.006, 0.0018, M.anod, 0, 0.038, 0, L);
  ring(0.0205, 0.0158, 0.003, 0.0008, M.alu, 0, 0.0425, 0, L); rcyl(0.0158, 0.0018, 0.0006, M.glass, 0, 0.0422, 0, L);
  var hl = ring(0.0125, 0.0105, 0.0004, 0.0001, M.white, 0, 0.0442, 0, L, 40); hl.castShadow = false; // painted ring highlight on the glass
  var ls = rcyl(0.0022, 0.009, 0.0008, M.alu, 0.0235, 0.0225, 0, L, 12); ls.rotation.z = -PI / 2;
  ring(0.058, 0.031, 0.019, 0.003, CB, 0, -0.108, 0, g); var rl = ring(0.053, 0.0345, 0.0022, 0.0008, M.white, 0, -0.1092, 0, g); rl.castShadow = false;
  box(0.05, 0.085, 0.004, 0.0012, M.anod, 0, -0.062, -0.0585, g); box(0.05, 0.004, 0.034, 0.0012, M.anod, 0, -0.022, -0.043, g);
  box(0.078, 0.2, 0.006, 0.0015, M.alu, 0, 0.03, -0.029, g);
  [-0.024, 0.024].forEach(function (a) { box(0.007, 0.05, 0.0064, 0.0015, M.anod, a, 0.085, -0.029, g, 1); screw(a, 0.1, -0.0258, g, PI / 2); });
  var arm = tslot(U + 0.07, g, -0.07, 0.15, -0.052); arm.rotation.y = PI / 2;
  var up = tslot(1.02, g, U, -0.82, -0.052); up.rotation.x = -PI / 2;
  var br = tslot(0.36, g, U - 0.02, -0.12, -0.052, 0.03); br.lookAt(new THREE.Vector3(U - 0.26, 0.13, -0.052).applyMatrix4(g.matrixWorld)); br.rotation.set(0, 0, 0); br.position.set(U - 0.02, -0.12, -0.052); br.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.24, 0.25, 0).normalize());
  var tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(-0.045, 0); tri.lineTo(0, -0.045); tri.closePath();
  extr(tri, 0.034, 0.001, M.alu, U - 0.0205, 0.1295, -0.069, g, 4); screw(U - 0.05, 0.128, -0.052, g, PI); screw(U - 0.022, 0.1, -0.052, g, 0, PI / 2);
  // base bracket bolted to the conveyor frame
  box(0.07, 0.11, 0.09, 0.004, M.alu, U - 0.035, -0.76, -0.052, g); [-0.03, 0.03].forEach(function (a) { hexHead(0.007, 0.006, M.galv, U - 0.072, -0.74 + a * 0.6, -0.052 + a, g, 'x'); });
  // thin cable ties, flush to the extrusion
  [-0.04, 0.1, 0.26].forEach(function (a) { box(0.0035, 0.0478, 0.0418, 0.001, M.rubber, a, 0.1532, -0.052, g, 1); });
  [-0.1, -0.3, -0.5, -0.7].forEach(function (a) { box(0.0478, 0.0035, 0.0418, 0.001, M.rubber, U + 0.0032, a, -0.052, g, 1); });
  tube([[0.012, 0.058, -0.008], [0.016, 0.1, 0.02], [0.03, 0.15, 0.03], [0.02, 0.176, -0.03], [-0.01, 0.1735, -0.052], [0.1, 0.1735, -0.052], [U - 0.06, 0.1735, -0.052], [U + 0.005, 0.18, -0.052], [U + 0.0235, 0.13, -0.052], [U + 0.0235, -0.3, -0.052], [U + 0.0235, -0.78, -0.052]], 0.0026, M.rubber, g, 120);
  var cb = tslot(0.42, g, U - 0.02, -0.2, -0.21, 0.03);
  [-0.19, 0.19].forEach(function (z, k) { var b = grp(U - 0.17, -0.215, z, g); b.rotation.x = (k ? 1 : -1) * PI / 4; box(0.3, 0.02, 0.03, 0.004, M.anod, 0, 0, 0, b); var d = box(0.28, 0.003, 0.021, 0.001, M.white, 0, -0.0105, 0, b, 1); d.castShadow = false; });
  // 15-inch monitor on its own arm from the upright
  box(0.05, 0.06, 0.06, 0.004, M.anod, 0.03, -0.02, -U, w); box(0.5, 0.03, 0.03, 0.006, M.alu, 0.3, -0.02, -U + 0.02, w); rcyl(0.016, 0.05, 0.003, M.anod, 0.56, -0.045, -U + 0.04, w, 14);
  var mo = monitor(0.305, 0.229, SCR.vis.tex); mo.position.set(0.58, 0.0, -U + 0.075); mo.rotation.y = -0.38; w.add(mo);
  tube([[0.58, -0.1, -U + 0.06], [0.5, -0.13, -U + 0.03], [0.3, -0.04, -U + 0.0], [0.08, -0.05, -U - 0.02], [0.03, -0.3, -U - 0.024]], 0.003, M.rubber, w, 40);
  merge(w); return w;
}

// 10 Flow rack: three levels, five lanes, 5 degree slope, skate-wheel rails, 15 pick lamps.
function flowRack(x, z) {
  var lw = 0.46, W5 = 5 * lw, a = 5 * PI / 180, sa = Math.sin(a), ca = Math.cos(a), F = 0.75, D = 1.5, g = grp(x, 0, z), s = grp(0, 0, 0, g), fr = M.frameL, lamps = [], i, stop = null;
  [[-1, 1, 1.72], [1, 1, 1.72], [-1, -1, 1.88], [1, -1, 1.88]].forEach(function (c) { box(0.05, c[2], 0.05, 0.005, fr, c[0] * (W5 / 2 + 0.03), c[2] / 2, c[1] * F, s); rcyl(0.035, 0.01, 0.002, M.steel, c[0] * (W5 / 2 + 0.03), 0, c[1] * F, s, 14); });
  [-1, 1].forEach(function (sd) { box(0.04, 0.04, D, 0.004, fr, sd * (W5 / 2 + 0.03), 0.12, 0, s); box(0.04, 0.04, D + 0.02, 0.004, fr, sd * (W5 / 2 + 0.03), 1.79, 0, s).rotation.x = Math.atan2(0.16, D); });
  var NW = 29, wheels = new THREE.InstancedMesh(latheG(prof(0.02, 0.016, 0.003), 12), M.rubber, 15 * 2 * NW), wi = 0, m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, PI / 2)), one = new THREE.Vector3(1, 1, 1), labs = codeLabels(5, 'LS');
  [0.277, 0.737, 1.197].forEach(function (yF, lv) {
    box(W5 + 0.1, 0.06, 0.04, 0.005, fr, 0, yF - 0.03, F + 0.02, s); box(W5 + 0.1, 0.06, 0.04, 0.005, fr, 0, yF - 0.03 + D * sa, -F, s);
    var L = grp(0, yF, F, s); L.rotation.x = a;
    for (i = 0; i < 5; i++) { var lx = (i - 2) * lw, ours = lv === 0 && i === 2;
      [-0.14, 0.14].forEach(function (dx) { box(0.028, 0.02, D, 0.003, M.galv, lx + dx, 0.0, -D / 2, L, 1); for (var k = 0; k < NW; k++) { var lz = -0.05 - k * 0.05, ly = 0.022; m4.compose(new THREE.Vector3(lx + dx - 0.008, yF + ly * ca - lz * sa, F + ly * sa + lz * ca), q, one); wheels.setMatrixAt(wi++, m4); } });
      [-0.222, 0.222].forEach(function (dx) { box(0.004, 0.06, D, 0.0015, M.galv, lx + dx, 0.035, -D / 2, L, 1); });
      var lip = box(0.42, 0.04, 0.005, 0.002, M.galv, lx, 0.045, -0.003, L, 1); if (ours) { lip.userData.keep = true; stop = lip; }
      box(0.125, 0.042, 0.004, 0.0012, M.alu, lx - 0.105, yF - 0.03, F + 0.042, s, 1); plane(0.113, 0.032, labs[i], lx - 0.105, yF - 0.03, F + 0.0445, s);
      box(0.1, 0.064, 0.03, 0.005, M.anod, lx + 0.108, yF - 0.03, F + 0.055, s);
      var lamp = lathe(prof(0.024, 0.016, 0.012), M.red, lx + 0.09, yF - 0.03, F + 0.069, g, 24); lamp.rotation.x = PI / 2; lamp.castShadow = false; lamps.push(lamp);
      ring(0.0275, 0.0238, 0.003, 0.0008, M.alu, lx + 0.09, yF - 0.03, F + 0.069, s, 24).rotation.x = PI / 2; rcyl(0.0065, 0.004, 0.001, M.alu, lx + 0.138, yF - 0.03, F + 0.069, s, 12).rotation.x = PI / 2;
      var idx = lv * 5 + i; if (!ours && idx !== 6 && idx !== 13) { var t = makeTote(false); t.rotation.y = PI / 2; t.position.set(lx, 0.042, -0.335); L.add(t); if (idx % 2 === 0 || idx === 9) { var t2 = makeTote(false); t2.rotation.y = PI / 2; t2.position.set(lx, 0.042, -0.985); L.add(t2); } }
    }
  });
  wheels.castShadow = true; g.add(wheels); merge(s); g.rotation.y = PI / 2; return { g: g, lamps: lamps, stop: stop };
}

// 11 Kitting cart: tube frame, swivel castors with brake tabs, foam trays with cut-outs, push handle, tow hitch.
function kittingCart(x, z, ry) {
  var g = grp(x, 0, z), i; g.rotation.y = ry || 0;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box(0.03, 0.82, 0.03, 0.008, M.frameL, c[0] * 0.585, 0.53, c[1] * 0.285, g); rcyl(0.012, 0.05, 0.002, M.galv, c[0] * 0.585, 0.075, c[1] * 0.285, g, 10); var w = rcyl(0.05, 0.03, 0.008, M.rubber, c[0] * 0.585 - 0.015, 0.05, c[1] * 0.285 + 0.02, g, 20); w.rotation.z = -PI / 2; box(0.05, 0.05, 0.07, 0.006, M.galv, c[0] * 0.585, 0.085, c[1] * 0.285 + 0.012, g, 1); if (c[0] > 0) box(0.03, 0.008, 0.035, 0.002, M.anod, c[0] * 0.585, 0.1, c[1] * 0.285 + 0.06, g, 1).rotation.x = 0.4; });
  [0.34, 0.86].forEach(function (y) { box(1.2, 0.03, 0.03, 0.008, M.frameL, 0, y, 0.285, g); box(1.2, 0.03, 0.03, 0.008, M.frameL, 0, y, -0.285, g); box(0.03, 0.03, 0.6, 0.008, M.frameL, 0.585, y, 0, g); box(0.03, 0.03, 0.6, 0.008, M.frameL, -0.585, y, 0, g); box(1.14, 0.012, 0.54, 0.003, M.deck, 0, y + 0.012, 0, g, 1);
    [-0.29, 0.29].forEach(function (tx) { box(0.52, 0.04, 0.48, 0.006, M.foam, tx, y + 0.038, 0, g); for (i = 0; i < 3; i++) { box(0.11, 0.004, 0.15, 0.01, M.rubber, tx - 0.16 + i * 0.16, y + 0.0575, 0.1, g, 1); rcyl(0.04, 0.004, 0.001, M.rubber, tx - 0.16 + i * 0.16, y + 0.0562, -0.12, g, 16); } }); });
  tube([[-0.585, 0.94, -0.285], [-0.66, 1.0, -0.285], [-0.68, 1.02, -0.2], [-0.68, 1.02, 0.2], [-0.66, 1.0, 0.285], [-0.585, 0.94, 0.285]], 0.014, M.frameL, g, 40);
  box(0.16, 0.012, 0.06, 0.004, M.steel, 0.66, 0.2, 0, g); ring(0.03, 0.016, 0.012, 0.003, M.steel, 0.74, 0.194, 0, g, 20); box(0.03, 0.16, 0.03, 0.006, M.frameL, 0.6, 0.27, 0, g);
  return merge(g);
}

// 12 Hanging aisle sign: aluminium plate on two thin rods, JetBrains Mono capitals.
function aisleSign(text, x, y, z, top) {
  var g = grp(x, y, z), sh = new THREE.Shape(), w = 0.3, h = 0.1, r = 0.018; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, -h + r, r, -PI / 2, 0); sh.lineTo(w, h - r); sh.absarc(w - r, h - r, r, 0, PI / 2); sh.lineTo(-w + r, h); sh.absarc(-w + r, h - r, r, PI / 2, PI); sh.lineTo(-w, -h + r); sh.absarc(-w + r, -h + r, r, PI, PI * 1.5);
  extr(sh, 0.003, 0, M.alu, 0, 0, -0.0015, g, 6);
  var mt = std({ map: signTex(text), roughness: 0.6, metalness: 0.25 }), fg = new THREE.ShapeGeometry(sh, 6), p = fg.attributes.position, uv = fg.attributes.uv, i; for (i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w) / (2 * w), (p.getY(i) + h) / (2 * h));
  var f = new THREE.Mesh(fg, mt); f.position.z = 0.0018; g.add(f); var b = new THREE.Mesh(fg, mt); b.position.z = -0.0018; b.rotation.y = PI; g.add(b);
  [-0.24, 0.24].forEach(function (a) { var rd = rcyl(0.0025, top - y - 0.1, 0.0005, M.steel, a, 0.1, 0, g, 6); rd.castShadow = false; rcyl(0.006, 0.006, 0.001, M.steel, a, 0.082, 0.0, g, 8).rotation.x = PI / 2; });
  g.traverse(function (c) { c.castShadow = false; }); g.userData.mat = mt; return g;
}

// 13 Mobile robot: 800 x 600 x 250, brushed aluminium shell, sensor band, lifting plate with rubber pad.
function robot() {
  var g = grp(0, 0, 0), s = grp(0, 0, 0, g);
  box(0.8, 0.19, 0.6, 0.03, M.alu, 0, 0.145, 0, s, 5); box(0.74, 0.012, 0.54, 0.004, M.anod, 0, 0.2445, 0, s); box(0.814, 0.046, 0.614, 0.016, M.rubber, 0, 0.064, 0, s, 4);
  box(0.806, 0.034, 0.606, 0.031, M.glass, 0, 0.2, 0, s, 5);
  [-1, 1].forEach(function (sd) { var tb = box(0.32, 0.007, 0.004, 0.0015, M.teal, 0, 0.128, sd * 0.3015, g, 1); tb.castShadow = false; });
  box(0.802, 0.0025, 0.602, 0.001, M.anod, 0, 0.165, 0, s, 1);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { var w = rcyl(0.032, 0.024, 0.006, M.rubber, c[0] * 0.33 - 0.012, 0.032, c[1] * 0.23, s, 18); w.rotation.z = -PI / 2; box(0.036, 0.02, 0.05, 0.004, M.anod, c[0] * 0.33, 0.058, c[1] * 0.23, s, 1); });
  [-0.08, 0.08].forEach(function (z) { box(0.004, 0.012, 0.06, 0.0015, M.steel, 0.402, 0.1, z, s, 1); });
  [-0.3, 0.3].forEach(function (x) { rcyl(0.006, 0.002, 0.0006, M.anod, x, 0.251, 0.2, s, 10); rcyl(0.006, 0.002, 0.0006, M.anod, x, 0.251, -0.2, s, 10); });
  rcyl(0.07, 0.06, 0.004, M.steel, 0, 0.2, 0, s, 24); merge(s);
  var pl = grp(0, 0, 0, g); rcyl(0.055, 0.06, 0.004, M.galv, 0, 0.245, 0, pl, 24); box(0.56, 0.014, 0.42, 0.005, M.steel, 0, 0.307, 0, pl, 3); box(0.52, 0.005, 0.38, 0.002, M.rubber, 0, 0.3165, 0, pl, 2);
  return { g: g, plate: pl };
}

// 14 Smart shelf: 1800 x 2000 x 500, two bays, four levels; sensor mat, controller box and light strip in each bay.
function smartShelf(x, z) {
  var g = grp(x, 0, z), s = grp(0, 0, 0, g), strips = [], glows = [], lv = [0.15, 0.62, 1.09, 1.56], i, glowM = new THREE.MeshBasicMaterial({ map: blob2(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: col(TEAL).multiplyScalar(0.5) });
  [-0.9, 0, 0.9].forEach(function (ux) { [-0.23, 0.23].forEach(function (uz) { box(0.04, 2.0, 0.04, 0.004, M.slotted, ux, 1.0, uz, s); box(0.07, 0.006, 0.07, 0.002, M.steel, ux, 0.003, uz, s, 1); }); box(0.03, 0.03, 0.42, 0.003, M.frameL, ux, 1.985, 0, s, 1); });
  box(1.84, 0.03, 0.03, 0.003, M.frameL, 0, 1.985, 0.23, s, 1);
  [0.45, -0.45].forEach(function (bx, b) {
    lv.forEach(function (y, li) { box(0.86, 0.02, 0.5, 0.003, M.deck, bx, y, 0, s); box(0.86, 0.035, 0.012, 0.003, M.deck, bx, y + 0.0075, -0.25, s, 1);
      if (li === 1) { box(0.7, 0.006, 0.4, 0.002, M.rubber, bx, y + 0.013, 0.0, s, 1); box(0.1, 0.06, 0.03, 0.005, M.anod, bx + 0.395, y + 0.2, -0.235, s); tube([[bx + 0.35, y + 0.014, -0.1], [bx + 0.39, y + 0.02, -0.2], [bx + 0.415, y + 0.06, -0.243], [bx + 0.41, y + 0.17, -0.25]], 0.0018, M.rubber, s, 20);
        box(0.8, 0.014, 0.016, 0.003, M.alu, bx, y - 0.02, -0.256, s, 1); var st = box(0.78, 0.012, 0.004, 0.001, M.off, bx, y - 0.02, -0.265, g, 1); st.castShadow = false; strips.push(st); var gl = plane(0.95, 0.2, glowM, bx, y - 0.02, -0.268, g); gl.rotation.y = PI; gl.visible = false; glows.push(gl); }
      else { var t = makeTote(false); t.position.set(bx + (li % 2 ? 0.05 : -0.06), y + 0.011, 0.01); t.rotation.y = PI; s.add(t); }
    });
  });
  merge(s); return { g: g, strips: strips, glow: glows };
}

// 15 Inspection bench: polished granite plate on a steel stand, spur gear, CMM column and ruby-tipped probe.
function bench(x, z) {
  var g = grp(x, 0, z), s = grp(0, 0, 0, g), top = 0.95, gx = -0.22, gz = -0.13, N = 24, m = 0.15 / 26;
  box(0.9, 0.1, 0.6, 0.004, M.granite, 0, top - 0.05, 0, s, 3);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box(0.05, 0.85, 0.05, 0.005, M.frame, c[0] * 0.4, 0.425, c[1] * 0.25, s); rcyl(0.03, 0.014, 0.003, M.steel, c[0] * 0.4, 0, c[1] * 0.25, s, 12); });
  [-0.25, 0.25].forEach(function (a) { box(0.85, 0.05, 0.05, 0.005, M.frame, 0, top - 0.16, a, s); box(0.85, 0.04, 0.04, 0.005, M.frame, 0, 0.2, a, s); }); [-0.4, 0.4].forEach(function (a) { box(0.05, 0.05, 0.5, 0.005, M.frame, a, top - 0.16, 0, s); });
  var gm = gearMat(), gear = extr(gearShape(N, m, 0.016, 0.0028), 0.023, 0.001, gm, gx, top + 0.001, gz, s, 24); gear.rotation.x = -PI / 2;
  ring(0.03, 0.0165, 0.003, 0.0008, gm, gx, top + 0.0245, gz, s, 40);
  // probe touches one flank at the pitch circle
  var rp = m * N / 2, an = (-6 * 2 * PI / N) + PI / (2 * N) + 0.0165, px = gx + Math.cos(an) * rp, pz = gz - Math.sin(an) * rp;
  box(0.07, 0.9, 0.07, 0.005, M.alu, px, top + 0.62, pz, s, 3);
  var pr = grp(px, top, pz, g); rcyl(0.021, 0.06, 0.003, M.anod, 0, 0.07, 0, pr, 24); ring(0.0215, 0.019, 0.004, 0.001, M.alu, 0, 0.1, 0, pr, 24); rcyl(0.012, 0.08, 0.002, M.galv, 0, 0.12, 0, pr, 16); rcyl(0.0105, 0.026, 0.0015, M.steel, 0, 0.044, 0, pr, 20); rcyl(0.004, 0.006, 0.001, M.anod, 0, 0.038, 0, pr, 14); rcyl(0.00085, 0.026, 0.0002, M.steel, 0, 0.0125, 0, pr, 10);
  var ruby = new THREE.Mesh(new THREE.SphereGeometry(0.001, 20, 14), std({ color: col(0x8e1c2c), roughness: 0.1, metalness: 0, emissive: col(0x8e1c2c), emissiveIntensity: 0.4 })); add(ruby, 0, 0.0125, 0, pr);
  merge(s); return { g: g, probe: pr, top: top, gear: new THREE.Vector3(x + gx, top + 0.012, z + gz) };
}

// 16 Label printer on a steel stand, feeding the route label over a serrated tear bar.
function printer(x, z) {
  var g = grp(x, 0, z), s = grp(0, 0, 0, g), i;
  box(0.7, 0.03, 0.55, 0.006, M.steel, 0, 0.935, 0, s, 3); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box(0.05, 0.92, 0.05, 0.005, M.frame, c[0] * 0.31, 0.46, c[1] * 0.235, s); rcyl(0.026, 0.014, 0.003, M.galv, c[0] * 0.31, 0, c[1] * 0.235, s, 12); }); box(0.62, 0.02, 0.47, 0.004, M.steel, 0, 0.25, 0, s);
  var b = grp(0, 0.95, -0.03, s); box(0.2, 0.18, 0.25, 0.016, M.polyD, 0, 0.09, 0, b, 4); box(0.17, 0.006, 0.15, 0.003, M.anod, 0, 0.181, 0.03, b, 1); box(0.13, 0.004, 0.012, 0.001, M.rubber, 0, 0.181, -0.085, b, 1);
  var tb = new THREE.Shape(); tb.moveTo(-0.06, 0); for (i = 0; i < 24; i++) { tb.lineTo(-0.06 + i * 0.005 + 0.0025, 0.004); tb.lineTo(-0.06 + (i + 1) * 0.005, 0); } tb.lineTo(0.06, -0.006); tb.lineTo(-0.06, -0.006); tb.closePath(); var bar = extr(tb, 0.0012, 0, M.steel, 0, 0.186, -0.094, b, 2); bar.rotation.x = -0.3;
  rcyl(0.006, 0.003, 0.001, M.teal, 0.07, 0.13, -0.126, b, 12).rotation.x = -PI / 2; box(0.03, 0.012, 0.003, 0.001, M.anod, 0.03, 0.13, -0.126, b, 1);
  merge(s);
  var c = cv(1000, 1500), x2 = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; var bars = [], bx = 60; while (bx < 930) { var bw = 4 + Math.floor(R() * 4) * 3; bars.push([bx, bw]); bx += bw + 4 + Math.floor(R() * 3) * 4; }
  function d() { var ink = '#17191c'; x2.fillStyle = '#e2e0d9'; x2.fillRect(0, 0, 1000, 1500); x2.fillStyle = ink; x2.fillRect(0, 0, 1000, 130); x2.textBaseline = 'middle'; x2.textAlign = 'left'; x2.fillStyle = '#e2e0d9'; x2.font = '700 62px ' + FONT; x2.fillText('ROUTE ND-0001', 60, 68); x2.fillStyle = ink; bars.forEach(function (q) { x2.fillRect(q[0], 170, q[1], 150); });
    x2.fillRect(60, 356, 880, 4); var L = [['01', 'RECEIVING', 'MACK TRUCKS'], ['02', 'INSPECTION', 'MACK TRUCKS'], ['03', 'LINE SIDE', 'MACK TRUCKS'], ['04', 'ROBOTICS LABS', 'NORTHEASTERN'], ['05', 'MAKERSPACE', 'NORTHEASTERN'], ['06', 'SMART SHELF', 'IOTMATIC HUB'], ['07', 'GEAR INSPECTION', 'GEAR MASTERS']];
    L.forEach(function (r, k) { var y = 420 + k * 112; x2.fillStyle = '#6a6e74'; x2.font = '500 34px ' + FONT; x2.fillText(r[0], 60, y); x2.fillStyle = ink; x2.font = '700 44px ' + FONT; x2.fillText(r[1], 140, y); x2.font = '500 30px ' + FONT; x2.fillStyle = '#3c4046'; x2.fillText(r[2], 140, y + 46); });
    x2.fillStyle = ink; x2.fillRect(60, 1216, 880, 4); x2.fillStyle = '#6a6e74'; x2.font = '500 34px ' + FONT; x2.fillText('SHIP TO', 60, 1270); x2.strokeStyle = ink; x2.lineWidth = 5; x2.strokeRect(60, 1310, 880, 130); t.needsUpdate = true; }
  d(); REDRAW.push(d);
  // label leans back 18 degrees and slides up out of the slot
  var lg = grp(0, 0.95 + 0.181, -0.03 - 0.09, g); lg.rotation.x = 0.31; lg.rotation.y = PI; var lab = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.15), std({ map: t, emissiveMap: t, emissive: new THREE.Color(0.1, 0.1, 0.1), roughness: 0.88, metalness: 0, side: THREE.DoubleSide })); lab.castShadow = true; lg.add(lab);
  var cur = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.0085), M.teal); cur.position.set(-0.039, -0.0625, 0.0006); lab.add(cur); cur.visible = false;
  return { g: g, label: lab, holder: lg, cursor: cur };
}

// 17 Dock door: sectional, five ribbed panels, rubber seal, tracks with rollers, bumpers, tread-plate leveller, daylight behind.
function dockDoor(x, z) {
  var g = grp(x, 0, z), s = grp(0, 0, 0, g), W = 2.7, i, pc = cv(64, 128), px = pc.getContext('2d');
  for (i = 0; i < 128; i++) { var v = 128 + Math.round(70 * Math.sin(i / 128 * PI * 8)); px.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; px.fillRect(0, i, 64, 1); }
  var pm = std({ color: col(0x6c7279), roughness: 0.5, metalness: 0.8, bumpMap: T(pc, false, 1, 1), bumpScale: 0.006 }), panels = grp(0, 0, 0, g);
  for (i = 0; i < 5; i++) { box(W, 0.592, 0.045, 0.006, pm, 0, 0.3 + i * 0.6, 0, panels, 2); [-1, 1].forEach(function (sd) { box(0.05, 0.08, 0.012, 0.002, M.galv, sd * (W / 2 - 0.05), 0.56 + i * 0.6, -0.028, panels, 1); var r = rcyl(0.022, 0.02, 0.004, M.rubber, sd * (W / 2 + 0.03), 0.56 + i * 0.6, -0.04, panels, 12); r.rotation.z = PI / 2; }); }
  box(W, 0.035, 0.06, 0.012, M.rubber, 0, 0.012, 0, panels, 2);
  [-1, 1].forEach(function (sd) { box(0.06, 6.2, 0.03, 0.004, M.galv, sd * (W / 2 + 0.05), 3.1, -0.045, s); box(0.02, 6.2, 0.07, 0.004, M.galv, sd * (W / 2 + 0.085), 3.1, -0.03, s); box(0.12, 0.3, 0.1, 0.02, M.rubber, sd * (W / 2 + 0.28), 0.55, -0.06, s, 3); box(0.16, 0.012, 0.36, 0.003, M.steel, sd * (W / 2 + 0.28), 0.55, -0.012, s, 1).rotation.x = PI / 2; });
  var lv = box(2.0, 0.012, 0.9, 0.003, M.tread, 0, 0.006, -0.55, s, 1); box(2.0, 0.014, 0.05, 0.004, M.steel, 0, 0.007, -1.02, s, 1);
  merge(s);
  var dc = cv(8, 128), dx = dc.getContext('2d'), dg = dx.createLinearGradient(0, 0, 0, 128); dg.addColorStop(0, '#f4f5f7'); dg.addColorStop(0.55, '#e9ebee'); dg.addColorStop(0.72, '#c9cdd2'); dg.addColorStop(1, '#9ea4ab'); dx.fillStyle = dg; dx.fillRect(0, 0, 8, 128); var dt = new THREE.CanvasTexture(dc); dt.encoding = THREE.sRGBEncoding; var day = plane(6, 4.6, new THREE.MeshBasicMaterial({ map: dt, color: new THREE.Color(1.5, 1.52, 1.55), fog: false }), 0, 1.9, 2.4, g); day.rotation.y = PI;
  var ap = plane(6, 3, new THREE.MeshBasicMaterial({ color: col(0xc9cdd2), fog: false }), 0, 0.001, 1.5, g); ap.rotation.x = -PI / 2;
  return { g: g, panels: panels, day: day };
}

// 6 Floor, walls, aisle lines; 7 fixtures. Then every object placed on the route.
function buildWorld(lite) {
  var W = { wallMats: [] }, i, g = grp(0, 0, 0);
  var fl = plane(24, 12, M.floor, 5.5, 0, 1.1, g); fl.rotation.x = -PI / 2; fl.receiveShadow = true;
  function wall(w, h, x, y, z, ry) { var mt = M.wall.clone(); mt.bumpMap = M.wall.bumpMap.clone(); mt.bumpMap.needsUpdate = true; mt.bumpMap.repeat.set(w / 0.5, 1); mt.emissiveMap = null; W.wallMats.push(mt); var m = plane(w, h, mt, x, y, z, g); m.rotation.y = ry; m.receiveShadow = true; return m; }
  var HW = 6.5; wall(24, HW, 5.5, HW / 2, -4.3, 0); wall(12, HW, -6.5, HW / 2, 1.1, PI / 2); wall(12, HW, 17.5, HW / 2, 1.1, -PI / 2);
  var DX = 1.6, FZ = 6.4; wall(DX - 1.35 + 6.5, HW, (DX - 1.35 - 6.5) / 2, HW / 2, FZ, PI); wall(17.5 - DX - 1.35, HW, (17.5 + DX + 1.35) / 2, HW / 2, FZ, PI); wall(2.7, HW - 3.0, DX, 3.0 + (HW - 3.0) / 2, FZ + 0.06, PI);
  var cl = plane(24, 12, std({ color: col(0x22262a), roughness: 0.9 }), 5.5, HW, 1.1, g); cl.rotation.x = PI / 2; cl.userData.keep = true; W.ceil = cl.material;
  [1.85, 2.95].forEach(function (z) { var l = plane(21, 0.1, M.line, 5.5, 0.002, z, g); l.rotation.x = -PI / 2; });
  // light pools and wall wash: painted light, additive
  var bt = blob2(), poolC = new THREE.MeshBasicMaterial({ map: bt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(0.055, 0.062, 0.072) }), poolW = new THREE.MeshBasicMaterial({ map: bt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(0.075, 0.064, 0.05) });
  W.fix = []; W.pools = [poolC, poolW]; [-2, 2, 6, 10, 14].forEach(function (x) { fixture(g, x, 3.5, 0.9, HW); fixture(g, x - 1, 3.5, 3.9, HW);
    var p = plane(5.2, 5.2, poolC, x, 0.004, 0.6, g); p.rotation.x = -PI / 2; p = plane(5.2, 5.2, poolW, x - 1, 0.004, 4.2, g); p.rotation.x = -PI / 2;
    plane(5.5, 5.5, poolC, x, 2.3, -4.28, g); p = plane(5.5, 5.5, poolW, x - 1, 2.3, FZ - 0.02, g); p.rotation.y = PI; });
  W.room = g;
  // forward leg
  box(1.75, 0.02, 1.5, 0.004, M.steel, -0.085, 0.74, 0.2, g, 2); [[-0.9, -0.5], [0.72, -0.5], [-0.9, 0.9], [0.72, 0.9]].forEach(function (c) { box(0.05, 0.73, 0.05, 0.005, M.frame, c[0], 0.365, c[1], g); }); box(1.7, 0.05, 0.03, 0.004, M.frame, -0.085, 0.705, 0.93, g); box(1.7, 0.05, 0.03, 0.004, M.frame, -0.085, 0.705, -0.53, g);
  merge(g);
  W.rack = racking(-3.4, lite ? 4 : 6, -3.0, lite);
  conveyor(0.8, 0.75, 6.7, 0.75, true); conveyor(6.7, 0.75, 9.2, 0.455, true);
  legStands([1.0, 2.5, 4.0, 5.5, 6.6], function () { return 0.75; }); legStands([7.6, 8.6, 9.1], function (x) { return 0.75 - (x - 6.7) * 0.118; });
  photoEye(2.9, 0.75); photoEye(4.95, 0.75);
  W.desk = desk(2.95, -0.8);
  W.vision = visionStation(5.62, 1.41);
  W.flow = flowRack(10.0, 0);
  W.cart = kittingCart(11.45, 1.68, 0);
  // return leg
  W.robot = robot();
  W.signs = [aisleSign('BOSTON · 2023-25', 13.1, 1.55, 1.9, HW), aisleSign('BOSTON · 2023', 10.65, 2.14, 5.45, HW), aisleSign('MUMBAI · 2019-22', 9.75, 2.14, 5.45, HW), aisleSign('MUMBAI · 2018', 5.7, 1.35, 5.9, HW)];
  W.signs[0].rotation.y = PI / 2; for (i = 1; i < 4; i++) W.signs[i].rotation.y = PI;
  W.shelf = smartShelf(10.2, 5.75);
  W.bench = bench(6.6, 5.0);
  W.printer = printer(3.85, 5.75);
  W.door = dockDoor(DX, FZ);
  var gd = grp(0, 0, 0); wireContainer(gd, 8.25, 0, 5.85); if (!lite) { wireContainer(gd, 13.0, 0, 5.85); wireContainer(gd, 13.0, 0.86, 5.85); wireContainer(gd, -1.6, 0, 5.85); } merge(gd);
  W.tote = makeTote(true); scene.add(W.tote);
  return W;
}
function blob2() { var c = cv(128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
