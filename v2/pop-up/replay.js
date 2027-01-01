import * as T from 'three';
import {paperStorm} from './receipts.js';
import {loadArm} from '../../shared/arm.js';
import {group,rect,flat,lift,rad,card} from './paper.js';
import {stock} from './studio.js';
import {ease,fill,letter,white,gold,red,print,picture,corners,pin} from './tools.js';

export async function cutArm(){
  const arm=await loadArm(T,{shell:0xff5623,servo:0x143044,finger:0x318a9b,
    material:(color,role)=>{
      const mat=stock(color,null,.95);
      const base=mat.onBeforeCompile;
      mat.onBeforeCompile=shader=>{
        base(shader);
        shader.vertexShader=shader.vertexShader.replace('vBoard=position;','vBoard=position*21.;');
      };
      mat.customProgramCacheKey=()=>role;
      return mat;
    }
  });
  // Sleeves fixed to the two moving links. The exposed layers are the
  // folded seams and brass paper fasteners of the opening illustration.
  for(const [joint,d,s] of [['upper_arm_link',.11257,1],['lower_arm_link',.1349,-1]]){
    const wrap=group(arm.links[joint],-d/2,s*.007,0);
    wrap.scale.setScalar(.01);
    for(const side of [1,-1]){
      const flap=group(wrap,0,0,side*2.53);
      if(side===-1)flap.rotation.y=Math.PI;
      const a=d*46;
      card(flap,[[-a,-1],[-a+.75,-1.95],[a-1,-1.95],[a,-1],[a,1],[a-1,1.7],[-a+.9,1.7],[-a,1]],0xff6424,0,.23,0xffce71);
      rect(flap,0,.98,.245,2*a-2,.36,.06,0xffb344,.12);
      rect(flap,0,-1.48,.245,2*a-2,.39,.06,0xab2319,.12);
      rect(flap,0,-.15,.24,a*1.36,.59,.2,0x832210,.12);
      rect(flap,0,-.13,.36,a*1.22,.28,.1,0x162d40,.07);
      for(const k of [-1,1])pin(flap,k*(a-.9),-.1,.39,.68);
    }
  }
  return arm;
}

const interval=263,lead=1750;
export function replay(c,{gap},talk,arm){
  const rows=gap.items,arrive=lead+(rows.length+1)*interval;
  return {
    color:'#244796',
    left:[[c.headline[0],5.61,gold,1.56]],
    right:[[c.headline[1],5.61,white,1.26]],
    duration:arrive+520,
    mount(left,right){
      const fans=group(right,-1.52,.17,-1.38);
      fans.scale.set(.525,.705,.73);
      const burst=paperStorm(fans,rows);
      const mount=lift(right,7.52,.21,3.13,44,0x122860,[-1.92,1.92]);
      const g=group(mount.board);
      g.rotation.z=-.045;
      g.scale.setScalar(.72);
      rect(g,0,3.69,0,8.11,7.31,.12,0xc33116,.122,0xffab57);
      rect(g,0,3.76,.13,7.93,7.12,.09,0xf29537,.07,0xffd880);
      rect(g,0,4.11,.205,7.26,5.53,.06,0x132447,.096,0x801e1a);
      rect(g,0,4.11,.305,6.94,5.24,.02,0x233566,.022);
      corners(group(g,0,4.11,0),7.24,5.49,.41);
      const mountInk=print(g,0,4.11,.35,6.94,5.24,(ctx,w,h)=>{
        ctx.lineWidth=.025;ctx.strokeStyle='#8ba2cb';ctx.setLineDash([.12,.11]);ctx.strokeRect(.2,.2,w-.4,h-.4);
        letter(ctx,c.missing[0],w/2,h*.42,w-.8,.63,white);
        letter(ctx,c.missing[1],w/2,h*.59,w-.8,.54,gold);
      });
      const frame=group(g,0,4.11,.36);
      rect(frame,0,0,0,7.11,5.37,.015,0xfffeed,.032);
      picture(frame,'../../'+gap.close.frames[0].src,0,0,.047,6.94,5.2);
      const times=c.photo.map(label=>print(g,0,.79,.25,7.5,.97,(c,w,h)=>{
        letter(c,label,w/2,h*.55,w,.71);
      }));
      const base=group(left,-8.97,.23,-.93);
      flat(base,0,0,0,2.72,2.41,.22,0x0a1e41,.18,0xff9232);
      flat(base,0,0,.21,2.57,2.26,.18,0xff7021,.125,0xffb655);
      const turn=group(base,0,.33,0);
      turn.rotation.y=rad(206);
      turn.scale.setScalar(16.85);
      turn.add(arm.group);
      const rail=lift(left,-5,3.62,1.14,42,0x0b285f,[-3,3]);
      const b=rail.board;
      rect(b,0,1.08,0,8.92,2.04,.16,0x0f2639,.17,0x639fad);
      rect(b,-3.34,1.08,.175,1.87,1.73,.1,0xffbd49,.062,0xffdc97);
      rect(b,1.02,1.08,.18,6.53,1.72,.03,0xfffeed,.06,0xadcbcb);
      for(const x of [-2.12,4.11])for(let i=0;i<7;i++)rect(b,x,.39+.23*i,.25,.069,.133,.024,0x12253b,.02);
      const check=lift(right,5.02,3.55,1.1,42,0x0b285f,[-3,3]);
      const strip=group(check.board);
      strip.rotation.z=-.022;
      rect(strip,0,1.14,0,9.16,2.18,.08,0xe04a1b,.093,0xffb844);
      rect(strip,0,1.17,.105,8.96,2.02,.06,0xffd264,.05);
      print(strip,0,1.14,.179,8.93,1.97,(ctx,w)=>{
        letter(ctx,c.check[0],w/2,.59,w-.93,.546);
        letter(ctx,c.check[1],w/2,1.45,w-.72,.656,'#731c28');
      });
      for(const x of [-4.21,4.21])pin(strip,x,1.83,.18,.139);
      const before=print(b,0,1.08,.27,8.91,1.73,ctx=>{
        const [index,time,action]=fill(c.startRow,{index:0});
        letter(ctx,index,1.115,.94,1.66,1.33);
        letter(ctx,time,5.485,.51,4.66,.69);
        letter(ctx,action,5.485,1.28,5.84,.656);
      });
      const rowFaces=rows.map((row,i)=>{
        const labels=fill(c.row,{...row,index:i+1});
        return print(b,0,1.08,.27,8.91,1.73,c=>{
        letter(c,labels[0],1.115,.94,1.66,1.33);
        letter(c,labels[1],3.99,.49,2.61,.62);
        letter(c,labels[2],6.74,.49,2.66,.57);
        c.strokeStyle=red;c.lineWidth=.035;c.strokeRect(3.23,.865,4.51,.696);
        letter(c,labels[3],5.485,1.26,4.18,.66,red,'Georgia');
      },108)});
      let active=-2;
      return (angle,ms)=>{
        const f=angle/Math.PI;
        mount.set(angle);rail.set(angle);check.set(angle);
        base.scale.y=.01+.99*ease(f);
        const progress=Math.max(0,(ms-lead)/interval);
        const i=Math.min(rows.length-1,Math.floor(progress));
        burst(angle,ms<lead?0:progress+.45);
        before.visible=ms<lead;
        const a=rows[i],b=rows[i+1]??a,t=ease(progress-i,.35,1);
        arm.pose(a.joints.map((q,k)=>T.MathUtils.lerp(q,b.joints[k],t)),T.MathUtils.lerp(a.jaw,b.jaw,t));
        if((before.visible?-1:i)!==active){
          active=before.visible?-1:i;rowFaces.forEach((face,k)=>face.visible=k===active);
        }
        const seen=ms>=arrive;
        times[0].visible=mountInk.visible=!seen;
        frame.visible=times[1].visible=seen;
        const land=1-ease(ms,arrive,arrive+445);
        frame.position.z=.36+land*1.3;
        frame.rotation.set(-land*.16,land*.24,land*.14);
      };
    }
  };
}
