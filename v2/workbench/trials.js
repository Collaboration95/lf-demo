import * as T from 'three';
import {put,box,finish,drum,mesh,contact,surface,texture} from './objects.js';
import {type,tape,navy,terminal,cream,green} from './lettering.js';

// Graphite marks encode totals, not the order of successes in the trials.
function ticks(c,x,y,len,row,tint){
  let seed=5761+row.right;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const step=len/row.of;
  c.lineCap='round';
  for(let i=0;i<row.of;i++){
    const hit=i<row.right;
    const u=x+step*(i+.5),slant=step*(.12+.19*rand());
    const fifth=(i+1)%5===0;
    const tall=hit?92+rand()*10:(fifth?69:46);
    c.lineWidth=step*(hit?.73:fifth?.37:.27);
    c.strokeStyle=hit?tint:'#4b3e2b';
    c.beginPath();c.moveTo(u-slant*.5,y);c.lineTo(u+slant*.5,y-tall);c.stroke();
    if(hit){
      for(let k=0;k<5;k++){
        const shift=step*(rand()-.5)*.72;
        c.lineWidth=1.7;c.strokeStyle=rand()>.4?'#fff7da39':'#140f2069';
        c.beginPath();c.moveTo(u+shift-slant*.5,y+6*rand());c.lineTo(u+shift+slant*.5,y-tall-5*rand());c.stroke();
      }
    }
  }
}
function pencil(root,x,z,a){
  const p=put(root,new T.Group(),x,.0037,z);p.rotation.y=a;
  const yellow=finish(0xf5aa1d,.53);
  mesh(p,new T.CylinderGeometry(.004,.004,.149,6),yellow).rotation.z=Math.PI/2;
  drum(p,finish(0xe88268,.69),.00385,.009,-.083,0,0).rotation.z=Math.PI/2;
  const metal=finish(0xc2b390,.4,.82);
  drum(p,metal,.0041,.013,-.074,0,0).rotation.z=Math.PI/2;
  for(let i=0;i<4;i++)drum(p,metal,.00438,.00059,-.078+i*.0025,0,0).rotation.z=Math.PI/2;
  mesh(p,new T.ConeGeometry(.004,.017,12),finish(0xeab777,.75),.083,0,0).rotation.z=-Math.PI/2;
  mesh(p,new T.ConeGeometry(.0011,.0046,12),finish(0x2b2827,.58),.0897,0,0).rotation.z=-Math.PI/2;
  contact(p,.166,.003,0,-.00353,0,.004,.58);
}
export function trials({world,story,view,props}){
  const root=put(world,new T.Group());
  const eye=view(-.45,0,.53,1.417);
  const rows=['trace','scores','definition'].map(version=>story.eval.table.find(r=>r.version===version));
  const moments=rows[0].of/story.eval.tries;
  const title='I checked '+story.eval.tries+' watcher replies at each of '+moments+' moments.';
  const names=['Trace alone','Trace and all scores','Trace + definition, no scores'];
  const heading="The right call was “Let the model pick each move.”";
  const backing=put(root,new T.Group(),-.45,0,-.097);
  box(backing,finish(0x171d22,.54),.444,.016,.084,.007,0,.008,0);
  contact(backing,.44,.08,0,.0001,0,.01);
  const display=texture(2400,416,(c,w,h)=>{
    terminal(c,w,h);type(c,title,w/2,h*.344,116,720,cream,'Geist','center',w*.933);
    type(c,heading,w/2,h*.738,72,570,green,"Geist","center",w*.923);
  });
  surface(backing,new T.MeshBasicMaterial({map:display,toneMapped:false}),.431,.0747,0,.0161,0);
  const reveals=[];
  rows.forEach((r,i)=>{
    const strip=tape(root,-.45,.00019,-.022+i*.053,.439,.046,[.008,-.006,.004][i],(c,w,h)=>{
      const color=i===2?'#103889':'#272720';
      type(c,names[i],64,h*.48,61,670,navy,'Geist','left',650);
      ticks(c,766,h*.739,904,r,color);
      type(c,'/ '+r.of,w-70,h*.54,63,620,navy,'Geist','right');
      type(c,String(r.right),w-202,h*.49,116,730,color,'Geist','right');
    },'#ffeab8');
    // The strip stays put. Reveal the strokes together on a common scale,
    // then the totals, so the lengths can be compared before reading them.
    const progress={value:0};
    strip.children[0].material.onBeforeCompile=s=>{
      s.uniforms.progress=progress;
      s.fragmentShader='uniform float progress;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float edge=766./2048.+(904./2048.)*smoothstep(.02,.86,progress);
        float digits=smoothstep(.75,.98,progress);
        float graphite=1.-smoothstep(edge-.002,edge+.002,vMapUv.x);
        float visible=max(smoothstep(.98,1.,progress),vMapUv.x>.823?digits:graphite);
        float ink=1.-smoothstep(.2,.72,diffuseColor.r);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.823,.48),ink*(1.-visible));
      `);
    };
    reveals.push(progress);
  });
  tape(root,-.459,.0002,.126,.396,.029,-.008,(c,w,h)=>{
    type(c,'My three-line definition was close to my grading rule.',w/2,h*.5,84,610,navy,'Geist','center',w*.93);
  },'#fff8dc');
  pencil(root,-.213,.029,-1.46);
  return {
    title,root,camera:eye,
    enter(){
      props.tape.visible=true;props.tape.position.set(-.726,0,-.107);
    },
    frame(t){
      eye.zoom=1+.053*(1-t)**3;
      eye.position.z=.205-.012*(1-t)**3;
      eye.updateProjectionMatrix();
      for(const progress of reveals)progress.value=t;
    }
  };
}
