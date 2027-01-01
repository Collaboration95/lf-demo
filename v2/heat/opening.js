import {section,aim,fade} from './tools.js';
import {rise} from './field.js';

export function opening({camera,tool,story,day,field}) {
  const {check,items}=story.gap;
  const root=section('opening',`
    <h1>My robot kept saying “${items[0].state}”.<br><b>The gripper was empty.</b></h1>
    <div class="check">${check.time} &nbsp; Camera check<br>
       <strong>${check.held?'Holding':'Empty'} · ${Math.round(check.confidence*100)}% sure</strong></div>`);
  return {root,duration:1050,overlay:tool.render,draw(t){
    const s=fade(t,0,1);
    const p=day.peak;
    aim(camera,[p.x,p.count*rise,p.z],1586,538,1.3-.16*s,.56,.19-.16*s);
    field.material.uniforms.reveal.value=s;
    tool.detail(camera,s);
  }};
}
