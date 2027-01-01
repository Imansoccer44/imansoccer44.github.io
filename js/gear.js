// What the player's character gains at each shop tier. Everything stacks:
// tier 5 wears the gear of tiers 2, 3, 4 and 5. Front is +z, back is -z.
const GEAR_NAME = ['', '', 'Tool belt', 'Leather pads', 'Hi-vis vest', 'Gas tank pack', 'Steel armor', 'Gold mask and robot arm'];
const GOLD = mat('#ffc92e',{metalness:.45,roughness:.25,envMapIntensity:1.3,emissive:'#5a3300',emissiveIntensity:.5});
const PLATE = mat('#d9e2ea',{metalness:.35,roughness:.28,envMapIntensity:1.2}), DARK = mat('#22262d'), LEATHER = mat('#7a4522');
const neon = (c,i = 2) => mat(c,{emissive:c,emissiveIntensity:i});
const GEAR = {
  2(p, on){
    const b = on(p.body); box(b,1.1,.17,.66,LEATHER,0,1.0,0,.03); box(b,.24,.2,.06,mat('#ffd23f',STEEL),0,1.0,.36,.02);
    for (const s of [-1,1]) box(b,.26,.34,.2,mat('#9a5c2e'),s*.58,.86,.02,.04);
    box(b,.3,.3,.18,mat('#9a5c2e'),-.24,.88,-.38,.04);
    const h = new THREE.Group(); h.position.set(.26,.84,-.4); h.rotation.z = .2; b.add(h); box(h,.09,.6,.09,'#d8a35c',0,0,0,.02); box(h,.34,.16,.16,mat('#cfd7df',STEEL),0,.32,0,.03);
  },
  3(p, on){
    for (const l of [p.legL,p.legR]){ const g = on(l); box(g,.5,.26,.14,LEATHER,0,-.42,.24,.05); box(g,.48,.07,.5,DARK,0,-.42,0); }
    for (const [a,s] of [[p.armL,-1],[p.armR,1]]){ const g = on(a); box(g,.5,.24,.56,LEATHER,s*.05,-.06,0,.07); box(g,.44,.3,.5,LEATHER,0,-.62,0,.05); for (const z of [-.14,.14]) box(g,.06,.05,.06,mat('#ffd23f',STEEL),s*.28,-.04,z,0,false); }
  },
  4(p, on){
    const b = on(p.body), v = mat('#d8f02a',{emissive:'#8fae00',emissiveIntensity:.35}), r = mat('#f2f6fa',{emissive:'#ffffff',emissiveIntensity:.35});
    box(b,1.06,.78,.14,v,0,1.5,-.27,.03); for (const s of [-1,1]){ box(b,.27,.78,.13,v,s*.39,1.5,.29,.03); box(b,.1,.8,.03,r,s*.3,1.5,-.35); box(b,.09,.78,.03,r,s*.39,1.5,.365); box(b,.1,.72,.5,v,s*.5,1.5,0,.02); }
    box(b,1.08,.11,.03,r,0,1.36,-.352);
    for (const l of [p.legL,p.legR]){ const g = on(l); box(g,.53,.3,.66,'#f0a020',0,-.79,.05,.06); box(g,.55,.09,.7,'#f3efe4',0,-.9,.05,.02); }
  },
  5(p, on){
    const b = on(p.body);
    for (const s of [-1,1]){ const c = s < 0 ? '#e8622a' : '#2f9fd0'; cyl(b,.2,.2,.86,c,s*.24,1.5,-.58,14); cyl(b,.1,.2,.14,c,s*.24,2,-.58,14); cyl(b,.07,.07,.14,mat('#cfd7df',STEEL),s*.24,2.12,-.58,8); box(b,.44,.08,.44,DARK,s*.24,1.72,-.58); box(b,.44,.08,.44,DARK,s*.24,1.3,-.58); }
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.24,2.15,-.58),new THREE.Vector3(.75,2.35,-.5),new THREE.Vector3(.95,1.9,-.1),new THREE.Vector3(.8,1.45,.1)]),14,.045,6), DARK); b.add(hose);
    const h = on(p.head); box(h,.42,.24,.16,DARK,0,-.2,.36,.04); for (const s of [-1,1]){ const q = cyl(h,.11,.11,.12,'#e0425e',s*.24,-.22,.4,12); q.rotation.x = 1.571; }
  },
  6(p, on){
    for (const [a,s] of [[p.armL,-1],[p.armR,1]]){ const g = on(a); box(g,.64,.34,.68,PLATE,s*.1,.06,0,.1); box(g,.66,.09,.7,neon('#46d8ff',1.4),s*.1,-.12,0,.02); box(g,.5,.42,.56,PLATE,0,-.62,0,.07); box(g,.52,.07,.58,neon('#46d8ff',1.4),0,-.62,0,.02); }
    for (const l of [p.legL,p.legR]){ const g = on(l); box(g,.52,.36,.18,PLATE,0,-.42,.25,.06); box(g,.5,.3,.5,PLATE,0,-.16,0,.05); }
    const b = on(p.body); box(b,.86,.42,.12,PLATE,0,1.68,.36,.05); const c = cyl(b,.13,.13,.06,neon('#46d8ff',2.4),0,1.68,.44,18); c.rotation.x = 1.571;
  },
  7(p, on){
    const h = on(p.head); box(h,.8,.24,.76,GOLD,0,.36,0,.07); box(h,.86,.07,1,GOLD,0,.26,.06,.02); box(h,.12,.16,.7,GOLD,0,.52,0,.04);
    const m = on(p.mask); box(m,.9,.88,.24,GOLD,0,-.2,.38,.08); box(m,.62,.26,.06,neon('#46d8ff',2.4),0,-.1,.52,.02);
    const b = on(p.body); box(b,.94,1,.24,GOLD,0,1.5,-.9,.07); box(b,.5,.14,.04,neon('#46d8ff',2.4),0,1.7,-1.03);
    for (const s of [-1,1]) cyl(b,.13,.2,.26,DARK,s*.26,.9,-.9,12);
    const arm = p.robot = new THREE.Group(); arm.position.set(-.4,2,-.9); b.add(arm); cyl(arm,.16,.18,.3,DARK,0,0,0,12);   // a third arm over the shoulder
    box(arm,.18,1.1,.18,GOLD,0,.6,0,.04); const e = new THREE.Group(); e.position.y = 1.15; arm.add(e); cyl(e,.14,.14,.26,DARK,0,0,0,12).rotation.z = 1.571; box(e,.15,.9,.15,GOLD,0,.45,0,.03); cyl(e,.04,.1,.26,mat('#cfd7df',STEEL),0,1,0,10); cyl(e,.035,.05,.1,neon('#46d8ff',4),0,1.17,0,8);
    arm.rotation.z = .3; p.robotElbow = e; e.rotation.x = 1.9;
  }
};
function jetPack(p, on, tier){                                  // sits behind whatever the shop tier already put on your back
  const b = on(p.body), moon = S.world === 'moon', sea = S.world === 'sea', z = tier < 5 ? -.56 : tier < 7 || moon ? -1.02 : -1.24, red = mat(moon ? '#6b4fe0' : sea ? '#ffb81a' : '#e0425e',{roughness:.3,metalness:.25}), st = mat('#cfd7df',STEEL); p.flames = [];
  box(b,.5,.8,.24,DARK,0,1.5,z+.06,.05); box(b,.3,.3,.06,neon('#46d8ff',1.8),0,1.62,z-.1,.03); if (tier > 4) box(b,.3,.2,-z-.2,DARK,0,1.72,z/2,.04);
  for (const s of [-1,1]){
    cyl(b,.23,.23,.95,red,s*.42,1.52,z,16); cyl(b,.03,.23,.34,st,s*.42,2.16,z,16); cyl(b,.25,.25,.1,st,s*.42,1.3,z,16); cyl(b,.13,.24,.26,DARK,s*.42,.94,z,14); box(b,.34,.5,.07,sea ? '#12a5b8' : '#ffd23f',s*.74,1.22,z,.02).rotation.z = s*.35;
    const f = new THREE.Group(); f.position.set(s*.42,.8,z); f.visible = false; b.add(f); cyl(f,.18,.02,.95,neon(moon ? '#2f9dff' : sea ? '#2fe0d0' : '#ff7a1a',2.4),0,-.47,0,10).castShadow = false; cyl(f,.1,.01,.55,neon(moon ? '#c9f4ff' : sea ? '#e6fffb' : '#fff0b0',3),0,-.28,0,10).castShadow = false; p.flames.push(f);
  }
}
function dressUp(p, tier){
  (p.gear || []).forEach(g => g.parent && g.parent.remove(g)); p.gear = []; p.robot = p.core = p.wings = null; p.gearTier = tier;
  const on = parent => { const g = new THREE.Group(); parent.add(g); p.gear.push(g); return g; };
  const set = S.world === 'moon' ? MOON_GEAR : GEAR; for (let t = 2; t <= tier; t++) if (set[t]) set[t](p, on);
  if (p === me){ p.flames = null; if (S.jet[S.world]) jetPack(p, on, tier); }
  skinAll(p.g);
}
const jetAt = new THREE.Vector3();
function stepGear(p, dt, moving){                            // the robot arm looks about, the pack puffs when you run
  if (S.world === 'moon') stepMoonGear(p, dt, moving); if (!p.robot) return;
  p.robot.rotation.y = Math.sin(T*1.3)*.5; p.robot.rotation.x = .1 + Math.sin(T*1.9)*.12; p.robotElbow.rotation.x = 1.9 + Math.sin(T*2.3)*.25;
  if (moving && Math.random() < dt*40){ jetAt.set(Math.random() < .5 ? -.26 : .26, .75, -.9); p.g.localToWorld(jetAt); spark(jetAt.x,jetAt.y,jetAt.z,1,'#46d8ff',{v:.6,y:-2,g:2,life:.35}); }
}

const CYAN = '#38e8ff', PINK = '#ff4fd8', LIME = '#7dffb0', HULL = '#cfd9ea', HULL2 = '#273150';
const DEEP = {'#38e8ff':'#00a2e6', '#ff4fd8':'#ff1fae', '#7dffb0':'#1fe070'}, lit = (c, k = 1.8) => mat('#0c1430',{emissive:DEEP[c] || c, emissiveIntensity:k*.85});   // deep colours, so bright parts do not wash out to white
// ---- what your character earns on the Moon, instead of the gear above. Everything stacks. Front is +z.
const MOON_GEAR_NAME = ['', '', 'Gravity boots', 'Star suit', 'Holo visor', 'Plasma pack', 'Nano armor', 'Energy wings and halo'];
const energy = c => new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:.62, side:THREE.DoubleSide, depthWrite:false, toneMapped:false}), ENERGY = [energy('#38e8ff'), energy('#ff4fd8')];
const SUIT = mat('#eef3ff',{roughness:.32,metalness:.15}), NANO = mat('#3b3f86',{metalness:.55,roughness:.24,envMapIntensity:1.4}), JOINT = mat('#2a3354',{roughness:.6});
const MOON_GEAR = {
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
function stepMoonGear(p, dt, moving){
  if (p.core) p.core.rotation.y += dt*2; if (!p.wings) return;
  p.halo.rotation.y += dt*1.2; p.halo.position.y = .98 + Math.sin(T*2)*.04; p.stars.rotation.y += dt*1.5; const flap = moving ? Math.sin(T*9)*.22 : Math.sin(T*1.8)*.08;
  p.wings.forEach((w,i) => { const s = i ? 1 : -1; w.rotation.y = s*(.45 + flap); }); if (moving && Math.random() < dt*30){ jetAt.set((Math.random()-.5)*2.4,1.9,-1); p.g.localToWorld(jetAt); spark(jetAt.x,jetAt.y,jetAt.z,1,Math.random() < .5 ? CYAN : PINK,{v:.4,y:-.6,g:.6,life:.6}); }
}
