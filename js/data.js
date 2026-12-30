// All the numbers of the game. Change them here to rebalance it.
const TOOLS = {                       // each tool does one step of every job
  cutter: {name:'Cutter',  step:'Cut',   share:.2, cost:1,   verb:'Hold to cut'},
  clamps: {name:'Clamps',  step:'Clamp', share:.2, cost:.8,  verb:'Tap to clamp'},
  welder: {name:'Welder',  step:'Weld',  share:.4, cost:1.4, verb:'Hold to weld'},
  grinder:{name:'Grinder', step:'Grind', share:.2, cost:1,   verb:'Hold to grind'}
};
const TOOL_IDS = Object.keys(TOOLS);
// Seven tiers, used for the tools and for the shop.
const TIER_NAME  = ['', 'Rusty', 'Repaired', 'Used', 'New', 'Industrial', 'Professional', 'Mega Corp'];
const TIER_COLOR = ['', '#a5572f', '#9b8a6a', '#7f93a8', '#46c07a', '#e8622a', '#2f7fd0', '#ffd23f'];
const MAX_TIER = 7;
const TOOL_SPEED = [0, 1, 1.35, 1.8, 2.4, 3.2, 4.3, 6];       // by tool tier
const TOOL_COST  = [0, 0, 60, 330, 1700, 8500, 42000, 200000]; // price of reaching that tier

// Tools can go one tier above the shop. All of them (NEED) must, before the shop can move up.
const NEED = TOOL_IDS.length;
const SHOPS = [null,
  {bays:2,  workers:1, cost:0},
  {bays:3,  workers:2, cost:275},
  {bays:4,  workers:3, cost:1625},
  {bays:5,  workers:4, cost:8750},
  {bays:6,  workers:5, cost:42500},
  {bays:8,  workers:7, cost:200000},
  {bays:10, workers:Infinity, cost:875000}   // Mega Corp: no limit on workers or training
];
// The building by shop tier: w wide, h high, side walls from z = back to z = front, floor = width of the concrete.
const SIZE = [null,
  {w:16, h:3.6, back:-14.4, front:-9.5, floor:44},
  {w:22, h:4.7, back:-14.4, front:-7.5, floor:44},
  {w:29, h:5.7, back:-15,   front:-1,   floor:44},
  {w:36, h:6.9, back:-17.2, front:1.5,  floor:44},
  {w:43, h:8.1, back:-17.2, front:3,    floor:46},
  {w:47, h:9.7, back:-18.4, front:8.5,  floor:50},
  {w:52, h:11.5,back:-19.1, front:12,   floor:55}
];
const shopName = n => n === 7 ? 'Mega Corp' : TIER_NAME[n] + ' shop';
const HIRE_COST  = [50, 260, 1400, 7000, 34000, 130000, 160000, 600000, 750000];
const hireCost = n => n < HIRE_COST.length ? HIRE_COST[n] : Math.round(900*Math.pow(1.08, n - HIRE_COST.length))*1000;
const TRAIN_COST = l => Math.round(80*Math.pow(2.05, Math.min(l,14))*Math.pow(1.2, Math.max(0,l-14))/10)*10;  // next level of work quality
const TEAMS = 9, SEEN = 18;   // benches the crew uses (one stays free for you) and the most workers drawn
const TRAIN_GAIN = .15, TRAIN_PER_SHOP = 2;                      // +15% pay a level, 2 levels a shop tier
const DRAGON_COST = 20000000, DRAGON_SPEED = 1.5;               // each shop has its own dragon, and owning it makes that shop produce this much faster. The Moon's costs WORLDS.moon.cost times more

// Jobs by shop tier: [name, size]. Size scales both the work and the pay.
const JOB_WORK = [0, 14, 20, 28, 38, 52, 70, 96];                       // seconds for a worker with tier 1 tools
const JOB_PAY  = [0, 20, 70, 270, 1050, 4200, 15000, 50000];
const JOBS = [null,
  [['Garden gate',.95],['Bar stool',.85]],
  [['Bike frame',1],['Fire pit',1.15]],
  [['Barbecue',1.1],['Stair rail',.95]],
  [['Go-kart frame',1],['Water tank',1.1]],
  [['Trailer',1.1],['Digger bucket',1]],
  [['Truck chassis',1.15],['Bridge beam',.95]],
  [['Ship propeller',1],['Rocket engine',1.2],['Robot',1.1]]
];
// The Moon shop: the same seven tiers. pay scales every job, cost scales every coin price.
// Prices rise 150 times more than pay, so the Moon takes longer even with a big pay multiplier.
const JET_COST = {earth:100, moon:200};                         // Stock, bought once for each world
const JET = {lift:6.5, top:38, run:1.3};                        // climb speed, highest flight, how much faster you move in the air
const MOON_COST = 500;                                          // Stock
const WORLDS = {earth:{name:'Earth', pay:1, cost:1, gravity:24, sun:1, hemi:1}, moon:{name:'Moon', pay:20, cost:3000, gravity:12, sun:1.15, hemi:.62}};
// Early Moon tiers cost more the bigger your pay multiplier is, so the first tiers are never over in a minute.
// 11x is the multiplier that 500 Stock gives. The effect fades with each tier and is gone at Mega Corp.
const MOON_SLOW = [0, 0, .7, .6, .5, .35, .2, .1], MOON_FROM = 11, MOON_MOST = 2000;   // by the tier you are buying
const moonSlow = (tier, mult) => Math.pow(Math.min(MOON_MOST, Math.max(1, mult/MOON_FROM)), MOON_SLOW[tier] || 0);
const MOON_JOBS = [null,
  [['Lander leg',.95],['Moon lamp',.85]],
  [['Oxygen tank',1],['Tool sled',1.15]],
  [['Solar panel',1.1],['Radio dish',.95]],
  [['Moon rover',1],['Air lock',1.1]],
  [['Moon drill',1.1],['Satellite',1]],
  [['Lander',1.15],['Dome frame',.95]],
  [['Station ring',1],['Rocket engine',1.2],['Robot',1.1]]
];
const jobsFor = (tier, w) => (w === 'moon' ? MOON_JOBS : JOBS)[tier];
const jobPay = (tier, w) => JOB_PAY[tier]*WORLDS[w].pay;
const CLIMB_SECS = 30;                                          // how long the golden mask on the scrap climb doubles pay
const HAND_PAY = 2;                                            // a job done by hand pays this many times a crew job
const PLAYER_SPEED = 1.5;                                       // you work faster than a worker

// Benches: where they stand and the order in which shop tiers open them.
const BAYS = [[0,-2],[-8,-2],[8,-2],[0,-10],[-8,-10],[8,-10],[16,-2],[-16,-2],[16,-10],[-16,-10]];

function fmt(n){
  n = Math.floor(n + 1e-6);
  if (n < 10000) return n.toLocaleString('en-US');
  if (n < 999500) return +(n/1e3).toFixed(n < 1e5 ? 1 : 0) + 'K';
  if (n < 1e9) return +(n/1e6).toFixed(2) + 'M';
  for (const [v,s] of [[1e9,'B'],[1e12,'T'],[1e15,'Qa'],[1e18,'Qi']]) if (n < v*1000) return +(n/v).toFixed(2) + s;
  return n.toExponential(2).replace('e+','e');
}
