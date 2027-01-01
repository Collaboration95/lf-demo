import * as T from 'three';
import {put,surface,texture,wire,finish,contact,box} from './objects.js';
import {type,tape,print,navy} from './lettering.js';

export function takeaway({world,view,props,story,photoEnd,qr}){
  const root=put(world,new T.Group());
  const eye=view(-.447,0,.502);
  const title='From hour one, I’d trace what the AI did and saw.';
  const end=story.final.items.at(-1);
  print(root,-.562,.0002,.024,.201,.185,.074,(c,w,h)=>{
    c.fillStyle='#fffcf7';c.fillRect(0,0,w,h);
    c.drawImage(photoEnd,48,48,w-96,(w-96)*photoEnd.height/photoEnd.width);
    type(c,end.time,w/2,h*.9,119,640,navy,'Mono','center');
  });
  const card=put(root,new T.Group(),-.327,.0003,.023);
  contact(card,.204,.204,0,-.00021,0,.005,.72);
  box(card,finish(0xfffef8,.78),.204,.0008,.204,.00034,0,.0004,0);
  const code=texture(1640,1640,c=>c.drawImage(qr,0,0,1640,1640));
  surface(card,new T.MeshBasicMaterial({map:code,toneMapped:false}),.204,.204,0,.00085,0);
  tape(root,-.449,.0005,-.109,.458,.04,.007,(c,w,h)=>{
    type(c,title,w/2,h*.5,91,690,navy,'Geist','center',w*.935);
  },'#ffe8ab');
  const lead=finish(0x222022,.48);
  wire(root,lead,.0027,[[-.76,.003,-.067],[-.689,.0029,-.039],[-.692,.0029,.10],[-.606,.003,.141],[-.537,.003,.177]]);
  return {
    title,root,camera:eye,
    enter(){
      props.pen.visible=true;props.pen.position.set(-.202,.009,.092);props.pen.rotation.y=1.443;
    },
    frame(t){
      const a=(1-t)**3;
      eye.zoom=1+.57*a;eye.position.x=-.447-.115*a;
      eye.position.z=.024*a;eye.updateProjectionMatrix();
    }
  };
}
