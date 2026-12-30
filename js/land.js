// Landing on things. While you are off the ground, short rays look down at the real shapes
// (roofs, walls, signs, dragon, rocket, crane), so you can stand on anything you can see.
const land = {list:[], dirty:true, y:-1, on:null, at:new THREE.Vector3()};
const downRay = new THREE.Raycaster(), BELOW = new THREE.Vector3(0,-1,0), rayAt = new THREE.Vector3(), objAt = new THREE.Vector3();
const FEET = [[0,0],[.32,0],[-.32,0],[0,.32],[0,-.32]];
function findSurfaces(){
  land.dirty = false; land.list = []; scene.updateMatrixWorld();
  const skip = new Set([me.g, showG, arrow, trophy, sky, rain, moonYard.earth, ...spaceYard.far, ...crew.map(c => c.g), ...pads.map(p => p.show), ...hoops.map(h => h.r), ...beams.map(b => b.m), ...bays.filter(b => b.job).map(b => b.job.model.g), ...leaving.map(l => l.m.g)]);
  const moving = new Set([rocket, ...spaceYard.drones, ...climbMoves.map(m => m.o), ...Object.values(built).filter(b => b.step || b.grow < 1).map(b => b.g)]);
  const walk = (o, moves) => {
    if (!o.visible && !climbMoves.some(m => m.o === o) || skip.has(o)) return; moves = moves || moving.has(o);
    if (o.isMesh && !o.isInstancedMesh && !o.material.transparent){ if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (moves || b.max.y > .3) land.list.push({o, b, moves}); }
    for (const c of o.children) walk(c, moves);
  };
  walk(scene, false);
}
function surfaceUnder(p){                                        // height of the thing below your feet, or -1
  if (land.dirty) findSurfaces(); land.y = -1; let on = null;
  const near = land.list.filter(s => { if (s.o.parent && !s.o.parent.visible) return false; if (s.moves) s.b.copy(s.o.geometry.boundingBox).applyMatrix4(s.o.matrixWorld); const b = s.b; return p.x > b.min.x-.4 && p.x < b.max.x+.4 && p.z > b.min.z-.4 && p.z < b.max.z+.4 && b.min.y < p.y+.55 && b.max.y > p.y-1.5; }).map(s => s.o);
  if (near.length) for (const [dx,dz] of FEET){
    downRay.set(rayAt.set(p.x+dx,p.y+.55,p.z+dz), BELOW); downRay.far = 2.1; const h = downRay.intersectObjects(near,false)[0];
    if (h && h.point.y > land.y){ land.y = h.point.y; on = h.object; }
  }
  if (on !== land.on || !on){ land.on = on; if (on) land.at.setFromMatrixPosition(on.matrixWorld); }
  return land.y;
}
function rideAlong(p){                                           // stand on the crane and it carries you
  if (!land.on || air) return; objAt.setFromMatrixPosition(land.on.matrixWorld); const dx = objAt.x-land.at.x, dz = objAt.z-land.at.z; if (Math.abs(dx)+Math.abs(dz) < 1){ p.x += dx; p.z += dz; } land.at.copy(objAt);
}
