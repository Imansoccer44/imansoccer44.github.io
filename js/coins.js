// Each world has its own coins: gold on Earth, silver with craters on the Moon, star crystals in Deep Space.
// One drawing is used for the counter, the price signs and the pay labels.
const COINS = {
  earth:{name:'coins', color:'#ffd23f', bits:['#ffd23f','#ffb300']},
  moon:{name:'Moon coins', color:'#dfe9f7', bits:['#f2f6fc','#9fb0c6']},
  space:{name:'Star coins', color:'#7cf0ff', bits:['#38e8ff','#ff4fd8']}
};
const coin = () => COINS[S.world], coinNames = n => `${fmt(n)} ${coin().name}`;
function drawCoin(g, x, y, r, w = S.world){
  const disc = (x,y,r,c) => { g.fillStyle = c; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }; g.save(); g.lineJoin = 'round';
  if (w === 'space'){                                             // a cut crystal, half cyan and half pink
    const p = [[0,-1],[.78,-.38],[.78,.38],[0,1],[-.78,.38],[-.78,-.38]].map(([a,b]) => [x+a*r,y+b*r]), poly = (q,c) => { g.fillStyle = c; g.beginPath(); q.forEach(v => g.lineTo(...v)); g.closePath(); g.fill(); };
    g.lineWidth = r*.34; g.strokeStyle = '#14202f'; g.beginPath(); p.forEach(v => g.lineTo(...v)); g.closePath(); g.stroke();
    const c = [x,y-r*.08], f = ['#8ff6ff','#38c8ff','#8a5cff','#ff4fd8','#ff9be8','#d9fcff']; p.forEach((v,i) => poly([v,p[(i+1)%6],c], f[i]));
    g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++){ const a = i*.7854, k = r*(i%2 ? .12 : .42); g.lineTo(c[0]+Math.sin(a)*k, c[1]+Math.cos(a)*k); } g.closePath(); g.fill();
  } else {
    const [edge,face,rim,mark] = w === 'moon' ? ['#8797ad','#e6edf7','#b9c6d8','#a3b1c6'] : ['#f09a00','#ffe27a','#ffb300','#f09a00'];
    disc(x,y,r*1.16,'#14202f'); disc(x,y,r,edge); disc(x,y,r*.84,face);
    if (w === 'moon'){ for (const [a,b,k] of [[-.3,-.28,.24],[.34,.02,.17],[-.12,.4,.2],[.2,-.5,.1],[-.55,.16,.1]]){ disc(x+a*r,y+b*r,k*r,mark); disc(x+a*r+r*.03,y+b*r+r*.04,k*r*.74,rim); } }
    else { disc(x,y,r*.58,rim); g.fillStyle = '#fff2b8'; g.beginPath(); for (let i = 0; i < 10; i++){ const a = i*.6283+3.1416, k = r*(i%2 ? .2 : .46); g.lineTo(x+Math.sin(a)*k, y+Math.cos(a)*k); } g.closePath(); g.fill(); }
  }
  g.restore();
}
function coinText(g, text, y, size, color){                       // the coin and its amount, centred together on a sign
  g.font = `${size}px "Lilita One", system-ui, sans-serif`; while (g.measureText(text).width + size*1.05 > g.canvas.width - 30) g.font = `${size -= 3}px "Lilita One", system-ui, sans-serif`;
  const w = g.measureText(text).width, x = g.canvas.width/2 - (w + size*.95)/2; drawCoin(g, x + size*.36, y - size*.33, size*.4); outlined(g, text, x + size*.95 + w/2, y, size, color);
}
const coinArt = {};
function coinTheme(){                                            // the counter at the top left
  const w = S.world; if (!coinArt[w]){ const c = document.createElement('canvas'); c.width = c.height = 128; drawCoin(c.getContext('2d'), 64, 64, 52, w); coinArt[w] = `url(${c.toDataURL()})`; }
  const e = document.getElementById('cash'); e.style.setProperty('--coin', coinArt[w]); e.style.color = COINS[w].color;
}
