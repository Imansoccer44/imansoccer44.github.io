// The harder climbs in the Deep Sea and on the Moon: hover plates up to the golden mask. Earth keeps its scrap climb (world.js).
// [x, z, height, size, slide x, slide z, blink]: slide = how far it moves each way, blink = it switches off for a moment.
// A jump reaches 2.8 high in the Deep Sea and 3.8 on the Moon, so no plate can be skipped.
const CLIMBS = {
  sea:[[-31.5,2.1,1.8,2.05],[-35.2,3.5,3.85,1.85],[-38.2,0.7,5.9,1.75,0.0,0.8],[-36.1,-2.8,7.95,1.75],[-32.2,-3.0,10.0,1.65,0.8,0.0],[-31.8,1.1,12.05,1.65],[-35.4,3.0,14.1,1.55,0.0,0.9],[-38.3,0.4,16.15,1.55],[-36.2,-3.0,18.2,1.55,0.8,0.0],[-32.4,-2.4,20.25,1.55],[-34.5,0.9,22.3,1.95]],
  moon:[[-31,3,2.4,1.9],[-36.4,4.4,5.1,1.7],[-39.6,0,7.8,1.6,0,1.3],[-36,-4.4,10.5,1.6],[-31,-3.6,13.2,1.5,1.4,0],[-31.6,2.2,15.9,1.55,0,0,1],[-36.6,4.8,18.6,1.4,0,1.5],[-40,.4,21.3,1.5,0,0,1],[-35.4,-.6,24,1.8]]
};
const climbG = {}, climbMoves = [];
for (const w in CLIMBS){
  const g = climbG[w] = new THREE.Group(); g.visible = false; scene.add(g); const c = w === 'sea' ? [lit('#2fe6cf'), mat('#ffb59c'), lit('#ffb03a')] : [lit(CYAN), mat(HULL), lit(PINK)];
  CLIMBS[w].forEach(([x,z,h,s,mx = 0,mz = 0,blink = 0],i) => {
    const o = new THREE.Group(), last = i === CLIMBS[w].length-1, edge = blink ? c[2] : mx || mz ? c[2] : c[0]; o.position.set(x,h,z); g.add(o);
    const top = box(o,s,.34,s,last ? '#ffd23f' : c[1],0,-.17,0,.06); box(o,s+.1,.12,s+.1,edge,0,-.2,0,0,false); cyl(o,s*.2,s*.34,.4,'#39456b',0,-.52,0,12); cyl(o,s*.16,.02,.7,edge,0,-1.05,0,10).castShadow = false;
    climbMoves.push({w,o,x,z,mx,mz,blink,i,edge:o.children[1]});
  });
}
for (const s of solids) if (s.climb) yardSolids.push(s);
function climbWorld(){                                           // show this world's climb and put the mask on top of it
  climbEarth.visible = S.world === 'earth'; for (const w in climbG) climbG[w].visible = S.world === w;
  const t = CLIMBS[S.world] ? CLIMBS[S.world].at(-1) : TOP; trophy.position.set(t[0], t[2]+1.2, t[1]); climbSign.position.set(...(CLIMBS[S.world] ? [-33,3.3,8.5] : [-32,3.3,5])); paintClimbSign();
}
function paintClimbSign(){
  climbSign.set(g => { outlined(g, S.world === 'earth' ? 'Scrap climb' : S.world === 'sea' ? 'Reef climb' : 'Moon climb',256,66,64,'#ffd23f'); outlined(g, 'Double pay at the top',256,130,44,'#ffffff'); });
}
function stepClimb(){
  if (!CLIMBS[S.world]) return;
  for (const m of climbMoves){ if (m.w !== S.world) continue; const a = T*.9 + m.i*1.7; m.o.position.x = m.x + Math.sin(a)*m.mx; m.o.position.z = m.z + Math.sin(a)*m.mz; m.o.updateMatrixWorld();
    if (m.blink){ const k = (T + m.i*1.3) % 5; m.o.visible = k < 3.7; m.edge.visible = k < 2.7 || Math.sin(T*24) > 0; } }   // flickers for a second before it goes
}
