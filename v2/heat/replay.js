import * as T from 'three';
import {section,aim,fade} from './tools.js';

export function replay({camera,story,day,field,tool}) {
  const {open,close,items,seconds}=story.gap;
  const root=section('replay',`
    <h1><strong></strong> <span></span><br>on one picture.</h1>
    <div class="film">
      <div class="moment"></div>
      <div class="print"><span>picture not shown</span><img alt="The next overhead picture sent to the model" src="../../${close.frames[0].src}"></div>
      <div class="wait"></div>
    </div>
    <div class="log"></div>`);
  const [count,unit]=root.querySelector('h1').children;
  const log=root.querySelector('.log');
  const rows=items.map(({time,why,state})=>{
    const row=document.createElement('div');
    row.className='row';
    for(const value of [time,why,state]){
      const cell=document.createElement('span');
      cell.textContent=value;
      row.append(cell);
    }
    return row;
  });
  const photo=root.querySelector('img');
  const moment=root.querySelector('.moment'), wait=root.querySelector('.wait');
  const {arm,mount}=tool;
  const floor=new T.Mesh(new T.PlaneGeometry(1.3,1.3),new T.ShadowMaterial({opacity:.39}));
  floor.rotation.x=-Math.PI/2;
  floor.receiveShadow=true;
  const shade=new T.Mesh(new T.PlaneGeometry(.26,.17),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;
      void main(){st=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
      void main(){gl_FragColor=vec4(.08,.01,.13,.9*exp(-19.*dot(st,st)));}`
  }));
  shade.rotation.x=-Math.PI/2;
  shade.position.y=.0005;
  mount.add(floor,shade);
  const texture=field.material.uniforms;
  const duration=12500;
  // Keep the recorded intervals, with a short hold on the first picture
  // before the first move and on the new picture at the end.
  const cue=items.map(r=>.055+.875*(r.at-items[0].at)/(close.at-items[0].at));
  let last=-1;
  function draw(t){
    let i=cue.findIndex(c=>c>t);
    if(i===-1)i=items.length;
    const next=items[Math.min(i,items.length-1)], current=items[Math.max(0,i-1)];
    const u=(i>0&&i<items.length)?fade(t,Math.max(cue[i-1]+.006,cue[i]-.027),cue[i]):0;
    arm.pose(current.joints.map((j,k)=>j+(next.joints[k]-j)*u),current.jaw+(next.jaw-current.jaw)*u);
    const done=t>=.93;
    if(last!==i+Number(done)){
      count.textContent=i;
      unit.textContent=i===1?'move':'moves';
      log.replaceChildren(...rows.slice(Math.max(0,i-5),i));
      photo.hidden=!done;
      moment.textContent=done?'Next picture  '+close.time:'Last picture  '+open.time;
      wait.textContent=done?seconds+' seconds later.':'';
      last=i+Number(done);
    }
    const q=(i+u)/items.length;
    const p=day.peak, approach=1-fade(t,0,.09);
    texture.burn.value=q;
    // A slight orbit when the gripper parks keeps both fingertips in view.
    const orbit=.48*fade(t,.85,.945);
    aim(camera,[p.x,0,p.z],1640,824,1.47+.55*approach,.55,.15+approach*.2-orbit);
    tool.camera.position.set(-.13,.33,1);
    tool.camera.lookAt(0,0,0);
    mount.rotation.y=-.16+orbit;
    tool.frame(false,2250,733,299,q,camera);
  }
  return {root,draw,duration,overlay:tool.render};
}
