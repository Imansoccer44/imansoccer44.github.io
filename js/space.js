// Deep Space: the third shop, on a floating space station. This file holds the station, its jobs and
// its shop buildings. Prices are in WORLDS (data.js), switching between worlds is in moon.js.
const spaceYard = new THREE.Group(), spaceSolids = [], spaceMoves = []; spaceYard.visible = false; spaceYard.far = []; spaceYard.drones = []; scene.add(spaceYard);
const CYAN = '#38e8ff', PINK = '#ff4fd8', LIME = '#7dffb0', HULL = '#cfd9ea', HULL2 = '#273150';
const DEEP = {'#38e8ff':'#00a2e6', '#ff4fd8':'#ff1fae', '#7dffb0':'#1fe070'}, lit = (c, k = 1.8) => mat('#0c1430',{emissive:DEEP[c] || c, emissiveIntensity:k*.85});   // deep colours, so bright parts do not wash out to white
const plates = (base, tones, line, n = 4) => drawTex(512,512,(c,w,h) => {   // metal floor plates with glowing seams
  c.fillStyle = base; c.fillRect(0,0,w,h); const s = w/n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ c.fillStyle = tones[(i*3+j*5)%tones.length]; c.fillRect(i*s+3,j*s+3,s-6,s-6); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(i*s+3,j*s+3,s-6,4); c.fillStyle = 'rgba(0,0,0,.35)'; for (const [a,b] of [[14,14],[s-20,14],[14,s-20],[s-20,s-20]]) c.fillRect(i*s+a,j*s+b,6,6); }
  c.strokeStyle = line; c.lineWidth = 5; c.strokeRect(0,0,w,h); c.globalAlpha = .3; c.lineWidth = 16; c.strokeRect(0,0,w,h); c.globalAlpha = 1;
},[1,1]);
const spaceSlab = new THREE.MeshStandardMaterial({map:plates('#5d6b8c',['#8593b3','#7e8cad','#8d9bbb'],'#8ff3ff'), roughness:.5, metalness:.25, envMapIntensity:.6}); spaceSlab.map.repeat.set(7,6);
const [slabMesh, edgeMesh] = floorG.children, edgePlain = edgeMesh.material;
function spaceFloor(on){ slabMesh.material = on ? spaceSlab : slabMat; edgeMesh.material = on ? lit(CYAN,1.1) : edgePlain; }
{
  const g = spaceYard, keep = solids.length; let sd = 23; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
  const deck = new THREE.MeshStandardMaterial({map:plates('#1c2440',['#36415f','#313b58','#3b4767','#2d3753'],'#2f8fb8'), roughness:.55, metalness:.3, envMapIntensity:.5}); deck.map.repeat.set(12,10);
  // the platform and the hull under it
  const top = new THREE.Mesh(new THREE.PlaneGeometry(96,80), deck); top.rotation.x = -Math.PI/2; top.receiveShadow = true; g.add(top);
  box(g,97,2.4,81,HULL2,0,-1.25,0,0,false); box(g,97.4,.3,81.4,lit(CYAN),0,-.55,0,0,false); box(g,82,4,66,'#1d2542',0,-4.4,0,0,false); box(g,82.4,.3,66.4,lit(PINK,1.4),0,-4.6,0,0,false); box(g,50,5,40,HULL2,0,-8.6,0,0,false);
  for (const x of [-30,30]) for (const z of [-24,24]){ cyl(g,4,5.5,5,'#39456b',x,-8.6,z,16); cyl(g,4.6,3.4,1,lit(CYAN,2.6),x,-11.4,z,16); }
  // edge posts and a see-through force field
  const m4 = new THREE.Matrix4(), post = new THREE.InstancedMesh(new THREE.BoxGeometry(.6,2.6,.6), mat(HULL), 60), cap = new THREE.InstancedMesh(new THREE.BoxGeometry(.42,.5,.42), lit(CYAN,2.4), 60); let n = 0;
  const at = (x,z) => { post.setMatrixAt(n, m4.makeTranslation(x,1.3,z)); cap.setMatrixAt(n++, m4.makeTranslation(x,2.8,z)); };
  for (let i = 0; i <= 8; i++) for (const z of [-39,39]) at(-47+i*11.75,z); for (let i = 1; i < 7; i++) for (const x of [-47,47]) at(x,-39+i*11.143); post.count = cap.count = n; g.add(post,cap);
  const hex = drawTex(128,128,(c,w,h) => { const r = c.createLinearGradient(0,0,0,h); r.addColorStop(0,'rgba(56,232,255,.05)'); r.addColorStop(1,'rgba(56,232,255,.75)'); c.fillStyle = r; c.fillRect(0,0,w,h); c.strokeStyle = 'rgba(200,250,255,.7)'; c.lineWidth = 2; for (const [x,y] of [[32,32],[96,32],[0,86],[64,86],[128,86]]){ c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x+Math.sin(i*1.047)*34,y+Math.cos(i*1.047)*34); c.closePath(); c.stroke(); } },[24,1]);
  const field = new THREE.MeshBasicMaterial({map:hex, transparent:true, opacity:.3, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, fog:false});
  for (const [w,x,z,r] of [[94,0,-39,0],[94,0,39,0],[78,-47,0,1],[78,47,0,1]]){ const q = new THREE.Mesh(new THREE.PlaneGeometry(w,2.6), field); q.position.set(x,1.4,z); if (r) q.rotation.y = Math.PI/2; g.add(q); }
  // lit paths across the deck, dimmer than the pads
  const path = mat('#1f7f9c',{emissive:'#1fb8dc',emissiveIntensity:.55}); for (const [w,d,x,z] of [[94,.3,0,22],[94,.3,0,-34],[.3,56,-43,-6],[.3,56,43,-6]]) box(g,w,.05,d,path,x,.03,z,0,false);
  // living domes with gardens
  const glass = new THREE.MeshStandardMaterial({color:'#9fefff', transparent:true, opacity:.24, roughness:.05, metalness:.2, depthWrite:false});
  for (const [x,z,r] of [[33,-28,5],[-34,-27,5.5],[40,-33,3]]){
    const d = new THREE.Mesh(new THREE.SphereGeometry(r,24,12,0,6.284,0,1.571), glass); d.position.set(x,.8,z); g.add(d); cyl(g,r+.3,r+.6,1,HULL,x,.5,z,24); cyl(g,r+.36,r+.36,.2,lit(LIME),x,.8,z,24); cyl(g,r-.2,r-.2,.1,'#3f9a58',x,1.05,z,24);
    for (let i = 0; i < 7; i++){ const a = i*.9, q = r*(.25+.42*((i*7%5)/5)), h = r*(.22+.05*(i%3)); cyl(g,.1,.14,h,'#7a5a38',x+Math.cos(a)*q,1+h/2,z+Math.sin(a)*q,6); cyl(g,0,r*.17,r*.36,i%2?'#46c07a':'#7dd36a',x+Math.cos(a)*q,1.1+h+r*.12,z+Math.sin(a)*q,7); }
    for (let i = 0; i < 4; i++){ const a = new THREE.Mesh(new THREE.TorusGeometry(r+.04,.09,6,24,Math.PI), mat(HULL)); a.position.set(x,.8,z); a.rotation.y = i*.785; g.add(a); }
    solid(x,z,r*1.8,r*1.8,r*.8,{wall:1});
  }
  // docked shuttle
  { const o = new THREE.Group(); o.position.set(33,0,-9); g.add(o); cyl(o,3.6,3.8,.2,'#39456b',0,.1,0,24); cyl(o,3.3,3.3,.06,lit('#ffc21a',.9),0,.2,0,24); cyl(o,3,3,.08,'#39456b',0,.22,0,24);
    box(o,2.2,1.5,5,HULL,0,1.9,0,.25); box(o,1.7,.9,1.8,mat('#123a5c',{roughness:.12,metalness:.5}),0,2.5,1.5,.2); box(o,6.4,.25,2,'#4a5fae',0,1.6,-1,.08); for (const s of [-1,1]){ box(o,.25,1.5,1.4,PINK,s*3.1,2.2,-1.3,.05); const e = cyl(o,.55,.7,1.7,HULL2,s*1.5,1.7,-2.3,14); e.rotation.x = 1.571; const f = cyl(o,.5,.5,.12,lit(CYAN,3),s*1.5,1.7,-3.2,14); f.rotation.x = 1.571; box(o,.2,1.1,.2,'#8a98b8',s*.8,.7,1.4); } box(o,.2,1.1,.2,'#8a98b8',0,.7,-1.6); solid(33,-9,5.4,5.4,3.2); }
  // holo table with a turning hologram of the station
  { const o = new THREE.Group(); o.position.set(28.5,0,17); g.add(o); cyl(o,1.5,1.9,1,HULL2,0,.5,0,8); cyl(o,1.55,1.55,.14,lit(CYAN),0,1.02,0,8); const h = new THREE.Group(); h.position.y = 3; o.add(h);
    const hm = new THREE.MeshBasicMaterial({color:CYAN, wireframe:true, transparent:true, opacity:.65, toneMapped:false}); h.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.9,1),hm)); const r = new THREE.Mesh(new THREE.TorusGeometry(1.5,.08,6,28),hm); r.rotation.x = 1.3; h.add(r); solid(28.5,17,3.2,3.2,1.1); spaceMoves.push(t => { h.rotation.y = t*.6; h.position.y = 3 + Math.sin(t*1.3)*.12; }); }
  // plasma coils, crates and scanners
  for (const [x,z] of [[37.5,3],[37.5,10],[-41,-9]]){ cyl(g,1,1.3,.8,HULL2,x,.4,z,12); cyl(g,.35,.35,3.4,lit(PINK,2.4),x,2.4,z,12); cyl(g,1,.8,.6,HULL2,x,4.3,z,12); const rs = [0,1,2].map(() => { const q = new THREE.Mesh(new THREE.TorusGeometry(.8,.09,8,22), mat(HULL,{metalness:.5,roughness:.25})); q.rotation.x = 1.571; q.position.set(x,2,z); g.add(q); return q; }); spaceMoves.push(t => rs.forEach((q,i) => q.position.y = 2.4 + Math.sin(t*1.8+i*2.1)*1.2)); solid(x,z,2.2,2.2,4.6); }
  for (const [x,z,s,c] of [[29,-1,1.7,CYAN],[-28.6,9,1.5,LIME],[40.5,24,2.2,PINK],[-44,-14,2,CYAN],[24,33.5,1.8,LIME],[38,24.4,1.6,CYAN]]){ box(g,s,s,s,'#5a688f',x,s/2,z,.12); box(g,s+.04,.12,s+.04,lit(c),x,s*.5,z,0,false); box(g,.12,s+.04,s+.04,'#39456b',x,s/2,z,0,false); solid(x,z,s,s,s); }
  { const o = new THREE.Group(); o.position.set(-24,0,14); g.add(o); cyl(o,.6,.9,.6,HULL2,0,.3,0,10); cyl(o,.14,.14,3,HULL,0,1.8,0,8); const d = new THREE.Group(); d.position.y = 3.6; o.add(d); const q = cyl(d,1.3,.2,.5,HULL,0,.3,0,20); q.rotation.x = .6; cyl(d,.05,.05,1.2,lit(PINK),0,.9,.3,6).rotation.x = .6; spaceMoves.push(t => d.rotation.y = t*.5); solid(-24,14,1.6,1.6,3); }
  // drones carrying crates; you can land on them and ride along (land.js)
  const drones = [0,1,2].map(i => { const o = new THREE.Group(); o.scale.setScalar(1.6); g.add(o); box(o,1,.35,1,HULL,0,0,0,.1); for (const [x,z] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]]){ cyl(o,.42,.42,.08,lit(CYAN,1.6),x,.15,z,12); } box(o,.8,.7,.8,['#ffc21a','#e8622a','#46c07a'][i],0,-.65,0,.08); g.drones.push(o); return o; });
  spaceMoves.push(t => drones.forEach((o,i) => { const a = t*(.08+.015*i)+i*2.1; o.position.set(Math.cos(a)*(23-i*2), 18+i*3+Math.sin(t+i)*.6, Math.sin(a)*(20-i*3)); o.rotation.y = -a; }));
  // the great ring around the station, with its spokes and solar wings
  const far = (m) => { g.add(m); g.far.push(m); return m; };
  { const o = far(new THREE.Group()); o.position.y = -8;
    const litMap = drawTex(512,64,(c,w,h) => { c.fillStyle = '#8c9abc'; c.fillRect(0,0,w,h); c.fillStyle = '#6a789c'; for (let x = 0; x < w; x += 64) c.fillRect(x,0,4,h); c.fillStyle = '#38e8ff'; c.fillRect(0,6,w,3); c.fillRect(0,h-9,w,3); c.fillStyle = '#fff0b8'; for (let x = 14; x < w; x += 16) if ((x*7)%5) c.fillRect(x,24,9,14); },[26,1]);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(92,92,9,96,1,true), new THREE.MeshBasicMaterial({map:litMap, side:THREE.DoubleSide, fog:false})); o.add(band);
    for (const y of [-4.7,4.7]){ const q = new THREE.Mesh(new THREE.TorusGeometry(92,.9,6,96), new THREE.MeshBasicMaterial({color:'#dfe8fa', fog:false})); q.rotation.x = 1.571; q.position.y = y; o.add(q); }
    for (let i = 0; i < 6; i++){ const a = i*1.047, q = new THREE.Mesh(boxGeo(52,1.6,2.4,0), new THREE.MeshBasicMaterial({color:'#5f6d94', fog:false})); q.position.set(Math.cos(a)*66,-3,Math.sin(a)*66); q.rotation.y = -a; o.add(q); }
    spaceMoves.push(t => o.rotation.y = t*.012); }
  const cells = drawTex(256,128,(c,w,h) => { c.fillStyle = '#16307c'; c.fillRect(0,0,w,h); c.fillStyle = '#2b57c9'; for (let x = 0; x < 8; x++) for (let y = 0; y < 4; y++) c.fillRect(x*32+3,y*32+3,26,26); c.fillStyle = 'rgba(190,225,255,.35)'; for (let x = 0; x < 8; x++) for (let y = 0; y < 4; y++) c.fillRect(x*32+3,y*32+3,26,5); },[3,1]);
  const cellM = new THREE.MeshStandardMaterial({map:cells, emissiveMap:cells, emissive:'#ffffff', emissiveIntensity:.35, roughness:.25, metalness:.4, fog:false});
  for (const s of [-1,1]) for (const z of [-22,14]){ const o = far(new THREE.Group()); o.position.set(s*49,-1,z); box(o,8,.7,.7,HULL,s*3,0,0,0,false); for (const k of [-1,1]){ const q = box(o,26,.3,7,cellM,s*18,0,k*4,0,false); q.rotation.x = .28; } box(o,26,.6,.6,HULL,s*18,0,0,0,false); }
  // sky: nebula, stars, a ringed planet and a small moon
  const neb = drawTex(1024,512,(c,w,h) => { c.fillStyle = '#04050f'; c.fillRect(0,0,w,h); const cloud = (x,y,r,col) => { for (const X of [x-w,x,x+w]){ const q = c.createRadialGradient(X,y,0,X,y,r); q.addColorStop(0,col); q.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(X-r,y-r,r*2,r*2); } };
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++){ const x = rnd()*w, y = h*.42 + Math.sin(x/w*6.283*2)*h*.13 + (rnd()-.5)*h*.24; cloud(x,y,30+rnd()*90,['rgba(120,40,190,.16)','rgba(30,90,210,.15)','rgba(210,50,150,.12)','rgba(20,150,180,.12)'][i%4]); } });
  far(new THREE.Mesh(new THREE.SphereGeometry(215,32,20), new THREE.MeshBasicMaterial({map:neb, side:THREE.BackSide, fog:false, toneMapped:false, depthWrite:false}))).renderOrder = -2;
  { const k = 2200, a = new Float32Array(k*3), c = new Float32Array(k*3); for (let i = 0; i < k; i++){ const y = rnd()*2-1, t = rnd()*6.283, r = Math.sqrt(1-y*y), b = .4 + rnd()*.9, u = rnd(); a.set([Math.cos(t)*r*208,y*208,Math.sin(t)*r*208],i*3); c.set([b*(u < .2 ? 1.3 : 1),b,b*(u > .6 ? 1.35 : 1)],i*3); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position',new THREE.BufferAttribute(a,3)); q.setAttribute('color',new THREE.BufferAttribute(c,3)); far(new THREE.Points(q, new THREE.PointsMaterial({size:2.4,sizeAttenuation:false,vertexColors:true,fog:false,toneMapped:false,transparent:true,depthWrite:false}))); }
  const bands = drawTex(64,256,(c,w,h) => { const cs = ['#6a3fb0','#b057c8','#f08fb8','#ffd0a0','#c46ad0','#7a4fd0','#4a68d8','#9a7ae8']; for (let y = 0; y < h; y++){ const k = (Math.sin(y*.09)+Math.sin(y*.23+1)*.5+1.5)/3*(cs.length-1), i = k|0; c.fillStyle = '#'+new THREE.Color(cs[i]).lerp(new THREE.Color(cs[Math.min(7,i+1)]),k-i).getHexString(); c.fillRect(0,y,w,1); } c.globalAlpha = .55; const s = c.createLinearGradient(0,0,w,0); s.addColorStop(.15,'rgba(0,0,0,0)'); s.addColorStop(.5,'#0a0620'); s.addColorStop(.85,'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(0,0,w,h); });
  const p = far(new THREE.Group()); p.position.set(-58,52,-160); p.rotation.set(.35,0,.38); p.add(new THREE.Mesh(new THREE.SphereGeometry(25,36,24), new THREE.MeshBasicMaterial({map:bands, fog:false, toneMapped:false})));
  const rt = drawTex(256,4,(c,w,h) => { for (let x = 0; x < w; x++){ c.fillStyle = `rgba(255,${205+(x*37)%40},${190+(x*13)%60},${(x < 6 || x > 250 ? 0 : .25+.6*Math.abs(Math.sin(x*.11)*Math.cos(x*.043)))})`; c.fillRect(x,0,1,h); } });
  const rg = new THREE.RingGeometry(31,48,72,1), uv = rg.attributes.uv, rp = rg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i,(Math.hypot(rp.getX(i),rp.getY(i))-31)/17,.5);
  const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({map:rt, transparent:true, side:THREE.DoubleSide, fog:false, toneMapped:false, depthWrite:false})); ring.rotation.x = -1.571; p.add(ring);
  const mo = far(new THREE.Mesh(new THREE.SphereGeometry(6,20,14), new THREE.MeshBasicMaterial({color:'#7fc8d8', fog:false, toneMapped:false}))); mo.position.set(70,62,-170);
  spaceSolids.push(...solids.splice(keep));
}
function stepSpace(){ for (const f of spaceMoves) f(T); }

// ---- jobs of the station
Object.assign(MODELS, {
  'Hull patch':['#8fa3c8',m=>{ m.b(2.2,.16,1.3,0,.7,0,.35); m.b(.9,.14,.8,0,.92,.05,.35); for (const x of [-.95,.95]) m.b(.14,.7,.9,x,.35,0); for (const x of [-.4,.4]) m.s(.1,.1,.8,x,.98,.05); m.s(.9,.1,.1,0,.84,.42); m.s(.9,.1,.1,0,1.1,-.34); }],
  'Signal beacon':['#ff4fd8',m=>{ m.c(.55,.14,0,.08,0); m.c(.09,1.3,0,.75,0); m.k(.3,.16,.4,0,1.55,0); m.c(.12,.3,0,1.9,0); for (let i=0;i<3;i++){ const a=i*2.094; m.b(.08,.7,.08,Math.cos(a)*.3,.4,Math.sin(a)*.3,Math.sin(a)*-.5,0,Math.cos(a)*.5); m.s(.14,.1,.14,Math.cos(a)*.42,.18,Math.sin(a)*.42); } m.s(.24,.1,.24,0,1.36,0); }],
  'Fuel cell':['#7dffb0',m=>{ m.b(2,.16,1,0,.1,0); for (const x of [-.6,0,.6]){ m.c(.26,1.2,x,.8,0); m.c(.18,.14,x,1.47,0); m.s(.5,.07,.5,x,.24,0); m.s(.4,.06,.4,x,1.4,0); } m.b(1.9,.12,.2,0,1.05,-.32); }],
  'Cargo pod':['#ffc21a',m=>{ m.b(1.9,1,1.1,0,.75,0); for (const x of [-.98,.98]) m.b(.16,1.2,1.3,x,.75,0); m.b(.7,.7,.1,0,.75,.6); for (const x of [-.7,.7]) for (const z of [-.4,.4]) m.c(.12,.22,x,.12,z); for (const x of [-.86,.86]) m.s(.08,1,.08,x,.75,.56); m.s(1.7,.08,.08,0,1.26,.52); m.s(.72,.06,.06,0,1.13,.63); }],
  'Plasma pipe':['#38e8ff',m=>{ m.c(.34,2.2,0,.9,0,0,1.57); for (const x of [-1,-.35,.35,1]) m.c(.46,.16,x,.9,0,0,1.57); m.c(.24,.7,0,1.4,0); m.c(.34,.12,0,1.78,0); for (const x of [-.7,.7]){ m.b(.16,.6,.7,x,.3,0); m.s(.2,.1,.5,x,.6,0); } for (const x of [-.24,.24]) m.s(.08,.72,.72,x,.9,0); m.s(.5,.08,.5,0,1.2,0); }],
  'Ion thruster':['#5b7cff',m=>{ m.k(.4,.8,.7,0,.45,0); m.c(.46,.7,0,1.15,0); m.c(.56,.14,0,1.5,0); m.c(.22,.3,0,1.7,0); for (let i=0;i<6;i++){ const a=i*1.047; m.b(.1,.8,.1,Math.cos(a)*.56,1.1,Math.sin(a)*.56); m.s(.14,.1,.14,Math.cos(a)*.56,1.42,Math.sin(a)*.56); } m.s(.84,.08,.84,0,.82,0); }],
  'Repair drone':['#ff8a3c',m=>{ m.b(1,.5,.9,0,1.05,0); m.k(.34,.44,.2,0,1.4,0); for (const [x,z] of [[-1,-.55],[1,-.55],[-1,.55],[1,.55]]){ m.b(.6,.08,.1,x*.72,1.05,z*.8,0,-x*z*.6); m.c(.32,.08,x,1.15,z); m.s(.12,.1,.12,x*.95,1.06,z*.95); } for (const s of [-1,1]){ m.b(.08,.7,.08,s*.3,.5,.2); m.b(.12,.08,.5,s*.3,.14,.2); m.s(.14,.1,.14,s*.3,.82,.2); } m.b(.4,.2,.12,0,1.05,.48); }],
  'Docking ring':['#dfe8fa',m=>{ for (let i=0;i<8;i++){ const a=i*.7854; m.b(.72,.3,.6,Math.cos(a)*.85,1.1+Math.sin(a)*.85,0,0,0,a+1.571); m.s(.12,.36,.64,Math.cos(a+.393)*.85,1.1+Math.sin(a+.393)*.85,0); } for (let i=0;i<3;i++){ const a=i*2.094+1.571; m.b(.2,.5,.2,Math.cos(a)*.6,1.1+Math.sin(a)*.6,.3,0,0,a+1.571); } m.b(1.6,.16,.8,0,.08,0); }],
  'Laser drill':['#ff4f6e',m=>{ m.b(1.5,.7,.8,.2,1,0); m.c(.22,1,-.95,1,0,0,1.57); m.c(.1,.5,-1.5,1,0,0,1.57); for (const x of [-.7,-1.05]) m.c(.32,.1,x,1,0,0,1.57); m.c(.24,.5,.5,1.55,0); for (const x of [-.3,.7]) m.b(.16,.7,.7,x,.32,0); m.b(1.6,.1,.9,.2,.05,0); m.s(.1,.6,.6,-.55,1,0); m.s(.2,.1,.6,-.3,.66,0); m.s(.2,.1,.6,.7,.66,0); m.s(.4,.08,.4,.5,1.36,0); }],
  'Shield core':['#38e8ff',m=>{ m.c(.8,.2,0,.12,0); m.c(.8,.2,0,1.9,0); m.c(.32,1.2,0,1,0); for (let i=0;i<4;i++){ const a=i*1.571+.785; m.c(.08,1.6,Math.cos(a)*.66,1,Math.sin(a)*.66); m.s(.18,.1,.18,Math.cos(a)*.66,.28,Math.sin(a)*.66); m.s(.18,.1,.18,Math.cos(a)*.66,1.74,Math.sin(a)*.66); } m.c(.46,.14,0,1,0); m.s(.68,.06,.68,0,.88,0); }],
  'Star telescope':['#9a7ae8',m=>{ m.c(.36,1.7,0,1.35,0,0,-.95); m.c(.46,.18,.72,1.87,0,0,-.95); m.c(.2,.4,-.85,.76,0,0,-.95); m.b(.3,.7,.8,0,.75,0); m.c(.7,.16,0,.1,0); m.c(.3,.3,0,.32,0); m.s(.36,.12,.7,0,1.05,0); m.s(.5,.1,.5,0,.46,0); m.s(.3,.3,.5,-.66,.88,0); }],
  'Sleep pod':['#7fe0c0',m=>{ m.c(.52,1.7,0,.85,0,0,1.57); for (const x of [-.95,.95]) m.c(.6,.2,x,.85,0,0,1.57); m.b(1.2,.14,.6,0,1.32,0); m.b(1.9,.2,.9,0,.12,0); for (const x of [-.6,.6]){ m.b(.24,.4,.8,x,.36,0); m.s(.28,.08,.7,x,.52,0); } for (const x of [-.82,.82]) m.s(.08,.8,.8,x,.85,0); m.s(1.2,.06,.06,0,1.3,.34); }],
  'Warp core':['#b46bff',m=>{ m.c(.3,2,0,1.1,0); for (const y of [.45,1.1,1.75]) for (let i=0;i<6;i++){ const a=i*1.047; m.b(.72,.14,.2,Math.cos(a)*.68,y,Math.sin(a)*.68,0,-a+1.571); if (i%2) m.s(.14,.18,.24,Math.cos(a+.52)*.72,y,Math.sin(a+.52)*.72); } m.c(.8,.16,0,.08,0); m.c(.5,.16,0,2.15,0); m.s(.4,.1,.4,0,.2,0); m.s(.4,.1,.4,0,2.04,0); }],
  'Starship':['#dfe8fa',m=>{ m.c(.36,1.7,0,1.15,0,0,1.57); m.c(.24,.4,1,1.15,0,0,1.57); m.c(.1,.3,1.32,1.15,0,0,1.57); m.b(.5,.24,.4,.45,1.48,0); for (const z of [-1,1]){ m.b(.9,.1,.8,-.35,1.05,z*.68,0,z*.35); m.c(.17,.8,-.7,1.05,z*.95,0,1.57); m.s(1,.1,.1,-.2,1.05,z*.36); m.s(.3,.12,.12,-.6,1.14,z*.8); } m.b(.5,.6,.1,-.75,1.7,0); m.b(.8,.6,.5,0,.4,0); m.b(1.3,.12,.9,0,.06,0); m.s(.5,.08,.12,-.7,1.48,0); m.s(.7,.08,.4,0,.78,0); }]
});

// ---- the shop at each tier
Object.assign(builders, {
  spacehut:(g,z) => shed(g,z,'#77839f','#5d6886','#3b4566','#4c5878'),
  spacehut2:(g,z) => shed(g,z,'#aebad4','#8794b6','#38e8ff','#4a5fae'),
  spacewalls(g,z){
    const r = builders.walls(g, z, ['#4d5b86','#7c8cb8','#435078'], '#aab8d8', ['#1c4a78','#2fa8ff',.55]), {w,h,back,front} = z, x0 = w/2, d = front-back, a = lit(CYAN), b = lit(PINK);
    box(g,w+.5,.16,.2,a,0,h-.2,back+.32,0,false); box(g,w,.14,.14,b,0,.5,back+.26,0,false); box(g,.16,.16,d,a,x0-.26,h-.2,(front+back)/2,0,false); box(g,.14,.14,d,b,x0-.24,.5,(front+back)/2,0,false);
    for (const [x,q] of [[-x0,back],[x0,front],[x0,back]]) box(g,.16,h,.8,a,x,h/2,q,0,false);
    return r;
  },
  spacelights:(g,z) => builders.lights(g, z, 'DEEP SPACE WORKS'),
  reactors(g){                                                    // glowing reactor tubes instead of chimneys
    const xs = [-18,-12,12,18], tube = new THREE.MeshStandardMaterial({color:'#bff6ff', transparent:true, opacity:.22, roughness:.05, depthWrite:false}), rs = [];
    xs.forEach((x,i) => { const c = i%2 ? PINK : CYAN; cyl(g,1.7,2.1,1.6,HULL2,x,.8,-21,16); cyl(g,.5,.5,10,lit(c,2.6),x,6.6,-21,12); const t = cyl(g,1.3,1.3,10,tube,x,6.6,-21,18); t.castShadow = false; cyl(g,1.2,1.7,1.6,HULL2,x,12.4,-21,16); cyl(g,.1,.3,2,HULL,x,14.2,-21,8); for (let k = 0; k < 3; k++){ const q = new THREE.Mesh(new THREE.TorusGeometry(1.45,.16,8,22), mat(HULL,{metalness:.5,roughness:.25})); q.rotation.x = 1.571; q.position.set(x,6,-21); g.add(q); rs.push([q,k*2.1+i]); } });
    return {solids:xs.map(x => solid(x,-21,3.2,3.2,13)), step:(dt,t) => { for (const [q,o] of rs) q.position.y = 6.6 + Math.sin(t*1.5+o)*3.8; if (Math.random() < .25){ const i = Math.random()*4|0; spark(xs[i],15.2,-21,1,i%2 ? PINK : CYAN,{v:1.2,y:2,g:0,life:1.2}); } }};
  },
  spacetower(g,z){
    const r = builders.tower(g, z, '#22346e', CYAN), hs = [[9.6,30,CYAN],[11.5,23,PINK],[8,36.5,LIME]].map(([R,y,c],i) => { const q = new THREE.Mesh(new THREE.TorusGeometry(R,.28,8,48), lit(c,2)); q.position.set(0,y,-29); g.add(q); return [q,i]; });
    return {...r, step:(dt,t) => { for (const [q,i] of hs) q.rotation.set(1.571 + Math.sin(t*.5+i*2)*.14, Math.cos(t*.5+i*2)*.14, 0); }};
  },
  spacedragon:(g,z) => builders.dragon(g, z, {st:'#e8edff', dk:'#4a5fd0', gold:PINK, spike:CYAN, hot:lit(PINK,2.4), fire:[PINK,CYAN]})
});

// ---- what your character earns here, instead of the Earth and Moon gear (gear.js). Everything stacks. Front is +z.
const SPACE_GEAR_NAME = ['', '', 'Gravity boots', 'Star suit', 'Holo visor', 'Plasma pack', 'Nano armor', 'Energy wings and halo'];
const energy = c => new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:.62, side:THREE.DoubleSide, depthWrite:false, toneMapped:false}), ENERGY = [energy('#38e8ff'), energy('#ff4fd8')];
const SUIT = mat('#eef3ff',{roughness:.32,metalness:.15}), NANO = mat('#3b3f86',{metalness:.55,roughness:.24,envMapIntensity:1.4}), JOINT = mat('#2a3354',{roughness:.6});
const SPACE_GEAR = {
  2(p, on){                                                       // boots with glowing soles, belt with power cells
    for (const l of [p.legL,p.legR]){ const g = on(l); box(g,.58,.36,.72,SUIT,0,-.76,.05,.08); box(g,.62,.09,.78,lit(CYAN,1.7),0,-.92,.05,.03); box(g,.6,.08,.52,lit(PINK,1.4),0,-.58,.03,.02); }
    const b = on(p.body); box(b,1.1,.18,.66,JOINT,0,1,0,.04); box(b,.28,.2,.06,lit(CYAN,1.6),0,1,.41,.02); box(b,.5,.18,.1,JOINT,0,1,.36,.03); for (const s of [-1,1]){ box(b,.2,.3,.24,SUIT,s*.58,.96,0,.05); box(b,.05,.18,.12,lit(PINK,1.6),s*.69,.96,0,.01); }
  },
  3(p, on){                                                       // the white suit covers the work clothes
    const b = on(p.body); box(b,1.08,.86,.74,SUIT,0,1.55,.01,.1); box(b,.8,.62,.12,SUIT,0,.84,.34,.05); box(b,.3,.06,.04,lit(CYAN,1.5),0,.66,.41,.01); box(b,.07,.8,.03,lit(CYAN,1.6),-.26,1.55,.39); box(b,.07,.8,.03,lit(CYAN,1.6),.26,1.55,.39); box(b,.34,.24,.05,JOINT,0,1.46,.39,.02); for (let i = 0; i < 3; i++) box(b,.06,.06,.03,lit([PINK,'#ffc21a',LIME][i],1.6),-.1+i*.1,1.46,.42,0,false);
    const c = cyl(b,.42,.46,.16,SUIT,0,2.02,0,18); c.castShadow = false; cyl(b,.47,.47,.05,lit(CYAN,1.6),0,1.96,0,18);
    for (const [a,s] of [[p.armL,-1],[p.armR,1]]){ const g = on(a); box(g,.46,.5,.52,SUIT,s*.02,-.2,0,.08); box(g,.44,.34,.5,SUIT,0,-.66,0,.07); box(g,.48,.07,.54,lit(CYAN,1.5),0,-.46,0,.02); box(g,.46,.22,.5,JOINT,0,-.9,0,.06); }
    for (const l of [p.legL,p.legR]){ const g = on(l); box(g,.5,.5,.54,SUIT,0,-.26,0,.07); box(g,.36,.18,.08,JOINT,0,-.4,.27,.03); }
  },
  4(p, on){                                                       // headset, visor and a hologram on the wrist
    const h = on(p.head); box(h,.76,.2,.72,SUIT,0,.34,0,.07); box(h,.7,.17,.06,lit(CYAN,1.7),0,.06,.36,.03); for (const s of [-1,1]){ const q = cyl(h,.16,.16,.12,JOINT,s*.38,.04,0,14); q.rotation.z = 1.571; const r = cyl(h,.09,.09,.14,lit(PINK,1.8),s*.39,.04,0,12); r.rotation.z = 1.571; } box(h,.04,.36,.04,SUIT,.42,.3,-.04,.01); box(h,.08,.08,.08,lit(PINK,2.4),.42,.5,-.04,.02);
    const a = on(p.armL); box(a,.14,.26,.36,JOINT,-.24,-.62,0,.03); const m = new THREE.Mesh(boxGeo(.02,.4,.52,0), ENERGY[0]); m.position.set(-.5,-.56,0); m.rotation.z = -.35; a.add(m); for (let i = 0; i < 3; i++) box(a,.03,.04,.3-i*.08,lit(CYAN,2),-.51-i*.03,-.44-i*.1,0,0,false).rotation.z = -.35;
  },
  5(p, on){                                                       // glowing plasma tubes on the back
    const b = on(p.body); box(b,.84,.8,.26,JOINT,0,1.5,-.46,.07); for (const s of [-1,1]){ cyl(b,.13,.13,.72,lit(s < 0 ? PINK : CYAN,1.9),s*.26,1.5,-.68,14); for (const y of [1.1,1.5,1.9]) cyl(b,.18,.18,.09,SUIT,s*.26,y,-.68,14); }
    const c = cyl(b,.13,.13,.14,lit(LIME,1.8),0,1.62,-.62,6); c.rotation.x = 1.571;
    for (const [a,s] of [[p.armL,-1],[p.armR,1]]){ const g = on(a), t = new THREE.Mesh(new THREE.TorusGeometry(.33,.05,8,20), lit(PINK,1.7)); t.rotation.x = 1.571; t.position.y = -.28; g.add(t); }
  },
  6(p, on){                                                       // dark blue armor with a star core
    for (const [a,s] of [[p.armL,-1],[p.armR,1]]){ const g = on(a); box(g,.62,.3,.7,NANO,s*.12,.06,0,.12); box(g,.12,.5,.5,NANO,s*.4,.26,0,.05).rotation.z = -s*.35; box(g,.13,.06,.52,lit(CYAN,1.8),s*.48,.5,0,.02).rotation.z = -s*.35; box(g,.54,.36,.6,NANO,0,-.66,0,.1); box(g,.56,.06,.62,lit(PINK,1.6),0,-.8,0,.02); }
    for (const l of [p.legL,p.legR]){ const g = on(l); box(g,.54,.42,.2,NANO,0,-.4,.24,.08); box(g,.08,.3,.04,lit(CYAN,1.7),0,-.4,.35,.01); }
    const b = on(p.body); box(b,.98,.5,.16,NANO,0,1.7,.38,.1); box(b,.7,.3,.14,NANO,0,1.3,.38,.06); const s = p.core = new THREE.Mesh(new THREE.OctahedronGeometry(.17), lit(LIME,2.2)); s.position.set(0,1.7,.5); b.add(s); const t = new THREE.Mesh(new THREE.TorusGeometry(.22,.04,8,22), SUIT); t.position.set(0,1.7,.47); b.add(t);
  },
  7(p, on){                                                       // wings of light, a halo and two small stars that circle you
    const b = on(p.body); p.wings = [-1,1].map(s => { const w = new THREE.Group(); w.position.set(s*.3,1.75,-.62); w.scale.setScalar(1.25); b.add(w); [[1.5,.34,.55],[1.25,.3,.18],[.95,.26,-.18]].forEach(([l,h,r],i) => { const f = new THREE.Group(); f.rotation.z = s*r; w.add(f); const sh = new THREE.Shape([new THREE.Vector2(0,-h*.4), new THREE.Vector2(l*.7,-h*.5), new THREE.Vector2(l,h*.25), new THREE.Vector2(l*.55,h*.5), new THREE.Vector2(0,h*.4)]), q = new THREE.Mesh(new THREE.ShapeGeometry(sh), ENERGY[i%2]); q.scale.x = s; q.position.z = -i*.04; f.add(q); box(f,l*.72,.05,.06,lit(i%2 ? PINK : CYAN,2.2),s*l*.36,h*.42,-i*.04,0,false); }); return w; });
    const h = on(p.head); box(h,.82,.22,.78,NANO,0,.38,0,.08); box(h,.84,.06,.8,lit(PINK,1.6),0,.28,0,.02); p.halo = new THREE.Group(); p.halo.position.y = .98; h.add(p.halo); const t = new THREE.Mesh(new THREE.TorusGeometry(.5,.055,8,30), lit('#ffc21a',2.2)); t.rotation.x = 1.571; p.halo.add(t); for (let i = 0; i < 4; i++) box(p.halo,.12,.16,.12,lit(CYAN,2.2),Math.cos(i*1.571)*.5,0,Math.sin(i*1.571)*.5,.03,false);
    const m = on(p.mask); box(m,.9,.88,.24,NANO,0,-.2,.38,.12); box(m,.64,.16,.06,lit(CYAN,2),0,-.08,.52,.02); box(m,.16,.4,.06,lit(CYAN,2),0,-.24,.52,.02);
    const o = p.stars = on(p.body); o.position.y = 1.5; for (const s of [-1,1]){ const q = new THREE.Mesh(new THREE.OctahedronGeometry(.16), lit(s < 0 ? LIME : '#ffc21a',2.2)); q.position.set(s*1.35,s*.25,0); o.add(q); }
  }
};
function stepSpaceGear(p, dt, moving){
  if (p.core) p.core.rotation.y += dt*2; if (!p.wings) return;
  p.halo.rotation.y += dt*1.2; p.halo.position.y = .98 + Math.sin(T*2)*.04; p.stars.rotation.y += dt*1.5; const flap = moving ? Math.sin(T*9)*.22 : Math.sin(T*1.8)*.08;
  p.wings.forEach((w,i) => { const s = i ? 1 : -1; w.rotation.y = s*(.45 + flap); }); if (moving && Math.random() < dt*30){ jetAt.set((Math.random()-.5)*2.4,1.9,-1); p.g.localToWorld(jetAt); spark(jetAt.x,jetAt.y,jetAt.z,1,Math.random() < .5 ? CYAN : PINK,{v:.4,y:-.6,g:.6,life:.6}); }
}
