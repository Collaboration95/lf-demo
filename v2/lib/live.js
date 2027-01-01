// Jumps from a slide to the real Langfuse screen behind it.
//
//   import { openLive } from '../lib/live.js';
//   openLive('runs')                 on this laptop: the live page. On the public site: the saved picture
//   openLive('runs', { saved: true }) always the saved picture, for when Langfuse is not running
//
// The ids come from the events they describe, so a fresh replay gives the same links.
const project = 'http://localhost:3100/project/robot-day';
const gap = `${project}/traces/81bbd02bf400b391a6360bafd2a7e51c?observation=`;
const saved = (name) => new URL(`../../docs/langfuse/${name}.png`, import.meta.url).href;

export const screens = {
  runs: { live: `${project}/sessions?dateRange=1797732000000-1797757200000&orderBy=column-createdAt_order-ASC`, saved: saved('sessions') },
  check: { live: `${gap}b3cbe0c33ee958ca`, saved: saved('check') },
  gap: { live: `${gap}77d5aa490138406c`, saved: saved('gap') },
  tower: { live: `${project}/traces/d33275ace49198d07de1c92bd4c8d839?observation=bbd64b052d69e526`, saved: saved('tower') },
  experiments: { live: `${project}/experiments?filter=${encodeURIComponent('name;string;;contains;try 1')}`, saved: saved('experiments') },
};

const here = ['localhost', '127.0.0.1'].includes(location.hostname);

export function openLive(name, { saved: picture = false } = {}) {
  const screen = screens[name];
  if (screen) window.open(here && !picture ? screen.live : screen.saved, 'langfuse'); // one tab, reused
}
