import * as T from 'three';
import {put,drum,box,texture,wire,finish,surface,contact} from './objects.js';
import {type,tape,print,navy} from './lettering.js';

// A small hand-lettered note. Plot only the strokes for the recorded time.
function writeTime(c,time){
  const strokes={
    '1':'M 3,43 Q 28,31 43,7 Q 38,65 30,111',
    '3':'M 5,17 Q 41,-3 67,9 Q 58,26 25,50 C 82,43 69,115 2,108',
    '7':'M 4,12 Q 32,10 76,9 Q 40,63 26,110 M 17,58 L 65,54',
    ':':'M 14,39 L 13,41 M 9,84 L 8,87'
  };
  c.save();c.translate(185,260);c.scale(2.45,2.45);
  c.lineCap='round';c.lineJoin='round';
  for(const ch of time){
    const glyph=new Path2D(strokes[ch]);
    c.strokeStyle='#194195';c.lineWidth=10;c.stroke(glyph);
    c.strokeStyle='#102d6e66';c.lineWidth=4;c.translate(1,1);c.stroke(glyph);
    c.translate(ch===':'?36:90,-1);
  }
  c.restore();
}
export function alarm({world,props,story,view}){
  const root=put(world,new T.Group());
  const eye=view(-.33,0,.438,1.176);
  const {bell,human_call}=story;
  const title='My counter first rang at '+bell.first.slice(0,5)+' on replay.';
  const dark=finish(0x1b2025,.53),metal=finish(0x72757a,.38,.77),edge=finish(0x0e1112,.43);
  const module=put(root,new T.Group(),-.432,0,.037);
  module.rotation.y=.045;
  box(module,dark,.191,.032,.132,.006,0,.016,0);
  box(module,edge,.1915,.002,.1324,.0009,0,.009,0);
  contact(module,.186,.124,0,.0001,0,.014,.84);
  box(module,metal,.165,.002,.075,.0009,0,.032,-.016);
  box(module,edge,.163,.002,.073,.0008,0,.033,-.016);
  for(let x of [-1,1])for(let z of [-1,1]){
    drum(module,edge,.0046,.00095,x*.086,.032,z*.056);
    drum(module,metal,.0038,.0014,x*.086,.0323,z*.056);
    box(module,edge,.0052,.00051,.0009,.0002,x*.086,.033,z*.056).rotation.y=x*z*.51;
  }
  for(let i=0;i<13;i++)box(module,edge,.0073,.00034,.0012,.00016,-.073+i*.0103,.032,.057);
  const led=new T.MeshBasicMaterial({color:0xff7927,toneMapped:false});
  drum(module,edge,.0043,.001,.071,.032,.056);
  drum(module,led,.0035,.0012,.071,.0326,.056);
  const display=texture(1600,684,(c,w,h)=>{
    c.fillStyle='#200f11';c.fillRect(0,0,w,h);
    c.shadowColor='#f43506';c.shadowBlur=36;
    type(c,bell.first.slice(0,5),w*.5,h*.50,522,620,'#ff8b57','Mono','center');
    c.shadowBlur=0;c.fillStyle='#08020243';
    for(let i=0;i<h;i+=8)c.fillRect(0,i,w,1.8);
    const reflection=c.createLinearGradient(0,0,w,h);
    reflection.addColorStop(0,'#d8ebff37');reflection.addColorStop(.38,'#daeaff12');
    reflection.addColorStop(.381,'#ffffff00');reflection.addColorStop(1,'#ffe7d905');
    c.fillStyle=reflection;c.fillRect(0,0,w,h);
  });
  const panel=surface(module,new T.MeshBasicMaterial({map:display,toneMapped:false}),.159,.068,0,.0341,-.016);
  tape(module,0,.03235,.0375,.174,.024,-.019,(c,w,h)=>{
    type(c,bell.limit+' moves without a new picture',w/2,h*.51,132,720,navy,'Geist','center',w*.92);
  });
  const pale=finish(0xfaf5e7,.53);
  for(const side of [-1,1]){
    const x=side*.056;
    const mat=side===1?dark:pale;
    box(module,mat,.015,.009,.026,.002,x,.015,-.078);
    box(module,edge,.016,.011,.002,.0007,x,.015,-.067);
    for(let j=0;j<3;j++)box(module,mat,.009,.007,.001,.00046,x,.015,-.092-j*.002);
    wire(module,mat,.0034,[[x,.015,-.094],[x,.0036,-.111],[x+side*.032,.0035,-.139],
      [x+.012,.0035,-.203],[x+.083,.0035,-.256]]);
  }
  print(root,-.221,.0001,.028,.154,.138,-.091,(c,w,h)=>{
    c.fillStyle='#fff9df';c.fillRect(0,0,w,h);
    c.fillStyle='#c8c0aa';for(let y=173;y<h;y+=148)c.fillRect(0,y,w,3);
    writeTime(c,human_call.at);
    type(c,'I worked it out.',w/2,h*.68,129,665,'#143881','Geist','center',w*.86);
  });
  tape(root,-.223,.0012,-.043,.078,.023,.052,()=>{});
  tape(root,-.332,.012,-.094,.368,.039,.011,(c,w,h)=>{
    type(c,title,w/2,h*.52,126,730,navy,'Geist','center',w*.938);
  },'#ffe69b');
  return {
    title,root,camera:eye,
    enter(){
      props.pen.visible=true;props.pen.position.set(-.144,.010,.054);props.pen.rotation.y=1.305;
    },
    frame(t){
      const amount=.23+.77*T.MathUtils.smoothstep(t,.09,.21);
      panel.material.color.setScalar(amount);led.color.setRGB(amount,.21*amount,.04*amount);
      eye.zoom=1+.26*(1-t)**3;eye.position.x=-.33-.09*(1-t)**3;eye.updateProjectionMatrix();
    }
  };
}
