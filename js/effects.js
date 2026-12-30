// Effects for every upgrade except the shop itself (that one is in show.js).
// Tools: the new tier's colour shoots from the pad to every bench. Hiring: a light beam drops
// the worker in. Training: gold rings lift over the crew. Stock: the card shines, then you glow.
const hoops = Array.from({length:14}, () => { const r = new THREE.Mesh(new THREE.RingGeometry(.8,1,48), additive({})); r.rotation.x = -Math.PI/2; r.visible = false; scene.add(r); return {r, t:9, len:1, size:1, rise:0}; });
const beams = [0,1,2].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1,1,14,24,1,true), additive({map:beamTex})); m.visible = false; scene.add(m); return {m, t:9}; });
const tracers = [], pops = [];
let hoopAt = 0, beamAt = 0, aura = 0, auraColor = '#35c26b';
const wakeGlow = () => { showG.visible = true; if (show.t < 0) show.tail = Math.max(show.tail || 0, 3); };
function hoop(x, y, z, size, color, len = .8, rise = 0, wait = 0){ const h = hoops[hoopAt = (hoopAt+1) % hoops.length]; Object.assign(h, {t:-wait, len, size, rise, y}); h.r.position.set(x,y,z); h.r.material.color.set(color); }
function beam(x, z, color){ const b = beams[beamAt = (beamAt+1) % beams.length]; b.t = 0; b.m.position.set(x,7,z); b.m.material.color.set(color); }
function swirl(x, z, color, n = 46, r = 1.5){ for (let i = 0; i < n; i++){ const a = i/n*6.283*3, k = i/n; glow(x+Math.cos(a)*r,.3+k*3.4,z+Math.sin(a)*r,-Math.sin(a)*3,2+k*3,Math.cos(a)*3,i%4 ? color : '#ffffff',.5+k*.6,1); } }
const popUp = (g, size = 1) => { const i = pops.findIndex(p => p.g === g); if (i >= 0) pops.splice(i,1); pops.push({g, t:0, size}); };

function upgradeFx(q){                                            // called right after a pad sells something
  wakeGlow(); const fast = q.run > 3;                             // buying again and again: a short version
  if (TOOLS[q.id]){
    const c = TIER_COLOR[S.tools[q.id]]; popUp(q.show); hoop(q.x,.35,q.z-2.3,4.5,c); hoop(q.x,.35,q.z-2.3,3,'#ffffff',.7,0,.12); swirl(q.x,q.z-2.3,c); burst(q.x,2.4,q.z-2.3,40,6,c);
    for (const b of bays) if (b.open) tracers.push({x0:q.x, z0:q.z-2.3, x1:b.x, z1:b.z, t:-near(b)*.01, len:.75, c});
    if (!CALM) show.shake = Math.max(show.shake,.12);
  } else if (q.id === 'hire'){
    if (fast){ hoop(q.x,.35,q.z,3,'#46d8ff',.6); burst(q.x,2,q.z,14,5,'#46d8ff'); return; }
    hoop(q.x,.35,q.z,3.4,'#46d8ff'); swirl(q.x,q.z,'#46d8ff',30); popUp(q.show);
    const w = crew[S.workers-1], x = w ? w.g.position.x : q.x, z = w ? w.g.position.z : q.z; beam(x,z,'#46d8ff'); hoop(x,.35,z,3.6,'#46d8ff'); burst(x,2,z,46,6.5,'#46d8ff'); if (w) popUp(w.g); tone(300,.35,'sine',.2,3);
  } else if (q.id === 'train'){
    hoop(q.x,.35,q.z,3,'#ffd23f',.6); popUp(q.show); if (fast){ burst(q.x,2,q.z,14,5,'#ffd23f'); return; }
    crew.slice(0,10).forEach((c,i) => { const p = c.g.position; hoop(p.x,.5,p.z,1.5,'#ffd23f',1,3,i*.05); for (let k = 0; k < 9; k++) glow(p.x+(Math.random()-.5),1+Math.random()*2,p.z+(Math.random()-.5),0,2.5+Math.random()*2.5,0,k%3 ? '#ffd23f' : '#ffffff',.6+Math.random()*.5,-1); });
  } else if (q.id === 'jet'){ const p = me.g.position; swirl(p.x,p.z,'#46d8ff',40); hoop(p.x,.35,p.z,5,'#46d8ff'); burst(p.x,2,p.z,70,8,'#ff9a2e'); tone(180,.6,'sawtooth',.16,4);
  } else if (q.id === 'dragon'){ burst(q.x,3,q.z,120,11,'#ff7a1a'); hoop(q.x,.35,q.z,9,'#ff7a1a',1); }
}
function permFx(k){                                               // Stock upgrades are bought in a menu, so the card itself lights up
  aura = 1.6; const e = el('perm-' + k); e.classList.remove('won'); void e.offsetWidth; e.classList.add('won'); setTimeout(() => e.classList.remove('won'), 850); if (CALM) return;
  const r = e.getBoundingClientRect(); for (let i = 0; i < 22; i++){ const d = document.createElement('i'), a = Math.random()*6.283, v = 60 + Math.random()*130; d.className = 'bit'; d.style.cssText = `left:${r.right-60}px;top:${r.top+r.height/2}px;background:${['#ffd23f','#8dffc4','#ffffff'][i%3]};--x:${Math.cos(a)*v}px;--y:${Math.sin(a)*v-50}px`; el('market').append(d); setTimeout(() => d.remove(), 900); }
}
function stepEffects(dt){
  if (S.solid && !CALM && Math.random() < dt*7*fxQ){ const b = bays[Math.random()*SHOPS[S.shop].bays|0]; spark(b.x+(Math.random()-.5)*4,1+Math.random()*2,b.z+(Math.random()-.5)*2,1,'#fff3c0',{v:.1,y:.2,g:0,life:.5}); }   // glints on the gold
  for (const h of hoops){ if (h.t >= h.len){ h.r.visible = false; continue; } h.t += dt; const k = Math.max(0, h.t/h.len); h.r.visible = h.t > 0; h.r.scale.setScalar(Math.max(.01, h.rise ? h.size : h.size*Math.sqrt(k))); h.r.position.y = h.y + h.rise*k; h.r.material.opacity = Math.max(0, 1-k); }
  for (const b of beams){ b.m.visible = b.t < 1; if (!b.m.visible) continue; b.t += dt*1.1; const w = 1.3*(1 - b.t*.75); b.m.scale.set(Math.max(.01,w),1,Math.max(.01,w)); b.m.material.opacity = Math.max(0, 1-b.t); }
  for (let i = tracers.length-1; i >= 0; i--){ const s = tracers[i]; s.t += dt; if (s.t < 0) continue; const k = Math.min(1, s.t/s.len), x = s.x0+(s.x1-s.x0)*k, z = s.z0+(s.z1-s.z0)*k, y = 1.6 + Math.sin(k*Math.PI)*4;
    for (let j = 0; j < 2; j++) glow(x+(Math.random()-.5)*.3,y,z+(Math.random()-.5)*.3,(Math.random()-.5),(Math.random()-.5),(Math.random()-.5),j ? '#ffffff' : s.c,.4,1);
    if (k >= 1){ tracers.splice(i,1); burst(s.x1,1.7,s.z1,18,4.5,s.c); hoop(s.x1,1.15,s.z1,2.6,s.c,.6); } }
  for (let i = pops.length-1; i >= 0; i--){ const p = pops[i]; p.t += dt; const k = Math.min(1, p.t/.7); p.g.scale.setScalar(p.size*(k < 1 ? 1 + Math.sin(k*9.4)*(1-k)*.55 : 1)); if (k >= 1) pops.splice(i,1); }
  if (aura > 0 && mode === 'play'){                               // after the Stock exchange closes
    if (aura === 1.6){ const p = me.g.position; wakeGlow(); beam(p.x,p.z,auraColor); hoop(p.x,.35,p.z,5,'#8dffc4'); hoop(p.x,.35,p.z,3.4,'#ffd23f',.8,0,.15); burst(p.x,2.5,p.z,60,7,'#8dffc4'); chord([659,784,988,1318],.06); }
    aura -= dt; const p = me.g.position, a = T*9; for (let j = 0; j < 3; j++) glow(p.x+Math.cos(a+j*2.09)*1.3,.4+(1.6-aura)*1.8,p.z+Math.sin(a+j*2.09)*1.3,0,1.5,0,j ? '#8dffc4' : '#ffd23f',.6,0);
  }
}
