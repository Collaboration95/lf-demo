import {drawBellows, bellowsWidth} from '../shared/bellows.js';

const $ = id => document.getElementById(id);
const story = await fetch('shared/story.json').then(r => r.json());
const still = new URLSearchParams(location.search).has('still');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 800px)');
const frozen = () => still || reduced.matches;
const clamp = (n, max) => Math.max(0, Math.min(n, max));
const intervals = [];
const beats = [];
const runs = [];

// One entry per pair of looks, even when there was no move. Keep an open
// interval for commands at a boundary. Neither gaps nor looks span runs.
for (const run of story.runs) {
  const start = beats.length;
  runs.push(start);
  beats.push(...run.beat);
  let left = -1;
  let position = 0;
  for (let i = 0; i <= run.beat.length; i++) {
    const right = i < run.beat.length;
    if (right && run.beat[i] !== 'o') continue;
    const folds = [...run.beat.slice(left + 1, i)];
    if (folds.length || (left >= 0 && right)) {
      const pitch = bellowsWidth(folds.length) - 260;
      intervals.push({
        run, folds, left: left >= 0, right,
        first: start + Math.max(left, 0), last: start + Math.min(i, run.beat.length - 1),
        position, center: position + pitch / 2
      });
      position += pitch;
    }
    left = i;
  }
}
const longest = intervals.findIndex(d => d.run.id === story.gap.run && d.folds.length === story.gap.items.length);
const final = intervals.findIndex(d => d.run.id === story.final.run && d.folds.length === story.final.moves);
const maxWidth = bellowsWidth(intervals[longest].folds.length);
const rail = $('rail');
let current = longest;
$('maximum').textContent = intervals[longest].folds.length;
$('moves').textContent = story.totals.moves + ' moves';
$('looks').textContent = story.totals.looks + ' looks';
rail.setAttribute('aria-valuemax', intervals.length);

function readout() {
  const {run, folds, left, right} = intervals[current];
  const n = folds.length;
  const caption = !left ? 'before the first look' : !right ? 'after the last look' : 'between looks';
  const cut = folds.filter(f => f === 'x').length;
  $('count').innerHTML = '<b>' + n + '</b> move' + (n === 1 ? '' : 's') + ' ' + caption;
  $('refused').textContent = cut ? cut + (cut === 1 ? ' command refused' : ' commands refused') : '';
  $('label').textContent = run.label.replace(': ', ' · ');
  $('time').textContent = run.from + '–' + run.to;
  $('time').title = 'Run times in Singapore';
  $('long').setAttribute('aria-pressed', current === longest);
  $('final').setAttribute('aria-pressed', run.id === story.final.run);
  $('prev').disabled = current === 0;
  $('next').disabled = current === intervals.length - 1;
  rail.setAttribute('aria-valuenow', current + 1);
  rail.setAttribute('aria-valuetext', run.label + ', ' + $('count').textContent + (cut ? ', ' + cut + ' refused' : ''));
}

function resizeCanvas(canvas) {
  const {width, height} = canvas.getBoundingClientRect();
  const ratio = Math.min(Math.max(devicePixelRatio, canvas.id === 'machine' && narrow.matches ? 2 : 1), 3);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / width, canvas.height / height);
  return {ctx, width, height};
}

let machine, strip, tape, xAt;
// Snap to physical pixels when there is room. On a narrow screen, integrate
// subpixel marks in each lane so alternating moves and looks cannot alias.
function prepareTape() {
  const {ctx} = strip;
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const ratio = w / strip.width;
  const gutter = Math.round(Math.min(9 * ratio, w * .008));
  const unit = (w - gutter * (runs.length - 1) - 4 * ratio) / beats.length;
  const x = beats.map((_, i) => 2 * ratio + i * unit + runs.findLastIndex(start => start <= i) * gutter);
  xAt = i => (x[i] + .5 * unit) / ratio;
  tape = document.createElement('canvas');
  tape.width = w;
  tape.height = h;
  const paint = tape.getContext('2d');
  for (const look of [false, true]) {
    const pixels = new Float32Array(w);
    const cuts = new Float32Array(w);
    for (const [i, event] of beats.entries()) {
      if ((event === 'o') !== look) continue;
      const a = unit >= 1 ? Math.round(x[i]) : x[i];
      const b = unit >= 1 ? Math.round(x[i] + unit) : x[i] + unit;
      for (let col = Math.floor(a); col < b; col++) {
        const overlap = Math.min(b, col + 1) - Math.max(a, col);
        pixels[col] += overlap;
        if (event === 'x') cuts[col] += overlap;
      }
    }
    paint.fillStyle = look ? '#fbff81' : '#ff6564';
    for (let col = 0; col < w; col++) {
      if (!pixels[col]) continue;
      paint.globalAlpha = Math.min(1, Math.sqrt(pixels[col]));
      paint.fillRect(col, (look ? .525 : .12) * h, 1, .355 * h);
      if (cuts[col]) paint.clearRect(col, .27 * h, 1, .06 * h);
    }
  }
}
function drawStrip() {
  const {ctx, width, height} = strip;
  const {first, last} = intervals[current];
  ctx.clearRect(0, 0, width, height);
  const mid = (xAt(first) + xAt(last)) / 2;
  const size = Math.max(8, xAt(last) - xAt(first) + 5);
  const x = clamp(mid - size / 2, width - size);
  ctx.globalAlpha = .87;
  ctx.drawImage(tape, 0, 0, width, height);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, 0, size, height);
  ctx.clip();
  ctx.drawImage(tape, 0, 0, width, height);
  ctx.restore();
  ctx.strokeStyle = '#fffef8';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + .8, 2, size - 1.6, height - 4);
}

// Neighbouring intervals have one shared eye. Paint them behind the selected
// pair, at the same scale, and only within the selected run.
let camera = intervals[current].center;
function render(elapsed = Infinity) {
  const {ctx, width, height} = machine;
  const selected = intervals[current];
  const angle = narrow.matches && height > .4 * width ? -.32 : 0;
  const scale = Math.min(width * .9 / (maxWidth * Math.cos(angle)), height / (315 + maxWidth * Math.abs(Math.sin(angle))));
  ctx.clearRect(0,0,width,height);
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const paint = (d, time) => drawBellows(ctx, {
    x: d.position - camera, y: 0, folds: d.folds,
    left: d.left, right: d.right, elapsed: time, still: frozen()
  });
  if (elapsed === Infinity && current !== longest) {
    for (let step = -4; step <= 4; step++) {
      const d = intervals[current + step];
      if (step && d?.run === selected.run && Math.abs(d.center - camera) < 1600) paint(d, Infinity);
    }
    const fade = ctx.createLinearGradient(-maxWidth/2, 0, maxWidth/2, 0);
    fade.addColorStop(0, 'transparent');
    fade.addColorStop(.24, '#0004');
    fade.addColorStop(.76, '#0004');
    fade.addColorStop(1, 'transparent');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = fade;
    ctx.fillRect(-maxWidth, -150, 2 * maxWidth, 300);
    ctx.globalCompositeOperation = 'source-over';
  }
  const {settled} = paint(selected, elapsed);
  ctx.restore();
  return settled;
}

let raf;
function arrive() {
  const start = performance.now();
  function frame(now) {
    if (frozen() || render(now - start)) {
      render();
      window.__ready = true;
    } else raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
function select(index, slide = false) {
  index = clamp(index, intervals.length - 1);
  if (index === current) return;
  cancelAnimationFrame(raf);
  window.__ready = false;
  const prev = intervals[current], next = intervals[index];
  current = index;
  readout();
  drawStrip();
  const start = performance.now(), from = camera;
  const animate = slide && next.run === prev.run && !frozen();
  function frame(now) {
    const u = animate && !frozen() ? clamp((now - start) / 190, 1) : 1;
    camera = from + (next.center - from) * (1 - (1-u)**3);
    render();
    if (u < 1) raf = requestAnimationFrame(frame);
    else window.__ready = true;
  }
  frame(start);
}
function resize() {
  machine = resizeCanvas($('machine'));
  strip = resizeCanvas($('beats'));
  prepareTape();
  drawStrip();
  render();
}

function seek(x) {
  const pos = x - rail.getBoundingClientRect().left;
  let best = Infinity, index = 0;
  for (const [i, d] of intervals.entries()) {
    const distance = Math.max(xAt(d.first) - pos, pos - xAt(d.last), 0);
    if (distance < best) {best = distance; index = i;}
  }
  select(index);
}
function draggable(node, start) {
  node.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    node.setPointerCapture(e.pointerId);
    const move = start(e.clientX);
    node.onpointermove = event => {
      if (event.pointerId === e.pointerId) move(event.clientX);
    };
    node.onlostpointercapture = () => {node.onpointermove = null;};
  });
}
draggable(rail, x => {rail.focus({preventScroll:true}); seek(x); return seek;});
draggable($('instrument'), start => {
  const index = current;
  return x => select(index + Math.round((start - x) / 20), true);
});
$('prev').onclick = () => select(current - 1, true);
$('next').onclick = () => select(current + 1, true);
$('long').onclick = () => select(longest);
$('final').onclick = () => select(final);
let drift = 0;
document.querySelector('section').addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey) return;
  const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
  if (!horizontal && document.documentElement.scrollHeight > innerHeight + 1 && !rail.contains(e.target)) return;
  e.preventDefault();
  const delta = (horizontal ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 18 : 1);
  if (Math.sign(drift) !== Math.sign(delta)) drift = 0;
  drift += delta;
  const step = Math.trunc(drift / 24);
  drift -= step * 24;
  if (step) select(current + step, Math.abs(step) === 1);
}, {passive:false});
window.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const step = {ArrowRight:1, ArrowLeft:-1, PageUp:-10, PageDown:10}[e.key];
  if (step) select(current + step, Math.abs(step) === 1);
  else if (e.key === 'Home') select(0);
  else if (e.key === 'End') select(intervals.length - 1);
  else return;
  e.preventDefault();
});

// A fixed, repeatable dither keeps the deep blue field from banding.
const tile = document.createElement('canvas');
tile.width = tile.height = 180;
const grain = tile.getContext('2d');
const noise = grain.createImageData(tile.width, tile.height);
let seed = 9;
for (let i = 0; i < noise.data.length; i += 4) {
  seed = (seed * 16807) % 2147483647;
  noise.data.fill(seed % 256, i, i+3);
  noise.data[i+3] = 255;
}
grain.putImageData(noise, 0, 0);
document.body.style.setProperty('--grain', 'url(' + tile.toDataURL() + ')');
readout();
await document.fonts.ready;
resize();
const observer = new ResizeObserver(resize);
observer.observe($('instrument'));
observer.observe(rail);
reduced.addEventListener('change', resize);
if (frozen()) window.__ready = true;
else arrive();
