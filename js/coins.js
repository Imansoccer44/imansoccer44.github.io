// Each world has its own coins: gold on Earth, pearls in their shells in the Deep Sea, silver with craters on the Moon.
// One drawing is used for the counter, the price signs and the pay labels.
const COINS = {
  earth:{name:'coins', color:'#ffd23f', bits:['#ffd23f','#ffb300']},
  sea:{name:'Pearls', color:'#ffd3e0', bits:['#fff1f6','#ff8fa8']},
  moon:{name:'Moon coins', color:'#dfe9f7', bits:['#f2f6fc','#9fb0c6']}
};
const coin = () => COINS[S.world], coinNames = n => `${fmt(n)} ${coin().name}`;
function drawCoin(g, x, y, r, w = S.world){
  const disc = (x,y,r,c) => { g.fillStyle = c; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }; g.save(); g.lineJoin = 'round';
  if (w === 'sea'){                                              // a pearl in an open coral shell
    const fan = (k,c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x-r*.34*k, y+r*.86*k); for (let i = 0; i <= 6; i++){ const a = -1.25 + i*.4167; g.arc(x+Math.sin(a)*r*.74, y+r*.16-Math.cos(a)*r*.74, r*.24*k, a-3.1, a+.1); } g.lineTo(x+r*.34*k, y+r*.86*k); g.closePath(); g.fill(); };
    g.strokeStyle = '#14202f'; g.lineWidth = r*.34; fan(1,'#ff7f96'); g.stroke(); fan(1,'#ff7f96');
    g.strokeStyle = '#ffc2cc'; g.lineWidth = r*.1; g.lineCap = 'round'; for (let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(x+i*r*.1, y+r*.62); g.lineTo(x+Math.sin(i*.48)*r*.74, y+r*.16-Math.cos(i*.48)*r*.74); g.stroke(); }
    disc(x,y+r*.2,r*.5,'#c98fa6'); disc(x,y+r*.18,r*.45,'#fff3ee'); disc(x+r*.08,y+r*.28,r*.3,'#ffe0ea'); disc(x-r*.15,y+r*.02,r*.14,'#ffffff');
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
