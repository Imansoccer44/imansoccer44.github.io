// State, benches, workers, pads, player, camera, doing a job by hand, saving.
const $ = id => document.getElementById(id);
const START = () => ({v:3, coins:0, shop:1, tools:{cutter:1,clamps:1,welder:1,grinder:1}, workers:0, train:0, dragon:false, dragonSea:false, dragonMoon:false, stars:0, jobs:0, t:0, ts:0, stock:0, pending:0, earned:0, peak:0, perm:{}, permSea:{}, permMoon:{}, ipo:false, solid:false, mult:1, rate:MULT_PER_SHARE, resets:0, sea:false, moon:false, jet:{earth:false, sea:false, moon:false}, world:'earth', parked:{}, other:null, lv:2});
let S = START();
let mode = 'title', T = 0, boost = 0, trophyWait = 0;

const starMult = () => permPay() * (boost > 0 ? 2 : 1) * evIs('pay');
const workerPay = (o = S) => 1 + TRAIN_GAIN*o.train;
const speedOf = step => TOOL_SPEED[S.tools[TOOL_IDS[step]]];
const workerSecs = (o = S, w = S.world) => TOOL_IDS.reduce((a,k) => a + TOOLS[k].share/TOOL_SPEED[o.tools[k]], 0)*JOB_WORK[o.shop]/permSpeed(w);
const hasDragon = (w = S.world) => S[WORLDS[w].dragon];
const dragonUp = (w = S.world) => hasDragon(w) ? DRAGON_SPEED : 1;   // speeds up work and the wait between jobs
const passive = (o = S, w = S.world) => o.workers*jobPay(o.shop, w)*workerPay(o)*permPay(w)*(1 + 4*goldChance(w))*dragonUp(w)/(workerSecs(o, w) + 2.4);
// past nine workers, benches get teams and a job pays once for every worker on it
const teamOf = b => S.workers <= TEAMS ? 1 : Math.floor(S.workers/TEAMS) + (crew.indexOf(b.who) < S.workers%TEAMS ? 1 : 0);
const handPay = () => HAND_PAY*workerPay()*Math.max(1, S.workers/TEAMS);   // counts training and team size, so it stays 2.5x
const roomText = s => s.workers === Infinity ? 'unlimited workers' : s.workers + ' workers';
const toolsReady = () => TOOL_IDS.filter(k => S.tools[k] > S.shop).length;

// ---- benches
const bays = BAYS.map(([x,z],i) => {
  const b = {i, x, z, open:false, g:new THREE.Group(), job:null, wait:0, step:0, p:0, who:null, busy:false, q:0};
  scene.add(b.g);
  b.line = box(b.g,6.4,.03,4.4,mat('#ffffff',{transparent:true,opacity:.16}),x,.12,z,0,false);
  b.sign = label(512,120,3); b.sign.position.set(x,1,z); b.g.add(b.sign);
  b.tag = label(512,150,3); b.tag.position.set(x,4.15,z); b.tag.visible = false; scene.add(b.tag);
  const bar = c => { const s = new THREE.Sprite(new THREE.SpriteMaterial({color:c, fog:false, toneMapped:false, depthWrite:false})); s.center.set(0,.5); s.visible = false; scene.add(s); return s; };
  b.bg = bar('#14202f'); b.fg = bar('#35c26b'); b.fg.renderOrder = 2; b.bg.renderOrder = 1;
  return b;
});
const lockSign = (b,i) => b.sign.set(g => { outlined(g, 'Bench locked', 256, 50, 46, '#c9d3df'); outlined(g, 'Needs ' + shopName(SHOPS.findIndex(s => s && s.bays > i)), 256, 104, 42, '#ffffff'); });
function openBays(animate){
  bays.forEach((b,i) => {
    const want = i < SHOPS[S.shop].bays;
    if (!want) lockSign(b,i); b.sign.visible = b.line.visible = !want && S.shop < MAX_TIER && i < SHOPS[S.shop+1].bays;   // only the next tier's benches are marked
    if (want === b.open) return;
    b.open = want; land.dirty = true;
    if (want){ b.bench = new THREE.Group(); scene.add(b.bench); Object.assign(b, buildBench(b.bench, b.x, b.z, i)); b.wait = animate ? .5 + i*.12 : .2; if (animate) spark(b.x,1,b.z,26,'#ffb45c',{v:6}); }
    else { clearJob(b); scene.remove(b.bench); b.solids.forEach(s => solids.splice(solids.indexOf(s),1)); b.who = null; }
  });
  paintTools();
}
function paintTools(){
  for (const b of bays) if (b.open) b.tips.forEach((m,i) => m.material = skin(tierMat(S.tools[TOOL_IDS[i]])));
  for (const p of [me, ...crew]) p.torch.material = skin(tierMat(S.tools.welder));
}
function clearJob(b){ if (b.job) freeJob(b.job.model); b.job = null; b.busy = false; b.tag.visible = b.bg.visible = b.fg.visible = false; }
function newJob(b){
  const list = jobsFor(S.shop, S.world), [name,size] = list[Math.random()*list.length|0], model = makeJob(name);
  model.g.position.set(b.x, TOP_Y, b.z); scene.add(model.g); poseJob(model, 0, 0);
  b.job = {name, size, model, tier:S.shop, pay:jobPay(S.shop, S.world)*size, drop:1, done:0, paid:0, gold:1 + 4*Math.floor(goldChance() + Math.random())}; b.step = 0; b.p = 0; b.q = 0;
  tagJob(b);
  b.tag.visible = b.bg.visible = b.fg.visible = true;
}
function tagJob(b){
  b.tag.set(g => { outlined(g, (b.job.gold > 1 ? 'Golden: ' : '') + b.job.name, 256, 62, 56, b.job.gold > 1 ? '#ffd23f' : '#ffffff'); coinText(g, '+' + fmt(b.job.pay*b.job.gold*starMult()*gradeOf(b)), 126, 54, coin().color); });
}
const retag = () => bays.forEach(b => b.job && tagJob(b));
const secs = b => TOOLS[TOOL_IDS[b.step]].share*JOB_WORK[b.job.tier]*b.job.size/speedOf(b.step)/permSpeed()/dragonUp();
const gradeOf = b => b.who && b.who !== me ? workerPay()*teamOf(b) : handPay();
// Coins come in while the job is being done: each bit of progress pays its share of the job.
const DONE = TOOL_IDS.map((k,i) => TOOL_IDS.slice(0,i).reduce((a,k) => a + TOOLS[k].share, 0));
function payTo(b, done){
  const j = b.job, c = (done - j.done)*j.pay*j.gold*gradeOf(b)*starMult(); if (!(c > 0)) return;
  j.done = done; j.paid += c; S.coins += c;
}
function work(b, amount){                                   // amount = seconds of worker time
  b.p += amount/secs(b);
  while (b.p >= 1 && b.step < 3){ b.p = 0; b.step++; if (b.who === me){ tone(520 + b.step*110,.14,'triangle',.25); welding.on = false; } }
  if (b.step === 3 && b.p >= 1){ finish(b); return; }
  payTo(b, DONE[b.step] + TOOLS[TOOL_IDS[b.step]].share*b.p);
  poseJob(b.job.model, b.step, b.p);
}
function finish(b){
  payTo(b, 1); const mine = b.who === me, goldPay = b.job.gold, gold = goldPay > 1, pay = Math.round(b.job.paid);
  if (gold) spark(b.x,2.4,b.z,40,coin().bits[1],{v:7,y:5,life:1.2});
  poseJob(b.job.model, 4, 1); S.jobs++; b.busy = false;
  spark(b.x,2.2,b.z,mine ? 34 : 14,coin().color,{v:5,y:3,life:.9});
  b.leaving = {m:b.job.model, t:0, b}; leaving.push(b.leaving);
  b.job = null; b.tag.visible = b.bg.visible = b.fg.visible = false; b.wait = mine ? 1.3 : 2;
  if (mine){ const w = b.q > .9 ? 'Perfect weld' : b.q > .6 ? 'Good weld' : 'Rough weld'; popup((gold ? `Golden job, ${goldPay}x pay` : w) + '\n' + coinNames(pay) + ' earned'); chord(b.q > .9 ? [523,659,784,1046] : [523,659,784]); }
  else { floatText(b, fmt(pay) + ' earned'); }
  refreshPads();
}
const leaving = [], floats = [];
function floatText(b, text){
  let f = floats.find(f => f.t <= 0); if (!f){ if (floats.length > 9) return; f = {s:label(256,90,2.4), t:0}; scene.add(f.s); floats.push(f); }
  f.s.set(g => outlined(g, text, 128, 66, 58, '#ffd23f')); f.t = 1.2; f.s.position.set(b.x,3,b.z); f.s.visible = true;
}
const near = b => Math.hypot(b.x - me.g.position.x, b.z - me.g.position.z);
const WORKFX = [
  (b,t) => spark(b.x+Math.sin(t*3)*.7,1.6,b.z+.2,2,'#46d8ff',{v:2.6,life:.35}),
  () => {},
  (b,t) => { spark(b.x+Math.sin(t*2)*.7,1.7,b.z+.2,2,'#ffb45c',{v:4.4}); spark(b.x+Math.sin(t*2)*.7,1.7,b.z+.2,1,'#bfe6ff',{v:.8,g:0,life:.14}); },
  (b,t) => spark(b.x+Math.sin(t*3)*.7,1.7,b.z+.2,2,'#ff8a2a',{v:1.4,z:4.5,y:1.4,life:.45})
];
function stepBays(dt){
  let lit = 0;
  const order = bays.filter(b => b.open).sort((a,b) => near(a) - near(b));
  for (const b of order){
    if (!b.job){ b.wait -= dt*evIs('jobs')*dragonUp(); if (b.wait <= 0) newJob(b); continue; }
    const j = b.job;
    if (j.drop > 0){ j.drop = Math.max(0, j.drop - dt*3.2*dragonUp()); j.model.g.position.y = TOP_Y + j.drop*j.drop*3; j.model.g.scale.setScalar(1 - j.drop*.5); if (!j.drop) tone(150,.08,'square',near(b) < 12 ? .06 : .001,.6); }
    if (b.busy){
      if (Math.random() < (lit < 4 ? 30*dt : 9*dt)) WORKFX[b.step](b, T + b.i);
      if (b.step === 2 && lit < 2){ const l = flash[lit++]; l.color.set(0xa8d8ff); l.position.set(b.x,2.4,b.z+.8); l.intensity = 22 + Math.random()*40; }
    }
    b.tag.visible = b.bg.visible = b.fg.visible = !(mode === 'job' && b === welding.bay);
    const f = (b.step + b.p)/4; b.bg.position.set(b.x,3.35,b.z); b.fg.position.set(b.x,3.35,b.z);
    b.bg.center.x = .5; b.bg.scale.set(2.3,.3,1); b.fg.scale.set(Math.max(.001,2.14*f),.17,1); b.fg.center.x = 1.07/Math.max(.001,2.14*f);
  }
  for (; lit < 2; lit++) flash[lit].intensity *= .7;
  for (let i = leaving.length-1; i >= 0; i--){ const l = leaving[i]; l.t += dt; const k = l.t/.9; l.m.g.position.y = TOP_Y + Math.sin(Math.min(k,1)*1.6)*2.4; l.m.g.rotation.y = k*5; l.m.g.scale.setScalar(Math.max(.01, k < .55 ? 1 : 1 - (k-.55)/.45)); if (k >= 1){ l.m.g.rotation.y = 0; freeJob(l.m); leaving.splice(i,1); } }
  for (const f of floats) if (f.t > 0){ f.t -= dt; f.s.position.y += dt*1.4; f.s.material.opacity = Math.min(1, f.t*2); if (f.t <= 0) f.s.visible = false; }
}

// ---- people
function withTorch(p){ p.torch = cyl(p.armR,.07,.1,.7,tierMat(1),0,-1.05,.2,10); p.torch.rotation.x = 1.2; return p; }
const me = withTorch(makeGuy({pants:'#2b3f63', shirt:'#d8573a', apron:'#a8703c', glove:'#ffb03a', skin:'#e2ab7e', cap:'#2b3f63', mask:'#ffd23f'}));
const crew = [];
const LOOKS = [['#2f9fd0','#8d5a3b','#e8622a'],['#46c07a','#f0c49a','#2f7fb0'],['#9a6be0','#c98f63','#46c07a'],['#ffc21a','#6d4630','#e0425e'],['#e0425e','#e2ab7e','#9a6be0']];
const spot = b => [b.x - .35, b.z - 1.6];
function syncCrew(){
  const want = Math.min(S.workers, SEEN);
  while (crew.length > want){ const c = crew.pop(); scene.remove(c.g); if (c.bay && c.bay.who === c) { c.bay.who = null; c.bay.busy = false; } }
  while (crew.length < want){
    const n = crew.length, [shirt,skin,mask] = LOOKS[n%5], c = withTorch(makeGuy({pants:'#39424e',shirt,apron:'#7c5a38',glove:'#d9c7a0',skin,cap:mask,mask}));
    c.g.position.set(4 + (n%3)*1.4, .1, 8.4); c.path = []; if (n >= TEAMS) c.g.traverse(m => m.castShadow = false); crew.push(c); skinAll(c.g);
  }
  helmets();
  paintTools();
}
function stepCrew(dt){
  crew.forEach((c,n) => {
    const lead = n < TEAMS;
    if (!lead){                                             // team mates work across the bench from the lead
      const b = crew[n-TEAMS].bay; if (b && c.bay !== b){ c.bay = b; const p = c.g.position, mx = b.x + 4; c.path = [[mx,p.z],[mx,b.z+2.7],[b.x+.5,b.z+2.7],[b.x+.5,b.z+1.6]]; }
    } else if (!c.bay){                                            // the bench nearest the door is left for the player
      const free = bays.filter(b => b.open && !b.who); const b = free[free.length-1];
      if (b){ c.bay = b; b.who = c; if (b.job) tagJob(b); const p = c.g.position, [tx,tz] = spot(b), mx = b.x + 4, back = b.z - 3.2; c.path = [[mx,p.z],[mx,back],[tx,back],[tx,tz]]; }
    }
    let sp = 0; const p = c.g.position;
    if (c.path.length){
      const [x,z] = c.path[0], dx = x-p.x, dz = z-p.z, d = Math.hypot(dx,dz); sp = 5.5;
      if (d < .12) c.path.shift(); else { const k = Math.min(1, sp*dt/d); p.x += dx*k; p.z += dz*k; turn(c, Math.atan2(dx,dz), dt); }
    } else if (c.bay){
      turn(c, lead ? 0 : Math.PI, dt); const b = c.bay;
      if (lead){ b.busy = !!b.job && !b.job.drop && evIs('crew') > 0; if (b.busy) work(b, dt*evIs('work')); }
    }
    const w = !c.path.length && c.bay && c.bay.busy;
    animGuy(c, sp, dt, false, w); if (w && c.bay.step !== 2) c.mask.rotation.x += (-1.35 - c.mask.rotation.x)*Math.min(1,dt*18);
    if (w){ c.armR.rotation.x += Math.sin(T*(c.bay.step===1?14:22)+n)*(c.bay.step===1?.12:.03); }
  });
}
function turn(p, a, dt){ let d = (a - p.g.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; p.g.rotation.y += d*(1 - Math.exp(-13*dt)); }

// ---- pads: stand on one to buy
const pads = [];
function pad(id, x, z, info, buy, stand = true){
  const g = new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  cyl(g,1.55,1.7,.16,'#39424e',0,.14,0,28); const disc = cyl(g,1.32,1.32,.1,mat('#35c26b').clone(),0,.2,0,28); disc.userData.keep = true;   // its colour says if you can buy
  const lab = label(512,250,3.7); lab.position.y = stand ? 3.9 : 2.6; if (stand) lab.position.z = -1; g.add(lab);
  const p = {id,x,z,g,disc,lab,info,buy,hold:0,key:'',show:new THREE.Group()};
  if (stand){ box(g,1.7,.9,1.2,'#39424e',0,.5,-2.3,.08); box(g,1.76,.12,1.26,'#ffc21a',0,.92,-2.3); p.show.position.set(0,1,-2.3); g.add(p.show); solid(x,z-2.3,1.7,1.2,1); }
  pads.push(p); return p;
}
const X = n => (n < 1000 ? +n.toFixed(2) : fmt(n)) + 'x';
const price = (c, tier = 0) => Math.max(1, Math.round(c*W().cost*slowdown(tier, S.mult, S.world, Math.pow(1.5, perm('brand')))*Math.pow(.9, perm('deal'))*evIs('price')));   // what a list price comes to right now
const toolCost = (k, tier) => Math.round(TOOL_COST[tier]*TOOLS[k].cost);
const toolsLeft = () => TOOL_IDS.filter(k => S.tools[k] <= S.shop);   // tools the next shop tier still waits for
const bundleCost = () => toolsLeft().reduce((a,k) => { for (let t = S.tools[k]+1; t <= S.shop+1; t++) a += price(toolCost(k,t), t); return a; }, price(SHOPS[S.shop+1].cost, S.shop+1));
TOOL_IDS.forEach((k,i) => pad(k, -19.4 + i*4.2, 7, () => {
  const t = S.tools[k], n = t+1; if (t >= MAX_TIER) return {t:TOOLS[k].name, full:'Best tier'};
  if (n > S.shop+1) return {t:`${TIER_NAME[t]} ${TOOLS[k].name.toLowerCase()}`, full:`Next needs: ${shopName(S.shop+1)}`};
  return {t:`${TIER_NAME[n]} ${TOOLS[k].name.toLowerCase()}`, sub:`${TOOLS[k].step} speed ${X(TOOL_SPEED[t])} to ${X(TOOL_SPEED[n])}`, cost:toolCost(k,n), tier:n};
}, () => { S.tools[k]++; paintTools(); popup(`${TIER_NAME[S.tools[k]]} ${TOOLS[k].name.toLowerCase()}\nfor you and your crew`); }));
pad('hire', 14, 6.3, () => S.workers >= SHOPS[S.shop].workers ? {t:'Hire a worker', full:`More room: ${shopName(S.shop+1)}`} :
  {t:'Hire a worker', sub:SHOPS[S.shop].workers === Infinity ? `You have ${fmt(S.workers)}, no limit` : `${S.workers} of ${SHOPS[S.shop].workers}, does jobs alone`, cost:hireCost(S.workers), tier:S.shop+1}, (n = 1) => { S.workers += n; syncCrew(); retag(); popup(n > 1 ? `${fmt(n)} workers hired\nYou have ${fmt(S.workers)} now` : S.workers > TEAMS ? `Worker ${fmt(S.workers)} hired\nBigger teams, bigger pay` : 'New worker hired\nThey earn while you walk'); });
pad('train', 18.2, 6.3, () => S.shop < MAX_TIER && S.train >= S.shop*TRAIN_PER_SHOP ? {t:'Train the crew', full:`More at: ${shopName(S.shop+1)}`} :
  {t:'Train the crew', sub:`Quality ${S.train+1}: ${X(1+TRAIN_GAIN*(S.train+1))} pay a job`, cost:TRAIN_COST(S.train), tier:S.shop+1}, (n = 1) => { S.train += n; retag(); popup(`${n > 1 ? `${fmt(n)} levels trained` : `Work quality ${fmt(S.train)}`}\nWorkers earn ${X(workerPay())} a job`); });
pad('shop', 1, 14.4, () => { const n = S.shop+1, s = SHOPS[n]; if (!s) return null;
  if (toolsReady() < NEED){                                   // with enough coins, one purchase covers the missing tools and the shop
    const c = bundleCost(), left = toolsLeft().length;
    return S.coins >= c ? {t:`Upgrade to ${shopName(n)}`, sub:left === NEED ? 'Buys all tools and the shop' : `Buys ${left} ${left === 1 ? 'tool' : 'tools'} and the shop`, cost:c, bundle:true} : {t:`Upgrade to ${shopName(n)}`, full:`${toolsReady()} of ${NEED} tools are ${TIER_NAME[n]}`, note:`${fmtUp(c)} ${coin().name} buys it all`};
  }
  return {t:`Upgrade to ${shopName(n)}`, sub:`${s.bays} benches, ${roomText(s)}`, cost:s.cost, tier:n};
}, () => {
  const got = toolsLeft(); for (const k of got) S.tools[k] = S.shop+1;
  if (got.length){ paintTools(); refreshPads(); for (const k of got) upgradeFx(pads.find(q => q.id === k)); }
  S.shop++; playUpgrade();
}, false);
pad('dragon', 8.6, 14.4, () => S.shop < MAX_TIER || hasDragon() ? null : {t:'Steel dragon', sub:`All work here ${DRAGON_SPEED}x faster`, cost:DRAGON_COST}, () => { S[W().dragon] = true; build(W().dragonId, true); banner('You built it all', 'Steel dragon', `It lives in front of the shop. Your ${W().name} shop now works ${DRAGON_SPEED}x faster`); }, false);
pad('jet', -6.4, 14.4, () => S.shop < MAX_TIER || S.jet[S.world] ? null : {t:'Jet pack', sub:'Hold jump to fly, until a reset', cost:JET_COST}, () => { S.jet[S.world] = true; dressUp(me, S.shop); jetButton(); popup('Jet pack\nHold the Fly button to take off'); }, false);
pad('market', -17, 15.4, () => hasStock() ? {t:'Stock exchange', sub:'Permanent upgrades', open:true} : null, openMarket);
// two rocket pads, one for each of the other worlds
const rocketPad = i => { const w = WORLD_IDS.filter(w => w !== S.world)[i], o = WORLDS[w]; if (!hasStock() || !isOpen(w) && w !== nextWorld()) return null;
  return isOpen(w) ? {t:`Go to ${o.the}`, sub:S.moon ? 'Your other shops keep earning' : 'Your other shop keeps earning', open:true, word:'Go', to:w} : {t:`Unlock ${o.the}`, sub:w === 'sea' ? 'An underwater base with a shop' : 'A moon base with a shop', shares:o.unlock, to:w}; };
['sea','moon'].forEach((id,i) => { const q = pad(id, PADX + 6 + i*6, PADZ, () => rocketPad(i), () => { const w = q.o.to; isOpen(w) ? travel(w) : buyWorld(w); }, false); });
// painted floor areas keep the groups apart: [title, colour, x, z, width, depth, pad that must be showing]
const ZONES = [['Tools','#2f7fb0',-13.1,6.2,17.6,6.6], ['Workers','#3f9a78',16.1,5.5,9,6.6], ['Shop upgrade','#c9782f',1,14.6,7.4,5.4,'shop'], ['Stock','#128a57',-17,14.8,5.4,5.8,'market'], ['Travel','#5b4fc4',PADX+6,PADZ+.2,5.4,5.8,'sea'], ['Travel','#5b4fc4',PADX+12,PADZ+.2,5.4,5.8,'moon']].map(([name,color,x,z,w,d,id]) => {
  const g = new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  const t = drawTex(Math.round(w*56), Math.round(d*56), () => {}, null), c = t.image.getContext('2d'), W = t.image.width, H = t.image.height;
  const draw = () => { c.clearRect(0,0,W,H); c.globalAlpha = .55; c.fillStyle = color; c.beginPath(); c.roundRect(6,6,W-12,H-12,34); c.fill(); c.globalAlpha = 1; c.lineWidth = 8; c.strokeStyle = '#fff8e6'; c.stroke();
    c.font = '46px "Lilita One", system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff8e6'; c.fillText(name, W/2, H-20); t.needsUpdate = true; };
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w,d), new THREE.MeshStandardMaterial({map:t, transparent:true, roughness:.8, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2})); q.rotation.x = -Math.PI/2; q.position.y = .125; q.receiveShadow = true; g.add(q);
  draw(); return {g, draw, id};
});

function refreshPads(){
  for (const p of pads){
    const o = p.o = p.info(); p.g.visible = !!o; if (!o) continue; if (o.cost && !o.bundle) o.cost = price(o.cost, o.tier);
    const can = o.open || (o.shares && S.stock >= o.shares) || (o.cost != null && S.coins >= o.cost), key = S.world + JSON.stringify(o) + can; if (key === p.key) continue; p.key = key;
    p.disc.material.color.set(o.full ? '#6b7683' : can ? '#35c26b' : '#e8622a'); p.disc.material.emissive.set(can ? '#0f7a38' : '#000000');
    p.lab.set(g => { outlined(g, o.t, 256, 62, 54, '#ffffff'); if (o.full){ outlined(g, o.full, 256, 122, 40, '#c9d3df'); if (o.note) outlined(g, o.note, 256, 178, 38, coin().color); } else { outlined(g, o.sub, 256, 116, 38, '#ffffff'); if (o.open || o.shares) outlined(g, o.open ? o.word || 'Open' : fmt(o.shares) + ' Stock', 256, 196, 70, can ? '#7dffa6' : '#ffd23f'); else coinText(g, fmt(o.cost), 196, 70, can ? '#7dffa6' : coin().color); } });
    if (TOOLS[p.id]){ const t = S.tools[p.id]; if (p.tier !== t){ p.tier = t; p.show.clear(); buildTool(p.show, p.id, t); skinAll(p.show); } }
    else if (!p.show.children.length && p.id === 'hire'){ const m = makeMask('#2f9fd0'); m.position.y = .5; p.show.add(m); m.scale.setScalar(1.2); }
    else if (!p.show.children.length && p.id === 'market'){ [.4,.7,.55,1,1.35].forEach((h,i) => box(p.show,.2,h,.3,i === 2 ? '#e0425e' : '#35c26b',-.56+i*.28,h/2,0,.03)); }
    else if (!p.show.children.length && p.id === 'train'){ for (let i = 0; i < 3; i++) box(p.show,1-i*.1,.2,.7,['#e0425e','#46c07a','#2f9fd0'][i],0,.12+i*.22,0,.03); cyl(p.show,.22,.22,.08,mat('#ffd23f',STEEL),0,.95,0).rotation.x = Math.PI/2; }
  }
}
function showZones(){ for (const z of ZONES) if (z.id) z.g.visible = pads.find(p => p.id === z.id).g.visible; }
// Staying on the hire or train pad buys in bigger and bigger jumps: 1, 1, 1, 2, 4, 8 and so on, as far as the coins reach.
const LEVELS = {hire:{at:() => S.workers, cost:hireCost, max:() => SHOPS[S.shop].workers}, train:{at:() => S.train, cost:TRAIN_COST, max:() => S.shop < MAX_TIER ? S.shop*TRAIN_PER_SHOP : Infinity}};
function jump(q){
  const l = LEVELS[q.id], first = q.o.cost; if (!l) return {n:1, cost:first};
  const from = l.at(), most = Math.min(q.run < 3 ? 1 : Math.pow(2, Math.min(20, q.run - 2)), l.max() - from); let n = 1, sum = first;
  while (n < most){ const c = price(l.cost(from + n), q.o.tier); if (sum + c > S.coins) break; sum += c; n++; }
  return {n, cost:sum};
}
function stepPads(dt){
  const p = me.g.position;
  for (const q of pads){
    const on = q.g.visible && p.y < .7 && Math.hypot(p.x-q.x, p.z-q.z) < 1.5;
    q.disc.position.y = on ? .14 : .2; q.show.rotation.y += dt*.8;
    if (!on){ q.hold = .8; q.run = 0; continue; }
    q.hold += dt;
    if (q.hold < (q.run > 2 ? .4 : 1)) continue;   // speeds up while you stay on
    if (q.o.open || q.o.shares && S.stock >= q.o.shares){ q.hold = -1e9; q.buy(); return; }
    q.hold = 0;                                              // stay on the pad to buy again
    if (q.o.cost != null && S.coins >= q.o.cost){ const j = jump(q); S.coins -= j.cost; q.run++; q.buy(j.n); for (const c of coin().bits) spark(q.x,.6,q.z,20,c,{v:5,y:4,life:.9}); chord([392,523,659,784]); refreshPads(); upgradeFx(q); save(true); }
    else if (q.run = 0, !q.denied || T - q.denied > 2.5){ q.denied = T; tone(170,.16,'square',.1,.7); popup(q.o.full || (q.o.shares ? `You need ${fmt(Math.ceil(q.o.shares - S.stock))} more Stock` : '') || `You need ${fmt(Math.ceil(q.o.cost - S.coins))} more ${coin().name}`); }
  }
}

// ---- buildings
const built = {};
function build(id, animate){
  if (built[id]) return; land.dirty = true; const g = new THREE.Group(); scene.add(g);
  const [name,tier] = id.split('@'), r = builders[name](g, SIZE[tier]) || {}; built[id] = {g, ...r, grow:animate ? 0 : 1};
}
function unbuild(id){ const b = built[id]; if (!b) return; land.dirty = true; scene.remove(b.g); (b.solids || []).forEach(s => solids.splice(solids.indexOf(s),1)); delete built[id]; }
function buildShop(animate){
  const want = [...PARTS[S.world][S.shop], ...(hasDragon() ? [W().dragonId] : [])];
  Object.keys(built).forEach(k => want.includes(k) || unbuild(k));
  want.forEach(k => build(k, animate)); floorG.scale.x = SIZE[S.shop].floor/44; openBays(animate); syncCrew(); refreshPads();
  if (!animate) dressUp(me, S.shop); jetButton(); skinWorld();
}
function resetAll(){ stopShow(); paintWorld(); showRocket(); meteors.length = 0; endEvent(true); bays.forEach(b => clearJob(b)); crew.forEach(c => { if (c.bay) c.bay.who = null; c.bay = null; c.path = []; }); Object.keys(built).forEach(unbuild); buildShop(false); me.g.position.set(3,.1,5.2); }

// ---- input
const keys = {}, stick = {id:null,x:0,y:0}, look = {id:null}; let yaw = 0, pitch = .42, jumpAsk = 0, lastLook = -9, jetHeld = false, jetOn = false, jetSnd = 0;
const touch = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('mouse', !touch);
addEventListener('pointerdown', e => { audioOn(); document.body.classList.toggle('mouse', e.pointerType === 'mouse'); }, true);
canvas.addEventListener('pointerdown', e => {
  if (mode !== 'play') return;
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth*.5 && stick.id === null && e.clientY > innerHeight*.3){ stick.id = e.pointerId; stick.cx = e.clientX; stick.cy = e.clientY; }
  else if (look.id === null){ look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
  try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId === stick.id){
    let x = (e.clientX-stick.cx)/52, y = (e.clientY-stick.cy)/52; const d = Math.hypot(x,y); if (d > 1){ x /= d; y /= d; } stick.x = x; stick.y = y;
  } else if (e.pointerId === look.id){
    yaw -= (e.clientX-look.x)*.0062; pitch = Math.min(1.15, Math.max(.12, pitch + (e.clientY-look.y)*.0045)); look.x = e.clientX; look.y = e.clientY; lastLook = T;
  }
  $('stick').firstElementChild.style.transform = `translate(${stick.x*40}px,${stick.y*40}px)`;
});
function letGo(e){ if (!e || e.pointerId === stick.id){ stick.id = null; stick.x = stick.y = 0; $('stick').firstElementChild.style.transform = ''; } if (!e || e.pointerId === look.id) look.id = null; }
canvas.addEventListener('pointerup', letGo); canvas.addEventListener('pointercancel', letGo);
$('jump').addEventListener('pointerdown', e => { jumpAsk = .15; jetHeld = true; try { e.target.setPointerCapture(e.pointerId); } catch (x) {} });
for (const n of ['pointerup','pointercancel','lostpointercapture']) $('jump').addEventListener(n, () => jetHeld = false);
const jetButton = () => $('jump').textContent = S.jet[S.world] ? 'Fly' : 'Jump';
addEventListener('keydown', e => {
  if (e.target.tagName === 'TEXTAREA') return;
  if (e.target.tagName === 'BUTTON' && (mode === 'title' || mode === 'menu')) return;
  if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
  if (e.repeat) return; keys[e.code] = 1; audioOn();
  if (e.code === 'Space'){ if (mode === 'job') press(true); else jumpAsk = .15; }
  if (e.code === 'KeyE' && mode === 'play' && bayNear) startJob(bayNear);
  if (e.code === 'Escape') mode === 'job' ? leaveJob() : mode === 'play' ? openMenu() : mode === 'menu' && closeMenu();
});
addEventListener('keyup', e => { keys[e.code] = 0; if (e.code === 'Space') press(false); });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; letGo(); press(false); });
addEventListener('contextmenu', e => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });

// ---- the player
let vx = 0, vy = 0, vz = 0, air = false, bayNear = null;
function stepPlayer(dt){
  const p = me.g.position;
  let ix = stick.x + (keys.KeyD||keys.ArrowRight?1:0) - (keys.KeyA||keys.ArrowLeft?1:0), iy = stick.y + (keys.KeyS||keys.ArrowDown?1:0) - (keys.KeyW||keys.ArrowUp?1:0);
  if (mode !== 'play') ix = iy = 0;
  const m = Math.hypot(ix,iy); if (m > 1){ ix /= m; iy /= m; }
  if (T - lastLook > .8 && iy < .5) yaw -= ix*dt*1.15;
  const s = Math.sin(yaw), c = Math.cos(yaw), run = 8.2*(jetOn ? JET.run : 1), tx = (ix*c + iy*s)*run, tz = (-ix*s + iy*c)*run, e = 1 - Math.exp(-(air?4:12)*dt);
  vx += (tx-vx)*e; vz += (tz-vz)*e; vy -= W().gravity*dt;
  jumpAsk -= dt; if (jumpAsk > 0 && !air && mode === 'play'){ vy = 9.4; air = true; jumpAsk = 0; tone(260,.14,'sine',.18,1.8); }
  jetOn = S.jet[S.world] && mode === 'play' && air && (jetHeld || !!keys.Space) && vy < JET.lift;   // hold jump to fly
  if (jetOn){ vy = Math.min(JET.lift, vy + 62*dt); if (p.y > JET.top) vy = Math.min(vy, (JET.top + 1 - p.y)*3); }
  if (me.flames){
    for (const f of me.flames){ f.visible = jetOn; f.scale.y = .8 + Math.random()*.6; }
    if (jetOn && Math.random() < dt*60){ jetAt.set(Math.random() < .5 ? -.42 : .42, .3, me.flames[0].position.z); me.g.localToWorld(jetAt); spark(jetAt.x,jetAt.y,jetAt.z,2,Math.random() < .6 ? (S.world === 'moon' ? '#5bb8ff' : S.world === 'sea' ? '#7ff5ea' : '#ff9a2e') : '#dfe7ee',{v:.9,y:-6,g:S.world === 'sea' ? -6 : 2,life:S.world === 'sea' ? .8 : .45}); }
    jetSnd -= dt; if (jetOn && jetSnd < 0 && snd.ctx && snd.on){ jetSnd = .11; puff(520 + Math.random()*120,.24,.4,snd.out,0,'lowpass'); }
  }
  p.x = Math.min(45, Math.max(-45, p.x + vx*dt)); p.z = Math.min(37, Math.max(-37, p.z + vz*dt)); p.y += vy*dt;
  const base = Math.abs(p.x) < SIZE[S.shop].floor/2 && Math.abs(p.z) < 18 ? .1 : 0, high = air || p.y > base + .02; if (high) rideAlong(p); const top = high ? surfaceUnder(p) : (land.on = null, -1);
  let floor = base; const r = .42; if (top > floor && (vy <= 0 || top <= p.y)) floor = top;
  for (const o of solids){
    const nx = Math.max(o.x0, Math.min(p.x, o.x1)), nz = Math.max(o.z0, Math.min(p.z, o.z1)), dx = p.x-nx, dz = p.z-nz, d2 = dx*dx+dz*dz;
    if (d2 > r*r) continue;
    if (p.y >= o.y1 - .35 && vy <= 0){ if (!high) floor = Math.max(floor, o.y1); continue; }
    if (top > Math.max(.3, o.y0 + .3) && p.x > o.x0 && p.x < o.x1 && p.z > o.z0 && p.z < o.z1) continue;   // standing on part of it
    if (p.y > o.y1 - .05 || p.y + 2.5 < o.y0) continue;
    if (p.y + 2 < o.y0 && vy > 0){ vy = 0; continue; }
    if (d2 > 1e-6){ const d = Math.sqrt(d2); p.x += dx/d*(r-d); p.z += dz/d*(r-d); }
    else { const a = [p.x-o.x0, o.x1-p.x, p.z-o.z0, o.z1-p.z], k = a.indexOf(Math.min(...a)), m = Math.min(a[k]+r, high ? 14*dt : 99);   // slide out, no sudden jump in the air
      if (k===0) p.x -= m; if (k===1) p.x += m; if (k===2) p.z -= m; if (k===3) p.z += m; }
  }
  if (p.y <= floor){ if (air && vy < -5) spark(p.x,floor+.1,p.z,8,'#8a7c68',{v:2,life:.4}); p.y = floor; vy = 0; air = false; } else if (p.y > floor + .12) air = true;
  const sp = Math.hypot(vx,vz); if (sp > .6 && mode === 'play') turn(me, Math.atan2(vx,vz), dt);
  stepGear(me, dt, sp > 3 || air);
  const w = mode === 'job' && welding.bay.job && !welding.bay.job.drop;
  if (mode === 'job') turn(me, 0, dt);
  animGuy(me, mode === 'job' ? 0 : sp, dt, air, w && (welding.on || welding.bay.step === 2));
  if (w && welding.bay.step !== 2) me.mask.rotation.x += (-1.35 - me.mask.rotation.x)*Math.min(1,dt*18);
  bayNear = null; if (mode === 'play' && p.y < 1.6){ let best = 3.4; for (const b of bays) if (b.open && !b.who && near(b) < best){ best = near(b); bayNear = b; } }
  $('weldBtn').hidden = !bayNear;
  // golden mask on top of the scrap stack
  trophyWait -= dt; trophy.visible = trophyWait <= 0; trophy.rotation.y += dt*1.6;
  if (trophy.visible && p.distanceTo(trophy.position) < 2){ trophyWait = 120; boost = CLIMB_SECS; popup(`Golden mask\nDouble pay for ${CLIMB_SECS} seconds`); chord([523,659,784,1046,1318]); spark(p.x,p.y+1.5,p.z,60,'#ffd23f',{v:6}); }
}

// ---- doing a job by hand
const welding = {bay:null, on:false, heat:0, zone:.5, hit:0, all:0, inside:false, bead:[]};
const HALF = .17, ZLOW = HALF + .04, ZSPAN = 1 - ZLOW*2;             // half the width of the green bar, and how far its middle can roam
const newZone = () => ({zone:ZLOW + Math.random()*ZSPAN, goal:null, pace:0, zv:0});
function moveZone(w, dt){                                    // drifts to one random spot after another, each at its own speed, and never outruns the marker
  if (w.goal == null || Math.abs(w.goal - w.zone) < .03){
    let g; do g = ZLOW + Math.random()*ZSPAN; while (Math.abs(g - w.zone) < .12); w.goal = g; w.pace = .12 + Math.random()*.3;
  }
  w.zv += (Math.sign(w.goal - w.zone)*w.pace - w.zv)*Math.min(1, dt*5); w.zone = Math.min(1 - ZLOW, Math.max(ZLOW, w.zone + w.zv*dt));
}
function startJob(b){
  mode = 'job'; b.who = me; welding.bay = b; welding.on = false; letGo(); weldReset(); vx = vz = 0;
  const [x,z] = spot(b); me.g.position.set(x,.1,z); me.g.rotation.y = 0; document.body.classList.add('welding'); $('weld').hidden = false; ui();
}
function weldReset(){ Object.assign(welding, {heat:0, hit:0, all:0, t:0, inside:false, bead:[], ...newZone()}); }
function leaveJob(){
  const b = welding.bay; b.who = null; b.busy = false; welding.bay = null; welding.on = false; mode = 'play'; yaw = 0;
  me.g.position.set(b.x, .1, b.z + 2); me.g.rotation.y = Math.PI; document.body.classList.remove('welding'); $('weld').hidden = true;
}
function press(on){
  if (mode !== 'job') return; const b = welding.bay;
  if (on && b.job && !b.job.drop && b.step === 1){ clampSound(b.p); spark(b.x,1.6,b.z+.3,6,'#ffe9b0',{v:2,life:.3}); work(b, Math.max(secs(b)/8, .8)); }
  welding.on = on;
}
$('torch').addEventListener('pointerdown', e => { e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch (x) {} press(true); });
for (const n of ['pointerup','pointercancel','lostpointercapture']) $('torch').addEventListener(n, () => press(false));
$('weldDone').addEventListener('click', leaveJob); $('weldBtn').addEventListener('click', () => bayNear && startJob(bayNear));
$('steps').innerHTML = TOOL_IDS.map(k => `<li>${TOOLS[k].step}</li>`).join('');
const TIPS = ['Hold the button to cut the steel.', 'Tap fast to clamp the parts together.', 'Hold and let go to keep the marker in the green.', 'Hold the button to grind it smooth.'];
let uiKey = '';
function ui(){
  const b = welding.bay; if (!b) return; const j = b.job && !b.job.drop, key = j ? b.step + b.job.name : 'wait'; if (key === uiKey) return; uiKey = key;
  [...$('steps').children].forEach((l,i) => l.className = !j ? '' : i < b.step ? 'ok' : i === b.step ? 'on' : '');
  $('weldTip').textContent = j ? TIPS[b.step] : 'Next job is on its way.'; $('torch').textContent = j ? TOOLS[TOOL_IDS[b.step]].verb : 'Wait'; $('torch').disabled = !j;
}
const cx = $('seam').getContext('2d');
function stepJob(dt){
  const b = welding.bay; if (!b) return; const w = welding, j = b.job && !b.job.drop; if (!b.job) { b.busy = false; w.on = false; weldReset(); }
  if (j){
    if (b.step === 2){
      w.t += dt; w.heat = Math.min(1, Math.max(0, w.heat + (w.on ? .95 : -.8)*dt)); moveZone(w, dt);
      const d = w.heat - w.zone, ok = Math.abs(d) < HALF; if (ok) w.inside = true;
      if (w.inside || w.t > 1.6){ w.all += dt; if (ok) w.hit += dt; }
      b.q = w.all ? w.hit/w.all : 0; b.busy = w.heat > .12; w.bead.push([b.p, ok ? 0 : d < 0 ? -1 : 1]);
      work(b, dt*PLAYER_SPEED*evIs('work')*(ok ? 1 : w.heat > .12 ? .4 : 0));
    } else if (b.step === 1) b.busy = false;
    else { b.busy = w.on; if (w.on) work(b, dt*PLAYER_SPEED*evIs('work')); }
  }
  ui(); drawJob(b, w);
}
function drawJob(b, w){
  const W = 900, H = 190, g = cx; g.fillStyle = '#2b3950'; g.fillRect(0,0,W,H);
  g.fillStyle = '#8b98a6'; g.fillRect(20,18,860,42); g.fillStyle = '#76838f'; g.fillRect(20,64,860,42); g.fillStyle = '#1b2431'; g.fillRect(20,59,860,6);
  const j = b.job; if (!j) return; const bar = (p,c) => { g.fillStyle = '#0d1522'; g.fillRect(20,126,860,46); g.fillStyle = c; g.fillRect(26,132,848*p,34); };
  if (b.step === 0){ g.fillStyle = '#46d8ff'; g.fillRect(20,56,860*b.p,12); bar(b.p,'#46d8ff'); }
  if (b.step === 1){ for (let i = 0; i < 5; i++){ const on = b.p > i/5; g.fillStyle = on ? '#ffd23f' : '#4a5a70'; g.fillRect(90+i*170,on ? 24 : 6,40,on ? 76 : 40); } bar(b.p,'#ffd23f'); }
  if (b.step >= 2){ for (const [p,c] of w.bead){ g.fillStyle = b.step > 2 && p < b.p ? '#dfe7ee' : c === 0 ? '#ffb03a' : c < 0 ? '#5b4a44' : '#7a1f12'; g.beginPath(); g.ellipse(26+848*p,62,11,c === 0 ? 17 : c < 0 ? 8 : 25,0,0,7); g.fill(); } }
  if (b.step === 3) bar(b.p,'#ff9a2e');
  if (b.step === 2){
    g.fillStyle = '#0d1522'; g.fillRect(20,126,860,46); g.fillStyle = '#35c26b'; g.fillRect(20+860*(w.zone-HALF),126,860*HALF*2,46);
    g.fillStyle = '#fff'; g.fillRect(20+860*w.heat-7,116,14,66); g.fillStyle = '#ff7a1a'; g.fillRect(20+860*w.heat-3,116,6,66);
  }
}

// ---- camera
const camAt = new THREE.Vector3(0,3,12), want = new THREE.Vector3(), from = new THREE.Vector3(3,9,20);
function clipCam(a, b){                                      // stop before walls
  let k = 1; const d = [b.x-a.x, b.y-a.y, b.z-a.z], o = [a.x,a.y,a.z];
  for (const s of solids){ if (!s.wall) continue; const lo = [s.x0-.4,s.y0,s.z0-.4], hi = [s.x1+.4,s.y1,s.z1+.4]; let t0 = 0, t1 = 1;
    for (let i = 0; i < 3 && t0 <= t1; i++){ if (Math.abs(d[i]) < 1e-6){ if (o[i] < lo[i] || o[i] > hi[i]) t0 = 2; continue; } const u = (lo[i]-o[i])/d[i], v = (hi[i]-o[i])/d[i]; t0 = Math.max(t0, Math.min(u,v)); t1 = Math.min(t1, Math.max(u,v)); }
    if (t0 <= t1 && t0 > 0) k = Math.min(k, t0); }
  b.lerpVectors(a, b, Math.max(.15,k));
}
function stepCamera(dt){
  const p = me.g.position, tall = innerHeight > innerWidth; let e = 1 - Math.exp(-9*dt);
  if (mode === 'title'){ const a = T*.12 + .3; want.set(Math.sin(a)*21, 9.5, Math.cos(a)*21 - 1); from.lerp(want, T < .1 ? 1 : e); camAt.set(0,tall ? -4 : 1,-3); }
  else if (mode === 'fly') tripCamera(dt);
  else if (mode === 'job'){ const b = welding.bay; want.set(b.x + 1.7, tall ? 4.6 : 4, b.z + (tall ? 7.2 : 5.6)); camAt.lerp(want.clone().set(b.x, tall ? .5 : .9, b.z), e); want.set(b.x + 1.7, tall ? 4.6 : 4, b.z + (tall ? 7.2 : 5.6)); from.lerp(want, 1 - Math.exp(-6*dt)); }
  else {
    const d = tall ? 12.5 : 10; want.set(p.x, p.y + 2.1, p.z); camAt.lerp(want, 1 - Math.exp(-14*dt));
    want.set(camAt.x + Math.sin(yaw)*Math.cos(pitch)*d, camAt.y + Math.sin(pitch)*d, camAt.z + Math.cos(yaw)*Math.cos(pitch)*d); clipCam(camAt, want); from.lerp(want, e);
  }
  show.shake = S.world !== 'earth' ? 0 : show.shake*Math.exp(-3.2*dt); if (show.shake < .01) show.shake = 0;   // always dies away; only Earth shakes
  camera.position.copy(from); if (show.shake){ camera.position.x += Math.sin(T*71)*show.shake*.7; camera.position.y += Math.sin(T*89)*show.shake*.6; } camera.lookAt(camAt);
  const near2 = (x,y,z) => mode === 'title' ? 0 : Math.min(1, Math.max(0, (Math.hypot(x-from.x, y-from.y, z-from.z) - 5)/2));   // signs fade when close
  for (const q of pads) q.lab.material.opacity = near2(q.x, 3.5, q.z);
  for (const b of bays){ const o = near2(b.x, 4, b.z); b.tag.material.opacity = b.bg.material.opacity = b.fg.material.opacity = o; b.bg.material.transparent = b.fg.material.transparent = true; b.sign.material.opacity = mode === 'job' ? 0 : near2(b.x, 1, b.z); }
}
function resize(){ renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth/innerHeight; camera.fov = innerWidth < innerHeight ? 62 : 52; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

// ---- arrow and goal line
const arrow = new THREE.Group(); scene.add(arrow); { const m = mat('#ffd23f',{emissive:'#ff9500',emissiveIntensity:.8}); cyl(arrow,.55,0,.9,m,0,0,0,4); cyl(arrow,.2,.2,.7,m,0,.75,0,4); }
function goal(){
  if (!S.jobs) return {at:[bays[0].x,bays[0].z], text:'Walk to a bench and start a job', p:0, y:4.9};
  { const w = nextWorld(); if (w && S.stock >= WORLDS[w].unlock){ const q = pads.find(q => q.id === 'sea' && q.o && q.o.shares || q.id === 'moon'); return {at:[q.x,q.z], y:4.6, p:1, text:`You can unlock ${WORLDS[w].the} at the travel pad`}; } }
  { const q = pads.find(q => q.id === 'shop'); if (q.o && q.o.bundle && S.coins >= q.o.cost) return {at:[q.x,q.z], y:4.6, p:1, text:'You can buy all tools and the shop at once'}; }
  let buyable = pads.filter(p => p.o && p.o.cost != null); const last = buyable.filter(p => p.id !== 'hire' && p.id !== 'train'); if (S.shop === MAX_TIER) buyable = last;   // nothing left but crew upgrades: no goal box
  if (!buyable.length) return {text:'', p:1};
  const q = buyable.reduce((a,b) => b.o.cost < a.o.cost ? b : a), can = S.coins >= q.o.cost;
  return {at:can ? [q.x,q.z] : null, y:TOOLS[q.id] || /hire|train/.test(q.id) ? 6 : 4.6, p:Math.min(1,S.coins/q.o.cost), text:can ? `Stand on the pad: ${q.o.t}` : `Next: ${q.o.t} (${fmt(q.o.cost)})`};
}
const perSec = n => n < 100 ? String(+n.toFixed(1)) : fmt(n);     // small crews need the decimal
let hudWait = 0, shown = 0, popEnd = 0;
function stepHud(dt){
  shown += (S.coins - shown)*(1 - Math.exp(-10*dt)); if (Math.abs(S.coins-shown) < 1) shown = S.coins; $('cash').textContent = fmt(shown);
  const o = goal(); arrow.visible = mode === 'play' && !!o.at; if (o.at){ arrow.position.set(o.at[0], o.y + Math.sin(T*4)*.25, o.at[1]); arrow.rotation.y = T*2; }
  hudWait -= dt; if (hudWait > 0) return; hudWait = .25; refreshPads(); showZones(); showRocket(); drawTravel(); $('other').hidden = !S.sea; $('other').textContent = otherWorlds().map(w => `${WORLDS[w].name} earns ${perSec(passive(S.parked[w], w))} a second`).join('\n');
  $('rate').textContent = S.workers ? `Crew earns ${perSec(crewNow())} a second` : 'No crew yet'; $('goalText').textContent = o.text; $('goal').hidden = !o.text; $('goalBar').style.width = o.p*100 + '%';
  $('stockBtn').hidden = !hasStock(); $('stockNum').textContent = `${fmt(S.stock)} Stock`; $('stockNext').hidden = !megaAny(); $('stockNext').textContent = `+${fmt(S.pending)} when you reset`; $('stockBar').style.width = (S.shop === MAX_TIER ? Math.min(1, held()/nextShareAt())*100 : 0) + '%';
  $('goal').style.top = innerWidth < 760 && innerHeight > 480 ? $('money').offsetTop + $('money').offsetHeight + 8 + 'px' : '';
  drawEvent();
  $('boost').hidden = boost <= 0; $('boost').textContent = `Double pay: ${Math.ceil(boost)}s`;
}
function popup(t){ const e = $('pop'); e.replaceChildren(...t.split('\n').flatMap((l,i) => i ? [document.createElement('br'), l] : [l])); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }

// ---- menus
function openMenu(){
  if (mode === 'job') leaveJob(); mode = 'menu'; letGo(); $('menu').hidden = false; $('restart').textContent = 'Erase saved game'; sure = false; const m = Math.max(1,Math.round(S.t/60));
  $('menuTitle').textContent = 'Paused'; drawReset();
  $('menuText').textContent = `${S.sea ? WORLDS[S.world].name + ', ' : ''}${shopName(S.shop)}, tier ${S.shop} of ${MAX_TIER}. ${S.jobs} jobs done in ${m} ${m === 1 ? 'minute' : 'minutes'}.${S.mult > 1 ? ` Pay multiplier: ${X(S.mult)}.` : ''}${S.shop === MAX_TIER ? ` A reset pays you ${fmt(S.pending)} Stock and takes ${S.sea ? allShops() : 'you'} back to Rusty.${lostJets()}` : ''}`;
}
function closeMenu(){ $('codes').hidden = $('menu').hidden = $('market').hidden = true; mode = 'play'; }
let sure = false;
$('menuBtn').addEventListener('click', () => openMenu()); $('resume').addEventListener('click', closeMenu);
const silentLabel = () => { $('silent').hidden = $('silentText').hidden = !IPHONE; $('silent').textContent = `Sound in silent mode: ${loudInSilent ? 'on' : 'off'}`; };
silentLabel(); $('silent').addEventListener('click', () => { loudInSilent = !loudInSilent; try { localStorage.setItem('weldworks-silent', loudInSilent ? '1' : '0'); } catch (e) {} silentLabel(); audioOn(); });
$('restart').addEventListener('click', () => { if (!sure){ sure = true; $('restart').textContent = 'Tap again to erase everything'; return; } S = START(); resetAll(); shown = 0; save(true); closeMenu(); });
$('mute').addEventListener('click', () => { snd.on = !snd.on; $('mute').textContent = snd.on ? 'Sound on' : 'Sound off'; if (snd.out) snd.out.gain.value = snd.on ? VOL : 0; audioOn(); });
$('play').addEventListener('click', () => { if (!ready) return; audioOn(); $('title').hidden = true; $('hud').hidden = false; mode = 'play'; from.set(3,8,18); away(); });

// ---- saving: this browser at once, the player's own account copy when signed in
const KEY = 'weldworks3'; let cloud = null, cloudBusy = false, cloudDirty = false, lastCloud = 0, ready = false;
const good = d => d && d.v === 3 && d.tools && SHOPS[d.shop];
const shopScore = d => d ? d.shop*1e4 + TOOL_IDS.reduce((a,k)=>a+d.tools[k],0)*100 + d.workers*10 + d.train : 0;
const score = d => (d.stars + (d.resets||0))*1e6 + ((d.lv ? d.sea : d.moon)?2e5:0) + ((d.lv ? d.moon : d.space)?4e5:0) + (d.dragon?5e3:0) + (d.dragonSea?5e3:0) + (d.dragonMoon?5e3:0) + (d.dragonSpace?5e3:0) + shopScore(d) + shopScore(d.other) + Object.values(d.parked || {}).reduce((a,o) => a + shopScore(o), 0);
// Saves from before 2027 (no lv) had the Moon as second world and Deep Space as third. Now the second is the Deep Sea and the third the Moon:
// everything you had moves along with its place in the order. The very old field other held the one parked shop.
function reorder(d){
  if (d.lv) return d; const to = {earth:'earth', moon:'sea', space:'moon'}, was = {...(d.parked || {})}, jet = d.jet || {}, world = d.world || 'earth'; if (d.other) was[world === 'moon' ? 'earth' : 'moon'] = d.other;
  const n = {...d, lv:2, sea:!!d.moon, moon:!!(d.moon && d.space), world:to[world] || 'earth', permSea:d.permMoon || {}, permMoon:d.permSpace || {}, dragonSea:!!d.dragonMoon, dragonMoon:!!d.dragonSpace, jet:{earth:!!jet.earth, sea:!!jet.moon, moon:!!jet.space}, parked:{}, other:null};
  for (const w in was) if (to[w]) n.parked[to[w]] = {...was[w]};
  if (d.space && !d.spv){ const o = world === 'space' ? n : n.parked.moon; if (o) o.coins = (+o.coins || 0)*1e6; n.big = true; }   // third-world pay and prices went up a million times on 2026-12-30
  for (const k of ['space','permSpace','dragonSpace','spv']) delete n[k]; return n;
}
function take(old){ const d = reorder(JSON.parse(JSON.stringify(old))); S = {...START(), ...d}; S.stock = +S.stock || 0; S.pending = +S.pending || 0; S.earned = Math.max(+S.earned || 0, S.stock); S.perm = S.perm || {}; S.permSea = S.permSea || {}; S.permMoon = S.permMoon || {}; if (!S.sea) S.moon = false; S.jet = {...START().jet, ...S.jet}; S.peak = +S.peak || 0; if (d.mult == null) S.mult = Math.pow(2, S.stars);
  { const old = d.rate || .05, base = Math.pow(2, S.stars); if (old !== MULT_PER_SHARE && S.mult > base) S.mult = base + (S.mult - base)*MULT_PER_SHARE/old; S.rate = MULT_PER_SHARE; }   // a saved multiplier follows the pay per share
  S.workers = Math.min(S.workers, SHOPS[S.shop].workers);
  if (!WORLDS[S.world] || !isOpen(S.world)) S.world = 'earth';
  const kept = S.parked || {}; S.parked = {}; for (const w of otherWorlds()) S.parked[w] = {...freshShop(), ...(kept[w] || {})};
  if (S.big) S.peak = Math.max(S.peak, held()); delete S.big; }
function save(now){
  S.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  cloudDirty = true; if (cloud && !cloudBusy && (now ? T - lastCloud > 3 : T - lastCloud > 20)) push();
}
async function push(){ cloudBusy = true; cloudDirty = false; lastCloud = T; try { await cloud.set(JSON.parse(JSON.stringify(S))); synced = true; } catch (e) {} cloudBusy = false; }
async function openCloud(){
  if (!window.claude || !claude.use) return;
  const [db,user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
  const id = await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/save`), snap = await doc.get();
  if (!snap.exists && snap.metadata && snap.metadata.fromCache) return;   // no answer yet: do not overwrite
  if (snap.exists && good(snap.data()) && (snap.data().ts > S.ts || !S.jobs) && (mode === 'title' || score(snap.data()) > score(S))){ take(snap.data()); resetAll(); shown = S.coins; }
  cloud = doc;
}
function away(){                                             // the crew keeps earning while the game is closed
  const s = S.ts ? (Date.now() - S.ts)/1000 : 0, paid = w => Math.min(7200*(1 + perm('night',w)), s)*nightPct(perm('night',w))/100;   // each shop has its own Night shift
  const made = [S.world, ...otherWorlds()].map(w => [w, shopAt(w), Math.floor(passive(shopAt(w), w)*paid(w))]).filter(m => m[2] > 0);
  if (s > 60 && made.length){ for (const [,o,c] of made) o.coins += c; popup('While you were away\n' + (S.sea ? made.map(([w,,c]) => `${WORLDS[w].name} made ${fmt(c)} ${w === 'earth' ? 'coins' : COINS[w].name}`).join('\n') : `your crew made ${fmt(made[0][2])} coins`)); } S.ts = Date.now();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); else { last = 0; if (mode !== 'title') away(); } });
addEventListener('pagehide', () => save(true));

// ---- main loop
let last = 0, saveWait = 2, slow = 16;
function step(dt){
  T += dt; if (mode !== 'menu'){
    if (mode !== 'title') { S.t += dt; boost = Math.max(0, boost - dt); for (const w in S.parked) S.parked[w].coins += passive(S.parked[w], w)*dt; stepStock(); stepEvents(dt); }
    stepTrip(dt); stepCrew(dt); stepClimb(); stepPlayer(dt); if (mode === 'job') stepJob(dt); stepBays(dt); if (mode === 'play') stepPads(dt);
    for (const k in built){ const b = built[k]; if (b.grow < 1){ b.grow = Math.min(1, b.grow + dt*1.1); if (b.grow === 1) land.dirty = true; const g = b.grow; if (/lights/.test(k)){ b.g.position.y = 16*(1-g)*(1-g); continue; } b.g.scale.y = g < 1 ? g*(1 + Math.sin(g*Math.PI)*.35) : 1; } if (b.step) b.step(dt,T); }
    if (S.world === 'sea') stepSea(dt); stepSparks(dt); stepEffects(dt); stepShow(dt); stepCamera(dt);
  }
  stepSound();
  if (mode !== 'title') stepHud(dt);
  if (mode !== 'title' && (saveWait -= dt) < 0){ saveWait = 5; save(false); hintCode(); }
}
function frame(now){ requestAnimationFrame(frame); const dt = last ? Math.min(.05, (now-last)/1000) : .016; 
  if (last && now - last < 250){ slow += ((now - last) - slow)*.06; fxQ = slow > 30 ? .3 : slow > 22 ? .6 : 1; }   // fewer particles on a slow phone
  last = now; step(dt); renderer.render(scene, camera); }

async function start(data){
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (good(d)) take(d); } catch (e) {}
  if (good(data)) take(data);
  paintClimbSign();
  resize(); resetAll(); shown = S.coins; renderer.compile(scene, camera); requestAnimationFrame(frame);   // compile now, so no effect stutters the first time
  if (document.fonts) Promise.all([document.fonts.load('40px "Lilita One"')]).then(() => { pads.forEach(p => p.key = ''); refreshPads(); ZONES.forEach(z => z.draw()); paintClimbSign(); bays.forEach((b,i) => b.open || lockSign(b,i)); }).catch(() => {});
  await Promise.race([openCloud().catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
  ready = true; $('play').textContent = S.jobs ? 'Continue' : 'Play';
}
const hot = window.claude && claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => S);
if (hot && hot.ready) hot.ready(start); else start(hot ? hot.data : null);
