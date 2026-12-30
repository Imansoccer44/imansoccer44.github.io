// The shop upgrade show: torches race round the shop, a flash and shockwave,
// the new building rises, then fireworks and confetti in the new tier's colour.
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const show = {t:-1, len:0, built:false, bursts:[], shake:0};
const showG = new THREE.Group(); showG.visible = false; scene.add(showG);

// big glowing particles, apart from the small job sparks
const FX = 1800, fx = {p:new Float32Array(FX*3).fill(-999), c:new Float32Array(FX*4), b:new Float32Array(FX*3), v:new Float32Array(FX*3), l:new Float32Array(FX), m:new Float32Array(FX), g:new Float32Array(FX), i:0};
const fxGeo = new THREE.BufferGeometry(); fxGeo.setAttribute('position', new THREE.BufferAttribute(fx.p,3)); fxGeo.setAttribute('color', new THREE.BufferAttribute(fx.c,4));
const fxPts = new THREE.Points(fxGeo, new THREE.PointsMaterial({size:1.05, map:spDot, vertexColors:true, transparent:true, depthWrite:false, fog:false, toneMapped:false}));
fxPts.frustumCulled = false; showG.add(fxPts);
let fxQ = 1;                                                 // share of effect particles drawn; drops by itself if the phone gets slow
function glow(x, y, z, vx, vy, vz, color, life, g){
  if (fxQ < 1 && Math.random() > fxQ) return;
  const i = fx.i = (fx.i+1) % FX, j = i*3; SPC.set(color);
  fx.p[j] = x; fx.p[j+1] = y; fx.p[j+2] = z; fx.v[j] = vx; fx.v[j+1] = vy; fx.v[j+2] = vz;
  fx.b[j] = SPC.r*1.25; fx.b[j+1] = SPC.g*1.25; fx.b[j+2] = SPC.b*1.25; fx.l[i] = fx.m[i] = life; fx.g[i] = g;
}
function burst(x, y, z, n, speed, color){                    // one firework, a full ball
  for (let k = 0; k < n; k++){
    const u = Math.random()*2-1, a = Math.random()*6.283, r = Math.sqrt(1-u*u), s = speed*(.75+Math.random()*.3);
    glow(x,y,z,Math.cos(a)*r*s,u*s,Math.sin(a)*r*s, k%5 === 0 ? '#ffffff' : color, .9+Math.random()*.7, 5);
  }
}
function stepGlow(dt){
  const drag = Math.exp(-1.3*dt);
  for (let i = 0; i < FX; i++){ if (fx.l[i] <= 0) continue; const j = i*3; fx.l[i] -= dt; if (fx.l[i] <= 0){ fx.p[j+1] = -999; continue; }
    fx.v[j] *= drag; fx.v[j+2] *= drag; fx.v[j+1] = fx.v[j+1]*drag - fx.g[i]*dt; const f = Math.min(1, fx.l[i]/fx.m[i]*1.6);
    for (let c = 0; c < 3; c++){ fx.p[j+c] += fx.v[j+c]*dt; fx.c[i*4+c] = fx.b[j+c]; } fx.c[i*4+3] = f; if (fx.p[j+1] < .2 && fx.g[i] > 0){ fx.p[j+1] = .2; fx.v[j+1] *= -.35; } }
  fxGeo.attributes.position.needsUpdate = fxGeo.attributes.color.needsUpdate = true;
}

// confetti of cut steel
const CN = 260, conf = Array.from({length:CN}, () => ({p:new THREE.Vector3(0,-50,0), v:new THREE.Vector3(), r:Math.random()*6, w:3+Math.random()*7}));
const confMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(.55,.32), new THREE.MeshBasicMaterial({side:THREE.DoubleSide, toneMapped:false}), CN);
confMesh.frustumCulled = false; showG.add(confMesh); const cd = new THREE.Object3D();
function stepConfetti(dt){
  conf.forEach((c,i) => { c.v.multiplyScalar(Math.exp(-1.6*dt)); c.v.y -= 5.5*dt; c.p.addScaledVector(c.v,dt); c.p.x += Math.sin(T*2.5+c.r)*dt*1.4; if (c.p.y > .2) c.r += c.w*dt; else if (c.p.y > -40) c.p.y = .2;
    cd.position.copy(c.p); cd.rotation.set(c.p.y > .2 ? c.r : -1.571, c.r*.6, 0); cd.updateMatrix(); confMesh.setMatrixAt(i, cd.matrix); });
  confMesh.instanceMatrix.needsUpdate = true;
}

// pillar of light and shockwave rings
const additive = o => new THREE.MeshBasicMaterial({transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false, toneMapped:false, ...o});
const beamTex = drawTex(4,128,(g,w,h) => { const r = g.createLinearGradient(0,0,0,h); r.addColorStop(0,'#000'); r.addColorStop(1,'#fff'); g.fillStyle = r; g.fillRect(0,0,w,h); });
const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1,1,34,36,1,true), additive({map:beamTex})); pillar.position.set(0,17,-5); showG.add(pillar);
const rings = [0,1,2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.86,1,72), additive({})); r.rotation.x = -Math.PI/2; r.position.set(0,.3,-5); showG.add(r); return r; });

const CHARGE = 1;
// The show never takes over: you keep walking, working and buying while it runs.
function banner(top, name, sub){
  $('bannerTop').textContent = top; $('bannerName').textContent = name; $('bannerSub').textContent = sub;
  const c = document.body.classList; c.remove('show'); void $('banner').offsetWidth; c.add('show'); show.ban = 3.6;
}
function playUpgrade(){
  const c = TIER_COLOR[S.shop], pal = [c, '#ffd23f', '#ff7a1a', c, '#8fe0ff']; showG.visible = true; setOutline();
  Object.assign(show, {t:0, len:4 + S.shop*.25, built:false, color:c, bursts:[]});
  for (let i = 0; i < 4 + S.shop*2; i++) show.bursts.push({t:CHARGE + .35 + i*(show.len - CHARGE - 1.2)/(4 + S.shop*2), x:(i%2 ? 1 : -1)*(2 + Math.random()*13), y:11 + Math.random()*6, z:-9 + Math.random()*7, c:pal[i%5]});
  conf.forEach((q,i) => { confMesh.setColorAt(i, SPC.set(pal[i%5])); q.p.y = -50; }); confMesh.instanceColor.needsUpdate = true;
  pillar.material.color.set(c); rings.forEach((r,i) => r.material.color.set(i === 1 ? '#ffffff' : c));
  for (let i = 0; i < 9; i++) tone(130*Math.pow(1.13,i),.14,'sawtooth',.07,1.2,i*.11);
}
function bang(){
  show.built = true; show.shake = CALM ? 0 : .35; buildShop(true); flashScreen(); gearUp();
  { const z = SHOPS[S.shop]; banner('Shop upgraded', shopName(S.shop), `Bigger building, ${z.bays} benches, ${roomText(z)}. New gear: ${(S.world === 'space' ? SPACE_GEAR_NAME : GEAR_NAME)[S.shop].toLowerCase()}`); }
  burst(0,3,-5,260,17,show.color); burst(0,4,-5,120,11,'#ffd23f');
  conf.forEach(q => { const a = Math.random()*6.283, r = Math.random()*9; q.p.set(Math.cos(a)*2,3,-5+Math.sin(a)*2); q.v.set(Math.cos(a)*r*1.9,13+Math.random()*17,Math.sin(a)*r*1.5+3); });
  tone(90,.8,'sine',.7,.3); tone(60,1,'triangle',.5,.4); chord([523,659,784,1046,1318,1568],.1); chord([262,330,392,523],.1);
}
function flashScreen(){ if (CALM) return; const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
let PATH, SEGS, LEN;                                         // the outline of the new building, welded before it rises
function setOutline(){ const z = SIZE[S.shop], x = z.w/2, d = z.front - z.back; PATH = [[-x,z.front],[-x,z.back],[x,z.back],[x,z.front]]; const left = S.shop > 2 ? .001 : d; if (S.shop > 2) PATH[0] = PATH[1]; SEGS = [left,z.w,d]; LEN = left + d + z.w; }   // no left wall from the Used shop on
function along(d){ let i = 0; while (i < 2 && d > SEGS[i]) d -= SEGS[i++]; const a = PATH[i], b = PATH[i+1], k = Math.min(1,d/SEGS[i]); return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k]; }
function stepShow(dt){
  if (show.ban > 0 && (show.ban -= dt) <= 0) document.body.classList.remove('show');
  if (!showG.visible) return;
  stepGlow(dt); stepConfetti(dt);
  if (show.t < 0){ show.tail -= dt; if (show.tail < 0) showG.visible = false; }
  else {
    show.t += dt; const t = show.t, k = Math.min(1, t/CHARGE), n = dt*60;
    if (!show.built){
      for (const d of [k*LEN/2, LEN - k*LEN/2]){             // two torches weld the outline and meet at the back
        const [x,z] = along(d); for (let i = 0; i < 5*n; i++){ const a = Math.random()*6.283, v = Math.random()*6; glow(x,.5+Math.random()*k*4,z,Math.cos(a)*v,3+Math.random()*7,Math.sin(a)*v,i%3 ? '#ffb45c' : '#bfe6ff',.35+Math.random()*.5,14); }
      }
      for (let i = 0; i < 5*n; i++){ const a = t*7 + i*1.257, r = 15*(1-k*.7); glow(Math.cos(a)*r,.4+Math.random()*2,-5+Math.sin(a)*r,-Math.sin(a)*5,5+k*12,Math.cos(a)*5,show.color,.7,-2); }
      if (t >= CHARGE) bang();
    }
    while (show.bursts.length && show.bursts[0].t < t){ const b = show.bursts.shift(); burst(b.x,b.y,b.z,95,9.5,b.c); tone(110+Math.random()*50,.3,'triangle',.25,.4); tone(1500+Math.random()*900,.16,'sine',.05,.5,.05); }
    if (t > show.len) endShow();
  }
  const a = show.t < 0 ? 9 : show.t - CHARGE;                 // time since the bang
  pillar.scale.x = pillar.scale.z = a < 0 ? 1 + 3*(show.t/CHARGE) : 4 + a*7; pillar.material.opacity = a < 0 ? .75*(show.t/CHARGE) : Math.max(0, .9 - a*.8);
  rings.forEach((r,i) => { const q = a - i*.22; r.visible = q > 0 && q < 1.4; r.scale.setScalar(Math.max(.01, q*30)); r.material.opacity = Math.max(0, 1 - q/1.4); });
}
function gearUp(){                                           // the new gear snaps on in a swirl of light
  dressUp(me, S.shop); const p = me.g.position;
  for (let i = 0; i < 70; i++){ const a = i/70*6.283*3; glow(p.x+Math.cos(a)*1.3,.3+i/70*2.8,p.z+Math.sin(a)*1.3,Math.cos(a)*2,1+Math.random()*2,Math.sin(a)*2,i%3 ? show.color : '#ffd23f',.5+Math.random()*.6,3); }
}
function endShow(){ if (show.t < 0) return; if (!show.built) bang(); show.t = -1; show.tail = 3; }
function stopShow(){ show.t = -1; show.tail = 0; show.bursts = []; document.body.classList.remove('show'); }   // when the shop on screen changes
