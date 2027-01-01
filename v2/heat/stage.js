import {experiment} from './trials.js';
import * as T from 'three';
import { readDay } from './log.js';
import { makeField } from './field.js';
import {instrument} from './instrument.js';
import {trace,december,empty} from './opening.js';
import {replay} from './replay.js';
import {circuit} from './circuit.js';
import {tower,end} from './outcome.js';
import {alarm} from './map.js';
import {scripts} from './scripts.js';
import {fitLines} from './tools.js';
import {openLive} from '../lib/live.js';
import story from '../../shared/story.json' with {type:'json'};
import copy from './copy.js';

window.__ready = false;
document.title=copy[0].title;
const day = readDay(story);
const stage = document.querySelector('#stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = new URLSearchParams(location.search).has('still');

const renderer = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
document.body.prepend(renderer.domElement);
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-960, 960, 540, -540, 1, 9200);
const field = makeField(renderer, day);
scene.add(field);
renderer.setClearColor(0x100e16);

// Slides own their annotations and camera move. The terrain and clock persist.
const tool = await instrument(renderer);
const context = {scene,camera,field,day,story,tool};
const slides=[trace,december,empty,scripts,tower,circuit,replay,alarm,experiment,end]
  .map((build,i)=>build(context,copy[i]));
const live={6:'runs',7:'check',8:'gap',9:'experiments'};
window.__slides = slides.length;
// Compile the cross sections and the shadow pass on a tiny viewport.
// Otherwise first visits can pay for shader compilation during a transition.
renderer.setSize(8,8,false);
camera.position.set(0,2400,2000);
camera.lookAt(0,0,0);
for(const mesh of scene.children) mesh.visible=true;
renderer.render(scene,camera);
tool.detail(camera,1);
tool.render();

let current = 0, elapsed = 0, last = 0, frame = 0;

function tick(now) {
  frame = 0;
  if (document.hidden) return;
  const slide = stage.hidden ? slides[2] : slides[current];
  if (last && !stage.hidden) elapsed += now - last;
  last = now;
  if (!stage.hidden && (still || reduced.matches)) elapsed = slide.duration;
  for(const obj of scene.children) obj.visible=obj===field;
  field.material.uniforms.etch.value=-1;
  field.material.uniforms.burn.value=-1;
  slides[1].blocks.visible=false;
  if (stage.hidden) {
    // Hold a text-free, wide view of the day's ridges while blanked.
    camera.position.set(0,2000,3464);
    camera.lookAt(0,0,0);
    camera.zoom=1;
    camera.updateProjectionMatrix();
  } else slide.draw(Math.min(1, elapsed / slide.duration));
  renderer.render(scene, camera);
  if (!stage.hidden) slide.overlay?.();
  document.body.style.visibility='visible';
  if (!stage.hidden && elapsed < slide.duration) frame = requestAnimationFrame(tick);
  else frame = requestAnimationFrame(() => {
    // Give the compositor a frame for the final camera and DOM labels.
    frame = 0;
    window.__ready = true;
  });
}

function wake() {
  if (frame) cancelAnimationFrame(frame);
  last = 0;
  frame = requestAnimationFrame(tick);
}

function resize() {
  window.__ready = false;
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.setProperty('--scale', scale);
  const ratio = Math.min(devicePixelRatio, Math.sqrt(3700000 / (innerWidth * innerHeight)));
  renderer.setPixelRatio(ratio);
  renderer.setSize(innerWidth, innerHeight, false);
  const w = innerWidth / scale / 2, h = innerHeight / scale / 2;
  Object.assign(camera, {left: -w, right: w, top: h, bottom: -h});
  field.material.uniforms.stageHeight.value=h;
  wake();
}

function show() {
  const wasBlank = stage.hidden;
  stage.hidden = location.hash === '#0';
  if (!stage.hidden) {
    const index = Number(location.hash.slice(1)) - 1;
    const next = slides[index] ? index : 0;
    if (!wasBlank || next !== current) elapsed = 0;
    current = next;
    slides.forEach((s, i) => s.root.hidden = current !== i);
  }
  window.__ready = false;
  wake();
}

// The next key may arrive before the asynchronous hashchange event.
function jump(n) {
  if (location.hash==='#'+n) return;
  history.pushState(null,'','#'+n);
  show();
}

addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const key = e.key.toLowerCase();
  if (/^[1-9]$/.test(key) && +key <= slides.length) jump(key);
  else switch (key) {
    case 'l':
      if(!stage.hidden && live[current+1] && !e.repeat){
        elapsed=slides[current].duration;
        wake();
        openLive(live[current+1],{saved:e.shiftKey});
      }
      break;
    case 't': jump(10); break;
    case '0': jump(stage.hidden ? current+1 : 0); break;
    case 'pagedown': case 'arrowright': case 'arrowdown': case ' ':
      jump(Math.min(current + 2, slides.length)); break;
    case 'pageup': case 'arrowleft': case 'arrowup':
      jump(Math.max(1, current)); break;
    case 'r': if (!stage.hidden && slides[current].root.id === 'replay') show(); break;
    case 'f': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); break;
    case 'c': if (!e.repeat) window.open('../../cockpit/', '_blank', 'noopener'); break;
    default: return;
  }
  e.preventDefault();
});
addEventListener('hashchange', show);
addEventListener('resize', resize);
document.addEventListener('visibilitychange', wake);
reduced.addEventListener('change', wake);
await Promise.all([document.fonts.load('720 248px Geist'), document.fonts.load('520 40px Mono'),
  ...Array.from(document.images, image => image.decode())]);
fitLines();
show();
resize();
