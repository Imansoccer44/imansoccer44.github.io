// Stock: the second currency. It comes from the coins you hold at Mega Corp and buys permanent
// upgrades, which stay after a reset. Prices are in shares.
// A reset takes the shop back to Rusty and sets the pay multiplier from all Stock ever earned.
// Shares come from the coins you hold at Mega Corp: every new high in your balance pays Stock.
// Holding 1M gives 3 shares in all, 4M gives 6, 100M gives 30. Time alone gives nothing.
// During a run the shares wait in S.pending. A reset pays them out, together with the pay multiplier they add.
const STOCK_PER = 3, STOCK_COINS = 1e6;
// Past BIG shares in one run (Hot stock not counted) each further share takes far more coins: 10 times the Stock
// takes 10^(2/BIG_POW) = about 45,000 times the coins, not 100. Tuned so Solid gold takes about 15 hours of perfect play.
const BIG = 1e6, BIG_POW = .43;
const sharesAt = coins => { const n = STOCK_PER*Math.sqrt(coins/STOCK_COINS); return n <= BIG ? n : BIG*Math.pow(n/BIG, BIG_POW); };
const coinsAt = shares => { const n = shares <= BIG ? shares : BIG*Math.pow(shares/BIG, 1/BIG_POW); return Math.pow(n/STOCK_PER, 2)*STOCK_COINS; };   // the other way round
const nextShareAt = () => coinsAt(sharesAt(S.peak) + (1 - S.pending % 1)/stockMult());
const MULT_PER_SHARE = .02;                                     // every share ever earned, spent or not, adds this at a reset
const nextMult = () => Math.pow(2, S.stars) + MULT_PER_SHARE*Math.floor(S.earned + S.pending);   // stars: resets made before Stock existed
const canReset = () => megaAny() && nextMult() > S.mult + 1e-9;
const fmtUp = n => { let k = n; for (let i = 0; i < 40 && n > 9999 && parseShort(fmt(k)) < n; i++) k *= 1.002; return fmt(n > 9999 ? k : Math.ceil(n)); };   // never shows less than is needed
const parseShort = s => parseFloat(s.replace(/,/g,''))*({K:1e3,M:1e6,B:1e9,T:1e12,Qa:1e15,Qi:1e18,Sx:1e21,Sp:1e24,Oc:1e27,No:1e30,Dc:1e33,Ud:1e36,Dd:1e39}[s.replace(/[\d.,]/g,'')] || 1);
// Every upgrade in PERM can be bought forever; each level costs grow times the last.
const dealPct = l => { const p = 100 - 100*Math.pow(.9,l); return +p.toFixed(p < 80 ? 0 : p < 99 ? 1 : 3); };
const goldText = l => { const n = Math.floor(l/20), r = l*5 - n*100, m = 5 + 4*n;   // 20 levels make 5x certain, then 9x starts
  return n ? `Every job pays ${m-4}x` + (r ? `, ${r}% chance of ${m}x` : '') : `${r}% chance a job pays 5x`; };
const nightPct = l => Math.min(100, 20 + 10*l);                // pay while the game is closed: 20% at first, never above 100%
const PERM = {
  brand: {name:'Famous brand',  cost:10, grow:3,   text:l => `All pay ${X(Math.pow(1.5,l))}`,                  next:l => X(Math.pow(1.5,l))},
  market:{name:'Hot stock',     cost:12, grow:3,   text:l => `${X(1+.5*l)} Stock from your coins`,                   next:l => X(1+.5*l)},
  hands: {name:'Fast hands',    cost:15, grow:3.5, text:l => `All jobs ${X(Math.pow(1.15,l))} speed`,  next:l => X(Math.pow(1.15,l))},
  night: {name:'Night shift',   cost:15, grow:3,   text:l => `Away pay ${nightPct(l)}% for up to ${2+2*l} hours`, next:l => nightPct(l-1) === 100 ? `${2+2*l} hours` : `${nightPct(l)}%, ${2+2*l} hours`},
  gold:  {name:'Golden jobs',   cost:20, grow:3.5, text:l => goldText(l), next:l => goldText(l)},
  deal:  {name:'Bulk deals',    cost:40, grow:5,   text:l => `All coin prices ${dealPct(l)}% lower`, next:l => `${dealPct(l)}%`}
};
// Each world has its own levels, and they only change that world's shop. S.perm is Earth's, then S.permMoon and S.permSpace.
const permsOf = w => S[WORLDS[w].perm];
const perm = (k, w = S.world) => permsOf(w)[k] || 0;
const permCost = k => Math.round(W().stock*PERM[k].cost*Math.pow(PERM[k].grow, perm(k)));
const permPay = (w = S.world) => S.mult*Math.pow(1.5, perm('brand',w))*batch(w);
const handSpeed = (w = S.world) => Math.pow(1.15, perm('hands',w));
const permSpeed = (w = S.world) => Math.min(4, handSpeed(w));                 // jobs on screen go up to 4x faster...
const batch = (w = S.world) => handSpeed(w)/permSpeed(w);                      // ...and past that each job is a bigger batch
const goldChance = (w = S.world) => .05*perm('gold',w);
const stockMult = () => {                                        // each shop's Hot stock counts for the coins held in that shop
  const all = held(), m = w => 1 + .5*perm('market',w); return all > 0 ? [S.world, ...otherWorlds()].reduce((a,w) => a + m(w)*heldAt(w), 0)/all : m(S.world);
};
const hasStock = () => S.moon || S.shop === MAX_TIER || S.stock >= 1 || [S.perm, S.permMoon, S.permSpace].some(p => Object.values(p).some(v => v > 0));

function stepStock(){
  if (!megaAny()) return; const have = held();
  if (!S.ipo && mode === 'play'){ S.ipo = true; popup('Mega Corp is on the market\nSave up coins, then reset to collect Stock'); chord([523,784,1046,1318]); }
  if (have <= S.peak) return;                                  // only a new high counts, so spending never costs shares
  const was = Math.floor(S.pending); S.pending += (sharesAt(have) - sharesAt(S.peak))*stockMult(); S.peak = have;
  const got = Math.floor(S.pending) - was; if (!got) return;
  const b = $('stockBtn'); b.classList.remove('up'); void b.offsetWidth; b.classList.add('up');
  if (got > 4 && mode === 'play') popup(`+${fmt(got)} Stock\nyours when you reset`);
}
function buyPerm(k){
  const c = permCost(k); if (S.stock < c) return;
  S.stock -= c; permsOf(S.world)[k] = perm(k) + 1; chord([392,523,659,784,1046]); refreshPads(); drawMarket(); permFx(k); save(true);
}
const nextHere = () => nextShareAt() - otherHeld();              // the balance this shop needs for one more share
function drawMarket(){
  for (const w of ['moon','space']){ const o = WORLDS[w], e = $('perm-' + w), [b,s] = e.querySelectorAll('b,span'), q = e.querySelector('button'), on = isOpen(w), back = S.world === w; e.className = 'moon'; e.hidden = !on && w !== nextWorld();
    b.textContent = on ? `${o.name} shop` : `Unlock ${o.the}`; s.textContent = on ? `Yours forever. You are ${W().on || (S.world === 'space' ? 'in ' : 'on ')}${W().the}` : w === 'moon' ? 'A second shop. Jobs pay more, upgrades cost much more' : 'A floating space station. Jobs pay more, upgrades cost far more';
    q.textContent = on ? `Fly to ${back ? 'Earth' : o.the}` : `${fmt(o.unlock)} shares`; q.disabled = !on && S.stock < o.unlock; }
  $('marketInfo').textContent = `You have ${fmt(S.stock)} ${Math.floor(S.stock) === 1 ? 'share' : 'shares'} to spend. ` + (megaAny() ? `Your next reset pays ${fmt(S.pending)} more.` : 'At Mega Corp, saving coins builds up more for your next reset.') + (S.shop === MAX_TIER ? ` Reach ${fmtUp(nextHere())} coins to add one.` : '');
  for (const w in JET_COST){
    const o = WORLDS[w], e = $('perm-jet-' + w), [b,s] = e.querySelectorAll('b,span'), q = e.querySelector('button'), shut = !isOpen(w); e.hidden = shut && w !== nextWorld();
    b.textContent = w === 'earth' ? 'Jet pack' : `${o.name} jet pack`; s.textContent = shut ? `Unlock ${o.the} first` : `Hold the jump button to fly ${w === 'space' ? 'in' : 'on'} ${o.the}. Lasts until you reset`;
    q.textContent = S.jet[w] ? 'Owned' : `${fmt(JET_COST[w])} shares`; q.disabled = S.jet[w] || shut || S.stock < JET_COST[w];
  }
  { const e = $('perm-solid'), [b,s] = e.querySelectorAll('b,span'), q = e.querySelector('button'); e.className = 'solid'; b.textContent = 'Solid gold';
    s.textContent = S.solid ? 'Yours forever, in every world' : 'Turns your tools, shop, dragons, crew and you to gold, in every world. Looks only, yours forever'; q.textContent = S.solid ? 'Owned' : `${fmt(SOLID_COST)} shares`; q.disabled = S.solid || S.stock < SOLID_COST; }
  $('permHead').hidden = !S.moon; $('permHead').innerHTML = `<b>${W().name} upgrades</b><span>These only help your ${W().name} shop</span>`;
  for (const k in PERM){
    const u = PERM[k], l = perm(k), c = permCost(k), e = $('perm-' + k), [b,s] = e.querySelectorAll('b,span'), q = e.querySelector('button');
    b.textContent = u.name + (l ? ` ${l}` : ''); s.textContent = l ? `${u.text(l)}, next ${u.next(l+1)}` : u.text(1);
    q.textContent = `${fmt(c)} ${c === 1 ? 'share' : 'shares'}`; q.disabled = S.stock < c;
  }
}
function buyJet(w){
  if (S.jet[w] || S.stock < JET_COST[w] || !isOpen(w)) return; S.stock -= JET_COST[w]; S.jet[w] = true; dressUp(me, S.shop); jetButton(); chord([392,523,659,784,1046]); drawMarket(); permFx('jet-' + w); save(true);
}
const lostJets = () => { const n = WORLD_IDS.filter(w => S.jet[w]).length; return n ? ` You lose your jet pack${n > 1 ? 's' : ''} and have to buy ${n > 1 ? 'them' : 'it'} again.` : ''; };
function drawReset(){                                        // the same offer in the stock exchange and the pause menu
  const mega = megaAny(), ok = canReset(); resetSure = false;
  for (const b of [$('prestige'), $('marketReset')]){ b.disabled = !ok; b.textContent = ok ? `Reset for +${fmt(S.pending)} Stock` : mega ? 'Earn a share to reset' : 'Reset opens at Mega Corp'; if (ok){ const t = document.createElement('small'); t.textContent = `Pay multiplier ${X(S.mult)} to ${X(nextMult())}`; b.append(t); } }
  $('prestige').hidden = !mega;
  $('resetInfo').textContent = `${megaAny() ? `A reset pays you ${fmt(S.pending)} Stock and changes your pay multiplier from ${X(S.mult)} to ${X(Math.max(S.mult, nextMult()))}. It` : `Pay multiplier now: ${X(S.mult)}. A reset`} takes ${S.moon ? allShops() + ', with their' : 'your shop,'} tools, crew and coins back to Rusty. You keep your Stock${S.moon ? ', the Moon' : ''}${S.space ? ', Deep Space' : ''}${S.moon ? ',' : ''} and your permanent upgrades.${lostJets()} Each share adds ${MULT_PER_SHARE*100}% pay for good, even after you spend it.`;
}
let resetSure = false;
function askReset(e){
  if (!canReset()) return; if (!resetSure){ resetSure = true; e.currentTarget.textContent = 'Tap again to reset'; return; }
  const n = START(); for (const k of ['moon','space','spv','solid','stock','earned','perm','permMoon','permSpace','ipo','stars','jobs','t']) n[k] = S[k]; n.mult = nextMult(); const got = S.pending; n.stock += got; n.earned += got; n.resets = S.resets + 1; S = n; for (const w of otherWorlds()) S.parked[w] = freshShop();
  resetAll(); shown = 0; boost = 0; save(true); closeMenu(); flashScreen(); showG.visible = true; show.tail = 3; burst(3,3,3,220,12,'#35c26b'); burst(3,4,3,120,8,'#ffd23f'); chord([262,392,523,784,1046]); popup(`+${fmt(got)} Stock\nEvery job now pays ${X(S.mult)}`);
}
function openMarket(){ if (mode !== 'play') return; mode = 'menu'; letGo(); drawMarket(); drawReset(); $('market').hidden = false; }
const el = id => document.getElementById(id);                    // $ comes later, in game.js
el('perms').innerHTML = ['moon', 'space', 'jet-earth', 'jet-moon', 'jet-space', 'head', ...Object.keys(PERM), 'solid'].map(k => k === 'head' ? '<li id="permHead" hidden></li>' : `<li id="perm-${k}"><div><b></b><span></span></div><button></button></li>`).join('');
for (const k in PERM) el('perm-' + k).querySelector('button').addEventListener('click', () => buyPerm(k));
for (const w of ['moon','space']) el('perm-' + w).querySelector('button').addEventListener('click', () => { if (!isOpen(w)) return buyWorld(w); closeMenu(); travel(S.world === w ? 'earth' : w); });
el('perm-solid').querySelector('button').addEventListener('click', () => buySolid());
for (const w in JET_COST) el('perm-jet-' + w).querySelector('button').addEventListener('click', () => buyJet(w));
for (const id of ['travel','travel2']) el(id).addEventListener('click', e => travel(e.currentTarget.dataset.to));
el('stockBtn').addEventListener('click', openMarket); for (const i of ['prestige','marketReset']) el(i).addEventListener('click', e => askReset(e));
el('marketClose').addEventListener('click', () => closeMenu());
