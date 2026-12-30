// The solid gold skin: one purchase, looks only, kept through resets. Meshes swap to a gold version of
// their own material, darker or lighter like the original, so shapes stay readable. Lights and signs stay.
const SOLID_COST = 1e12;                                         // Stock
const goldFrom = new Map(), golds = new Set(), goldShades = [];
const GOLD_RAMP = ['#98580a','#e8981a','#ffc02e','#ffe08a'];
const goldAt = k => { const i = Math.min(2.999, Math.max(0, k)*3), a = i|0; return new THREE.Color(GOLD_RAMP[a]).lerp(new THREE.Color(GOLD_RAMP[a+1]), i - a); };
let studio = null;                                              // gold needs something bright to reflect: a photo studio with light panels
function goldLight(){
  if (studio) return studio; const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  const put = (w,h,d,x,y,z,c,k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k), side:THREE.DoubleSide})); m.position.set(x,y,z); s.add(m); };
  put(40,30,40,0,5,0,'#a08a6a',.55); put(40,.2,40,0,-9,0,'#6a4a20',.5);
  put(22,.3,5,0,17,-6,'#fff6e0',9); put(22,.3,5,0,17,7,'#fff6e0',9);                  // two strips overhead
  put(.3,18,5,-18,6,8,'#ffffff',6); put(.3,18,5,18,6,-6,'#ffe2b0',5); put(7,14,.3,9,6,18,'#ffffff',5); put(5,14,.3,-9,6,-18,'#ffe2b0',4);
  studio = pm.fromScene(s, .02).texture; pm.dispose(); return studio;
}
const goldMat = (color, o = {}) => new THREE.MeshStandardMaterial({color, metalness:.88, roughness:.24, envMap:goldLight(), envMapIntensity:.95, emissive:'#6a3c00', emissiveIntensity:.35, ...o});
function goldMap(t){                                             // the same picture, painted in gold
  const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im,0,0);
  const d = g.getImageData(0,0,c.width,c.height), p = d.data, ramp = Array.from({length:64}, (_,i) => { const q = goldAt(i/63).convertLinearToSRGB(); return [q.r*255,q.g*255,q.b*255]; });
  for (let i = 0; i < p.length; i += 4){ const q = ramp[(p[i]*.3 + p[i+1]*.59 + p[i+2]*.11)/4|0]; p[i] = q[0]; p[i+1] = q[1]; p[i+2] = q[2]; }
  g.putImageData(d,0,0); const n = t.clone(); n.source = new THREE.Source(c); n.needsUpdate = true; return n;
}
// the floor turns to dark polished stone, so the gold stands out
function gild(m){
  if (!m.isMeshStandardMaterial || m.transparent || golds.has(m)) return m;
  let q = goldFrom.get(m); if (q) return q;
  if (m === slabMat || m === spaceSlab){ q = m.clone(); q.color.set('#565a66'); q.roughness = .3; q.envMapIntensity = .8; goldFrom.set(m, q); golds.add(q); return q; }
  if (m.roughness === .1) return m;                               // window glass
  if (m.emissiveIntensity >= 1 && m.emissive.getHex()) return m;   // glowing parts keep their light
  if (m.map) q = goldMat('#ffffff', {map:goldMap(m.map), roughness:.3, emissiveIntensity:.12});
  else { const c = m.color.clone().convertLinearToSRGB(), i = Math.round((c.r*.3 + c.g*.59 + c.b*.11)*9); q = goldShades[i] || (goldShades[i] = goldMat(goldAt(i/9))); }
  goldFrom.set(m, q); golds.add(q); return q;
}
const skin = m => S.solid ? gild(m) : m;                        // for code that sets one material itself
let gilded = false;                                             // stays false for everyone without the skin, so it costs them nothing
function skinAll(...roots){
  if (!S.solid && !gilded) return;
  for (const r of roots) r.traverse(o => {
    if (!o.isMesh || o.userData.keep) return;
    if (!S.solid){ if (golds.has(o.material) && o.userData.plain) o.material = o.userData.plain; return; }
    if (!golds.has(o.material)){ const q = gild(o.material); if (q !== o.material){ o.userData.plain = o.material; o.material = q; } }
  });
}
function skinWorld(){
  if (!S.solid && !gilded) return;
  skinAll(floorG, rocket, launch, me.g, ...crew.map(c => c.g), ...pads.map(p => p.g), ...bays.filter(b => b.open).map(b => b.bench), ...Object.values(built).map(b => b.g));
  paintTools(); for (const b of bays) if (b.job) poseJob(b.job.model, b.step, b.p); gilded = S.solid;
}
function buySolid(){
  if (S.solid || S.stock < SOLID_COST) return; S.stock -= SOLID_COST; S.solid = true; skinWorld();
  chord([392,523,659,784,1046,1318,1568],.09); drawMarket(); permFx('solid'); wakeGlow(); const p = me.g.position; burst(p.x,3,p.z,200,12,'#ffd23f'); burst(p.x,4,p.z,100,8,'#ffffff'); save(true);
}
