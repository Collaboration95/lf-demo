import * as T from 'three';
import {group,mesh,card,rect,dot,line,lift,rad,path,rectangle} from './paper.js';
import {copy,white,gold,dark,red,print,text,letter,pin,picture,corners,ease} from './tools.js';

const navy=0x112239,sun=0xffbf39,ice=0xf6ffef,rust=0xda4019;
function answerSheet(board,data,version){
  const {of,right}=data.table.find(t=>t.version===version);
  // Same moments and same try order for both cuts. Only the first
  // twelve moments (where taking over was correct) count in this test.
  const attempts=data.calls.filter(c=>c.version===version).slice(0,of);
  if(attempts.filter(c=>c.right).length!==right)throw Error('Wrong set of test moments');
  const back=group(board);
  const front=group(board);
  const w=8.38,h=7.18,mid=h/2;
  const shape=path([[-w/2,.09],[-w/2,h],[w/2-.64,h],[w/2,h-.64],[w/2,.09]]);
  const holes=group(back);
  const stencil=group(front);
  for(const [i,call] of attempts.entries()){
    const x=(Math.floor(i/data.tries)-(of/data.tries-1)/2)*.647;
    const y=4.89-(call.try-1)*.663;
    const punch=new T.Path();
    punch.absarc(x,y,.243,0,Math.PI*2,true);
    shape.holes.push(punch);
    if(call.right)dot(holes,x,y,.02,.29,0x04d682,.026);
  }
  rect(board,0,mid+.036,-.21,8.75,7.51,.19,0xbc361d,.12,sun);
  rect(back,0,mid,0,8.25,6.77,.06,navy,.019);
  card(stencil,shape,ice,.117,.089,0xb0c5b9,.005);
  rect(stencil,0,5.49,.23,7.83,.061,.01,0x188567,.015);
  rect(stencil,0,1.63,.23,7.83,.05,.01,0x188567,.015);
  const plain=version==='trace';
  text(stencil,0,6.50,.239,plain?'Trace alone':'Trace + my hint',7.48,.69);
  text(stencil,0,5.91,.239,plain?'Right answer? Let the model drive.':'Three lines on what good looks like.',7.58,.47);
  print(stencil,0,.864,.245,7.89,1.34,(c,w,h)=>{
    letter(c,right+' right out of '+of,w/2,.731,w-.24,1.09,version==='trace'?red:'#006448');
  });
  for(const x of [-3.11,3.11]){
    rect(stencil,x,7.13,.22,.32,.75,.082,navy,.067);
    pin(stencil,x,6.94,.298,.123);
  }
  return f=>{
    holes.position.y=-.35*(1-f);
    back.position.y=.038*(1-f);
  };
}
export function marking({eval:data}){
  return {
    color:'#433272',
    left:copy('I gave the','watcher a hint'),
    right:copy('much like my','marking rule.',white,gold),
    alt:'The watcher had to say when the model should take over. '+data.table.filter(t=>['trace','definition'].includes(t.version)).map(t=>t.label+' gave '+t.right+' right out of '+t.of+'.').join(' ')+' My three lines about good control were close to the rule I used to grade the watcher.',
    mount(left,right){
      const a=lift(left,-5.23,2.18,3.92,45,0x401125,[-2.3,2.3]);
      const b=lift(right,5.18,2.03,3.88,43,0x401125,[-2.3,2.3]);
      const x=group(a.board),y=group(b.board);x.rotation.z=.042;y.rotation.z=-.045;
      const m=answerSheet(x,data,'trace'),n=answerSheet(y,data,'definition');
      return angle=>{
        a.set(angle);b.set(angle);
        m(ease(angle/Math.PI,.44,.83));n(ease(angle/Math.PI,.63,1));
      };
    }
  };
}
function ticket(p,row){
  const stub=group(p,0,0,.2);
  const points=[[-4.01,0],[4.01,0]];
  for(let i=0;i<=18;i++)points.push([4.12-i%2*.077,i*.136]);
  for(let i=18;i>=0;i--)points.push([-4.12+i%2*.077,i*.136]);
  card(stub,points,ice,0,.076,0xddb78a);
  print(stub,0,1.21,.102,7.96,2.4,(c,w,h)=>{
    c.fillStyle='#338487';c.fillRect(.14,.13,w-.28,.043);c.fillRect(.14,2.24,w-.28,.043);
    letter(c,row.time,1.98,1.28,3.26,.86);
    c.strokeStyle=red;c.lineWidth=.06;c.strokeRect(3.83,.61,3.82,1.17);
    letter(c,row.state,5.74,1.26,3.49,.81,red,'Georgia');
  });
  return stub;
}
function plane(board){
  const g=group(board,-2.36,5.69,.54);
  g.rotation.z=.36;
  card(g,[[-2.55,1.76],[2.45,0],[-1.15,-.47]],0xff902b,0,.058,0xffba4b);
  card(g,[[-1.15,-.47],[2.45,0],[-1.43,-1.52]],0xb8271c,.067,.057);
  card(g,[[-1.43,-1.52],[.07,-.75],[2.45,0]],0xffb547,.136,.039);
  const wing=group(g,0,0,.185);
  card(wing,[[-.78,-.64],[2.45,0],[.31,-2.11]],0xff572a,0,.05,0xffab4b);
  card(wing,[[-.78,-.64],[2.45,0],[-.49,-.84]],0xffb451,.061,.02);
  return wing;
}
export function closing({final}){
  const row=final.items.find(item=>item.kind==='move');
  return {
    color:'#14335c',
    left:copy('In hour one,','start tracing',gold,white),
    right:copy('what the agent','did and saw.',white,gold),
    alt:'From hour one, trace what the agent did and what it saw.',
    mount(left,right){
      const a=lift(left,-5.05,2.21,3.33,44,0x1b6271,[-1.62,1.62]);
      const b=lift(right,4.99,2.17,3.64,42,0x1b6271,[-2.14,2.14]);
      const g=group(a.board,.64,1.07,0);
      g.rotation.z=-.092;
      rect(g,0,3.38,0,6.92,5.45,.055,ice,.092,0xffd89b);
      picture(g,'../../'+final.close.frames[0].src,0,3.38,.111,6.62,4.965);
      corners(group(g,0,3.38,0),6.85,5.21,.133);
      const slip=ticket(a.board,row);slip.rotation.z=.046;
      const wing=plane(a.board);
      // Saddle stitches hold this particular job to its returned picture.
      for(let i=0;i<7;i++){
        const x=i*.81-1.97,y=x*.045+2.47;
        for(const d of [-1,1])dot(a.board,x,y+d*.23,.296,.085,navy,.032);
        line(a.board,[[x,y-.23,.322],[x-.05,y-.12,.474],[x-.05,y+.15,.469],[x,y+.23,.321]],0xff8a24,.053);
      }
      const q=b.board;
      rect(q,0,3.76,0,7.62,7.52,.18,0xef4818,.19,0xffac55);
      rect(q,0,3.8,.211,7.42,7.45,.11,sun,.069);
      rect(q,0,3.8,.29,7.1,7.1,.039,0xffffff,.063);
      const code=picture(q,'./qr.svg',0,3.8,.38,7,7);
      code.material=new T.MeshBasicMaterial({map:code.material.map});
      code.material.map.magFilter=T.NearestFilter;
      for(const x of [-1,1]){
        const corner=group(q,3.71*x,.13,.39);corner.scale.x=x;
        card(corner,[[0,0],[-.95,0],[0,.95]],0xff8028,0,.08,0xffdd6f);
      }
      return angle=>{
        a.set(angle);b.set(angle);
        wing.rotation.x=-.48*ease(angle/Math.PI,.1,1);
      };
    }
  };
}
