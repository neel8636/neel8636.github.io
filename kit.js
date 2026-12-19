/* Kit: palette materials, procedural textures and rounded geometry shared by every object in the film. */
var PI = Math.PI, TEAL = 0x1E8C8A, scene, M = {}, REDRAW = [];
function col(h) { return new THREE.Color(h).convertSRGBToLinear(); }
var seed = 11; function R() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
function rr(a, b) { return a + R() * (b - a); }
function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
function T(c, srgb, rx, ry) { var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rx) t.repeat.set(rx, ry || rx); return t; }
function sstep(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function mix(a, b, t) { return a + (b - a) * t; }
function std(o) { o.dithering = true; return new THREE.MeshStandardMaterial(o); }
var FONT = '"IBM Plex Mono", ui-monospace, monospace';
function polymer(){var S=2048,a=cv(S),r=cv(S),b=cv(S),xa=a.getContext('2d'),xr=r.getContext('2d'),xb=b.getContext('2d');
 xa.fillStyle='#7c8187';xa.fillRect(0,0,S,S);xr.fillStyle='rgb(150,150,150)';xr.fillRect(0,0,S,S);xb.fillStyle='rgb(128,128,128)';xb.fillRect(0,0,S,S);
 for(var i=0;i<330000;i++){var x=R()*S,y=R()*S,v=128+(R()-.5)*150|0;xb.fillStyle='rgb('+v+','+v+','+v+')';xb.fillRect(x,y,1.7,1.7);}
 for(i=0;i<5000;i++){x=R()*S;y=R()*S;v=150+(R()-.5)*40|0;xr.fillStyle='rgba('+v+','+v+','+v+',.5)';xr.fillRect(x,y,3,3);v=(R()-.5)*8;xa.fillStyle=v>0?'rgba(255,255,255,'+(v/100)+')':'rgba(0,0,0,'+(-v/100)+')';xa.fillRect(x,y,rr(4,30),rr(4,30));}
 function scuff(x,y,len,ang,al){var dx=Math.cos(ang)*len,dy=Math.sin(ang)*len;xa.strokeStyle='rgba(226,229,233,'+(al*2.2)+')';xa.lineWidth=rr(.6,2);xa.beginPath();xa.moveTo(x,y);xa.lineTo(x+dx,y+dy);xa.stroke();xr.strokeStyle='rgba(215,215,215,'+(al*1.4)+')';xr.lineWidth=rr(1,3);xr.beginPath();xr.moveTo(x,y);xr.lineTo(x+dx,y+dy);xr.stroke();xb.strokeStyle='rgba(95,95,95,'+al+')';xb.lineWidth=1.2;xb.beginPath();xb.moveTo(x,y);xb.lineTo(x+dx,y+dy);xb.stroke();}
 for(i=0;i<900;i++){var e=Math.floor(R()*4),t=R(),m=Math.pow(R(),2.2)*0.07*S; // edge wear, denser at corners
  if(R()<0.55)t=R()<0.5?Math.pow(R(),2)*0.18:1-Math.pow(R(),2)*0.18;
  x=e===0?t*S:e===1?t*S:e===2?m:S-m;y=e===0?m:e===1?S-m:t*S;scuff(x,y,rr(4,34),(e<2?0:PI/2)+rr(-.5,.5),rr(.05,.3));}
 for(i=0;i<60;i++)scuff(R()*S,R()*S,rr(40,260),rr(-.25,.25),rr(.03,.1));
 for(i=0;i<14;i++){x=R()*S;y=R()*S;var g=xr.createRadialGradient(x,y,0,x,y,rr(30,90));g.addColorStop(0,'rgba(95,95,95,.35)');g.addColorStop(1,'rgba(95,95,95,0)');xr.fillStyle=g;xr.fillRect(0,0,S,S);}
 return {map:T(a,true),rough:T(r),bump:T(b)};}
function steel(){var S=1024,a=cv(S),r=cv(S),b=cv(S),xa=a.getContext('2d'),xr=r.getContext('2d'),xb=b.getContext('2d');
 xa.fillStyle='#8A9097';xa.fillRect(0,0,S,S);xr.fillStyle='rgb(120,120,120)';xr.fillRect(0,0,S,S);xb.fillStyle='rgb(128,128,128)';xb.fillRect(0,0,S,S);
 for(var i=0;i<9000;i++){var y=R()*S,x=R()*S,l=rr(60,700),v=(R()-.5);xr.strokeStyle='rgba('+(v>0?215:45)+','+(v>0?215:45)+','+(v>0?215:45)+','+rr(.03,.12)+')';xr.lineWidth=rr(.4,1.6);xr.beginPath();xr.moveTo(x,y);xr.lineTo(x+l,y+rr(-1,1));xr.stroke();
  xb.strokeStyle='rgba('+(v>0?200:60)+','+(v>0?200:60)+','+(v>0?200:60)+','+rr(.05,.2)+')';xb.lineWidth=rr(.4,1.2);xb.beginPath();xb.moveTo(x,y);xb.lineTo(x+l,y+rr(-1,1));xb.stroke();
  if(i%3===0){xa.strokeStyle='rgba('+(v>0?'255,255,255':'0,0,0')+','+rr(.01,.04)+')';xa.lineWidth=1;xa.beginPath();xa.moveTo(x,y);xa.lineTo(x+l,y);xa.stroke();}}
 return {map:T(a,true,9,14),rough:T(r,false,9,14),bump:T(b,false,9,14)};}
function blob(){var c=cv(256),x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.55,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c);}
function grad(){var c=cv(8,128),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.4,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,8,128);return new THREE.CanvasTexture(c);}
// ---------- geometry: true rounded box with smooth normals
function rb(w,h,d,r,k,taper){k=k||8;var N=2*k+1,g=new THREE.BoxGeometry(w,h,d,N,N,N),p=g.attributes.position,n=g.attributes.normal,hf=[w/2,h/2,d/2],v=[0,0,0],c=[0,0,0];
 for(var i=0;i<p.count;i++){v[0]=p.getX(i);v[1]=p.getY(i);v[2]=p.getZ(i);var L=0;
  for(var a=0;a<3;a++){var j=Math.round((v[a]+hf[a])/(2*hf[a])*N);v[a]=j<=k?-hf[a]+r*(j/k):hf[a]-r*((N-j)/k);c[a]=Math.max(-hf[a]+r,Math.min(hf[a]-r,v[a]));var dd=v[a]-c[a];L+=dd*dd;}
  L=Math.sqrt(L)||1;var nx=(v[0]-c[0])/L,ny=(v[1]-c[1])/L,nz=(v[2]-c[2])/L;var X=c[0]+nx*r,Y=c[1]+ny*r,Z=c[2]+nz*r;
  if(taper){var s=1-taper*(0.5-(Y/h));X*=s;Z*=s;}
  p.setXYZ(i,X,Y,Z);n.setXYZ(i,nx,ny,nz);}
 p.needsUpdate=true;n.needsUpdate=true;return g;}
function mesh(g,m,x,y,z,p){var o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.position.set(x||0,y||0,z||0);(p||scene).add(o);return o;}
var BEAMU={uBY:{value:0.9},uBC:{value:null},uBOn:{value:0},uBX:{value:0}};
function beamify(m){m.onBeforeCompile=function(s){s.uniforms.uBY=BEAMU.uBY;s.uniforms.uBC=BEAMU.uBC;s.uniforms.uBOn=BEAMU.uBOn;s.uniforms.uBX=BEAMU.uBX;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uBY;uniform vec3 uBC;uniform float uBOn;uniform float uBX;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float by=vWP.y-uBY;float core=exp(-by*by/(2.0*0.0016*0.0016));float glow=exp(-by*by/(2.0*0.011*0.011));float halo=exp(-by*by/(2.0*0.04*0.04));float ex=smoothstep(-0.292,-0.262,vWP.x-uBX)*(1.0-smoothstep(-0.118,-0.07,vWP.x-uBX));float fr=smoothstep(0.17,0.19,vWP.z);totalEmissiveRadiance+=(diffuseColor.rgb*0.92+0.03)*uBC*(core*9.0+glow*1.5+halo*0.3)*ex*fr*uBOn;}');};return m;}

  // ---------- more geometry helpers
function add(o, x, y, z, p) { o.position.set(x || 0, y || 0, z || 0); (p || scene).add(o); return o; }
function grp(x, y, z, p) { return add(new THREE.Group(), x, y, z, p); }
function box(w, h, d, r, mat, x, y, z, p, k) { return mesh(rb(w, h, d, Math.min(r, w * 0.45, h * 0.45, d * 0.45), k || 2), mat, x, y, z, p); }
function prof(r, h, b) { b = Math.min(b || Math.min(r, h) * 0.12, r * 0.49, h * 0.49); var p = [[0, 0]], n = 4, i, a; for (i = 0; i <= n; i++) { a = -PI / 2 + i / n * PI / 2; p.push([r - b + Math.cos(a) * b, b + Math.sin(a) * b]); } for (i = 0; i <= n; i++) { a = i / n * PI / 2; p.push([r - b + Math.cos(a) * b, h - b + Math.sin(a) * b]); } p.push([0, h]); return p; }
function latheG(pts, seg) { return new THREE.LatheGeometry(pts.map(function (a) { return new THREE.Vector2(a[0], a[1]); }), seg || 32); }
function lathe(pts, mat, x, y, z, p, seg) { return mesh(latheG(pts, seg), mat, x, y, z, p); }
function rcyl(r, h, b, mat, x, y, z, p, seg) { return lathe(prof(r, h, b), mat, x, y, z, p, seg); }
function ring(ro, ri, h, b, mat, x, y, z, p, seg) { var n = 3, pts = [], i, a; function arc(cx, cy, a0) { for (i = 0; i <= n; i++) { a = a0 + i / n * PI / 2; pts.push([cx + Math.cos(a) * b, cy + Math.sin(a) * b]); } } arc(ri + b, b, PI); arc(ro - b, b, -PI / 2); arc(ro - b, h - b, 0); arc(ri + b, h - b, PI / 2); pts.push(pts[0]); return lathe(pts, mat, x, y, z, p, seg || 48); }
function tube(pts, r, mat, p, seg) { var c = new THREE.CatmullRomCurve3(pts.map(function (a) { return new THREE.Vector3(a[0], a[1], a[2]); })); return mesh(new THREE.TubeGeometry(c, seg || 80, r, 8), mat, 0, 0, 0, p); }
function extr(shape, depth, bev, mat, x, y, z, p, cs) { var g = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: cs || 16 }); return mesh(g, mat, x, y, z, p); }
function screw(x, y, z, p, rx, rz) { var s = rcyl(0.0048, 0.0028, 0.0016, M.anod, x, y, z, p, 12); if (rx) s.rotation.x = rx; if (rz) s.rotation.z = rz; return s; }
function hexHead(r, h, mat, x, y, z, p, axis) { var m = mesh(new THREE.CylinderGeometry(r, r, h, 6), mat, x, y, z, p); if (axis === 'z') m.rotation.x = PI / 2; if (axis === 'x') m.rotation.z = PI / 2; return m; }
function plane(w, h, mat, x, y, z, p) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); (p || scene).add(m); return m; }
function tslotShape(a) { a = a || 0.04; var h = a / 2, s = a * 0.1, dp = a * 0.22, c = a * 0.07, sh = new THREE.Shape(), pts = [];
  function side(rot) { var q = [[-h + c, -h], [-s, -h], [-s, -h + dp * 0.35], [-s * 1.9, -h + dp * 0.35], [-s * 1.9, -h + dp], [s * 1.9, -h + dp], [s * 1.9, -h + dp * 0.35], [s, -h + dp * 0.35], [s, -h], [h - c, -h]]; q.forEach(function (pt) { var x = pt[0], y = pt[1], cs = Math.cos(rot), sn = Math.sin(rot); pts.push([x * cs - y * sn, x * sn + y * cs]); }); }
  for (var i = 0; i < 4; i++) side(i * PI / 2); sh.moveTo(pts[0][0], pts[0][1]); for (i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath(); var ho = new THREE.Path(); ho.absarc(0, 0, a * 0.085, 0, PI * 2, true); sh.holes.push(ho); return sh; }
function tslot(len, p, x, y, z, a) { return extr(tslotShape(a), len, 0, M.alu, x, y, z, p, 6); }
// Bake a static group into one mesh per material: far fewer draw calls. Children flagged userData.keep stay live.
function merge(g) {
  g.updateMatrixWorld(true); var inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), by = {}, mats = {}, rm = [], m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  g.traverse(function (o) { if (!o.isMesh || o.isInstancedMesh || o.userData.keep) return; for (var q = o.parent; q && q !== g; q = q.parent) if (q.userData.keep) return; var id = o.material.uuid + (o.castShadow ? 'c' : 'n'); (by[id] = by[id] || []).push(o); mats[id] = o.material; rm.push(o); });
  Object.keys(by).forEach(function (id) { var P = [], N = [], U = [], I = [], off = 0;
    by[id].forEach(function (o) { var ge = o.geometry, p = ge.attributes.position, n = ge.attributes.normal, u = ge.attributes.uv, ix = ge.index; m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
      for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); if (u) U.push(u.getX(i), u.getY(i)); else U.push(0, 0); }
      if (ix) for (i = 0; i < ix.count; i++) I.push(ix.getX(i) + off); else for (i = 0; i < p.count; i++) I.push(i + off); off += p.count; });
    var bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); bg.setIndex(off > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1));
    var mm = new THREE.Mesh(bg, mats[id]); mm.castShadow = id.slice(-1) === 'c'; mm.receiveShadow = true; g.add(mm); });
  rm.forEach(function (o) { o.parent.remove(o); o.geometry.dispose(); }); return g;
}
// ---------- textures
function concreteTex() { var S = 1024, c = cv(S), x = c.getContext('2d'), i; x.fillStyle = '#3a3f44'; x.fillRect(0, 0, S, S);
  for (i = 0; i < 700; i++) { var px = R() * S, py = R() * S, rad = rr(10, 110), g = x.createRadialGradient(px, py, 0, px, py, rad), d = R() < .5; g.addColorStop(0, d ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.035)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
  for (i = 0; i < 26000; i++) { x.fillStyle = R() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.045)'; x.fillRect(R() * S, R() * S, 1.5, 1.5); }
  for (i = 0; i < 7; i++) { x.strokeStyle = 'rgba(12,13,14,.11)'; x.lineWidth = rr(16, 28); x.beginPath(); var y0 = R() * S; x.moveTo(0, y0); x.bezierCurveTo(300, y0 + rr(-90, 90), 700, y0 + rr(-90, 90), S, y0 + rr(-60, 60)); x.stroke(); }
  x.fillStyle = 'rgba(14,15,17,.75)'; x.fillRect(0, 0, S, 3); x.fillRect(0, 0, 3, S); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, 3, S, 2); x.fillRect(3, 0, 2, S); return c; }
function ribTex() { var w = cv(256, 8), xw = w.getContext('2d'); for (var i = 0; i < 256; i++) { var s = Math.sin(i / 256 * PI * 4), v = 128 + Math.round(90 * Math.pow(Math.abs(s), 6) * (s > 0 ? 1 : -0.2)); xw.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; xw.fillRect(i, 0, 1, 8); } return w; }
function washTex() { var c = cv(512, 256), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 256); for (var i = 0; i < 2; i++) { var g = x.createRadialGradient(128 + i * 256, 70, 0, 128 + i * 256, 70, 230); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, 512, 256); } var l = x.createLinearGradient(0, 150, 0, 256); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.5)'); x.globalCompositeOperation = 'source-over'; x.fillStyle = l; x.fillRect(0, 0, 512, 256); return c; }
function holesTex(slot) { var c = cv(64, 128), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 128); x.fillStyle = '#0b0c0d'; for (var r = 0; r < 4; r++)[18, 46].forEach(function (cx) { var cy = 16 + r * 32; if (slot) { x.fillRect(cx - 4, cy - 10, 8, 20); } else { x.beginPath(); x.moveTo(cx, cy - 11); x.lineTo(cx + 6, cy + 3); x.arc(cx, cy + 4, 6, 0, PI); x.lineTo(cx, cy - 11); x.fill(); } }); return c; }
function meshTex() { var c = cv(64), x = c.getContext('2d'); x.clearRect(0, 0, 64, 64); x.strokeStyle = '#9aa0a7'; x.lineWidth = 7; x.strokeRect(0, 0, 64, 64); return c; }
function treadTex() { var c = cv(128), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f0f0f0'; for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) { x.save(); x.translate(16 + a * 32, 16 + b * 32); x.rotate((a + b) % 2 ? PI / 4 : -PI / 4); x.beginPath(); x.ellipse(0, 0, 13, 3.5, 0, 0, PI * 2); x.fill(); x.restore(); } return c; }
function knurlTex() { var c = cv(64), x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#e8e8e8'; x.lineWidth = 3; for (var i = -64; i < 128; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } return c; }
function graniteTex() { var S = 1024, c = cv(S), x = c.getContext('2d'); x.fillStyle = '#23272b'; x.fillRect(0, 0, S, S); for (var i = 0; i < 90000; i++) { var v = R(); x.fillStyle = v < 0.45 ? 'rgba(150,158,168,' + rr(0.05, 0.2) + ')' : 'rgba(0,0,0,' + rr(0.08, 0.25) + ')'; x.fillRect(R() * S, R() * S, 1, 1); } for (i = 0; i < 500; i++) { x.fillStyle = 'rgba(170,178,188,' + rr(0.04, 0.12) + ')'; x.beginPath(); x.arc(R() * S, R() * S, rr(0.6, 1.4), 0, PI * 2); x.fill(); } return c; }
function codeTex(code) { var c = cv(256, 72), x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; var bars = [], bx = 10; while (bx < 240) { var bw = 2 + Math.floor(R() * 3) * 2; bars.push([bx, bw]); bx += bw + 2 + Math.floor(R() * 3) * 2; }
  function d() { x.fillStyle = '#e2e0d9'; x.fillRect(0, 0, 256, 72); x.fillStyle = '#17191c'; x.font = '700 26px ' + FONT; x.textBaseline = 'middle'; x.fillText(code, 10, 22); bars.forEach(function (b) { x.fillRect(b[0], 40, b[1], 24); }); t.needsUpdate = true; } d(); REDRAW.push(d); return t; }
function signTex(text) { var c = cv(1200, 400), x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; var st = []; for (var i = 0; i < 500; i++) st.push([R() * 1200, R() * 400, rr(80, 500), R() < .5]);
  function d() { x.fillStyle = '#B4B9BF'; x.fillRect(0, 0, 1200, 400); st.forEach(function (s) { x.fillStyle = s[3] ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; x.fillRect(s[0], s[1], s[2], 1.5); }); x.fillStyle = '#17191c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 112px ' + FONT; x.fillText(text, 600, 208); t.needsUpdate = true; } d(); REDRAW.push(d); return t; }
function initKit() {
  var P = polymer(), S = steel(), fl = concreteTex(), rib = ribTex();
  M.poly = beamify(std({ map: P.map, roughnessMap: P.rough, roughness: 1.25, envMapIntensity: 0.6, metalness: 0, bumpMap: P.bump, bumpScale: 0.0003 }));
  M.polyLo = std({ color: col(0x7c8187), roughness: 0.82, metalness: 0 });
  M.polyD = std({ color: col(0x24272b), roughness: 0.62, metalness: 0 });
  M.foam = std({ color: col(0x1c1e21), roughness: 0.98, metalness: 0 });
  M.steel = std({ map: S.map, roughnessMap: S.rough, roughness: 0.7, metalness: 1, bumpMap: S.bump, bumpScale: 0.0002 });
  M.galv = std({ color: col(0xa2a8ae), roughnessMap: S.rough, roughness: 0.62, metalness: 1 });
  M.alu = std({ color: col(0xB4B9BF), roughnessMap: S.rough, roughness: 0.55, metalness: 1, bumpMap: S.bump, bumpScale: 0.00015 });
  M.anod = std({ color: col(0x30343a), roughnessMap: S.rough, roughness: 0.55, metalness: 0.9 });
  M.frame = std({ color: col(0x3b4046), roughness: 0.5, metalness: 0.75 });
  M.frameL = std({ color: col(0x565c63), roughness: 0.48, metalness: 0.85 });
  M.beam = std({ color: col(0x6c7279), roughness: 0.55, metalness: 0.8 });
  M.upright = std({ color: col(0x4a5057), roughness: 0.55, metalness: 0.7, map: T(holesTex(false), true, 1, 22) });
  M.slotted = std({ color: col(0x565c63), roughness: 0.5, metalness: 0.8, map: T(holesTex(true), true, 1, 12) });
  M.deck = std({ color: col(0x7b8189), roughness: 0.5, metalness: 0.9 });
  M.wire = std({ map: T(meshTex(), true, 54, 20), alphaTest: 0.5, transparent: false, roughness: 0.5, metalness: 0.9, side: THREE.DoubleSide });
  M.wireC = std({ map: T(meshTex(), true, 16, 12), alphaTest: 0.5, roughness: 0.5, metalness: 0.9, side: THREE.DoubleSide });
  M.rubber = std({ color: col(0x141516), roughness: 0.95, metalness: 0 });
  M.glass = std({ color: col(0x07090b), roughness: 0.04, metalness: 1, envMapIntensity: 1.6 });
  M.tread = std({ color: col(0x8A9097), roughness: 0.5, metalness: 1, bumpMap: T(treadTex(), false, 14, 6), bumpScale: 0.004 });
  M.knurl = std({ color: col(0x24272b), roughness: 0.5, metalness: 0.9, bumpMap: T(knurlTex(), false, 28, 3), bumpScale: 0.0009 });
  M.granite = std({ map: T(graniteTex(), true, 1, 1), roughness: 0.2, metalness: 0, envMapIntensity: 0.5 });
  M.paperS = std({ color: col(0xe2e0d9), roughness: 0.9, metalness: 0 });
  M.off = std({ color: col(0x1c1e21), roughness: 0.3, metalness: 0.1 });
  M.teal = new THREE.MeshBasicMaterial({ color: col(TEAL).multiplyScalar(1.7), toneMapped: false });
  M.red = new THREE.MeshBasicMaterial({ color: col(0xd8342b).multiplyScalar(1.3), toneMapped: false });
  M.white = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.27, 1.3) });
  var ft = T(fl, true, 4, 2);
  M.floor = std({ map: ft, roughness: 0.55, metalness: 0.0, envMapIntensity: 0.7 });
  M.wall = std({ color: col(0x343a40), roughness: 0.62, metalness: 0.45, bumpMap: T(rib, false, 9, 1), bumpScale: 0.012, emissive: new THREE.Color(0.02, 0.022, 0.025), emissiveMap: T(washTex(), false, 3, 1) });
  M.line = std({ color: col(0x8f959c), roughness: 0.7, metalness: 0, transparent: true, opacity: 0.75 });
  BEAMU.uBC.value = col(TEAL);
}
