// Save codes: the whole game as text you can copy and load again, here or on another device.
// On a shared claude.ai link, visitors from outside the owner's organization cannot save to their
// account, and an iPhone forgets an embedded page's own storage once the app is closed.
let synced = false, codeSure = false, codeFrom = 'title', codeHint = false;   // synced: an account save went through
const framed = (() => { try { return self !== top; } catch (e) { return true; } })();
const mayForget = () => framed && !synced;
const sumOf = s => { let h = 7; for (const c of s) h = (h*31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
function makeCode(){                                             // only what differs from a new game, so the code stays short
  const n = START(), d = {v:3, lv:2}; for (const k in S) if (JSON.stringify(S[k]) !== JSON.stringify(n[k])) d[k] = S[k];
  const t = btoa(JSON.stringify(d)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); return `WELD.${t}.${sumOf(t)}`;
}
function readCode(text){
  const m = text.replace(/\s/g,'').match(/WELD\.([\w-]+)\.(\w+)/); if (!m || sumOf(m[1]) !== m[2]) return null;
  try { const p = JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/'))), d = {...START(), ...p, lv:p.lv || 0}; return good(d) ? d : null; } catch (e) { return null; }
}
const codeSay = t => $('codeInfo').textContent = t;
function openCodes(){
  codeFrom = mode; codeSure = false; $('codeLoad').textContent = 'Load this code'; $('codeIn').value = ''; $('menu').hidden = $('title').hidden = true; $('codes').hidden = false;
  $('codeOut').hidden = $('codeCopy').hidden = !S.jobs; if (S.jobs){ save(true); $('codeOut').value = makeCode(); }
  codeSay(!S.jobs ? 'Paste a save code to carry on where you left off.' : mayForget() ? 'This device may forget your game when you close it. Copy your code and keep it in Notes, then paste it here next time.' : 'Copy your code to move this game to another device or keep a backup.');
}
function closeCodes(){ $('codes').hidden = true; $('codeIn').blur(); if (codeFrom === 'title') $('title').hidden = false; else openMenu(); }
function loadCode(){
  const d = readCode($('codeIn').value); if (!d){ codeSay('That code is not complete. Copy all of it and paste it again.'); return; }
  if (S.jobs && !codeSure){ codeSure = true; $('codeLoad').textContent = 'Tap again to replace this game'; return; }
  take(d); S.ts = Date.now(); resetAll(); shown = S.coins; save(true); $('play').textContent = 'Continue'; closeCodes(); if (codeFrom !== 'title') closeMenu(); popup('Game loaded');
}
el('codeCopy').addEventListener('click', () => {
  const o = $('codeOut'), done = () => $('codeCopy').textContent = 'Copied', pick = () => { o.focus(); o.select(); o.setSelectionRange(0, o.value.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ok ? done() : codeSay('Hold the code above and choose Copy.'); };
  try { navigator.clipboard.writeText(o.value).then(done, pick); } catch (e) { pick(); } setTimeout(() => $('codeCopy').textContent = 'Copy my code', 2500);
});
el('codeLoad').addEventListener('click', loadCode); el('codeBack').addEventListener('click', closeCodes);
for (const i of ['codeOpen','codeOpen2']) el(i).addEventListener('click', () => ready && openCodes());
el('codeIn').addEventListener('input', () => { codeSure = false; $('codeLoad').textContent = 'Load this code'; });
function hintCode(){ if (codeHint || !mayForget() || S.jobs < 5 || S.t < 60 || mode !== 'play') return; codeHint = true; popup('Your game may not be kept\nGet a save code in Menu'); }
