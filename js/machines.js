// Jobs on the benches, the benches themselves, tool stands and shop buildings.
const RAW = mat('#7f6a5c',{metalness:.35,roughness:.7});
const SEAM = mat('#ffb45c',{emissive:'#ff7a1a',emissiveIntensity:2.2}), COOL = mat('#5e7fae',{metalness:.7,roughness:.3});
const tierMat = t => mat(TIER_COLOR[t], t < 3 ? {roughness:.85} : t === 3 ? {metalness:.4,roughness:.5} : t === 7 ? {metalness:.7,roughness:.22,envMapIntensity:1.3} : {roughness:.3,metalness:.25});

// ---- job models. b = block, c = round bar, s = weld seam. Bench top is y 0.
const MODELS = {
  'Garden gate':['#3f9a78',m=>{ for (const x of [-1,-.5,0,.5,1]) m.b(.12,1.5,.12,x,.8,0); m.b(2.3,.14,.14,0,.3,0); m.b(2.3,.14,.14,0,1.3,0); for (const x of [-1,-.5,0,.5,1]) m.s(.2,.08,.18,x,1.3,0); }],
  'Bike frame':['#e0425e',m=>{ m.c(.07,1.3,-.1,1.05,0,0,0,1.5); m.c(.07,1.25,.25,.62,0,0,0,-.75); m.c(.07,1,-.45,.65,0,0,0,.3); m.c(.06,1,-.75,.3,0,0,0,1.45); m.c(.06,1,-.85,.65,0,0,0,-.75); m.c(.42,.08,-1.2,.42,0,1.57); m.c(.42,.08,1.05,.42,0,1.57); m.c(.06,.95,.8,.8,0,0,0,.4); m.s(.2,.2,.2,-.25,.22,0); m.s(.2,.2,.2,.6,1.08,0); m.s(.2,.2,.2,-.6,1.02,0); }],
  'Bar stool':['#ffd23f',m=>{ m.c(.55,.14,0,1.45,0); for (const [x,z] of [[-.4,-.35],[.4,-.35],[-.4,.35],[.4,.35]]){ m.c(.06,1.4,x,.7,z); m.s(.17,.1,.17,x,1.36,z); } m.b(.86,.08,.08,0,.5,.35); m.b(.86,.08,.08,0,.5,-.35); m.s(.1,.1,.1,.4,.5,.36); m.s(.1,.1,.1,-.4,.5,.36); }],
  'Barbecue':['#c9482f',m=>{ m.b(1.9,.6,.9,0,.95,0); m.c(.45,1.88,0,1.3,0,0,1.57); for (const x of [-.8,.8]) for (const z of [-.35,.35]) m.b(.1,.7,.1,x,.35,z); m.b(.7,.08,.8,1.3,1.1,0); m.c(.05,1.1,0,1.45,.45,0,1.57); m.s(1.92,.06,.06,0,1.24,.46); m.s(.06,.6,.06,.96,.95,.46); m.s(.06,.6,.06,-.96,.95,.46); }],
  'Stair rail':['#2f9fd0',m=>{ for (let i=0;i<4;i++){ m.b(.65,.12,.8,-.95+i*.62,.1+i*.3,0); m.c(.05,1,-.95+i*.62,.6+i*.3,.34); m.s(.14,.1,.14,-.95+i*.62,.17+i*.3,.34); } m.c(.07,2.4,0,1.55,.34,0,0,-1.12); }],
  'Fire pit':['#8a4b32',m=>{ m.c(.95,.55,0,.75,0); m.c(1.1,.12,0,1.05,0); for (let i=0;i<4;i++){ const a=i*1.571+.785; m.b(.16,.6,.16,Math.cos(a)*.75,.3,Math.sin(a)*.6); m.s(.2,.1,.2,Math.cos(a)*.78,.5,Math.sin(a)*.62); } m.s(1.1,.05,.05,0,.98,.97); }],
  'Go-kart frame':['#e8622a',m=>{ for (const z of [-.5,.5]) m.c(.08,2.3,0,.4,z,0,1.57); for (const x of [-1,-.2,.6,1.05]){ m.c(.07,1,x,.4,0,1.57); m.s(.18,.18,.12,x,.4,.5); m.s(.18,.18,.12,x,.4,-.5); } for (const x of [-.85,.85]) for (const z of [-.72,.72]) m.c(.32,.22,x,.32,z,1.57); m.b(.6,.75,.6,-.35,.85,0); m.c(.25,.06,.4,1,0,0,.9); }],
  'Water tank':['#2f7fb0',m=>{ m.c(.62,1.9,0,.95,0,0,1.57); for (const x of [-.6,.6]) m.b(.2,.5,1,x,.25,0); m.c(.2,.3,0,1.6,0); m.s(.08,.1,1.3,-.6,.5,0); m.s(.08,.1,1.3,.6,.5,0); m.s(.45,.07,.45,0,1.55,0); }],
  'Trailer':['#46c07a',m=>{ m.b(2,.12,1.1,-.15,.6,0); for (const z of [-.52,.52]) m.b(2,.4,.07,-.15,.86,z); m.b(.07,.4,1.1,-1.12,.86,0); m.b(.9,.12,.14,1.25,.55,0); for (const z of [-.66,.66]) m.c(.36,.2,-.3,.38,z,1.57); m.s(1.98,.06,.05,-.15,.68,.57); m.s(.2,.1,.2,.86,.6,0); m.s(.06,.4,.06,-1.12,.86,.56); }],
  'Digger bucket':['#ffc21a',m=>{ m.b(1.8,.16,1.1,0,.2,.1); m.b(1.8,1.1,.16,0,.7,-.45); m.b(.14,1,1,-.88,.65,0); m.b(.14,1,1,.88,.65,0); for (const x of [-.7,-.35,0,.35,.7]) { m.b(.18,.14,.4,x,.2,.8); m.s(.2,.08,.08,x,.28,.62); } m.b(.9,.3,.3,0,1.3,-.5); m.s(1.7,.08,.08,0,.3,-.34); }],
  'Truck chassis':['#e0425e',m=>{ for (const z of [-.42,.42]) m.b(2.7,.2,.16,0,.5,z); for (const x of [-1.1,-.4,.3,1.05]){ m.b(.16,.18,.8,x,.5,0); m.s(.24,.06,.1,x,.63,.42); m.s(.24,.06,.1,x,.63,-.42); } for (const x of [-1,-.5,.95]) for (const z of [-.65,.65]) m.c(.36,.24,x,.36,z,1.57); m.b(.7,.8,.95,1.05,1.05,0); }],
  'Bridge beam':['#2f9fd0',m=>{ for (const y of [.12,1.25]) m.b(2.7,.16,.6,0,y,0); for (let i=0;i<5;i++){ m.b(.12,1.25,.3,-1.1+i*.55,.68,0,0,0,(i%2?1:-1)*.42); m.s(.2,.09,.35,-1.1+i*.55+(i%2?-.25:.25),1.15,0); m.s(.2,.09,.35,-1.1+i*.55-(i%2?-.25:.25),.23,0); } }],
  'Ship propeller':['#ffb03a',m=>{ m.c(.36,.7,0,1.15,0,1.57); for (let i=0;i<4;i++){ const a=i*1.571+.4; m.b(.55,1,.12,Math.cos(a)*.75,1.15+Math.sin(a)*.75,0,0,.45,a-1.571); m.s(.3,.12,.3,Math.cos(a)*.34,1.15+Math.sin(a)*.34,.1); } m.b(1,.2,.9,0,.1,0); }],
  'Rocket engine':['#e6ebf0',m=>{ m.k(.35,.85,1,0,.55,0); m.c(.42,.6,0,1.3,0); m.c(.6,.18,0,1.68,0); for (let i=0;i<4;i++){ const a=i*1.571+.785; m.c(.07,1,Math.cos(a)*.6,1.15,Math.sin(a)*.6); m.s(.18,.1,.18,Math.cos(a)*.6,1.6,Math.sin(a)*.6); } m.s(.8,.08,.8,0,1.03,0); m.c(.2,.4,.62,1.4,0); }],
  'Robot':['#9a6be0',m=>{ m.b(.9,.9,.6,0,1.05,0); m.b(.6,.45,.5,0,1.8,0); for (const s of [-1,1]){ m.b(.26,.8,.3,s*.65,1.05,0); m.b(.32,.6,.36,s*.26,.3,0); m.s(.12,.3,.32,s*.5,1.35,0); m.s(.3,.08,.38,s*.26,.62,0); m.s(.12,.12,.06,s*.14,1.84,.26); } m.c(.04,.4,0,2.2,0); }]
};
Object.assign(MODELS, {                                          // Moon shop jobs
  'Lander leg':['#e0a93a',m=>{ m.c(.6,.14,0,.1,0); m.c(.1,1.5,0,.85,0); m.c(.07,1.3,-.5,1.05,0,0,-.75); m.c(.07,1.3,.5,1.05,0,0,.75); m.b(1.5,.16,.4,0,1.6,0); m.s(.24,.12,.24,0,.24,0); m.s(.24,.1,.24,0,1.5,0); m.s(.16,.1,.2,-.85,1.5,0); m.s(.16,.1,.2,.85,1.5,0); }],
  'Moon lamp':['#46c07a',m=>{ m.c(.5,.12,0,.08,0); m.c(.07,1.4,0,.8,0); m.b(1.2,.1,.1,0,1.5,0); for (const x of [-.5,.5]){ m.k(.12,.32,.35,x,1.3,0); m.s(.14,.09,.14,x,1.48,0); } m.s(.2,.1,.2,0,.18,0); m.s(.16,.12,.16,0,1.5,0); }],
  'Oxygen tank':['#2f9fd0',m=>{ for (const x of [-.55,.55]){ m.c(.42,1.2,x,.8,0); m.c(.14,.3,x,1.55,0); m.s(.86,.07,.1,x,1.38,.36); m.s(.2,.08,.2,x,1.42,0); } m.b(1.9,.14,.9,0,.12,0); m.b(.3,.3,.2,0,.9,0); m.s(.12,.3,.1,-.14,.9,.12); }],
  'Tool sled':['#e8622a',m=>{ for (const z of [-.5,.5]){ m.b(2.4,.1,.16,0,.1,z); m.b(.1,.4,.1,-.7,.32,z); m.b(.1,.4,.1,.7,.32,z); m.s(.2,.08,.2,-.7,.5,z); m.s(.2,.08,.2,.7,.5,z); } m.b(2,.12,1.2,0,.56,0); m.b(.8,.5,.8,-.4,.88,0); m.c(.07,.9,1.05,.95,0,0,-.3); }],
  'Solar panel':['#2f5fc0',m=>{ for (const x of [-.72,0,.72]) m.b(.66,.08,1.2,x,1.15,0,.5); m.b(2.3,.1,.12,0,1.05,0); m.c(.09,1,0,.55,0); m.c(.45,.1,0,.06,0); m.s(.08,.12,1,-.36,1.2,0); m.s(.08,.12,1,.36,1.2,0); m.s(.2,.1,.2,0,.98,0); }],
  'Radio dish':['#dfe7ee',m=>{ m.k(.95,.2,.4,0,1.4,0); m.c(.1,.8,0,.75,0); m.b(1,.14,.8,0,.1,0); m.c(.04,.7,0,1.9,0); m.b(.16,.16,.16,0,2.25,0); m.s(.26,.1,.26,0,1.18,0); m.s(.26,.1,.26,0,.2,0); m.s(.1,.1,.1,0,1.62,0); }],
  'Moon rover':['#ffd23f',m=>{ m.b(2.1,.2,.8,0,.62,0); for (const x of [-.8,0,.8]) for (const z of [-.62,.62]){ m.c(.3,.24,x,.32,z,1.57); m.s(.12,.1,.12,x,.55,z*.72); } m.b(.5,.5,.7,-.5,.95,0); m.c(.04,.9,.7,1.15,0); m.k(.34,.06,.16,.7,1.65,0); m.s(.14,.1,.14,.7,.75,0); }],
  'Air lock':['#9aa8b6',m=>{ m.c(.95,.35,0,1,0,1.57); m.c(.66,.44,0,1,0,1.57); m.b(2.1,.16,.8,0,.08,0); m.b(.6,.1,.1,0,1,.3); m.b(.1,.6,.1,0,1,.3); for (let i=0;i<6;i++){ const a=i*1.047; m.s(.16,.16,.08,Math.cos(a)*.8,1+Math.sin(a)*.8,.2); } }],
  'Moon drill':['#e0425e',m=>{ m.k(.34,.02,.9,-.95,.75,0,0); m.b(1.2,.75,.8,.1,.85,0); m.c(.25,.5,-.6,1.2,0); for (const z of [-.45,.45]){ m.b(1.5,.3,.26,.15,.2,z); m.s(1,.07,.1,.15,.44,z); } m.b(.4,.5,.5,.8,1.3,0); m.s(.1,.4,.6,-.52,.8,0); }],
  'Satellite':['#ffb03a',m=>{ m.b(.7,.8,.7,0,.9,0); for (const s of [-1,1]){ m.b(.9,.06,.7,s*.95,.9,0); m.s(.12,.12,.4,s*.42,.9,0); m.s(.06,.1,.7,s*.95,.93,0); } m.k(.4,.08,.22,0,1.48,0); m.b(.5,.4,.5,0,.25,0); m.s(.6,.08,.08,0,.5,.32); }],
  'Lander':['#e0a93a',m=>{ m.c(.75,.6,0,.85,0); m.k(.4,.6,.6,0,1.45,0); for (let i=0;i<4;i++){ const a=i*1.571+.785,x=Math.cos(a),z=Math.sin(a); m.c(.06,1,x*.85,.5,z*.65,0,x*.3); m.c(.2,.08,x*1,.05,z*.7); m.s(.18,.12,.18,x*.75,.9,z*.6); } m.k(.2,.35,.3,0,.4,0); m.s(.8,.07,.8,0,1.16,0); }],
  'Dome frame':['#46d8ff',m=>{ for (let i=0;i<4;i++){ const a=i*.785; for (let j=0;j<7;j++){ const t=(j+.5)/7*3.14159,r=1.05; m.b(.48,.09,.09,Math.cos(t)*r*Math.cos(a),.1+Math.sin(t)*r*1.2,Math.cos(t)*r*Math.sin(a)*.7,0,-a,t+1.571); } } m.c(1.1,.1,0,.05,0); m.s(.3,.12,.3,0,1.36,0); for (let i=0;i<6;i++){ const a=i*1.047; m.s(.16,.14,.16,Math.cos(a)*1.02,.2,Math.sin(a)*.72); } }],
  'Station ring':['#e6ebf0',m=>{ for (let i=0;i<10;i++){ const a=i*.6283; m.b(.62,.34,.5,Math.cos(a)*.95,1.2+Math.sin(a)*.95,0,0,0,a+1.571); if (i%2) m.s(.12,.4,.54,Math.cos(a+.314)*.95,1.2+Math.sin(a+.314)*.95,0); } m.c(.28,.7,0,1.2,0,1.57); m.b(1.7,.08,.08,0,1.2,0); m.b(.08,1.7,.08,0,1.2,0); m.s(.2,.2,.1,0,1.2,.34); m.b(1,.14,.7,0,.07,0); }]
});
const jobPool = {};
function makeJob(name){
  const kept = jobPool[name] && jobPool[name].pop(); if (kept) return kept;
  const [color, build] = MODELS[name], g = new THREE.Group(), parts = [], seams = [];
  const put = (q,rx=0,ry=0,rz=0) => { q.rotation.set(rx,ry,rz); q.userData.home = q.position.clone(); parts.push(q); };
  build({
    b:(w,h,d,x,y,z,rx,ry,rz)=>put(box(g,w,h,d,RAW,x,y,z,Math.min(w,h,d)*.2),rx,ry,rz),
    c:(r,h,x,y,z,rx,rz,rz2)=>put(cyl(g,r,r,h,RAW,x,y,z,16),rx,0,rz2 ?? rz),
    k:(a,b,h,x,y,z)=>put(cyl(g,a,b,h,RAW,x,y,z,18)),
    s:(w,h,d,x,y,z)=>{ const q = box(g,w,h,d,SEAM,x,y,z,0,false); seams.push(q); }
  });
  return {name, g, parts, seams, paint:mat(color,{roughness:.3,metalness:.25})};
}
function poseJob(m, step, p){                                // show how far the work has come
  const apart = step === 0 ? .5 : step === 1 ? .5*(1-p) : 0;
  m.parts.forEach((q,i) => {
    const h = q.userData.home; q.position.set(h.x*(1+apart), h.y*(1+apart*.35), h.z*(1+apart));
    q.material = step > 3 || (step === 3 && p >= (i+1)/m.parts.length) ? skin(m.paint) : skin(RAW);
  });
  m.seams.forEach((q,i) => { q.visible = step > 2 || (step === 2 && p >= (i+.5)/m.seams.length); q.material = step > 2 ? skin(COOL) : SEAM; });
}
function freeJob(m){ scene.remove(m.g); (jobPool[m.name] = jobPool[m.name] || []).push(m); }

// ---- a workbench with its tool cart
const TOP_Y = 1.02;
function buildBench(g, x, z, n){
  box(g,3.4,.2,1.7,mat('#8a98a8',STEEL),x,.92,z,.04); for (const a of [-1.45,1.45]) for (const b of [-.62,.62]) box(g,.2,.84,.2,'#39424e',x+a,.44,z+b);
  box(g,3.1,.12,1.4,'#39424e',x,.3,z); box(g,3.42,.12,.1,'#ffc21a',x,.9,z+.86);
  box(g,.8,.9,1.1,['#c9482f','#2f7fb0','#3f9a78'][n%3],x-2.35,.6,z-.2,.06); box(g,.86,.08,1.16,'#22262d',x-2.35,1.07,z-.2);
  const tips = TOOL_IDS.map((k,i) => cyl(g,.09,.09,.42,RAW,x-2.35+(i%2?.2:-.2),1.3,z-.45+(i>1?.5:0),10));
  cyl(g,.26,.26,1.5,'#3f9a78',x+2.2,.85,z-.5); cyl(g,.1,.24,.26,mat('#cfd7df',STEEL),x+2.2,1.72,z-.5);
  return {tips, solids:[solid(x,z,3.4,1.7,TOP_Y), solid(x-2.35,z-.2,.8,1.1,1.1), solid(x+2.2,z-.5,.5,.5,1.8)]};
}
// ---- big tool on a stand, one per tool
function buildTool(g, id, t){
  const m = tierMat(t), k = mat('#22262d'), s = mat('#cfd7df',STEEL);
  if (id==='welder'){ box(g,.95,.95,.7,m,0,.5,0,.1); box(g,.5,.24,.06,mat('#8fe3b5',{emissive:'#2fae72',emissiveIntensity:.9}),0,.66,.36); for (const x of [-.22,.22]) cyl(g,.09,.09,.1,k,x,.3,.38).rotation.x = Math.PI/2; const h = cyl(g,.07,.12,.8,s,.72,.75,.1); h.rotation.z = -.5; box(g,.6,.1,.12,k,0,1.08,0,.03); }
  if (id==='grinder'){ const b = cyl(g,.22,.26,1.1,m,-.1,.7,0); b.rotation.z = 1.2; const d = cyl(g,.5,.5,.09,s,.55,.75,.1,22); d.rotation.x = 1.3; cyl(g,.12,.12,.2,k,.55,.8,0).rotation.x = 1.3; const h = cyl(g,.07,.07,.6,k,.2,1.15,0); h.rotation.x = .2; }
  if (id==='cutter'){ box(g,.3,.75,.34,m,-.2,.45,0,.08).rotation.z = .25; const n = box(g,.95,.28,.3,m,.2,.9,0,.08); n.rotation.z = -.12; cyl(g,.06,.13,.4,s,.78,.72,0).rotation.z = .5; cyl(g,.02,.07,.3,mat('#46d8ff',{emissive:'#46d8ff',emissiveIntensity:3}),.9,.48,0,8).rotation.z = Math.PI+.4; }
  if (id==='clamps'){ box(g,.2,1.25,.24,m,-.45,.7,0,.05); box(g,1,.2,.24,m,0,1.25,0,.05); box(g,.8,.2,.24,m,-.1,.16,0,.05); cyl(g,.07,.07,.7,s,.35,.95,0); cyl(g,.18,.18,.08,k,.35,.58,0); box(g,.5,.07,.07,k,.35,1.45,0); cyl(g,.06,.06,.35,s,.35,1.35,0); }
}

// ---- robot arm that reaches over the belt
function robotArm(g, x, z, color, tip){
  box(g,1.9,.5,1.9,'#39424e',x,.33,z,.08); cyl(g,.62,.75,.9,color,x,.98,z);
  const a = new THREE.Group(); a.position.set(x,1.5,z); g.add(a);
  const j = cyl(a,.42,.42,.9,'#22262d',0,0,0); j.rotation.z = Math.PI/2; box(a,.46,1.6,.46,color,0,.8,0,.08);
  const e = new THREE.Group(); e.position.y = 1.6; a.add(e);
  const k = cyl(e,.34,.34,.72,'#22262d',0,0,0); k.rotation.z = Math.PI/2; box(e,.34,1.5,.34,color,0,.75,0,.06);
  cyl(e,.1,.17,.5,mat('#cfd7df',STEEL),0,1.75,0); cyl(e,.06,.08,.22,mat(tip,{emissive:tip,emissiveIntensity:1.2}),0,2.05,0,10);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x+.5,.6,z-.7),new THREE.Vector3(x+.8,2.2,z-1),new THREE.Vector3(x+.4,3,z)]),12,.06,6), mat('#1c2029')); g.add(hose);
  let k0 = 0;
  return (act, dt, t) => { k0 += ((act > 0 ? 1 : 0) - k0)*(1-Math.exp(-12*dt)); a.rotation.x = .02 + .33*k0; e.rotation.x = 1.75 + .41*k0; a.rotation.y = act > 0 ? Math.sin(t*13)*.13 : a.rotation.y*.9; };
}

// ---- the building, by shop tier
function shed(g, z, wood, plank, post, roof){
  const {w,h,back,front} = z, x0 = w/2, d = front-back, mid = (front+back)/2;
  box(g,w,h,.3,wood,0,h/2,back); for (let x = -x0+1; x <= x0-1; x += 2) box(g,.1,h,.36,plank,x,h/2,back,0,false);
  for (const s of [-1,1]){ box(g,.3,h,d,wood,s*x0,h/2,mid); box(g,.4,h+.4,.4,post,s*x0,h/2+.2,front); }
  const r = box(g,w+1,.25,d+1.4,mat(roof),0,h+.35,mid); r.rotation.x = .07;
  return {solids:[solid(0,back,w,.5,h+.3,{wall:1}),solid(-x0,mid,.5,d,h+.3,{wall:1}),solid(x0,mid,.5,d,h+.3,{wall:1})]};
}
const builders = {
  garage:(g,z) => shed(g,z,'#b0623c','#8f4b2c','#5d3a26','#9a5a3c'),
  garage2:(g,z) => shed(g,z,'#e2bb84','#c79c64','#7a5a38','#8a98a8'),
  moonhut:(g,z) => shed(g,z,'#aeb6c0','#8b95a1','#5d6e80','#7c8794'),
  moonhut2:(g,z) => shed(g,z,'#e6ebf0','#c3ccd6','#e8622a','#46a7d8'),
  walls(g, z, pal = ['#c8603f','#e27d55','#b95537'], trim = '#fff1d6', pane = ['#a9e0f2','#ffcf87',.35]){              // each tier is wider, taller and deeper, with more rows of windows
    const {w,h,back,front} = z, x0 = w/2, d = front-back, mid = (front+back)/2, out = [];
    const corr = drawTex(64,64,(c)=>{ const r = c.createLinearGradient(0,0,64,0); pal.forEach((p,i) => r.addColorStop(i/2,p)); c.fillStyle = r; c.fillRect(0,0,64,64); },[Math.round(w),1]);
    const m = new THREE.MeshStandardMaterial({map:corr,roughness:.6}), side = m.clone(); side.map = corr.clone(); side.map.repeat.set(Math.round(d),1);
    box(g,w,h,.3,m,0,h/2,back); out.push(solid(0,back,w,.4,h+.32,{wall:1}));
    box(g,.7,h+1,.7,'#39424e',-x0,(h+1)/2,back);                  // the left side stays open, it is the way to the scrap climb
    for (const s of [1]){ box(g,.3,h,d,side,s*x0,h/2,mid); out.push(solid(s*x0,mid,.4,d,h+.32,{wall:1})); box(g,.5,.35,d+.4,trim,s*x0,h+.15,mid); box(g,.7,h+1,.7,'#39424e',s*x0,(h+1)/2,front); }
    box(g,w+.4,.35,.5,trim,0,h+.15,back);
    const glass = mat(pane[0],{emissive:pane[1],emissiveIntensity:pane[2],roughness:.1});
    for (let y = 3.9; y < h-.9; y += 2.6){
      for (let x = -Math.floor((x0-3)/8)*8; x <= x0-3; x += 8){ box(g,4,1.6,.12,glass,x,y,back+.2,0,false); box(g,4.3,.16,.2,trim,x,y-.9,back+.2); box(g,.12,1.6,.2,trim,x,y,back+.2); }
      if (h > 7) for (const s of [1]) for (let q = back+3.5; q < front-2.5; q += 6){ box(g,.12,1.6,3.2,glass,s*(x0-.2),y,q,0,false); box(g,.2,.16,3.5,trim,s*(x0-.2),y-.9,q); }
    }
    { const k = h > 9 ? 4.4 : 3; box(g,w,.22,k,'#5d6e80',0,h+.4,back+k/2); for (let x = -x0+2; x < x0; x += 4) box(g,.2,.5,k,'#39424e',x,h+.05,back+k/2); }   // roof over the back
    return {solids:out};
  },
  lights(g, z, sign = 'WELD WORKS'){
    const U = 5;                                                 // high enough that the camera behind you never has it in the way
    for (const s of [-1,1]){ box(g,.7,7.4+U,.7,'#39424e',s*21,3.7+U/2,17,.06); }
    box(g,42.6,.5,.7,'#39424e',0,7.4+U,17); box(g,15,2.7,.5,'#1f2b3d',0,9+U,17,.1);
    const t = drawTex(1024,180,(c,w,h)=>{ c.fillStyle='#1f2b3d'; c.fillRect(0,0,w,h); c.textAlign='center'; c.font='150px "Lilita One",system-ui'; c.shadowColor='#ff7a1a'; c.shadowBlur=26; c.fillStyle='#ffd98a'; c.fillText(sign,w/2,142,w-40); });
    for (const s of [1,-1]){ const q = new THREE.Mesh(new THREE.PlaneGeometry(14.4,2.5), new THREE.MeshBasicMaterial({map:t,toneMapped:false})); q.position.set(0,9+U,17+s*.28); if (s<0) q.rotation.y = Math.PI; g.add(q); }
    const bulbs = []; for (let i = 0; i < 14; i++) bulbs.push(box(g,.3,.3,.3,mat(i%2?'#ffd23f':'#ff7a1a',{emissive:i%2?'#ffd23f':'#ff7a1a',emissiveIntensity:2}),-19.5+i*3,7.05+U,17.1,0,false));
    return {step:(dt,t)=>bulbs.forEach((b,i)=>b.visible=(Math.floor(t*2)+i)%3!==0), solids:[solid(-21,17,.7,.7,7+U),solid(21,17,.7,.7,7+U),solid(0,17,15,.5,2.7,{y:7.65+U})]};
  },
  crane(g, size){
    const out = [], up = size.h - 8, inner = g; g = new THREE.Group(); g.position.y = up; inner.add(g);   // the crane rides higher in a taller hall
    for (const z of [-15.5,3.5]){ box(g,42,.6,.5,'#ffc21a',0,8.6,z); for (const x of [-20.4,20.4]){ box(g,.6,8.4+up,.6,'#39424e',x,4.3-up/2,z); out.push(solid(x,z,.6,.6,8.4)); } }
    const b = new THREE.Group(); g.add(b); for (const x of [-.7,.7]) box(b,.4,.8,19.6,'#ffc21a',x,9.3,-6);
    const tr = new THREE.Group(); b.add(tr); box(tr,2.2,.7,1.6,'#e8622a',0,9.9,0,.08); const rope = box(tr,.08,3,.08,'#22262d',0,8,0); box(tr,.6,.5,.6,'#39424e',0,6.5,0,.05); box(tr,3.4,.3,.8,mat('#8a98a8',STEEL),0,6,0); 
    return {solids:out, step:(dt,t)=>{ b.position.x = Math.sin(t*.22)*16; tr.position.z = -6 + Math.sin(t*.37)*6; }};
  },
  mega(g){
    const tops = [];
    for (const x of [-18,-12,12,18]){ cyl(g,1,1.4,15,'#e27d55',x,7.5,-21,16); cyl(g,1.1,1.1,1,'#fff1d6',x,14.6,-21,16); cyl(g,1.24,1.24,.8,'#fff1d6',x,9,-21,16); tops.push(x); }
    return {solids:tops.map(x=>solid(x,-21,2.6,2.6,14)), step:()=>{ if (Math.random()<.4) spark(tops[Math.random()*4|0],15.4,-21,1,'#6a625c',{v:.6,y:2,x:.8,g:-.2,life:2.6}); }};
  },
  arms(g){
    const arms = BAYS.slice(0,8).map(([x,z],i) => robotArm(g, x+1.75, z-1.9, ['#ffc21a','#e8622a','#2f9fd0'][i%3], '#ffb45c'));
    return {solids:BAYS.slice(0,8).map(([x,z])=>solid(x+1.75,z-1.9,1.7,1.6,3)),
      step:(dt,t)=>{ arms.forEach((a,i)=>a(bays[i].busy && bays[i].step===2 ? 1 : 0,dt,t+i)); }};
  },
  tower(g, z, body = '#3f86b8', trim = '#f3efe4'){
    const glass = mat(body,{metalness:.6,roughness:.12,envMapIntensity:1.5}); let y = 0;
    [[17,14,9],[14,11,8],[10.5,9,7]].forEach(([w,h,d])=>{ box(g,w,h,d,glass,0,y+h/2,-29); for (let k = 2; k < h; k += 2.2) box(g,w+.2,.24,d+.2,trim,0,y+k,-29,0,false); box(g,w+.8,.6,d+.8,'#ffd23f',0,y+h,-29); y += h; });
    cyl(g,.12,.3,7,'#f3efe4',0,y+3.5,-29);
    const t = drawTex(1024,220,(c,w,h)=>{ c.fillStyle='#14202f'; c.fillRect(0,0,w,h); c.textAlign='center'; c.font='180px "Lilita One",system-ui'; c.fillStyle='#ffd23f'; c.fillText('MEGA CORP',w/2,172,w-40); });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(15.6,3.4), new THREE.MeshBasicMaterial({map:t,toneMapped:false,fog:false})); q.position.set(0,16.6,-24.3); g.add(q);
    return {solids:[solid(0,-29,17,9,14),solid(0,-29,14,8,11,{y:14}),solid(0,-29,10.5,7,9,{y:25})]};
  },
  moonwalls:(g,z) => builders.walls(g, z, ['#b9c4d0','#eef3f8','#a9b5c2']),
  moonlights:(g,z) => builders.lights(g, z, 'MOON WORKS'),
  moontower:(g,z) => builders.tower(g, z, '#5b4fc4', '#46d8ff'),
  silos(g){                                                      // cargo rockets instead of chimneys
    const xs = [-18,-12,12,18], hot = mat('#46d8ff',{emissive:'#46d8ff',emissiveIntensity:2});
    for (const x of xs){ cyl(g,2,2.2,.6,'#39424e',x,.3,-21,16); cyl(g,1.2,1.2,10,'#eef3f8',x,6.4,-21,18); cyl(g,.05,1.2,3,'#e8622a',x,12.9,-21,18); cyl(g,.5,.9,1,'#30363f',x,1,-21,14); cyl(g,1.24,1.24,.4,hot,x,9.6,-21,18); for (let i = 0; i < 4; i++){ const a = i*1.571, f = box(g,.16,2.4,1.2,'#e8622a',x+Math.sin(a)*1.5,2.2,-21+Math.cos(a)*1.5); f.rotation.y = a; } }
    return {solids:xs.map(x=>solid(x,-21,3,3,14)), step:()=>{ if (Math.random()<.3) spark(xs[Math.random()*4|0],.9,-21,1,'#9fb4c8',{v:1.4,y:.5,g:.4,life:1.4}); }};
  },
  moondragon:(g,z) => builders.dragon(g, z, {st:'#c9c2f0', dk:'#7d6fc9', gold:'#46d8ff', spike:'#46d8ff', hot:mat('#8fe9ff',{emissive:'#2fb8ff',emissiveIntensity:2.2}), fire:['#46d8ff','#e4f9ff']}),
  dragon(g, z, look = {st:'#dfe7ee', dk:'#8fa0b3', gold:'#ffd23f', spike:'#e8622a', hot:SEAM, fire:['#ff7a1a','#ffd23f']}){
    const o = new THREE.Group(); o.position.set(16.5,0,27); o.rotation.y = Math.PI + .55; o.scale.setScalar(1.15); g.add(o);
    cyl(o,3.1,3.5,.8,'#39424e',0,.45,0,8); cyl(o,3.15,3.15,.14,'#ffc21a',0,.86,0,8);
    const st = mat(look.st,{metalness:.3,roughness:.3,envMapIntensity:1.2}), dk = mat(look.dk,{metalness:.3,roughness:.35,envMapIntensity:1.2}), hot = look.hot;
    const pts = [[0,1.6,-3.3,.35],[.7,1.3,-2.6,.5],[.6,1.7,-1.6,.85],[0,2.3,-.6,1.2],[0,2.9,.4,1.3],[0,3.9,1.1,1],[0,5,1.3,.8],[0,6,1.6,.7]];
    pts.forEach(([x,y,z,s],i)=>{ const b = box(o,s*1.15,s*1.1,s*1.15,i%2?st:dk,x,y,z,.08); b.rotation.x = -.3 + i*.1; if (i){ const w = box(o,s*1.2,.08,s*1.2,hot,x,y-s*.5,z,0,false); w.rotation.x = b.rotation.x; } const f = cyl(o,0,.2*s+.06,.7*s,mat(look.spike,STEEL),x,y+s*.75,z-s*.35,4); f.rotation.x = -.5; });
    const head = new THREE.Group(); head.position.set(0,6.7,2.1); o.add(head);
    box(head,1.15,.8,1.1,st,0,0,0,.1); box(head,.85,.36,1.3,dk,0,.05,1,.06); const jaw = box(head,.75,.2,1.2,st,0,-.4,.9,.05);
    for (const s of [-1,1]){ box(head,.2,.2,.08,mat('#ffb000',{emissive:'#ff9500',emissiveIntensity:4}),s*.4,.2,.56,0,false); const h = cyl(head,0,.17,1.2,mat(look.gold,STEEL),s*.42,.75,-.4,8); h.rotation.x = -.7; for (const z of [.7,1.2]) cyl(head,.07,0,.24,'#fff',s*.3,-.2,z,5); }
    const wings = [-1,1].map(s=>{ const w = new THREE.Group(); w.position.set(s*.6,3.7,.1); o.add(w); for (let i=0;i<4;i++){ const f = box(w,.8,.09,2.7-i*.45,i%2?dk:st,s*(.55+i*.8),i*.42,-.5-i*.12,.02); f.rotation.z = s*.45; if (i) { const q = box(w,.07,.12,2.3-i*.4,hot,s*(.15+i*.8),i*.42-.2,-.5,0,false); } } return w; });
    for (const s of [-1,1]) for (const z of [-.8,.9]){ box(o,.5,1.6,.6,dk,s*.95,1.6,z,.07); box(o,.6,.25,.9,look.gold,s*.95,.98,z+.2,.04); }
    const v = new THREE.Vector3();
    return {solids:[solid(16.5,27,6.8,6.8,1), solid(16.5,27,3.2,4.2,6.6,{wall:1})], step:(dt,t)=>{ wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.12+Math.sin(t*1.6)*.12)); jaw.rotation.x = .22+Math.sin(t*2)*.12; head.rotation.y = Math.sin(t*.7)*.3;
      if (t%5 < 1.4){ v.set(0,-.2,1.7); head.localToWorld(v); const a = o.rotation.y+head.rotation.y; spark(v.x,v.y,v.z,6,look.fire[Math.random()*2|0],{v:1.2,x:Math.sin(a)*2.5,z:Math.cos(a)*2.5,y:5,g:3,life:.9}); } }};
  },
};
// an id with @ is rebuilt at every tier, so it grows with the shop
const SHOP_PARTS = {1:['garage@1'], 2:['garage2@2'], 3:['walls@3'], 4:['walls@4','lights'], 5:['walls@5','lights','crane@5'], 6:['walls@6','lights','crane@6','mega','arms'], 7:['walls@7','lights','crane@7','mega','arms','tower']};
const SPACE_PARTS = {1:['spacehut@1'], 2:['spacehut2@2'], 3:['spacewalls@3'], 4:['spacewalls@4','spacelights'], 5:['spacewalls@5','spacelights','crane@5'], 6:['spacewalls@6','spacelights','crane@6','reactors','arms'], 7:['spacewalls@7','spacelights','crane@7','reactors','arms','spacetower']};
const MOON_PARTS = {1:['moonhut@1'], 2:['moonhut2@2'], 3:['moonwalls@3'], 4:['moonwalls@4','moonlights'], 5:['moonwalls@5','moonlights','crane@5'], 6:['moonwalls@6','moonlights','crane@6','silos','arms'], 7:['moonwalls@7','moonlights','crane@7','silos','arms','moontower']};
const PARTS = {earth:SHOP_PARTS, moon:MOON_PARTS, space:SPACE_PARTS};
