// The Moon, the third shop, and moving between worlds. This file holds the Moon's
// scenery, the rocket that carries you between the shops, and the switch itself.
const moonYard = new THREE.Group(), moonSolids = []; moonYard.visible = false; scene.add(moonYard);
const PADX = -35, PADZ = 26;                                      // where the rocket stands, on both worlds
{
  const g = moonYard, keep = solids.length; let sd = 11; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
  const dust = drawTex(256,256,(c,w,h) => { c.fillStyle = '#9a9ca3'; c.fillRect(0,0,w,h); for (let i = 0; i < 1500; i++){ c.globalAlpha = .22; c.fillStyle = ['#83858d','#b3b5bb','#747680'][i%3]; const s = 1 + rnd()*5; c.fillRect(rnd()*w,rnd()*h,s,s); } c.globalAlpha = 1; },[46,46]);
  const gm = new THREE.MeshStandardMaterial({map:dust, roughness:1, envMapIntensity:.3}), rock = new THREE.MeshStandardMaterial({color:'#8d8f97', roughness:1, flatShading:true, envMapIntensity:.3}), pit = mat('#6d6f78',{roughness:1});
  const p = new THREE.Mesh(new THREE.PlaneGeometry(420,420), gm); p.rotation.x = -Math.PI/2; p.receiveShadow = true; g.add(p);
  const rim = new THREE.TorusGeometry(1,.16,6,26), disc = new THREE.CircleGeometry(1,26);
  const crater = (x,z,r) => { const a = new THREE.Mesh(rim,rock), b = new THREE.Mesh(disc,pit); a.position.set(x,0,z); b.position.set(x,.03,z); a.rotation.x = b.rotation.x = -Math.PI/2; a.scale.set(r,r,r*.8); b.scale.setScalar(r); a.castShadow = r < 6; a.receiveShadow = b.receiveShadow = true; g.add(a,b); };
  for (const [x,z,r] of [[-28,-15,2.6],[27,1,1.8],[31,30,3],[-6,31,2.2],[6,-40,3],[-43,12,2.2],[41,-18,2.4],[-20,34,1.3]]) crater(x,z,r);
  for (let i = 0; i < 26; i++){ const a = rnd()*6.283, R = 58 + rnd()*80; crater(Math.cos(a)*R, Math.sin(a)*R, 3 + rnd()*8); }
  const ico = new THREE.IcosahedronGeometry(1,1); const hill = (x,z,w,h) => { const m = new THREE.Mesh(ico,rock); m.position.set(x,-h*.15,z); m.scale.set(w,h,w*(.7+rnd()*.5)); m.rotation.y = rnd()*6; g.add(m); return m; };
  for (let i = 0; i < 34; i++){ const a = i/34*6.283 + rnd()*.1, R = 105 + rnd()*40; hill(Math.cos(a)*R, Math.sin(a)*R, 14 + rnd()*16, 9 + rnd()*20); }
  for (const [x,z,s] of [[29,-5,1.1],[-28.6,9,.9],[40,24,1.6],[-44,-14,1.7],[24,33,1]]){ hill(x,z,s,s).castShadow = true; solid(x,z,s*1.6,s*1.6,s*.8); }
  const white = '#e9eef3', foil = mat('#e0a93a',{metalness:.45,roughness:.3,envMapIntensity:1.2}), blue = mat('#1f4f9c',{metalness:.3,roughness:.2,emissive:'#12357a',emissiveIntensity:.5});
  // living domes
  for (const [x,z,r] of [[33,-28,5],[-34,-27,5.5],[40,-33,3]]){
    const d = new THREE.Mesh(new THREE.SphereGeometry(r,24,12,0,6.284,0,1.571), mat(white,{roughness:.35})); d.position.set(x,.4,z); d.castShadow = true; g.add(d); cyl(g,r+.25,r+.4,.7,'#5d6e80',x,.35,z,24);
    for (let i = 0; i < 7; i++){ const a = i*.9, w = add(g, new THREE.CircleGeometry(r*.13,14), mat('#ffe3a0',{emissive:'#ffb347',emissiveIntensity:1.4}), x+Math.sin(a)*r*.93, .4+r*.45, z+Math.cos(a)*r*.93, false); w.rotation.y = a; w.rotation.order = 'YXZ'; w.rotation.x = -.45; }
    solid(x,z,r*1.8,r*1.8,r*.8,{wall:1});
  }
  // lander
  { const o = new THREE.Group(); o.position.set(33,0,-9); g.add(o); cyl(o,2,2.2,1.5,foil,0,2.1,0,8); cyl(o,1.2,1.7,1.7,white,0,3.7,0,8); box(o,.9,.7,.1,mat('#8fd0ea',{roughness:.1}),0,3.9,1.45); for (let i = 0; i < 4; i++){ const a = i*1.571+.785, l = cyl(o,.1,.1,3,'#5d6e80',Math.cos(a)*2.3,1.3,Math.sin(a)*2.3,8); l.rotation.set(-Math.sin(a)*.5,0,Math.cos(a)*.5); cyl(o,.55,.55,.14,'#cfd7df',Math.cos(a)*2.9,.1,Math.sin(a)*2.9,12); } cyl(o,.05,.05,2,'#cfd7df',.5,5.4,0,6); solid(33,-9,4.4,4.4,4.4,{wall:1}); }
  // rover
  { const o = new THREE.Group(); o.position.set(28,0,17); o.rotation.y = -.5; g.add(o); box(o,2,.35,3.8,white,0,1,0,.08); box(o,1.6,.8,.5,'#e8622a',0,1.5,.5,.08); box(o,1.6,.2,1,'#e8622a',0,1.2,-.2,.05); for (const s of [-1,1]) for (const z of [-1.4,0,1.4]){ const q = cyl(o,.55,.55,.45,'#30363f',s*1.25,.55,z,14); q.rotation.z = 1.571; } cyl(o,.05,.05,2,'#cfd7df',-.7,2,-1.5,6); cyl(o,.7,.1,.35,'#cfd7df',-.7,3.1,-1.5,16); solid(28,17,3.4,4.4,1.6); }
  // solar panels and a flag
  for (const [x,z] of [[37,3],[37,9],[-41,-9]]){ cyl(g,.12,.12,2.4,'#5d6e80',x,1.2,z,8); const q = box(g,4.6,.14,3,blue,x,2.6,z); q.rotation.x = .6; for (const k of [-1.15,0,1.15]){ const l = box(g,.08,.17,3,white,x+k,2.6,z,0,false); l.rotation.x = .6; } solid(x,z,4,2,2.6); }
  cyl(g,.07,.07,5,'#cfd7df',-24,2.5,14,8); box(g,2,1.2,.06,'#ff7a1a',-22.95,4.3,14); box(g,.5,.5,.09,'#ffd23f',-22.95,4.3,14);
  // stars, and Earth low over the hills
  const n = 1300, a = new Float32Array(n*3), c = new Float32Array(n*3); for (let i = 0; i < n; i++){ const y = rnd()*.98+.02, t = rnd()*6.283, r = Math.sqrt(1-y*y), b = .4 + rnd()*.9; a.set([Math.cos(t)*r*205,y*205,Math.sin(t)*r*205],i*3); c.set([b,b,b*(rnd() < .3 ? 1.3 : 1)],i*3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(a,3)); sg.setAttribute('color',new THREE.BufferAttribute(c,3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({size:2.6,sizeAttenuation:false,vertexColors:true,fog:false,toneMapped:false,transparent:true,depthWrite:false})));
  const et = drawTex(512,256,(c,w,h) => { c.fillStyle = '#2468c4'; c.fillRect(0,0,w,h); const blob = (col,k,s) => { c.fillStyle = col; for (let i = 0; i < k; i++){ let x = rnd()*w, y = h*.15 + rnd()*h*.7; for (let j = 0; j < 14; j++){ c.beginPath(); c.ellipse(x,y,s*(.5+rnd()),s*(.3+rnd()*.5),rnd()*3,0,7); c.fill(); x += (rnd()-.5)*s*2; y += (rnd()-.5)*s*1.6; } } }; blob('#4fa35a',9,14); blob('#c9b072',4,8); c.globalAlpha = .75; blob('#ffffff',11,9); c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(0,0,w,14); c.fillRect(0,h-14,w,14); });
  const e = moonYard.earth = new THREE.Mesh(new THREE.SphereGeometry(21,32,20), new THREE.MeshBasicMaterial({map:et, fog:false, toneMapped:false})); e.position.set(-62,58,-165); g.add(e);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(22.4,32,20), new THREE.MeshBasicMaterial({color:'#6db7ff', transparent:true, opacity:.28, side:THREE.BackSide, fog:false, toneMapped:false, depthWrite:false})); halo.position.copy(e.position); g.add(halo);
  moonSolids.push(...solids.splice(keep));
}
// ---- the rocket stands on both worlds once the Stock exchange is open
const rocket = new THREE.Group(), rocketShip = new THREE.Group(), seaShip = new THREE.Group(), launch = new THREE.Group(); scene.add(rocket, launch); rocket.add(rocketShip, seaShip); seaShip.visible = false;   // a submarine in the Deep Sea, a rocket everywhere else rocket.visible = launch.visible = false;
{
  cyl(launch,3.4,3.7,.3,'#39424e',PADX,.1,PADZ,24); cyl(launch,3,3,.08,'#ffc21a',PADX,.27,PADZ,24); cyl(launch,2.6,2.6,.1,'#4b5a6b',PADX,.29,PADZ,24);
  box(launch,.5,9,.5,'#c9482f',PADX-3,4.5,PADZ-1.4); for (const y of [2.5,5,7.5]) box(launch,1.8,.2,.3,'#c9482f',PADX-2.1,y,PADZ-1.4);
  rocket.position.set(PADX,0,PADZ); const w = mat('#f3f6f9',{roughness:.3,metalness:.2}), r = mat('#e8622a',{roughness:.35});
  cyl(rocketShip,1.25,1.1,5,w,0,3.7,0,20); cyl(rocketShip,.75,1.25,1.4,w,0,6.9,0,20); cyl(rocketShip,.02,.75,1.5,r,0,8.35,0,20); cyl(rocketShip,1.28,1.28,.35,r,0,2.6,0,20); cyl(rocketShip,.5,.9,.8,'#30363f',0,.85,0,16);
  const q = cyl(rocketShip,.55,.55,.12,mat('#ffd23f',STEEL),0,5.2,1.2,20); q.rotation.x = 1.571; const v = cyl(rocketShip,.42,.42,.16,mat('#46d8ff',{emissive:'#1e8fc0',emissiveIntensity:.8,roughness:.1}),0,5.2,1.22,20); v.rotation.x = 1.571;
  for (let i = 0; i < 4; i++){ const a = i*1.571+.785, f = box(rocketShip,.16,2,1.3,r,Math.sin(a)*1.55,1.5,Math.cos(a)*1.55,.05); f.rotation.y = a; }
}
let rocketSolid = null;
function showRocket(){
  const on = hasStock(); if (rocket.visible !== on) land.dirty = true; rocket.visible = launch.visible = on;
  if (on && !rocketSolid) rocketSolid = solid(PADX,PADZ,3.4,3.4,8,{wall:1}); if (!on && rocketSolid){ solids.splice(solids.indexOf(rocketSolid),1); rocketSolid = null; }
}

// ---- which world is on screen
const W = () => WORLDS[S.world];
const isOpen = w => w === 'earth' || !!S[w];                      // S.sea and S.moon say what is unlocked
const nextWorld = () => WORLD_IDS.find(w => !isOpen(w));
const otherWorlds = () => WORLD_IDS.filter(w => w !== S.world && isOpen(w));   // unlocked worlds you are not in
const allShops = () => S.moon ? 'all three shops' : 'both shops';
let painted = 'earth';
const LOOK = {                                                   // sky, fog and light of each world
  earth:{fog:0xf3cfa8, sun:0xffe0b0, hemi:0xcfe6ff, low:0xb89a7c},
  sea:{fog:0x0f6283, sun:0xfff6e2, hemi:0xaeeaf2, low:0x4f8a90, near:26, far:128},
  moon:{back:'#05070d', fog:0x2b2e38, sun:0xffffff, hemi:0xb9c8e6, low:0x6d7079}
};
function paintWorld(){
  helmets(); climbWorld(); coinTheme(); if (painted === S.world) return; const lists = {earth:yardSolids, sea:seaSolids, moon:moonSolids}, l = LOOK[S.world];
  for (const s of lists[painted]){ const i = solids.indexOf(s); if (i >= 0) solids.splice(i,1); } solids.push(...lists[S.world]); painted = S.world;
  yard.visible = sky.visible = S.world === 'earth'; moonYard.visible = S.world === 'moon'; seaYard.visible = S.world === 'sea'; seaFloor(S.world === 'sea'); seaShip.visible = S.world === 'sea'; rocketShip.visible = S.world !== 'sea'; land.dirty = true; scene.background = l.back ? new THREE.Color(l.back) : null;
  DRY.set(l.fog); sun.color.set(l.sun); hemi.color.set(l.hemi); hemi.groundColor.set(l.low); ev.wet = ev.gale = 0;
}
function helmets(){ for (const p of [me, ...crew]) { p.bubble.visible = S.world !== 'earth'; p.collar.visible = S.world === 'sea'; } }
const SHOP_KEYS = ['coins','shop','tools','workers','train'];     // what each shop keeps for itself
const freshShop = () => { const n = START(); return Object.fromEntries(SHOP_KEYS.map(k => [k,n[k]])); };
function switchShop(to){                                          // park this shop, bring out another one
  const o = S.parked[to] || freshShop(); S.parked[S.world] = Object.fromEntries(SHOP_KEYS.map(k => [k,S[k]])); delete S.parked[to];
  Object.assign(S, o); S.world = to; resetAll(); shown = S.coins; save(true);
}
const shopAt = w => w === S.world ? S : S.parked[w];              // the crews you left behind keep working
const megaAny = () => S.shop === MAX_TIER || Object.values(S.parked).some(o => o.shop === MAX_TIER);
const heldAt = w => { const o = shopAt(w); return o && o.shop === MAX_TIER ? o.coins : 0; };
const otherHeld = () => otherWorlds().reduce((a,w) => a + heldAt(w), 0);
const held = () => heldAt(S.world) + otherHeld();                 // coins that count toward Stock
function drawTravel(){                                           // one button for each other world you own
  const to = otherWorlds(); document.body.classList.toggle('three', to.length > 1); ['travel','travel2'].forEach((id,i) => { const b = $(id), w = to[i]; b.hidden = !w; if (w){ b.dataset.to = w; b.textContent = `To ${WORLDS[w].name}`; } });
}

// ---- buying a world and flying there
function buyWorld(w){
  if (isOpen(w) || w !== nextWorld() || S.stock < WORLDS[w].unlock) return; S.stock -= WORLDS[w].unlock; S[w] = true; S.parked[w] = freshShop(); save(true);
  if (mode === 'menu') closeMenu(); chord([392,523,659,784,1046,1318],.09); travel(w);
}
let trip = null; const UP = CALM ? .5 : 2.3, DOWN = CALM ? .4 : 1.9;
function travel(to){
  if (mode !== 'play' || to === S.world || !WORLDS[to] || !isOpen(to)) return; mode = 'fly'; letGo(); vx = vy = vz = 0; trip = {t:0, over:false, to}; me.g.visible = false; document.body.classList.add('fly');
  if (!CALM){ tone(55,2.2,'sawtooth',.3,3); if (snd.ctx && snd.on) puff(380,2.4,.8,snd.out,0,'lowpass'); }
}
function stepTrip(dt){
  if (!trip) return; const f = $('fade'); trip.t += dt; let t = trip.t, y = 0;
  if (!trip.over){
    y = CALM ? 0 : Math.pow(Math.max(0,t-.5),2)*8; f.style.opacity = Math.max(0, Math.min(1,(t-UP+.5)/.45));
    if (t >= UP){ trip.over = true; trip.t = 0; switchShop(trip.to); me.g.visible = false; }
  } else {
    y = CALM ? 0 : Math.pow(Math.max(0,1-t/(DOWN-.2)),2)*26; f.style.opacity = Math.max(0, 1 - t/.4);
    if (t >= DOWN){ trip = null; y = 0; f.style.opacity = 0; me.g.visible = true; mode = 'play'; yaw = 0; pitch = .42; lastLook = T; document.body.classList.remove('fly'); popup(S.world !== 'earth' && S.shop === 1 && !S.workers && !S.coins ? `Welcome to ${W().the}\nA rusty shop is waiting` : `${W().name} shop`); chord([523,784]); }
  }
  rocket.position.y = y; if (!CALM && (y > .05 || !trip || !trip.over && trip.t > .15)) for (let i = 0; i < 4; i++) spark(PADX+(Math.random()-.5), y+.5, PADZ+(Math.random()-.5), 3, S.world === 'sea' ? '#c9f6ff' : ['#ff7a1a','#ffd23f','#dfe7ee'][i%3], S.world === 'sea' ? {v:2.6,y:1,g:-3,life:1.1} : {v:2.4,y:-7,g:2,life:.7});
}
function tripCamera(dt){
  const tall = innerHeight > innerWidth, y = rocket.position.y; want.set(PADX + 8, 5, PADZ + (tall ? 17 : 13)); from.lerp(want, trip && trip.over && trip.t < .1 ? 1 : 1 - Math.exp(-5*dt)); camAt.lerp(want.clone().set(PADX, 4 + y*.75, PADZ), 1 - Math.exp(-8*dt));
}
// ---- meteor shower: falling rocks, then two tools drop a tier (see events.js)
const meteors = [];
function stepMeteors(dt){
  if (ev.id === 'meteor' && Math.random() < dt*4){ const p = me.g.position; meteors.push({x:p.x+(Math.random()-.5)*34+9, y:24, z:p.z-4+(Math.random()-.5)*26}); }
  for (let i = meteors.length-1; i >= 0; i--){ const m = meteors[i]; m.y -= dt*22; m.x -= dt*8; spark(m.x,m.y,m.z,5,Math.random() < .5 ? '#ff7a1a' : '#ffd23f',{v:.7,g:0,life:.5});
    if (m.y < .3){ spark(m.x,.4,m.z,26,'#ffb45c',{v:5,y:3,life:.7}); if (snd.ctx && snd.on) puff(160,.5,.35,snd.out,0,'lowpass'); meteors.splice(i,1); } }
}
