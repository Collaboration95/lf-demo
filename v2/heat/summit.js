import * as T from 'three';
import { rise } from './field.js';

const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => t * t * (3 - 2 * t);
const fade = (t, start, end) => ease(clamp((t - start) / (end - start)));

export function summit({ camera, field, day, story }) {
  const root = document.querySelector('#summit');
  const copy = root.querySelector('#copy');
  const marks = root.querySelector('#marks');
  const markers = [...day.earlier,day.peak]
    .map(r => {
      const high = r === day.peak;
      const node = document.createElement('div');
      node.className = high ? 'point high' : 'point';
      const label = document.createElement('div');
      label.className = 'label';
      label.textContent = r.count;
      if (high) {
        const unit = document.createElement('span');
        unit.textContent = ' moves';
        const time = document.createElement('time');
        time.textContent = story.gap.items.at(-1).time;
        unit.append(time);
        label.append(unit);
      }
      node.append(label);
      marks.append(node);
      return {node, position: new T.Vector3(r.x, r.count * rise, r.z)};
    });

  const target = new T.Vector3();
  const p = new T.Vector3();
  function draw(t) {
    const offset = Math.pow(1 - ease(t), 1.5);
    const theta = offset * .70, elevation = Math.PI / 6 + offset * .48;
    target.set(day.peak.x, 193, day.peak.z + 50).multiplyScalar(offset);
    camera.position.setFromSphericalCoords(4000, Math.PI/2 - elevation, theta).add(target);
    camera.zoom = 1 + offset * 1.36;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    field.material.uniforms.reveal.value = fade(t, 0, .85);

    for (const {node, position} of markers) {
      p.copy(position).project(camera);
      // The DOM stage stays centred in the wider or taller viewport.
      const x = 960 + p.x * camera.right, y = 540 - p.y * camera.top;
      node.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      node.style.opacity = fade(x, 65, 190) * fade(1920-x, 50, 127) * fade(y, 273, 329);
    }
    marks.style.opacity = fade(t, .42, .69);
    const reveal = fade(t, .60, .89);
    copy.style.opacity = reveal;
    copy.style.transform = 'translateY(' + (1-reveal) * 32 + 'px)';
  }
  return {root, draw, duration: 1450};
}
