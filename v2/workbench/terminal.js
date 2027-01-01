import * as T from 'three';
import {put,texture,wire,finish} from './objects.js';
import {type,tape,terminal,navy,cream} from './lettering.js';

export function missed({world,story,props,arm}){
  const root=put(world,new T.Group());
  const {computer,screen,lid}=props.notebook;
  const {check,items}=story.gap;
  const title='My camera caught it. I missed it.';
  const eye=new T.PerspectiveCamera(33,16/9,.018,3);
  const map=texture(2560,1540,(c,w,h)=>{
    terminal(c,w,h);
    type(c,'My camera caught it.',132,320,191,725,cream);
    type(c,'I missed it.',132,530,191,725,cream);
    c.fillStyle='#8c9a9e';c.fillRect(144,763,w-288,4);
    type(c,check.time,135,959,128,510,'#bbcede','Mono');
    const result=check.held?'holding':'empty';
    type(c,Math.round(check.confidence*100)+'% sure the gripper was '+result+'.',132,1160,124,620,'#ffcf77','Mono','left',w-256);
  });
  const note=put(root,new T.Group(),-.43,.017,.065);
  tape(note,0,0,0,.276,.056,.032,(c,w,h)=>{
    c.scale(1,1.4);
    type(c,'“'+items[0].state+'” meant the motors finished.',w/2,h*.36,108,710,navy,'Geist','center',w*.92);
  });
  wire(root,finish(0x151618,.57),.00265,[[-.275,.007,.037],[-.224,.004,.033],[-.132,.003,.015],[-.114,.003,-.091],[-.195,.003,-.216],[-.015,.003,-.39],[.2,.003,-.46]]);
  return {
    title,root,camera:eye,
    enter(){
      computer.visible=true;computer.position.set(-.43,0,0);computer.rotation.y=0;
      lid.rotation.x=-.311;screen.material.map=map;
      arm.group.visible=true;arm.pose(items.at(-1).joints,6);
      props.leads.visible=false;
    },
    frame(t){
      const glide=(1-t)**3;
      eye.position.set(-.283+.075*glide,.24-.065*glide,.419+.05*glide);
      eye.lookAt(-.383,.089,.008);
    }
  };
}
