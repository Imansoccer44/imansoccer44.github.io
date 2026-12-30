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
  const b = on(p.body), space = S.world === 'space', z = tier < 5 ? -.56 : tier < 7 || space ? -1.02 : -1.24, red = mat(space ? '#6b4fe0' : '#e0425e',{roughness:.3,metalness:.25}), st = mat('#cfd7df',STEEL); p.flames = [];
  box(b,.5,.8,.24,DARK,0,1.5,z+.06,.05); box(b,.3,.3,.06,neon('#46d8ff',1.8),0,1.62,z-.1,.03); if (tier > 4) box(b,.3,.2,-z-.2,DARK,0,1.72,z/2,.04);
  for (const s of [-1,1]){
    cyl(b,.23,.23,.95,red,s*.42,1.52,z,16); cyl(b,.03,.23,.34,st,s*.42,2.16,z,16); cyl(b,.25,.25,.1,st,s*.42,1.3,z,16); cyl(b,.13,.24,.26,DARK,s*.42,.94,z,14); box(b,.34,.5,.07,'#ffd23f',s*.74,1.22,z,.02).rotation.z = s*.35;
    const f = new THREE.Group(); f.position.set(s*.42,.8,z); f.visible = false; b.add(f); cyl(f,.18,.02,.95,neon(space ? '#2f9dff' : '#ff7a1a',2.4),0,-.47,0,10).castShadow = false; cyl(f,.1,.01,.55,neon(space ? '#c9f4ff' : '#fff0b0',3),0,-.28,0,10).castShadow = false; p.flames.push(f);
  }
}
function dressUp(p, tier){
  (p.gear || []).forEach(g => g.parent && g.parent.remove(g)); p.gear = []; p.robot = p.core = p.wings = null; p.gearTier = tier;
  const on = parent => { const g = new THREE.Group(); parent.add(g); p.gear.push(g); return g; };
  const set = S.world === 'space' ? SPACE_GEAR : GEAR; for (let t = 2; t <= tier; t++) if (set[t]) set[t](p, on);
  if (p === me){ p.flames = null; if (S.jet[S.world]) jetPack(p, on, tier); }
  skinAll(p.g);
}
const jetAt = new THREE.Vector3();
function stepGear(p, dt, moving){                            // the robot arm looks about, the pack puffs when you run
  if (S.world === 'space') stepSpaceGear(p, dt, moving); if (!p.robot) return;
  p.robot.rotation.y = Math.sin(T*1.3)*.5; p.robot.rotation.x = .1 + Math.sin(T*1.9)*.12; p.robotElbow.rotation.x = 1.9 + Math.sin(T*2.3)*.25;
  if (moving && Math.random() < dt*40){ jetAt.set(Math.random() < .5 ? -.26 : .26, .75, -.9); p.g.localToWorld(jetAt); spark(jetAt.x,jetAt.y,jetAt.z,1,'#46d8ff',{v:.6,y:-2,g:2,life:.35}); }
}
