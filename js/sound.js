// All sound is made in code. Each tool has its own sound, once for the player
// (close) and once for the crew (muffled, by distance), over a factory hum.
const snd = {ctx:null, on:true, me:null, crew:null, next:0};
const VOL = .55;
function buildSound(c){
  snd.ctx = c; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(c.destination);
  snd.out = c.createGain(); snd.out.gain.value = snd.on ? VOL : 0; snd.out.connect(lim);
  const len = c.sampleRate*2, make = f => { const b = c.createBuffer(1,len,c.sampleRate), d = b.getChannelData(0); f(d); return b; };
  snd.noise = make(d => { for (let i = 0; i < len; i++) d[i] = Math.random()*2-1; });
  snd.crackle = make(d => { let h = 0; for (let i = 0; i < len; i++){ if (Math.random() < .004) h = .5 + Math.random()*.5; h *= .995; d[i] = (Math.random()*2-1)*(.12 + h); } });
  snd.me = toolSet(c, snd.out);
  const far = c.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 2300; far.connect(snd.out); snd.far = far; snd.crew = toolSet(c, far);
  // factory hum: two low motors and moving air
  const hum = snd.hum = c.createGain(), lp = c.createBiquadFilter(); hum.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 340; lp.connect(hum).connect(snd.out);
  for (const [f,t,v] of [[58,'sawtooth',.3],[87.5,'triangle',.45],[116.8,'sawtooth',.13]]){ const o = osc(c,t,f), g = c.createGain(); g.gain.value = v; o.connect(g).connect(lp); wobble(c, g.gain, .35 + f/300, v*.3); }
  snd.rain = c.createGain(); snd.rain.gain.value = 0; loop(c,snd.noise,.8).connect(filt(c,'lowpass',2600,.3)).connect(filt(c,'highpass',350,.3)).connect(snd.rain).connect(snd.out);
  { snd.wind = c.createGain(); snd.wind.gain.value = 0; const f = filt(c,'bandpass',420,1.1), h = c.createGain(); h.gain.value = .75; loop(c,snd.noise,.6).connect(f).connect(h).connect(snd.wind).connect(snd.out); wobble(c,f.frequency,.31,190); wobble(c,h.gain,.23,.35); }
  const air = loop(c, snd.noise, .5), ag = c.createGain(); ag.gain.value = .22; air.connect(ag).connect(lp);
}
function osc(c, type, f){ const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; }
function loop(c, buf, rate = 1){ const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random()); return s; }
function wobble(c, param, hz, depth){ const o = osc(c,'sine',hz), g = c.createGain(); g.gain.value = depth; o.connect(g).connect(param); }
function filt(c, type, f, q = .7){ const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function toolSet(c, out){
  const set = {}, bus = () => { const g = c.createGain(); g.gain.value = 0; g.connect(out); return g; }, lev = v => { const g = c.createGain(); g.gain.value = v; return g; };
  { // cutter: a sharp gas hiss with a thin whine
    const g = bus(), w = osc(c,'sine',2350); loop(c,snd.noise).connect(filt(c,'highpass',3800)).connect(lev(.5)).connect(g); w.connect(lev(.07)).connect(g); wobble(c,w.frequency,11,70); set.cutter = {g, tune:t => w.frequency.setTargetAtTime(2350*t,c.currentTime,.1)}; }
  { // welder: arc crackle over a mains buzz
    const g = bus(), b = osc(c,'square',100); loop(c,snd.crackle).connect(filt(c,'bandpass',2600,.5)).connect(lev(1.5)).connect(g); b.connect(filt(c,'lowpass',620)).connect(lev(.2)).connect(g); set.welder = {g, tune:t => b.frequency.setTargetAtTime(100*t,c.currentTime,.1)}; }
  { // grinder: a motor whirr and steel scrape
    const g = bus(), a = osc(c,'sawtooth',310), b = osc(c,'sawtooth',467), f = filt(c,'bandpass',1250,.8); a.connect(f); b.connect(f); f.connect(lev(.55)).connect(g); wobble(c,a.frequency,6.5,16); wobble(c,b.frequency,5.2,22);
    loop(c,snd.noise,.9).connect(filt(c,'bandpass',5200,1.4)).connect(lev(.4)).connect(g); set.grinder = {g, tune:t => { a.frequency.setTargetAtTime(310*t,c.currentTime,.1); b.frequency.setTargetAtTime(467*t,c.currentTime,.1); }}; }
  return set;
}
// An iPhone lets a page either mix with your music and obey silent mode ("ambient"), or play in silent
// mode and pause your music ("playback", plus a looping silent clip on older ones). Mixing is the default;
// the pause menu has a switch for the other one, remembered on this device.
let loudInSilent = false; try { loudInSilent = localStorage.getItem('weldworks-silent') === '1'; } catch (e) {}
const IPHONE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let hush = null;
function silentClip(){
  const n = 8000, b = new ArrayBuffer(44 + n*2), v = new DataView(b), str = (o,s) => [...s].forEach((c,i) => v.setUint8(o+i, c.charCodeAt(0)));
  str(0,'RIFF'); v.setUint32(4,36+n*2,true); str(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,8000,true); v.setUint32(28,16000,true); v.setUint16(32,2,true); v.setUint16(34,16,true); str(36,'data'); v.setUint32(40,n*2,true);
  const a = document.createElement('audio'); a.src = URL.createObjectURL(new Blob([b],{type:'audio/wav'})); a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline',''); a.disableRemotePlayback = true; return a;
}
function useSpeaker(){
  const on = loudInSilent && snd.on && !document.hidden;
  try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'ambient'; } catch (e) {}
  if (!IPHONE) return;
  if (!on){ if (hush) hush.pause(); return; }
  hush = hush || silentClip(); if (hush.paused) hush.play().catch(() => {});   // refused until a finger lifts, then tried again
}
function audioOn(){
  useSpeaker();
  try {
    if (!snd.ctx) buildSound(new (window.AudioContext || window.webkitAudioContext)());
    if (snd.ctx.state !== 'running') snd.ctx.resume().catch(() => {});
  } catch (e) {}
}
for (const n of ['pointerup','touchend','click']) addEventListener(n, () => { if (snd.ctx && (snd.ctx.state !== 'running' || (IPHONE && loudInSilent && snd.on && (!hush || hush.paused)))) audioOn(); }, true);   // iPhones only start sound on release
document.addEventListener('visibilitychange', () => { if (snd.ctx) useSpeaker(); if (snd.ctx) document.hidden ? snd.ctx.suspend().catch(() => {}) : snd.ctx.resume().catch(() => {}); });

function tone(f, len = .12, type = 'triangle', vol = .3, slide = 1, wait = 0){
  if (!snd.ctx || !snd.on) return;
  const c = snd.ctx, t = c.currentTime + wait, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f*slide), t+len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t+len);
  o.connect(g).connect(snd.out); o.start(t); o.stop(t+len+.02);
}
const chord = (a, gap = .07) => a.forEach((f,i) => tone(f,.22,'triangle',.28,1,i*gap));
function puff(freq, len, vol, out, wait = 0, type = 'bandpass'){   // a short burst of filtered noise
  const c = snd.ctx, t = c.currentTime + wait, s = c.createBufferSource(), g = c.createGain(); s.buffer = snd.noise;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t+len); s.connect(filt(c,type,freq,.9)).connect(g).connect(out); s.start(t, Math.random()*1.5, len+.02);
}
function clank(f, vol, out, wait = 0, ring = .35){                // struck steel
  const c = snd.ctx, t = c.currentTime + wait;
  [1,2.76,5.4,8.9].forEach((m,i) => { const o = c.createOscillator(), g = c.createGain(), l = ring/(1+i*.7); o.frequency.value = f*m; g.gain.setValueAtTime(vol/(1+i), t); g.gain.exponentialRampToValueAtTime(.001, t+l); o.connect(g).connect(out); o.start(t); o.stop(t+l+.02); });
  puff(3200, .03, vol*.8, out, wait);
}
function clampSound(p){                                           // ratchet clicks, then the jaw bites
  if (!snd.ctx || !snd.on) return; for (let i = 0; i < 3; i++) puff(4200 + i*500,.02,.45,snd.out,i*.028); clank(420 + p*260,.3,snd.out,.09,.28);
}
function crewOut(x, z){                                           // place a one-off sound left or right of the camera
  const c = snd.ctx, p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), dx = x - from.x, dz = z - from.z;
  if (p.pan) p.pan.value = Math.max(-.8, Math.min(.8, (dx*Math.cos(yaw) - dz*Math.sin(yaw))/14)); p.connect(snd.far); return p;
}
const EXTRA = [                                                   // odd shop noises behind the crew
  (o,v) => { for (let i = 0; i < 3 + Math.random()*3; i++) clank(300 + Math.random()*40, .3*v, o, i*.27, .4); },            // hammer
  (o,v) => { for (let i = 0; i < 12; i++) puff(1700,.03,.55*v,o,i*.05); },                                                 // impact wrench
  (o,v) => puff(5000,.55,.4*v,o,0,'highpass'),                                                                             // air line
  (o,v) => { clank(140,.4*v,o,0,.9); clank(185,.25*v,o,.09,.7); }                                                          // steel dropped
];
function stepSound(){
  if (!snd.me) return; const c = snd.ctx, now = c.currentTime, live = mode === 'play' || mode === 'job', duck = mode === 'job' ? .6 : 1;
  const mine = {cutter:0,welder:0,grinder:0}, crewV = {cutter:0,welder:0,grinder:0}; let working = 0;
  if (live) for (const b of bays) if (b.busy && b.job){
    const k = TOOL_IDS[b.step];
    if (b.who === me){ if (k in mine) mine[k] = b.step === 2 ? .3 + welding.heat*.35 : .5; }
    else { working++; const near1 = 1/(1 + near(b)*.16); if (k in crewV) crewV[k] = Math.min(.5, crewV[k] + .3*near1*duck); }
  }
  for (const k in mine){
    const pitch = 1 + (S.tools[k]-1)*.05; if (snd[k] !== pitch){ snd[k] = pitch; snd.me[k].tune(pitch); snd.crew[k].tune(pitch*.94); }
    snd.me[k].g.gain.setTargetAtTime(mine[k]*(k === 'grinder' ? .7 : 1), now, .035); snd.crew[k].g.gain.setTargetAtTime(crewV[k], now, .12);
  }
  snd.hum.gain.setTargetAtTime(live && S.workers ? (.1 + .025*Math.min(9,S.workers))*duck : 0, now, .5);
  snd.rain.gain.setTargetAtTime(live ? ev.wet*.16 : 0, now, .3);
  snd.wind.gain.setTargetAtTime(live ? ev.gale*.7 : 0, now, .4);
  if (working && snd.on && T > snd.next){                          // more workers, more clatter
    snd.next = T + (.5 + Math.random()*2.2)/Math.sqrt(working); const w = crew[Math.random()*crew.length|0], p = w.g.position, v = duck/(1 + Math.hypot(p.x-me.g.position.x, p.z-me.g.position.z)*.1), o = crewOut(p.x,p.z);
    if (w.bay && w.bay.busy && w.bay.step === 1) clank(480 + Math.random()*180,.35*v,o); else EXTRA[Math.random()*EXTRA.length|0](o, v);
    setTimeout(() => o.disconnect(), 3000);
  }
}
