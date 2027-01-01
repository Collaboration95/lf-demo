import * as T from 'three';

export const clamp = t => Math.max(0, Math.min(1,t));
export const ease = t => t*t*(3-2*t);
export const fade = (t,a,b) => ease(clamp((t-a)/(b-a)));
export function section(id,html) {
  const root=document.createElement('section');
  root.id=id;
  root.innerHTML=html;
  document.querySelector('#stage').append(root);
  return root;
}

// Aim at a point in the terrain and put it at a specified stage pixel.
const point=new T.Vector3(), offset=new T.Vector3();
export function aim(camera,target,x,y,zoom,elevation,theta=0) {
  point.set(...target);
  camera.position.setFromSphericalCoords(4000,Math.PI/2-elevation,theta).add(point);
  camera.lookAt(point);
  offset.set((960-x)/zoom,(y-540)/zoom,0).applyQuaternion(camera.quaternion);
  camera.position.add(offset);
  camera.zoom=zoom;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

// Fit individual lines once, after the local typefaces load, before hiding
// any sections. A longer edit keeps its original anchor and line height.
export function line(text,width,cls=''){
  return `<span class="fit ${cls}" style="width:${width}px"><span>${text}</span></span>`;
}
export function fitLines(){
  const nodes=Array.from(document.querySelectorAll('.fit > span'));
  const scales=nodes.map(el=>Math.min(1,el.parentNode.clientWidth/el.offsetWidth));
  nodes.forEach((el,i)=>{if(scales[i]<1)el.style.transform='scale('+scales[i]+')'});
}
