import * as T from 'three';
import {pi} from './model.js';
import {sky} from './sky.js';
import {slab} from './slab.js';
import {corner} from './corner.js';
import {estate} from './estate.js';

export function facade({scene,camera,title,day,story,renderer,M}){
  const count=document.createElement('strong');
  count.textContent=story.gap.moves+' moves.';
  title.append('One photo had to last the model ',count);

  camera.left=-28;camera.right=28;camera.top=15.75;camera.bottom=-15.75;
  sky(scene);
  scene.fog=new T.Fog(0xc9eeff,89,118);
  const sun=new T.DirectionalLight(0xffeed1,4.10);
  sun.position.set(38,60,29);
  sun.shadow.mapSize.set(4096,4096);
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:3,far:140});
  sun.castShadow=true;
  sun.shadow.bias=-.00013;sun.shadow.normalBias=.016;sun.shadow.radius=2.25;
  scene.add(sun,new T.HemisphereLight(0xc1e5ff,0xc0c9ff,1.73));
  slab(M,day);estate(M);corner(M);
  // A few black-naped terns high above the water tanks.
  for(const [x,y,z,r] of [[-16,19.96,-7,.41],[-14.37,20.45,-8,.28],[-12.98,20.08,-9,.22]]){
    for(let k of [-1,1]){
      const bend=[x+k*r*.51,y+r*.32,z+r*.09];
      M.rod('#37697a',[x,y,z],bend,r*.068,false);
      M.rod('#37697a',bend,[x+k*r,y+r*.24,z+.06],r*.042,false);
    }
  }
  const parts=M.finish();
  if(parts.infill.count+parts.highlight.count!==story.totals.moves)
    throw Error('Rendered windows do not match the day');
  renderer.domElement.setAttribute('role','img');
  renderer.domElement.setAttribute('aria-label',
    `A Singapore housing block. Each of the ${day.moves.length} windows is one robot command in order from the top left. Shutters close wherever the model had one photo for several moves. The ${story.gap.moves} red shutters mark the longest stretch.`);
  const closeBanks=shutterSequence(parts,story.gap.items);
  const target=new T.Vector3();
  function draw(p){
    const t=1-(1-p)**3;
    closeBanks(p);
    const az=(-20-10*(1-t))*pi/180,el=(10-3*(1-t))*pi/180;
    target.set(-.6-(1-t)*(14.1+8*t),10.75+(1-t)*2.3,0);
    camera.position.setFromSphericalCoords(78,pi/2-el,az).add(target);
    camera.lookAt(target);
    camera.zoom=.937+(1-t)*1.74;camera.updateProjectionMatrix();
    const show=T.MathUtils.smoothstep(p,.55,.82);
    title.style.opacity=show;
    title.style.transform=`translateY(${12*(1-show)}%)`;

  }
  return draw;
}
// The times set the rhythm, including the pauses between script invocations.
function shutterSequence({shutters,highlight},items){
  const duration=items.at(-1).at-items[0].at;
  const starts=items.map(m=>.057+.666*(m.at-items[0].at)/duration);
  const unit=new T.Object3D(),tmp=new T.Matrix4();
  const closed=new T.Color('#ff3e0b'),teal=new T.Color('#4a998a');
  const deep=new T.Color('#163f4a'),brick=new T.Color('#c32811');
  const tint=new T.Color();
  const poses=Array.from({length:shutters.count},(_,i)=>{
    shutters.getMatrixAt(i,tmp);
    return tmp.clone();
  });
  if(shutters.count!==5*items.length||highlight.count!==items.length)
    throw Error('Shutter bank and replay differ');
  return p=>{
    for(const [i,start] of starts.entries()){
      const shut=T.MathUtils.smoothstep(p,start,start+.108);
      highlight.setColorAt(i,tint.lerpColors(deep,brick,shut));
      tint.lerpColors(teal,closed,shut);
      for(let j=i*5;j<i*5+5;j++){
        poses[j].decompose(unit.position,unit.quaternion,unit.scale);
        unit.rotation.x=-1.48+shut*1.16;
        unit.updateMatrix();
        shutters.setMatrixAt(j,unit.matrix);
        shutters.setColorAt(j,tint);
      }
    }
    shutters.instanceMatrix.needsUpdate=true;
    shutters.instanceColor.needsUpdate=highlight.instanceColor.needsUpdate=true;
  };
}
