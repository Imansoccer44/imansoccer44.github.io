// The harder climbs on the Moon and in Deep Space: hover plates up to the golden mask. Earth keeps its scrap climb (world.js).
// [x, z, height, size, slide x, slide z, blink]: slide = how far it moves each way, blink = it switches off for a moment.
// A jump reaches 3.7 high on the Moon and 5.5 in Deep Space, so no plate can be skipped.
const CLIMBS = {
  moon:[[-31,3,2.4,1.9],[-36.4,4.4,5.1,1.7],[-39.6,0,7.8,1.6,0,1.3],[-36,-4.4,10.5,1.6],[-31,-3.6,13.2,1.5,1.4,0],[-31.6,2.2,15.9,1.5],[-36.6,4.8,18.6,1.4,0,1.5],[-40,.4,21.3,1.4],[-35.4,-.6,24,1.8]],
  space:[[-31,3,3.6,1.7],[-38.8,5.4,7.7,1.5],[-40.4,-2.6,11.8,1.35,0,2],[-32.6,-5.8,15.9,1.35,0,0,1],[-29.8,2.2,20,1.25,2,0],[-37.4,6,24.1,1.25,0,0,1],[-40.4,-2,28.2,1.25,0,2.2],[-33,-1.6,32.3,1.7]]
};
const climbG = {}, climbMoves = []; let flew = false;            // flew: a jet pack was used since you last stood on the ground
for (const w in CLIMBS){
  const g = climbG[w] = new THREE.Group(); g.visible = false; scene.add(g); const c = w === 'moon' ? [mat('#46d8ff',{emissive:'#1e9fd0',emissiveIntensity:1.6}), mat('#e6ebf0'), mat('#ffb03a',{emissive:'#ff8a00',emissiveIntensity:1.4})] : [lit(CYAN), mat(HULL), lit(PINK)];
  CLIMBS[w].forEach(([x,z,h,s,mx = 0,mz = 0,blink = 0],i) => {
    const o = new THREE.Group(), last = i === CLIMBS[w].length-1, edge = blink ? c[2] : mx || mz ? c[2] : c[0]; o.position.set(x,h,z); g.add(o);
    const top = box(o,s,.34,s,last ? '#ffd23f' : c[1],0,-.17,0,.06); box(o,s+.1,.12,s+.1,edge,0,-.2,0,0,false); cyl(o,s*.2,s*.34,.4,'#39456b',0,-.52,0,12); cyl(o,s*.16,.02,.7,edge,0,-1.05,0,10).castShadow = false;
    climbMoves.push({w,o,x,z,mx,mz,blink,i,edge:o.children[1]});
  });
}
for (const s of solids) if (s.climb) yardSolids.push(s);
function climbWorld(){                                           // show this world's climb and put the mask on top of it
  climbEarth.visible = S.world === 'earth'; for (const w in climbG) climbG[w].visible = S.world === w; flew = false;
  const t = CLIMBS[S.world] ? CLIMBS[S.world].at(-1) : TOP; trophy.position.set(t[0], t[2]+1.2, t[1]); climbSign.position.set(...(CLIMBS[S.world] ? [-33,3.3,8.5] : [-32,3.3,5])); paintClimbSign();
}
function paintClimbSign(){
  climbSign.set(g => { outlined(g, S.world === 'earth' ? 'Scrap climb' : S.world === 'moon' ? 'Moon climb' : 'Space climb',256,66,64,'#ffd23f'); outlined(g, S.world === 'earth' ? 'Double pay at the top' : 'Double pay, no jet packs',256,130,44,'#ffffff'); });
}
function stepClimb(){
  if (!CLIMBS[S.world]) return; if (jetOn) flew = true; else if (!air && me.g.position.y < .3) flew = false;
  for (const m of climbMoves){ if (m.w !== S.world) continue; const a = T*.9 + m.i*1.7; m.o.position.x = m.x + Math.sin(a)*m.mx; m.o.position.z = m.z + Math.sin(a)*m.mz; m.o.updateMatrixWorld();
    if (m.blink){ const k = (T + m.i*1.3) % 5; m.o.visible = k < 3.7; m.edge.visible = k < 2.7 || Math.sin(T*24) > 0; } }   // flickers for a second before it goes
}
