import {path, dots, blade, black, red, white, acid} from '../v2/red-strip/strip.js';

const $ = selector => document.querySelector(selector);
const json = async url => (await fetch(url)).json();
const [story, talk] = await Promise.all([json('shared/story.json'), json('v2/lib/talk.json')]);
const {gap, bell, human_call} = story;
const moves = gap.items;

function burst(c, x, y, radius, seed) {
  const {width, height} = c.canvas;
  const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  c.fillStyle = red;
  c.fillRect(0, 0, width, height);
  dots(c, 0, 0, width, height, 15, black, (u,v) => .5*Math.hypot(u-x/width,v-y/height)-.025);
  for (let i=0;i<168;i++) {
    const a=dice()*Math.PI*2, dx=Math.cos(a), dy=Math.sin(a);
    const length=radius*(.46+dice());
    blade(c,x+dx*1560,y+dy*1560,x+dx*length,y+dy*length,3+125*dice()**4,i%5?black:white);
  }
}

const cover = $('#scene canvas').getContext('2d');
cover.lineJoin = 'round';
burst(cover, 558, 557, 449, 287);
path(cover, 'M-5 850L1316 708V1050H-5Z',white,black,14);
dots(cover,0,846,1300,206,15,red,(u,v) => .35*v-.043);
path(cover,'M517 960L989 850 1320 808V899L1154 908 1239 922 932 940Z',black);
path(cover,'M1026 138Q1221 269 1081 480Q1191 262 1026 138M1145 234Q1201 314 1142 401Q1180 311 1145 234',black);
// Loose blocks in perspective, with their shadows falling to the right.
function block(x,y,k,angle,color) {
  cover.save();
  cover.translate(x,y);
  cover.rotate(angle);
  cover.scale(k,k);
  path(cover,'M-2 50L281 10 386 61 73 98Z',black);
  path(cover,'M0 0L228 -64 314 -38 97 26Z',color,black,10);
  path(cover,'M0 0L97 26 101 94 4 60Z',red,black,10);
  path(cover,'M97 26L314 -38 309 23 101 94Z',white,black,10);
  for(let i=0;i<10;i++)blade(cover,10+i*9,57+i*3,26+i*7,22+i*2,6,black);
  for(let i=0;i<5;i++)blade(cover,299-i*7,-24+i*10,132+i*16,27+i*4,3,red);
  blade(cover,42,-4,225,-54,6,white);
  cover.restore();
}
block(158,945,.81,-.1,white);
block(392,822,.77,-.08,acid);
block(602,891,.73,.4,red);
block(1005,956,.79,-.09,acid);
burst($('.ring canvas').getContext('2d'),365,392,322,41);

document.querySelectorAll('[data-moves]').forEach(el=>el.textContent=moves.length);
$('#scripts').textContent = talk.scripts.length;
$('#blocks').textContent = story.runs.at(-1).blocks_placed;
$('#limit').textContent = bell.limit;
$('#bell').textContent = bell.first.slice(0,5);
$('#call').textContent = human_call.at;
talk.scripts.slice(0,6).forEach(({name,time},i)=>{
  const label = document.createElement('div');
  label.style.setProperty('--offset', 4*Math.sin(i*8)+'%');
  label.style.setProperty('--tilt', 2*Math.cos(i*4)+'deg');
  const stamp = document.createElement('time');
  stamp.textContent = time;
  label.append(stamp,name);
  $('.pile').append(label);
});

function print(panel,item) {
  const canvas = $(panel+' canvas');
  const photo = new Image();
  photo.onload = () => {
    const {width, height} = canvas;
    // The overhead print uses only the upper-left 396 by 297 of the original.
    canvas.getContext('2d').drawImage(photo,0,0,width,height,0,0,width,height);
  };
  photo.src = item.frames.find(frame=>frame.camera==='overhead').src;
  $(panel+' figcaption').textContent = item.time;
}
print('.gap',gap.close);
print('.choice',story.final.items.at(-1));

// Each sheet holds four consecutive poses from gap.items, engraved ahead of
// time with Red Strip's press.js and the SO-101 mesh. No live WebGL context.
const arm = $('#robot'), scene = $('#scene'), rail = $('#move'), play = $('#play');
const prev = $('#prev'), next = $('#next'), last = moves.length;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sheets = Array.from({length:Math.ceil(last/4)},(_,i)=>{
  const image = new Image();
  image.src = 'front/moves-'+i+'.webp';
  return image;
});
rail.max = last;
$('.ticks').style.setProperty('--pitch', 100/last+'%');
let current, timer, stamp;
function show(n) {
  n = Math.min(last, Math.max(1,n));
  if (current===n) return;
  const {time,why,state} = moves[n-1];
  current = n;
  rail.value = n;
  rail.setAttribute('aria-valuetext',n+' of '+last+', '+time+', '+why+', '+state);
  $('#count').textContent = n;
  $('#time').textContent = time;
  $('#action').textContent = why;
  $('#status').textContent = state;
  prev.disabled = n===1;
  next.disabled = n===last;
  $('.ticks').style.setProperty('--progress',100*n/last+'%');
  arm.style.backgroundImage = 'url("'+sheets[Math.floor((n-1)/4)].src+'")';
  arm.style.backgroundPosition = ((n-1)%2)*100+'% '+((n-1)%4>=2?100:0)+'%';
  if (n===last) pause();
  else if (!timer) play.setAttribute("aria-label","Play moves");
  if (!reduced.matches && n>1) {
    stamp?.cancel();
    stamp = $('.shout').animate([{scale:'1.055'},{scale:'1'}],{duration:160,easing:'ease-out'});
  }
}
function pause() {
  clearInterval(timer);
  timer = null;
  play.classList.remove('playing');
  play.setAttribute('aria-label',current===last?'Replay moves':'Play moves');
}
play.onclick = () => {
  if (timer || reduced.matches) return pause();
  show(current===last?1:current+1);
  if (current===last) return;
  play.classList.add('playing');
  play.setAttribute('aria-label','Pause moves');
  timer = setInterval(()=>show(current+1),360);
};
prev.onclick = () => {pause();show(current-1)};
next.onclick = () => {pause();show(current+1)};
rail.oninput = () => {pause();show(rail.valueAsNumber)};
rail.onpointerdown = pause;
let drag;
scene.onpointerdown = e => {
  if (!e.isPrimary || e.button!==0) return;
  drag = {x:e.clientX,y:e.clientY,start:current,id:e.pointerId};
  scene.setPointerCapture(e.pointerId);
};
scene.onpointermove = e => {
  if (drag?.id!==e.pointerId) return;
  const dx=e.clientX-drag.x;
  if (Math.abs(dx)<6 && !drag.active) return;
  if (!drag.active && Math.abs(e.clientY-drag.y)>Math.abs(dx)) {drag=null;return}
  drag.active=true;
  pause();
  show(drag.start+Math.round(dx*last/scene.clientWidth));
};
scene.onpointerup = e => {
  if (drag?.id===e.pointerId && !drag.active) {pause();show(current===last?1:current+1)}
};
scene.onlostpointercapture = () => {drag=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()});
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) pause()}).observe(scene);
reduced.onchange = () => {pause();stamp?.cancel()};
show(1);
$('.player').hidden = false;
