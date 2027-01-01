// Random events. Every EVENT_EVERY seconds of play there is a small chance that one starts.
// pay = coins per job, work = job speed for everyone, crew = crew speed, jobs = how fast new
// jobs arrive, price = coin prices. Anything left out stays normal. weight = how likely.
const EVENT_EVERY = 20, EVENT_CHANCE = .08, EVENT_GAP = 60;      // about one event every 5 minutes
const EVENTS = {
  holiday: {name:'Holiday pay',       good:true,  secs:30, weight:3, pay:2,              text:'Every job pays 2x coins'},
  rush:    {name:'Rush hour',         good:true,  secs:45, weight:3, work:1.5, jobs:5,   text:'Jobs pour in and everyone works faster'},
  sale:    {name:'Supplier sale',     good:true,  secs:40, weight:2, price:.7,           text:'All coin prices are 30% off'},
  vip:     {name:'Big tipper',        good:true,  secs:6,  weight:2, gift:60,            text:'A happy customer tips your shop'},
  drought: {name:'Drought',           good:false, secs:60, weight:3, jobs:.06,           text:'New jobs come in much slower'},
  rain:    {name:'Rainy day',         good:false, secs:60, weight:3, work:.5, jobs:.5, world:'earth', text:'Rain cuts everyone\'s productivity in half'},
  hurricane:{name:'Hurricane',        good:false, secs:25, weight:.8, work:.5, jobs:.5, world:'earth', text:'Half speed, and tools can get damaged'},   // very rare: about 1 event in 27
  current: {name:'Strong current',    good:false, secs:60, weight:3, work:.5, jobs:.5, world:'sea', text:'The current cuts everyone\'s productivity in half'},
  kraken:  {name:'Kraken attack',     good:false, secs:25, weight:.8, work:.5, jobs:.5, world:'sea', text:'Half speed, and tools can get damaged'},   // the Deep Sea's hurricane
  dust:    {name:'Dust storm',        good:false, secs:60, weight:3, work:.5, jobs:.5, world:'moon', text:'Moon dust cuts everyone\'s productivity in half'},
  meteor:  {name:'Meteor shower',     good:false, secs:25, weight:.8, work:.5, jobs:.5, world:'moon', text:'Half speed, and tools can get damaged'},   // the Moon's hurricane
  power:   {name:'Power cut',         good:false, secs:30, weight:2, work:.5,            text:'Everyone works at half speed'},
  inspect: {name:'Safety inspection', good:false, secs:20, weight:2, crew:0,             text:'Your crew has to stop. You can still work'},
  steel:   {name:'Steel shortage',    good:false, secs:45, weight:2, price:1.3,          text:'All coin prices are 30% higher'}
};
const ev = {id:null, t:0, roll:EVENT_EVERY, gap:0, last:null, dim:0, wet:0, gale:0, hit:false, bolt:0, flash:0};
// rain falls in a box around the camera; the sky, fog and sun turn grey with it. ev.gale adds the hurricane's wind
const DROPS = 1000, dropPos = new Float32Array(DROPS*18), rain = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({color:'#e4f0ff', transparent:true, opacity:0, depthWrite:false, fog:false, side:THREE.DoubleSide, toneMapped:false}));
const drops = Array.from({length:DROPS}, () => [Math.random()*30, Math.random()*18, Math.random()*30, 20 + Math.random()*9]);
rain.geometry.setAttribute('position', new THREE.BufferAttribute(dropPos,3)); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
const DRY = new THREE.Color(0xf3cfa8), WET = new THREE.Color(0x8d98a3), side = new THREE.Vector3();
function stepRain(dt){
  const storm = ev.id === 'hurricane' ? 1 : 0, e = 1 - Math.exp(-1.6*dt); ev.wet += ((storm || ev.id === 'rain' ? 1 : 0) - ev.wet)*e; ev.gale += (storm - ev.gale)*e;
  if (ev.wet < .004) ev.wet = 0; if (ev.gale < .004) ev.gale = 0;
  sky.material.uniforms.wet.value = ev.wet; sky.material.uniforms.time.value = T*(1 + ev.gale*2); scene.fog.color.lerpColors(DRY, WET, ev.wet).multiplyScalar(1 - .35*ev.gale); scene.fog.near = (LOOK[S.world].near || 55) - 27*ev.wet; scene.fog.far = (LOOK[S.world].far || 170) - 40*ev.wet - 40*ev.gale;
  rain.visible = ev.wet > .02; rain.material.opacity = ev.wet*(.42 + .15*ev.gale); if (!rain.visible) return;
  const wrap = (v,c,s) => c + ((v - c) % s + s) % s - s/2, c = camera.position; side.set(1,0,0).applyQuaternion(camera.quaternion);
  const w = .014, sx = side.x*w, sz = side.z*w, len = .8 + ev.gale*.5, lean = -.06 - ev.gale*.75;
  drops.forEach((d,i) => {
    d[1] -= d[3]*dt; d[0] -= lean*d[3]*dt; const x = wrap(d[0],c.x,30), y = wrap(d[1],c.y,18), z = wrap(d[2],c.z,30), X1 = x + lean*len, Y1 = y + len, j = i*18;
    if ((x-c.x)**2 + (z-c.z)**2 < 12){ dropPos.fill(-99, j, j+18); return; }        // too close to the lens
    dropPos.set([x-sx,y,z-sz, x+sx,y,z+sz, X1+sx,Y1,z+sz, x-sx,y,z-sz, X1+sx,Y1,z+sz, X1-sx,Y1,z-sz], j);
  });
  rain.geometry.attributes.position.needsUpdate = true;
  if (Math.random() < dt*60*ev.wet){ const p = me.g.position; spark(p.x + (Math.random()-.5)*20, .2, p.z + (Math.random()-.5)*20, 2, '#9fc4e6', {v:1.1,life:.22}); }
}
// hurricane: wind, flying scrap and thunder, then two tools drop a tier. The shop keeps its tier.
const breakable = () => TOOL_IDS.filter(k => S.tools[k] > 1);
function stepStorm(dt){
  if (!CALM) show.shake = Math.max(show.shake, .03*ev.gale); const p = me.g.position;
  if (Math.random() < dt*26) spark(p.x - 13, .5 + Math.random()*5, p.z + (Math.random()-.5)*18, 1, Math.random() < .5 ? '#a87a45' : '#7d8b9b', {v:1,x:15,y:2,g:2,life:1.6});
  ev.bolt -= dt; if (ev.bolt < 0){ ev.bolt = 4 + Math.random()*4; ev.flash = CALM ? 0 : 1; if (snd.ctx && snd.on) puff(130,1.6,.9,snd.out,.35,'lowpass'); }
  if (!ev.hit && ev.t < EVENTS.hurricane.secs - 9) stormHit();
}
function stormHit(){
  ev.hit = true; const pool = breakable(), lost = []; while (pool.length && lost.length < 2) lost.push(pool.splice(Math.random()*pool.length|0,1)[0]);
  for (const k of lost){ S.tools[k]--; const q = pads.find(q => q.id === k); spark(q.x,1.6,q.z-2.3,50,'#ff5a3c',{v:6,y:3,life:1}); }
  const names = lost.map(k => TOOLS[k].name.toLowerCase()).join(' and '), text = names[0].toUpperCase() + names.slice(1) + ' lost a tier';
  paintTools(); refreshPads(); save(true); ev.note = text; $('eventText').textContent = text; popup(`${EVENTS[ev.id].name} damage\n${text}`); if (!CALM) show.shake = .25;
  if (snd.ctx && snd.on){ clank(120,.6,snd.out,0,1.1); clank(170,.4,snd.out,.12,.9); puff(300,.8,.8,snd.out); }
}
const evIs = (k, normal = 1) => ev.id && EVENTS[ev.id][k] !== undefined ? EVENTS[ev.id][k] : normal;
const crewNow = () => {                                           // what the crew makes while an event runs
  const sp = evIs('work')*evIs('crew'); return sp ? passive()*evIs('pay')*(workerSecs() + 2.4)/(workerSecs()/sp + .4 + 2/evIs('jobs')) : 0;
};
function startEvent(id){
  const e = EVENTS[id]; Object.assign(ev, {id, t:e.secs, last:id, hit:false, bolt:1.5});
  let extra = e.text;
  if (e.gift){ const c = Math.round(Math.max(jobPay(S.shop, S.world)*3*permPay(), passive()*e.gift)); S.coins += c; extra = '+' + coinNames(c); for (const k of coin().bits) spark(me.g.position.x, me.g.position.y+3, me.g.position.z, 45, k, {v:6,y:3,life:1.3}); }
  popup(`${e.name}\n${extra}`); chord(e.good ? [523,659,784,1046] : [392,330,277,220], e.good ? .08 : .14);
  const c = document.getElementById('event'); c.className = e.good ? 'good' : 'bad'; $('eventName').textContent = e.name; $('eventText').textContent = extra;
  retag(); refreshPads(); drawEvent();
}
function endEvent(quiet){
  if (!ev.id) return; const e = EVENTS[ev.id]; ev.id = null; ev.gap = EVENT_GAP; ev.roll = EVENT_EVERY; retag(); refreshPads(); drawEvent(); if (!quiet && !e.gift) tone(e.good ? 440 : 587,.18,'triangle',.16);
}
function pickEvent(){
  const list = Object.keys(EVENTS).filter(k => k !== ev.last && (EVENTS[k].world || S.world) === S.world && !(k === 'inspect' && !S.workers) && !(/hurricane|meteor|kraken/.test(k) && !breakable().length)), sum = list.reduce((a,k) => a + EVENTS[k].weight, 0);
  let r = Math.random()*sum; return list.find(k => (r -= EVENTS[k].weight) < 0) || list[0];
}
function stepEvents(dt){
  const dim = ev.id === 'power' ? 1 : 0; ev.dim += (dim - ev.dim)*(1 - Math.exp(-4*dt)); const flick = dim && Math.sin(T*23)*Math.sin(T*7.3) > .75 ? .45 : 0, k = Math.max(0, ev.dim - flick);
  stepRain(dt);
  stepMeteors(dt); sun.intensity = 2.7*W().sun*(1 - .72*k)*(1 - .78*ev.wet); ev.flash *= Math.exp(-7*dt); hemi.intensity = 1.25*W().hemi*(1 - .45*k)*(1 - .12*ev.wet)*(1 - .25*ev.gale)*(1 + 1.3*ev.flash);
  if (mode !== 'play' && mode !== 'job') return;
  if (ev.id){
    ev.t -= dt; const p = me.g.position, x = p.x + (Math.random()-.5)*22, z = p.z + (Math.random()-.5)*22;
    if (ev.id === 'holiday' && Math.random() < dt*28) spark(x,7,z,1,Math.random() < .6 ? '#ffd23f' : '#e0425e',{v:.8,y:-1,g:3,life:2.4});
    if (ev.id === 'drought' && Math.random() < dt*22) spark(x,.4,z,1,'#a87a45',{v:.6,x:3.2,y:.8,g:.3,life:2});
    if (ev.id === 'dust') for (let i = 0; i < 3; i++) spark(p.x-9+Math.random()*12,.3+Math.random()*3.5,p.z+(Math.random()-.5)*22,1,Math.random() < .5 ? '#a4a7b0' : '#7d808a',{v:.8,x:9,y:.4,g:.1,life:1.5});
    if (ev.id === 'current') for (let i = 0; i < 3; i++) spark(p.x-11+Math.random()*13,.3+Math.random()*5,p.z+(Math.random()-.5)*22,1,Math.random() < .6 ? '#bff4ff' : '#4fb8c9',{v:.7,x:11,y:.5,g:0,life:1.4});
    if ((ev.id === 'meteor' || ev.id === 'kraken') && !ev.hit && ev.t < EVENTS[ev.id].secs - 9) stormHit();
    if (ev.id === 'power' && Math.random() < dt*3){ const b = bays[Math.random()*SHOPS[S.shop].bays|0]; spark(b.x,3,b.z,8,'#8fd8ff',{v:3,life:.4}); }
    if (ev.id === 'hurricane') stepStorm(dt);
    if (ev.t <= 0) endEvent(); return;
  }
  ev.gap -= dt; if (ev.gap > 0 || S.jobs < 5) return;
  ev.roll -= dt; if (ev.roll > 0) return; ev.roll = EVENT_EVERY; if (Math.random() < EVENT_CHANCE) startEvent(pickEvent());
}
function drawEvent(){
  const c = document.getElementById('event'); c.hidden = !ev.id; if (!ev.id) return;
  $('eventTime').textContent = Math.ceil(ev.t) + 's'; $('eventBar').style.width = Math.max(0, ev.t/EVENTS[ev.id].secs)*100 + '%';
  const g = $('goal'), m = $('money'), under = g.offsetHeight ? g.offsetTop + g.offsetHeight : innerWidth < 760 ? m.offsetTop + m.offsetHeight : 4; c.style.top = under + 8 + 'px';
}
