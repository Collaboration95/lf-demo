import * as T from 'three';
import {edgeLight} from './macro.js';
import {put,texture,wire,finish,box,contact,drum} from './objects.js';
import {terminal,type,tape,print,navy,green,cream} from './lettering.js';

export function replay({world,arm,props,story,photo,sun}){
  const {gap}=story;
  const {paper,blocks,notebook,pen}=props;
  const {computer,screen,lid}=notebook;
  const root=put(world,new T.Group());
  const black=finish(0x16191e,.48),silver=finish(0xa8acaf,.41,.79);
  // The parked high pair belongs to a different script.
  const servo=gap.items.filter(m=>m.script!==gap.items.at(-1).script);
  const laptop=put(root,new T.Group(),-.616,0,-.109);
  laptop.rotation.y=-.338;laptop.scale.setScalar(1.265);
  const display=texture(1536,920,()=>{});
  display.generateMipmaps=false;display.minFilter=T.LinearFilter;
  const ctx=display.image.getContext('2d');
  let drawn=-1;
  function showRows(count){
    if(drawn===count)return;
    drawn=count;
    const w=display.image.width,h=display.image.height;
    terminal(ctx,w,h);
    type(ctx,'My model went '+gap.seconds+' seconds',57,104,114,720,cream,'Geist','left',w-114);
    type(ctx,'without a new picture.',57,224,114,720,cream);
    ctx.fillStyle='#81959a';ctx.fillRect(58,312,w-116,3);
    const rows=gap.items.slice(Math.max(0,count-3),count);
    rows.forEach(({time,why,state},i)=>{
      const y=390+i*114;
      const live=i===rows.length-1;
      type(ctx,time,56,y,80,590,live?cream:'#c4d4da','Mono');
      type(ctx,why,475,y,82,590,live?cream:'#c4d4da','Geist','left',510);
      type(ctx,state,w-56,y,81,640,live?green:'#aad4c4','Geist','right');
    });
    ctx.fillStyle='#81959a';ctx.fillRect(58,705,w-116,3);
    type(ctx,count+(count===1?' move':' moves'),52,807,141,730,green);
    type(ctx,Math.min(count,servo.length)+' by servo.py',w-58,818,83,580,cream,'Mono','right');
    display.needsUpdate=true;
  }
  tape(laptop,.024,.0153,.168,.238,.062,.022,(c,w,h)=>{
    c.scale(1,2.22);
    type(c,'The script moved the arm.',w/2,h*.224,148,700,navy,'Geist','center',w*.922);
  });
  const location=[-.279,.00055,.285,.187,.209,-.446];
  const blank=print(root,...location,(c,w,h)=>{
    c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);
    c.fillStyle='#eee6d3';c.fillRect(48,43,w-96,h-86);
    c.scale(1,2.14);
    type(c,'Last picture the model had',w/2,140,94,700,navy,'Geist','center',w-158);
    type(c,gap.open.time,w/2,316,184,680,navy,'Mono','center');
    type(c,'Picture not shown',w/2,474,96,580,'#62503d','Geist','center');
  });
  const next=print(root,...location,(c,w,h)=>{
    c.fillStyle='#fffdf9';c.fillRect(0,0,w,h);
    c.drawImage(photo,48,45,w-96,h*.68);
    c.scale(1,1.96);
    type(c,gap.close.time,w/2,h*.443,143,660,'#07553f','Mono','center');
  });
  // Clamp jaws, rubber foot and leads outside the moving envelope.
  box(root,black,.04,.013,.07,.003,.052,.0065,0);
  box(root,black,.019,.09,.058,.003,.073,-.031,0);
  box(root,black,.06,.013,.062,.003,.046,-.069,0);
  drum(root,silver,.005,.063,.022,-.073,0);
  drum(root,black,.019,.007,.022,-.045,0);
  contact(root,.08,.109,-.011,.0001,0,.012);
  // Tuck the lead behind the work area. Keep the path of both fingers free.
  box(laptop,black,.014,.006,.011,.0013,.172,.008,.028);
  wire(root,black,.0031,[[-.418,.010,-.002],[-.383,.008,-.003],
    [-.371,.003,-.054],[-.378,.003,-.184],[-.302,.003,-.472],[-.173,.003,-.54],
    [-.054,.003,-.519],[.009,.003,-.29],[-.011,.008,-.094],[-.004,.019,-.04]]);
  const camera=new T.PerspectiveCamera(26.6,16/9,.035,4);
  camera.position.set(-.74,.361,.956);
  camera.lookAt(-.439,.085,.07);
  return {
    root,camera,
    duration:12700,
    title:'My model went '+gap.seconds+' seconds without a new picture.',
    enter(){
      arm.group.visible=true;
      edgeLight.value=.63;
      sun.position.set(.394,.62,-.26);
      props.leads.visible=false;notebook.glass.visible=false;
      computer.visible=true;computer.position.copy(laptop.position);
      computer.quaternion.copy(laptop.quaternion);computer.scale.copy(laptop.scale);
      lid.rotation.x=-.257;
      screen.material.map=display;
      paper.visible=true;paper.position.set(-.233,.00035,-.039);
      paper.rotation.y=.037;paper.scale.set(1,1,1);
      const order=[1,5,3,2];
      order.forEach((n,i)=>{
        const b=blocks[n];
        b.visible=true;
        b.position.set(-.225+(i-2)*.004,.00058,.059-i*.052);
        b.rotation.y=.089+i*.009;
      });
      pen.visible=true;pen.position.set(-.553,.009,.248);pen.rotation.y=-.244;
      drawn=-1;
    },
    frame(t,still){
      // Compress the initial wait. Keep the relative recorded timing of
      // every subsequent move and hold each sampled pose before interpolating.
      const first=gap.items[0].at;
      const at=still||t>=.941?gap.close.at:first+Math.max(0,(t-.03)/.911)*(gap.close.at-first);
      const upcoming=gap.items.findIndex(m=>m.at>at);
      const n=upcoming<0?gap.items.length:upcoming;
      const a=gap.items[n-1],b=gap.items[n];
      if(b&&n===drawn){
        const f=T.MathUtils.smoothstep((at-a.at)/(b.at-a.at),.30,1);
        if(f===0)arm.pose(a.joints,a.jaw);
        else arm.pose(a.joints.map((j,i)=>T.MathUtils.lerp(j,b.joints[i],f)),T.MathUtils.lerp(a.jaw,b.jaw,f));
      }else arm.pose(a.joints,a.jaw);
      showRows(n);
      const landing=T.MathUtils.smoothstep(t,.941,.991);
      next.visible=at>=gap.close.at;
      // Drop the fresh print gently over the old one, settling one edge first.
      const settle=Math.sin(Math.PI*T.MathUtils.smoothstep(t,.991,1));
      next.position.y=.0013+.036*(1-landing)+.0019*settle;
      next.position.z=location[2]+.082*(1-landing);
      next.position.x=location[0]-.074*(1-landing);
      next.rotation.x=-.12*(1-landing)+.016*settle;
      next.rotation.y=location.at(-1)-.105*(1-landing);
      blank.visible=!next.visible;
    }
  };
}
