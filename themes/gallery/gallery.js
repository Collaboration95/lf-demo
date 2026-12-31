const $ = id => document.getElementById(id);
const el = (tag, cls) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  return node;
};
const themes = await fetch('themes.json').then(r => r.json());
const decks = {
  'pocket-bellows': '../deck/',
  'last-train': 'last-train/deck.html',
  'echo-glass': 'echo-glass/deck.html',
  'red-edition': 'red-edition/deck.html'
};
const scenes = {gap: 'Long gap', one: 'One move', cockpit: 'Cockpit', how: 'Architecture', cover: 'Cover'};
const keys = Object.keys(scenes);
const params = new URLSearchParams(location.search);
const still = params.has('still');
const picking = params.has('pick');
$('copy').hidden = !picking;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const frozen = () => still || motion.matches;
const nav = document.querySelector('nav');
const underline = el('i');
underline.id = 'indicator';
nav.append(underline);
if (still) underline.style.transition = 'none';

let world, scene, gridScene, shown;
const buttons = new Map();
const tiles = [];
const swatches = [];
let generation = 0;

const storageKey = 'between-looks.picks';
let picks = new Set();
if (picking) try { picks = new Set(JSON.parse(localStorage.getItem(storageKey))); } catch {}
const chosen = () => themes.filter(t => picks.has(t.slug));
function syncPicks() {
  if (!picking) return;
  for (const button of document.querySelectorAll('.pick')) {
    button.setAttribute('aria-pressed', picks.has(button.dataset.slug));
  }
  const n = chosen().length;
  $('copy').disabled = !n;
  $('copy').querySelector('b').textContent = n || '';
  $('copy').querySelector('span').textContent = 'Copy my picks';
}
function heart(theme) {
  const button = el('button', 'pick');
  button.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>';
  button.setAttribute('aria-label', 'Favourite ' + theme.name);
  button.title = 'Favourite ' + theme.name;
  button.dataset.slug = theme.slug;
  button.onclick = () => {
    if (picks.has(theme.slug)) picks.delete(theme.slug);
    else picks.add(theme.slug);
    try { localStorage.setItem(storageKey, JSON.stringify([...picks])); } catch {}
    syncPicks();
  };
  return button;
}
let resetCopy;
$('copy').onclick = async () => {
  const names = chosen().map(t => t.name).join('\n');
  try {
    await navigator.clipboard.writeText(names);
    $('copy').querySelector('span').textContent = 'Copied';
    clearTimeout(resetCopy);
    resetCopy = setTimeout(syncPicks, 1500);
  } catch {
    $('names').value = names;
    document.querySelector('dialog').showModal();
    $('names').select();
  }
};

for (const key of keys) {
  const button = el('button');
  button.textContent = scenes[key];
  button.title = 'Change scene (← →)';
  button.onclick = () => navigate(world, key);
  nav.append(button);
  buttons.set(key, button);
}
function moveIndicator() {
  const tab = buttons.get(scene);
  underline.style.width = tab.offsetWidth + 'px';
  underline.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
}
for (const theme of themes) {
  const tile = el('div', 'world');
  const link = el('a');
  const print = el('span', 'print');
  const name = el('span', 'title');
  print.style.setProperty('--field', theme.field);
  name.textContent = theme.name;
  link.title = theme.made_of;
  link.append(print, name);
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(theme, scene);
  };
  tile.append(link);
  if (picking) tile.append(heart(theme));
  $('sheet').append(tile);
  tiles.push({theme, link, print});

  const swatch = el('button');
  const thumb = el('canvas');
  thumb.width = 224;
  thumb.height = 126;
  const label = el('span');
  label.textContent = theme.name;
  swatch.append(thumb, label);
  swatch.title = theme.name;
  swatch.setAttribute('aria-label', theme.name);
  swatch.style.setProperty('--field', theme.field);
  swatch.onclick = () => navigate(theme, scene);
  $('worlds').append(swatch);
  swatches.push(swatch);
}

// Decode away from the sheet. Nothing with a failed source enters the DOM.
const loader = new Worker(new URL('./prints.js', import.meta.url));
const pending = new Map();
loader.onmessage = ({data: {file, blob}}) => {
  pending.get(file)?.resolve(blob);
  pending.delete(file);
};
async function loadPrint(file) {
  if (!pending.has(file)) {
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    pending.set(file, {promise, resolve});
    loader.postMessage(file);
  }
  const blob = await pending.get(file).promise;
  if (!blob) return;
  const image = new Image();
  image.alt = '';
  image.src = URL.createObjectURL(blob);
  try {
    await image.decode();
    return image;
  } catch {
    return;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}
async function showSheet(key) {
  const token = ++generation;
  shown = key;
  const direction = Math.sign(keys.indexOf(key) - keys.indexOf(gridScene));
  const animate = !world && gridScene && direction && !frozen();
  const pictures = tiles.map(({theme}) => loadPrint(theme.slug + '-' + key + '.webp'));
  // Roll every strip together on a scene change. Limit the wait for slow files.
  if (animate) await Promise.race([Promise.all(pictures), new Promise(r => setTimeout(r, 200))]);
  const jobs = tiles.map(async ({print}, i) => {
    const image = await pictures[i];
    if (token !== generation) return;
    const thumb = swatches[i].querySelector('canvas');
    const ctx = thumb.getContext('2d');
    ctx.clearRect(0, 0, thumb.width, thumb.height);
    ctx.imageSmoothingQuality = 'high';
    if (image) ctx.drawImage(image, 0, 0, thumb.width, thumb.height);
    const old = print.lastElementChild;
    print.replaceChildren();
    if (!image) return;
    print.append(image);
    if (animate && old) {
      print.prepend(old);
      const timing = {duration: 310, delay: i * 8, easing: 'cubic-bezier(.24,.68,.17,1)', fill: 'both'};
      const x = n => ({transform: 'translateX(' + direction * n + '%)'});
      old.animate([x(0), x(-100)], timing);
      const shift = image.animate([x(100), x(0)], timing);
      await shift.finished.catch(() => {});
      old.remove();
      shift.cancel();
    }
  });
  await Promise.all(jobs);
  if (token === generation) {
    gridScene = key;
    if (!world) window.__ready = true;
  }
}

function stageURL() {
  return world.slug + '/' + (still ? '?still' : '') + '#' + scene;
}
function openWorld() {
  const frame = el('iframe');
  frame.src = stageURL();
  frame.allowFullscreen = true;
  frame.dataset.scene = scene;
  frame.onload = () => {
    if (!frame.isConnected) return;
    frame.contentWindow.addEventListener('keydown', onKey, true);
    // If a world uses location.hash, keep browser Back in step with its scene.
    frame.contentWindow.addEventListener('hashchange', () => {
      const key = frame.contentWindow.location.hash.slice(1);
      if (!frame.isConnected || !keys.includes(key) || key === scene || frame.dataset.scene !== scene) return;
      frame.dataset.scene = key;
      navigate(world, key);
    });
  };
  const deck = $('deck');
  const path = decks[world.slug];
  deck.hidden = !path;
  if (path) deck.href = path + (still ? '?still' : '');
  else deck.removeAttribute('href');
  $('screen').style.background = world.field;
  $('screen').replaceChildren(frame);
  $('credit').querySelector('h1').textContent = world.name;
  $('credit').querySelector('span').textContent = world.made_of;
  $('credit').querySelector('.pick')?.remove();
  if (picking) $('credit').querySelector('h1').after(heart(world));
  swatches.forEach((button, i) => button.setAttribute('aria-pressed', themes[i] === world));
  syncPicks();
}
// The load event can precede a world's awaited imports. Its first write to
// __ready signals that the scene code is running. Send only the latest request.
let check;
function settle(frame) {
  if (!frame.isConnected || !world) return;
  const child = frame.contentWindow;
  if (frame.dataset.scene !== scene && typeof child.__ready === 'boolean') {
    frame.dataset.scene = scene;
    child.postMessage({scene}, location.origin);
    check = requestAnimationFrame(() => {check = requestAnimationFrame(() => settle(frame));});
  } else if (child.__ready) window.__ready = true;
  else check = requestAnimationFrame(() => settle(frame));
}

const hash = (theme, key) => '#' + (theme ? theme.slug + '/' : '') + key;
function navigate(theme, key) {
  if (theme === world && key === scene) return;
  history[theme && !world ? 'pushState' : 'replaceState'](null, '', hash(theme, key));
  render(theme, key);
}
function render(theme, key) {
  const previous = world;
  window.__ready = false;
  scene = key;
  world = theme;
  for (const [k, button] of buttons) button.setAttribute('aria-pressed', k === scene);
  for (const tile of tiles) tile.link.href = hash(tile.theme, scene);
  $('sheet').hidden = $('home').hidden = !!world;
  $('player').hidden = $('back').hidden = !world;
  document.title = (world ? world.name + ' · ' + scenes[scene] : 'Themes') + ' · Between Looks';
  moveIndicator();
  if (shown !== scene || (previous && !world && tiles.some(t => !t.print.childElementCount))) showSheet(scene);
  else if (!world && gridScene === scene) window.__ready = true;
  if (world) {
    $('back').href = hash(null, scene);
    $('expand').href = stageURL();
    if (previous !== world) openWorld();
    const frame = $('screen').firstElementChild;
    frame.title = world.name + ' · ' + scenes[scene];
    cancelAnimationFrame(check);
    settle(frame);
    if (previous !== world) {
      window.scrollTo(0, 0);
      if (!previous && gridScene) $('back').focus({preventScroll: true});
    }
  } else {
    $('screen').replaceChildren();
    if (previous) {
      const target = tiles.find(t => t.theme === previous).link;
      target.focus({preventScroll: true});
      target.scrollIntoView({block:'nearest'});
    }
  }
}
function readLink() {
  const [first, second] = location.hash.slice(1).split('/');
  const theme = themes.find(t => t.slug === first);
  const key = theme ? second : first;
  render(theme, keys.includes(key) ? key : keys[0]);
}
function step(delta) {
  navigate(themes[(themes.indexOf(world) + themes.length + delta) % themes.length], scene);
}
function onKey(event) {
  if (event.metaKey || event.altKey || event.ctrlKey || document.querySelector('dialog').open) return;
  const dir = {ArrowLeft: -1, ArrowRight: 1}[event.key];
  if (dir) navigate(world, keys[(keys.indexOf(scene) + keys.length + dir) % keys.length]);
  else if (world && event.key === 'ArrowUp') step(-1);
  else if (world && event.key === 'ArrowDown') step(1);
  else if (world && event.key === 'Escape') navigate(null, scene);
  else return;
  event.stopImmediatePropagation();
  event.preventDefault();
}
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('back').onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(null, scene);
};
window.addEventListener('hashchange', readLink);
window.addEventListener('keydown', onKey);
syncPicks();
readLink();
new ResizeObserver(moveIndicator).observe(nav);
document.fonts.ready.then(moveIndicator);
