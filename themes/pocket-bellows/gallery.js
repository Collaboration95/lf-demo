import {architecture} from "./pictures.js";
import {node,hero,clock} from './studio.js';
const names=['gap','one','cockpit','how','cover'];
const root=document.querySelector('main');
let stop, generation=0;
async function show() {
  const current=++generation;
  window.__ready=false;
  stop?.();
  root.replaceChildren();
  const name=names.includes(location.hash.slice(1)) ? location.hash.slice(1) : names[0];
  const stage=node(root,'section',name);
  if(name==='cockpit') {
    const release=await (await import('./cockpit.js')).cockpit(stage);
    if(generation!==current) release();
    else stop=release;
  } else stop=name==="how" ? clock(architecture(stage),355,stage) : clock(hero(stage,name),1100,stage);
}
addEventListener('hashchange',show);
addEventListener('message',({data})=>{if(names.includes(data?.scene)) location.hash=data.scene});
addEventListener('keydown',e=>{
  const d={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(d) location.hash=names[(Math.max(0,names.indexOf(location.hash.slice(1)))+d+names.length)%names.length];
});
show();
