// Scene, light, helpers, scenery, the welder figure, sparks and sound.
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf3cfa8, 55, 170);
const camera = new THREE.PerspectiveCamera(55, 1, .1, 400);

// ---- sky and light
const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 24, 16), new THREE.ShaderMaterial({
  side:THREE.BackSide, depthWrite:false, fog:false, uniforms:{wet:{value:0}, time:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform float wet,time;void main(){float h=max(p.y,0.);
    vec3 c=mix(vec3(.97,.72,.47),vec3(.36,.68,.86),smoothstep(0.,.3,h));c=mix(c,vec3(.13,.36,.66),smoothstep(.25,1.,h));
    float s=max(dot(normalize(p),normalize(vec3(-.6,.42,.45))),0.);c+=vec3(1.,.75,.4)*(pow(s,420.)*2.+pow(s,9.)*.22);
    if(wet>0.){vec2 q=p.xz/(p.y+.25)*2.2+time*.05;float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*sin(q.x+1.7*sin(q.y*1.3))*cos(q.y+1.3*sin(q.x*.9));q=q*1.9+vec2(3.1,1.7);a*=.5;}
      vec3 g=mix(vec3(.50,.55,.60),vec3(.27,.31,.37),clamp(.5+n*.8,0.,1.));c=mix(c,mix(vec3(.60,.64,.67),g,smoothstep(0.,.25,h)),wet);}
    gl_FragColor=vec4(c,1.);}`
}));
scene.add(sky);
{
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  s.add(sky.clone());
  scene.environment = pm.fromScene(s, .02).texture;
}
const hemi = new THREE.HemisphereLight(0xcfe6ff, 0xb89a7c, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b0, 2.7);
sun.position.set(-36, 40, 27);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left:-34, right:34, top:30, bottom:-30, near:5, far:120});
sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
scene.add(sun);

// ---- helpers
const mats = {}, geos = {};
function mat(color, o = {}){
  const k = color + JSON.stringify(o);
  return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({color, roughness:.65, metalness:.08, envMapIntensity:.6, ...o}));
}
const STEEL = {metalness:.4, roughness:.36, envMapIntensity:1.1};
function boxGeo(w, h, d, r){
  const k = [w,h,d,r].join();
  if (geos[k]) return geos[k];
  if (!r) return geos[k] = new THREE.BoxGeometry(w, h, d);
  const s = new THREE.Shape(), x = w/2 - r, y = h/2 - r;      // chamfered block
  s.moveTo(-x,-y); s.lineTo(x,-y); s.lineTo(x,y); s.lineTo(-x,y); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth:d - 2*r, bevelEnabled:true, bevelThickness:r, bevelSize:r, bevelSegments:2});
  g.translate(0, 0, -(d - 2*r)/2);
  return geos[k] = g;
}
function add(p, geo, m, x, y, z, shadow = true){
  const q = new THREE.Mesh(geo, m.isMaterial ? m : mat(m));
  q.position.set(x, y, z); q.castShadow = shadow; q.receiveShadow = true;
  p.add(q); return q;
}
const box = (p, w, h, d, m, x, y, z, r = 0, sh = true) => add(p, boxGeo(w,h,d,r), m, x, y, z, sh);
function cyl(p, r1, r2, h, m, x, y, z, seg = 18){
  const k = 'c' + [r1,r2,h,seg].join();
  return add(p, geos[k] || (geos[k] = new THREE.CylinderGeometry(r1, r2, h, seg)), m, x, y, z);
}
function drawTex(w, h, fn, rep){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function label(w, h, scale){                                   // floating sign, redraw with .set(fn)
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, transparent:true, depthWrite:false, fog:false, toneMapped:false}));
  s.scale.set(scale, scale*h/w, 1);
  s.set = fn => { const g = c.getContext('2d'); g.clearRect(0,0,w,h); g.textAlign = 'center'; g.lineJoin = 'round'; fn(g, w, h); t.needsUpdate = true; };
  return s;
}
function outlined(g, text, x, y, size, color){
  g.font = `${size}px "Lilita One", system-ui, sans-serif`;
  while (g.measureText(text).width > g.canvas.width - 30) g.font = `${size -= 3}px "Lilita One", system-ui, sans-serif`;
  g.lineWidth = size*.24; g.strokeStyle = '#14202f'; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y);
}

// ---- solid things: {x0,x1,y0,y1,z0,z1}, wall = the camera stays in front of it
const solids = [];
function solid(x, z, w, d, h, o = {}){
  const s = {x0:x-w/2, x1:x+w/2, z0:z-d/2, z1:z+d/2, y0:o.y || 0, y1:(o.y || 0) + h, ...o};
  solids.push(s); return s;
}

// ---- ground and surroundings
let slabMat;
const yard = new THREE.Group(), base = new THREE.Group(), floorG = new THREE.Group(); scene.add(yard, base); base.add(floorG);   // yard is Earth only, base is on both worlds
{
  const speck = (base, n, tones) => (g, w, h) => {
    g.fillStyle = base; g.fillRect(0,0,w,h);
    for (let i = 0; i < n; i++){ g.fillStyle = tones[i % tones.length]; g.globalAlpha = .25; const s = 1 + Math.random()*4; g.fillRect(Math.random()*w, Math.random()*h, s, s); }
    g.globalAlpha = 1;
  };
  const gm = new THREE.MeshStandardMaterial({map:drawTex(256,256,speck('#86a35c',1500,['#6f8d49','#a3bb74','#7b9853']),[50,50]), roughness:1, envMapIntensity:.4});
  const g = new THREE.Mesh(new THREE.PlaneGeometry(400,400), gm); g.rotation.x = -Math.PI/2; g.position.y = -.12; g.receiveShadow = true; yard.add(g);
  const am = new THREE.MeshStandardMaterial({map:drawTex(256,256,speck('#666c75',2200,['#565c66','#7a8089','#5e646d']),[14,12]), roughness:.95, envMapIntensity:.4});
  box(yard, 96, .2, 80, am, 0, -.1, 0, 0, false);
  const slab = slabMat = new THREE.MeshStandardMaterial({roughness:.8, envMapIntensity:.5, map:drawTex(512,512,(c,w,h)=>{
    speck('#c3c0b6',2600,['#aeaba2','#d3d0c6','#b9b5aa'])(c,w,h); c.strokeStyle = '#96938a'; c.lineWidth = 5; c.strokeRect(0,0,w,h);
  },[7,6])});
  floorG.add(box(base, 44, .16, 36, slab, 0, .02, 0, 0, false));
  // hazard border
  const hz = drawTex(128,32,(c,w,h)=>{ c.fillStyle='#ffc21a'; c.fillRect(0,0,w,h); c.fillStyle='#22262d'; for(let i=-1;i<4;i++){ c.beginPath(); c.moveTo(i*64,h); c.lineTo(i*64+32,h); c.lineTo(i*64+64,0); c.lineTo(i*64+32,0); c.fill(); }},[22,1]);
  const hm = new THREE.MeshStandardMaterial({map:hz, roughness:.7});
  floorG.add(box(base, 44, .18, .5, hm, 0, .02, 17.8, 0, false));
  // fence, posts and rails
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(.25,2.4,.25), mat('#4b5a6b'), 90), m4 = new THREE.Matrix4(); let n = 0;
  for (let x = -46; x <= 46; x += 4) for (const z of [-38,38]) post.setMatrixAt(n++, m4.makeTranslation(x,1.2,z));
  for (let z = -34; z <= 34; z += 4) for (const x of [-46,46]) post.setMatrixAt(n++, m4.makeTranslation(x,1.2,z));
  post.count = n; yard.add(post);
  for (const y of [.8,1.5,2.2]){ for (const z of [-38,38]) box(yard,92,.1,.08,'#5d6e80',0,y,z,0,false); for (const x of [-46,46]) box(yard,.08,.1,76,'#5d6e80',x,y,0,0,false); }
  // town behind the fence
  const win = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.7,.3), mat('#ffe3a0',{emissive:'#ffb347',emissiveIntensity:.55}), 260); let wn = 0;
  const tones = ['#c9694a','#d9a066','#7f93a8','#b9836a','#91a39a','#cf8a55'];
  let sd = 7; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
  for (let i = 0; i < 26; i++){
    const a = i/26*Math.PI*2, R = 72 + rnd()*26, x = Math.cos(a)*R*1.1, z = Math.sin(a)*R, w = 10+rnd()*9, h = 7+rnd()*17, d = 9+rnd()*6;
    const b = new THREE.Group(); b.position.set(x,0,z); b.rotation.y = Math.atan2(-x,-z); yard.add(b);
    box(b,w,h,d,tones[i%6],0,h/2,0,0,false); box(b,w+.7,.7,d+.7,'#e9dcc4',0,h,0,0,false);
    if (i%3===0){ cyl(b,.7,.9,6,'#8b5b49',w*.3,h+3,0,10).castShadow = false; }
    b.updateMatrix();
    for (let wx = -w/2+1.8; wx < w/2-1; wx += 3) for (let wy = 2.6; wy < h-1.6; wy += 3.4) if (wn < 260 && rnd() > .25)
      win.setMatrixAt(wn++, m4.makeTranslation(wx,wy,d/2).premultiply(b.matrix));
  }
  win.count = wn; yard.add(win);
  // water tower
  const w = new THREE.Group(); w.position.set(33,0,-29); yard.add(w);
  for (const [x,z] of [[-2,-2],[2,-2],[-2,2],[2,2]]) box(w,.35,9,.35,'#59677a',x,4.5,z);
  cyl(w,3.2,3.2,4.4,'#d8573a',0,11,0,20); cyl(w,.2,3.5,1.8,'#e9dcc4',0,14.1,0,20); cyl(w,3.25,3.25,.4,'#e9dcc4',0,11,0,20);
  solid(33,-29,5,5,9); solid(33,-29,5.4,5.4,4.4,{y:8.8});
  // shipping containers
  for (const [x,y,z,c,r] of [[32,0,-8,'#2f7fb0',0],[32,2.7,-8,'#e2a02c',0],[36,0,8,'#c9482f',0],[-33,0,-24,'#3f9a78',1],[-33,2.7,-24,'#c9482f',1],[-22,0,-28,'#2f7fb0',1]]){
    const k = new THREE.Group(); k.position.set(x,y,z); if (r) k.rotation.y = Math.PI/2; yard.add(k);
    box(k,2.8,2.6,8,c,0,1.3,0,.06);
    for (let i = -3.5; i <= 3.5; i += .7) for (const s of [-1,1]) box(k,.1,2.2,.3,c,s*1.42,1.3,i,0,false);
    for (const s of [-1,1]) box(k,1.2,2.3,.08,mat(c,{roughness:.4}),s*.65,1.3,4.02,0,false);
    solid(x,z,r?8:2.8,r?2.8:8,2.6,{y});
  }
  // delivery truck by the loading end
  const t = new THREE.Group(); t.position.set(27.5,0,18); t.rotation.y = -.35; yard.add(t);
  box(t,3,2.9,6,'#f3efe4',0,2.3,1,.1); box(t,2.9,2.2,2.3,'#e8622a',0,1.9,-3.4,.2); box(t,2.5,1,.1,mat('#8fd0ea',{roughness:.15}),0,2.3,-4.55);
  box(t,2.6,.4,8,'#30363f',0,.75,-.6); for (const z of [-3.2,1.4,3]) for (const s of [-1,1]){ const q = cyl(t,.65,.65,.5,'#22262d',s*1.3,.65,z); q.rotation.z = Math.PI/2; }
  solid(27.5,18,4.5,9,3.6);
  // barrels, pallets, plate stacks
  for (const [x,z,c] of [[28.2,-15,'#2f7fb0'],[29.4,-14.4,'#d8573a'],[28.6,-13.5,'#e2a02c'],[-28.4,12,'#2f7fb0'],[-29.5,12.6,'#3f9a78']]){
    cyl(yard,.55,.55,1.5,c,x,.75,z); for (const y of [.35,1.15]) cyl(yard,.58,.58,.08,'#39424e',x,y,z); solid(x,z,1,1,1.5);
  }
  for (const [x,z] of [[-29.5,-8],[-29.5,-12]]){ box(yard,3,.25,2.4,'#a5793f',x,.12,z); for (let i=0;i<5;i++) box(yard,2.6-i*.08,.13,2-i*.05,mat('#8a98a8',STEEL),x+i*.05,.35+i*.16,z); solid(x,z,3,2.4,1.1); }
}

const yardSolids = solids.slice();

// ---- scrap stack climb: jump to the golden mask for double pay
const CLIMB = [[-32,2,0.9],[-34.6,3.6,1.9],[-37.4,2.4,2.9],[-38.6,-.6,3.9],[-37,-3.4,4.9],[-33.8,-4,5.9],[-31.4,-1.8,6.9],[-34.8,-.4,7.9]];
const climbEarth = new THREE.Group(); base.add(climbEarth);
CLIMB.forEach(([x,z,h],i) => {
  const c = ['#e2a02c','#2f7fb0','#c9482f','#3f9a78'][i%4], last = i === CLIMB.length-1;
  box(climbEarth, 2.1, .5, 2.1, last ? '#ffd23f' : c, x, h-.25, z, .08);
  if (h > 1) cyl(climbEarth,.13,.13,h-.5,'#4b5a6b',x,(h-.5)/2,z,8); else box(climbEarth,1.7,h-.5,1.7,'#4b5a6b',x,(h-.5)/2,z);
  solid(x,z,2.1,2.1,.5,{y:h-.5, climb:true});
});
const TOP = CLIMB[CLIMB.length-1];
const trophy = makeMask('#ffd23f', true); trophy.position.set(TOP[0], TOP[2]+1.2, TOP[1]); trophy.scale.setScalar(1.5); base.add(trophy);
const climbSign = label(512,170,5.4); climbSign.position.set(-32, 3.3, 5); base.add(climbSign);

// ---- the welder
function makeMask(color, gold){
  const g = new THREE.Group(), m = mat(color, gold ? {metalness:.8,roughness:.22,emissive:'#7a4a00',emissiveIntensity:.5} : {roughness:.4});
  box(g,.8,.78,.3,m,0,0,.1,.09); box(g,.14,.5,.5,m,-.37,.08,-.1,.04); box(g,.14,.5,.5,m,.37,.08,-.1,.04);
  box(g,.54,.22,.06,mat('#0f2b22',{roughness:.08,metalness:.4,emissive:'#0b4a34',emissiveIntensity:.6}),0,.1,.27,.02);
  return g;
}
const BUBBLE = new THREE.SphereGeometry(.74,20,14), BUBBLE_M = new THREE.MeshStandardMaterial({color:'#bfe6ff', transparent:true, opacity:.24, roughness:.05, metalness:.1, envMapIntensity:1.6, depthWrite:false});   // space helmet
function makeGuy(o){
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const limb = (x,y,w,h,d,c,end,ec) => { const p = new THREE.Group(); p.position.set(x,y,0); body.add(p); box(p,w,h,d,c,0,-h/2,0,.06); box(p,w+.06,.26,d+(end==='boot'?.16:.06),ec,0,-h+.05,end==='boot'?.05:0,.05); return p; };
  const legL = limb(-.24,.92,.44,.9,.46,o.pants,'boot','#4a2f20'), legR = limb(.24,.92,.44,.9,.46,o.pants,'boot','#4a2f20');
  box(body,1,1,.54,o.shirt,0,1.42,0,.08);
  box(body,.74,1.15,.08,o.apron,0,1.2,.29,.03); box(body,.4,.24,.05,'#7c4a26',0,1.08,.34,.02);
  for (const s of [-1,1]) box(body,.12,.5,.05,o.apron,s*.28,1.72,.28);
  const armL = limb(-.7,1.86,.36,.92,.42,o.shirt,'glove',o.glove), armR = limb(.7,1.86,.36,.92,.42,o.shirt,'glove',o.glove);
  const head = new THREE.Group(); head.position.y = 2.3; body.add(head);
  box(head,.66,.64,.62,o.skin,0,0,0,.1);
  for (const s of [-1,1]) box(head,.09,.13,.03,'#1c2029',s*.15,.05,.315,0,false);
  box(head,.24,.045,.03,'#8c4a35',0,-.14,.315,0,false);
  box(head,.72,.16,.68,o.cap,0,.32,0,.05);
  const mask = new THREE.Group(); mask.position.set(0,.22,0); head.add(mask);
  const mk = makeMask(o.mask); mk.position.set(0,-.2,.32); mask.add(mk); mask.rotation.x = -1.35;
  const bubble = new THREE.Mesh(BUBBLE, BUBBLE_M); bubble.position.set(0,.06,.04); bubble.visible = false; bubble.renderOrder = 1; head.add(bubble);
  const collar = new THREE.Group(); bubble.add(collar); collar.visible = false; { const c = new THREE.Mesh(new THREE.TorusGeometry(.56,.09,8,22), mat('#e6a53c',STEEL)); c.rotation.x = 1.571; c.position.y = -.47; collar.add(c); const v = new THREE.Mesh(new THREE.TorusGeometry(.42,.06,8,20), mat('#e6a53c',STEEL)); v.position.set(0,0,.6); collar.add(v); }   // brass rings make it a diving helmet
  scene.add(g);
  return {bubble, collar, g, body, legL, legR, armL, armR, head, mask, ph:0, down:0};
}
function animGuy(p, speed, dt, air, welding){
  p.ph += dt*speed*1.55;
  const k = Math.min(speed/5,1), s = Math.sin(p.ph)*.95*k, e = 1 - Math.exp(-14*dt), L = (o,v) => o.rotation.x += (v - o.rotation.x)*e;
  if (air){ L(p.legL,.5); L(p.legR,-.35); L(p.armL,-2.5); L(p.armR,-2.5); }
  else { L(p.legL,s); L(p.legR,-s); L(p.armL,welding ? -1.05 : -s*.9); L(p.armR,welding ? -1.2 : s*.9); }
  p.body.position.y = air ? 0 : Math.abs(Math.cos(p.ph))*.07*k; p.body.rotation.x = k*.09 + (welding ? .14 : 0);
  p.mask.rotation.x += ((welding ? 0 : -1.35) - p.mask.rotation.x)*(1 - Math.exp(-9*dt));
}

// ---- sparks
const NP = 700, sp = {pos:new Float32Array(NP*3).fill(-999), col:new Float32Array(NP*3), base:new Float32Array(NP*3), vel:new Float32Array(NP*3), life:new Float32Array(NP), max:new Float32Array(NP), g:new Float32Array(NP), i:0};
const spGeo = new THREE.BufferGeometry();
spGeo.setAttribute('position', new THREE.BufferAttribute(sp.pos,3)); spGeo.setAttribute('color', new THREE.BufferAttribute(sp.col,3));
const spDot = drawTex(32,32,(g)=>{ const r = g.createRadialGradient(16,16,0,16,16,16); r.addColorStop(0,'#fff'); r.addColorStop(.35,'#fffc'); r.addColorStop(1,'#fff0'); g.fillStyle = r; g.fillRect(0,0,32,32); });
const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({size:.24, map:spDot, vertexColors:true, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false, toneMapped:false}));
sparks.frustumCulled = false; scene.add(sparks);
const SPC = new THREE.Color();
function spark(x, y, z, n, color, o = {}){
  const v = o.v ?? 4; SPC.set(color);
  for (let k = 0; k < n; k++){
    const i = sp.i = (sp.i+1) % NP, j = i*3, a = Math.random()*6.283, u = Math.random()*v;
    sp.pos[j] = x; sp.pos[j+1] = y; sp.pos[j+2] = z;
    sp.vel[j] = Math.cos(a)*u + (o.x||0); sp.vel[j+1] = Math.random()*v*.9 + (o.y||0); sp.vel[j+2] = Math.sin(a)*u + (o.z||0);
    const w = 1 + Math.random()*.8; sp.base[j] = SPC.r*w; sp.base[j+1] = SPC.g*w; sp.base[j+2] = SPC.b*w;
    sp.max[i] = sp.life[i] = (o.life||.6)*(.5+Math.random()); sp.g[i] = o.g ?? 11;
  }
}
function stepSparks(dt){
  for (let i = 0; i < NP; i++){
    if (sp.life[i] <= 0) continue;
    const j = i*3; sp.life[i] -= dt;
    if (sp.life[i] <= 0){ sp.pos[j+1] = -999; continue; }
    sp.vel[j+1] -= sp.g[i]*dt;
    for (let c = 0; c < 3; c++) sp.pos[j+c] += sp.vel[j+c]*dt;
    if (sp.pos[j+1] < .14 && sp.g[i] > 0){ sp.pos[j+1] = .14; sp.vel[j+1] *= -.4; sp.vel[j] *= .6; sp.vel[j+2] *= .6; }
    const f = sp.life[i]/sp.max[i]; for (let c = 0; c < 3; c++) sp.col[j+c] = sp.base[j+c]*f;
  }
  spGeo.attributes.position.needsUpdate = spGeo.attributes.color.needsUpdate = true;
}
const flash = [0,1].map(() => { const l = new THREE.PointLight(0x9fd4ff, 0, 14, 1.8); scene.add(l); return l; });

