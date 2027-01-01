import * as T from 'three';
import {board,yellow,ease} from './machine.js';
import {well,strip,bolt} from './cabinet.js';

// The photographic leaves share a horizontal pivot. On the way down the
// outgoing top half turns over to become the incoming lower half.
function viewer(ctx,scene,g,x,y,w,photos){
  const h=w*.75;
  well(g,x-9,y-9,w+18,h+18,8);
  const tx=photos.map(row=>{
    const texture=new T.Texture(ctx.images.get(row.frames[0].src));
    texture.needsUpdate=true;texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;return texture;
  });
  function leaf(lower,reverse,z){
    const geom=new T.PlaneGeometry(w,h*.5-2);
    geom.translate(0,(lower?-1:1)*(h*.25+1),0);
    const uv=geom.attributes.uv;
    for(let i=0;i<4;i++){
      const t=uv.getY(i);
      uv.setY(i,(reverse?(1-t):lower?t:1+t)*.5);
    }
    const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tx[0],side:reverse?T.BackSide:T.FrontSide}));
    mesh.position.set(x+w*.5-960,540-y-h*.5,z);
    scene.add(mesh);return mesh;
  }
  const up=leaf(false,false,4),down=leaf(true,false,4),front=leaf(false,false,6),under=leaf(false,true,6);
  for(const u of [x,x+w]){
    const hinge=new T.Mesh(new T.CylinderGeometry(7,7,32,16),new T.MeshStandardMaterial({color:0xe1d8c3,metalness:.76,roughness:.31}));
    hinge.rotation.z=Math.PI/2;hinge.position.set(u-960,540-y-h*.5,8);scene.add(hinge);
  }
  let previous=-1;
  return (i,elapsed)=>{
    const t=Math.min(1,elapsed/274),active=i>0&&t<1;
    up.visible=down.visible=i>0||elapsed>=192;
    up.material.map=under.material.map=tx[i];
    down.material.map=front.material.map=tx[active?i-1:i];
    front.visible=under.visible=active;
    front.rotation.x=under.rotation.x=Math.PI*t*t*(2-t);
    down.material.color.setScalar(active?1-.68*t:1);
    front.material.color.setScalar(1-.54*t);
    under.material.color.setScalar(.25+.75*t);
    if(i!==previous&&i>0&&elapsed>=274&&elapsed<320)ctx.clatter.strike(true,.4,elapsed-274);
    if(elapsed>=274)previous=i;
    if(i===0)previous=0;
  };
}

export function handover(ctx){
  const {scene,g,slot,mech,view,finish,label}=board(ctx,3440);
  const run=ctx.data.runs.at(-1),rows=ctx.data.final.items;
  // Start with six occupied rows. On every beat the two banks advance
  // together, including the picture times that stood still on the replay.
  const pairs=rows.slice(238,261).filter(r=>r.kind==='move').map(move=>[move,rows[rows.indexOf(move)+1]]);
  const count=6;
  const frames=[...pairs.slice(count-1).map(([,shot])=>shot),rows.at(-1)];
  const display=viewer(ctx,scene,g,84,204,848,frames);
  label('THE MODEL PICKS A MOVE, SEES THE RESULT, THEN PICKS AGAIN.',88,77,1742,63);
  label('MODEL’S MOVE',1001,199,342,40);
  label('NEW PICTURE',1436,199,316,40,yellow);
  const regs=Array.from({length:count},(_,i)=>[slot(1000,309+i*91,394,73,8),slot(1434,309+i*91,397,73,8,true)]);
  const stamp=slot(87,932,324,83,8);
  const blocks=slot(999,938,154,126,2,true);
  label('BLOCKS STANDING',1190,907,634,58);
  label('ARM RECALIBRATED',460,877,431,42);
  label('BRIEF REWRITTEN',460,948,396,42);
  strip(g,960,182,6,818,['#0b0907','#716a5b'],false);
  for(const y of [185,818,1000])bolt(g,964,y,6,3);
  const period=334,delay=41;
  const last=frames.length-1;
  let prev;
  return finish(last*period+delay+278,t=>{
    const i=Math.min(last,Math.floor(t/period));
    for(let j=prev+1;j<=i;j++){
      const at=j*period;
      if(j<last){
        regs.forEach(([left,right],k)=>{
          const [move,shot]=pairs[j+k];
          const lag=(count-1-k)*6;
          mech.set(left,move.time,at,lag,.86,4);
          mech.set(right,shot.time,at,lag+delay,.86,4);
        });
      }else mech.set(blocks,String(run.blocks_placed),at,delay,.94);
      mech.set(stamp,frames[j].time,at,delay,.86,4);
    }
    prev=i;
    const index=Math.max(0,Math.floor((t-delay)/period));
    display(index,Math.max(0,t-delay-index*period));
    const p=1-ease(t/1220);
    view(191+1100*p,-133,3430-1150*p,17+553*p,-3,.006);
  },()=>prev=-1);
}
