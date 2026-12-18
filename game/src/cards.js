// Lanternfall card catalogue: every creature and spell in the Ember Court,
// plus the five duelists of the ladder. Original names, art cues and text.

export const ELEMENTS = {
  ember: { label: 'Ember',  main: '#ff7a3c', deep: '#8f2d12', glow: '#ffc46b', icon: 'flame' },
  tide:  { label: 'Tide',   main: '#3fb6d9', deep: '#14506e', glow: '#a8ecff', icon: 'wave' },
  grove: { label: 'Grove',  main: '#7ac74f', deep: '#2e5c1e', glow: '#d8ffb0', icon: 'leaf' },
  star:  { label: 'Star',   main: '#b98cff', deep: '#4a2a86', glow: '#ecd9ff', icon: 'star' },
  moon:  { label: 'Moon',   main: '#e8d27a', deep: '#77631c', glow: '#fff3c4', icon: 'moon' },
};

// ability: guard (must be attacked first) · swift (attacks at once)
// drain (heals hero for damage dealt) · blast N (on play, N to all foes)
// mend N (on play, heal hero N) · draw N (on play, draw N) · ward (shield +N)
export const CARDS = [
  { id:'cinder-imp',    name:'Cinder Imp',       cost:1, type:'creature', atk:2, hp:1, el:'ember', rarity:'common', shape:'imp',    ability:'swift',  text:'Swift. Darts in before the bell.' },
  { id:'lantern-moth',  name:'Lantern Moth',     cost:1, type:'creature', atk:1, hp:2, el:'moon',  rarity:'common', shape:'moth',   ability:'draw1',  text:'On play: draw a card.' },
  { id:'brook-sprite',  name:'Brook Sprite',     cost:2, type:'creature', atk:2, hp:3, el:'tide',  rarity:'common', shape:'sprite', ability:'mend2',  text:'On play: heal your hero 2.' },
  { id:'moss-turtle',   name:'Mossback Turtle',  cost:2, type:'creature', atk:1, hp:5, el:'grove', rarity:'common', shape:'turtle', ability:'guard',  text:'Guard. A garden that walks.' },
  { id:'ember-fox',     name:'Ember Fox',        cost:3, type:'creature', atk:4, hp:2, el:'ember', rarity:'common', shape:'fox',    ability:'swift',  text:'Swift. Nine sparks, one tail.' },
  { id:'tide-herald',   name:'Tide Herald',      cost:3, type:'creature', atk:3, hp:4, el:'tide',  rarity:'common', shape:'herald', ability:'ward3',  text:'On play: gain 3 shield.' },
  { id:'thorn-dryad',   name:'Thorn Dryad',      cost:3, type:'creature', atk:3, hp:3, el:'grove', rarity:'rare',   shape:'dryad',  ability:'drain',  text:'Drain. Her thorns drink deep.' },
  { id:'star-owl',      name:'Starlit Owl',      cost:4, type:'creature', atk:3, hp:5, el:'star',  rarity:'rare',   shape:'owl',    ability:'draw1',  text:'On play: draw a card.' },
  { id:'magma-golem',   name:'Magma Golem',      cost:4, type:'creature', atk:4, hp:6, el:'ember', rarity:'rare',   shape:'golem',  ability:'guard',  text:'Guard. The kiln that learned to walk.' },
  { id:'moon-wolf',     name:'Moon Wolf',        cost:4, type:'creature', atk:5, hp:3, el:'moon',  rarity:'rare',   shape:'wolf',   ability:'swift',  text:'Swift. It hunts by lantern-light.' },
  { id:'reef-knight',   name:'Reef Knight',      cost:5, type:'creature', atk:4, hp:7, el:'tide',  rarity:'rare',   shape:'knight', ability:'guard',  text:'Guard. Coral plate, patient blade.' },
  { id:'comet-drake',   name:'Comet Drake',      cost:5, type:'creature', atk:6, hp:4, el:'star',  rarity:'epic',   shape:'drake',  ability:'blast2', text:'On play: 2 damage to all foes.' },
  { id:'elder-treant',  name:'Elder Treant',     cost:6, type:'creature', atk:5, hp:9, el:'grove', rarity:'epic',   shape:'treant', ability:'mend4',  text:'On play: heal your hero 4.' },
  { id:'phoenix',       name:'Ash Phoenix',      cost:7, type:'creature', atk:7, hp:6, el:'ember', rarity:'epic',   shape:'phoenix',ability:'blast3', text:'On play: 3 damage to all foes.' },
  { id:'void-serpent',  name:'Void Serpent',     cost:7, type:'creature', atk:8, hp:7, el:'star',  rarity:'legend',shape:'serpent',ability:'drain',  text:'Drain. It swallows starlight whole.' },
  { id:'spark-bolt',    name:'Spark Bolt',       cost:1, type:'spell', el:'ember', rarity:'common', shape:'bolt',   ability:'zap2',   text:'Deal 2 damage to any target.' },
  { id:'healing-rain',  name:'Healing Rain',     cost:2, type:'spell', el:'tide',  rarity:'common', shape:'rain',   ability:'mend5',  text:'Heal your hero 5.' },
  { id:'wild-growth',   name:'Wild Growth',      cost:2, type:'spell', el:'grove', rarity:'common', shape:'sprout', ability:'buff22', text:'Give a friendly creature +2/+2.' },
  { id:'starfall',      name:'Starfall',         cost:4, type:'spell', el:'star',  rarity:'rare',   shape:'meteor', ability:'blast3', text:'Deal 3 damage to all enemy creatures.' },
  { id:'moon-shield',   name:'Moon Shield',      cost:2, type:'spell', el:'moon',  rarity:'common', shape:'shield', ability:'ward6',  text:'Gain 6 shield.' },
  { id:'fate-draw',     name:'Fateful Draw',     cost:3, type:'spell', el:'star',  rarity:'rare',   shape:'cards',  ability:'draw2',  text:'Draw 2 cards.' },
  { id:'ember-wave',    name:'Ember Wave',       cost:5, type:'spell', el:'ember', rarity:'epic',   shape:'wave',   ability:'blast4', text:'Deal 4 damage to all enemy creatures.' },
];

export const byId = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// Starter deck: 24 cards, two copies of the commons, one of the finishers.
export const STARTER_DECK = [
  'cinder-imp','cinder-imp','lantern-moth','lantern-moth','brook-sprite','brook-sprite',
  'moss-turtle','moss-turtle','ember-fox','ember-fox','tide-herald','tide-herald',
  'thorn-dryad','star-owl','magma-golem','moon-wolf','reef-knight','comet-drake',
  'spark-bolt','spark-bolt','healing-rain','wild-growth','moon-shield','fate-draw',
];

// Reward pool offered between duels (pick 1 of 3, it joins your deck).
export const REWARD_POOL = [
  'elder-treant','phoenix','void-serpent','starfall','ember-wave','comet-drake',
  'moon-wolf','reef-knight','star-owl','thorn-dryad','magma-golem','fate-draw',
];

export const OPPONENTS = [
  { name:'Pip the Lamplighter', title:'Keeper of the First Lantern', hp:22, el:'moon',  face:'pip',
    taunt:'Mind the wick, challenger!', deck:['lantern-moth','lantern-moth','cinder-imp','cinder-imp','brook-sprite','moss-turtle','ember-fox','spark-bolt','healing-rain','tide-herald','moon-shield','thorn-dryad','star-owl','magma-golem','moon-wolf','fate-draw'] },
  { name:'Marisol of the Tides', title:'Duelist of the Sunken Court', hp:26, el:'tide', face:'marisol',
    taunt:'The tide always collects.', deck:['brook-sprite','brook-sprite','tide-herald','tide-herald','moss-turtle','reef-knight','healing-rain','healing-rain','spark-bolt','lantern-moth','ember-fox','thorn-dryad','star-owl','moon-wolf','magma-golem','moon-shield','fate-draw','comet-drake'] },
  { name:'Old Bram the Gardener', title:'Warden of the Thorn Rows', hp:30, el:'grove', face:'bram',
    taunt:'Everything here grows teeth.', deck:['moss-turtle','moss-turtle','thorn-dryad','thorn-dryad','wild-growth','wild-growth','brook-sprite','tide-herald','magma-golem','reef-knight','elder-treant','healing-rain','lantern-moth','ember-fox','star-owl','moon-wolf','spark-bolt','moon-shield'] },
  { name:'Vesper, Star Reader', title:'Oracle of the Ninth Comet', hp:32, el:'star', face:'vesper',
    taunt:'I have already seen you lose.', deck:['star-owl','star-owl','comet-drake','comet-drake','starfall','fate-draw','fate-draw','moon-wolf','ember-fox','thorn-dryad','reef-knight','magma-golem','spark-bolt','spark-bolt','lantern-moth','tide-herald','moon-shield','void-serpent'] },
  { name:'The Ashen Sovereign', title:'Final Flame of the Ember Court', hp:36, el:'ember', face:'sovereign',
    taunt:'Kneel, or burn beautifully.', deck:['cinder-imp','ember-fox','ember-fox','magma-golem','magma-golem','phoenix','ember-wave','starfall','comet-drake','void-serpent','moon-wolf','reef-knight','thorn-dryad','spark-bolt','spark-bolt','healing-rain','tide-herald','elder-treant','fate-draw','moon-shield'] },
];

export const RARITY_COLORS = { common:'#c9d4e8', rare:'#5ec8ff', epic:'#c792ff', legend:'#ffb347' };
