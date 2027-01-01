import * as T from 'three';
import {loadArm} from '../../shared/arm.js';
import {group,mesh,rect,flat,lift,rad,card,line} from './paper.js';
import {stock} from './studio.js';
import {clamp,ease,copy,letter,white,gold,red,print,picture,corners,pin} from './tools.js';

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

const interval=263;
export function replay({gap},arm){
  const rows=gap.items,arrive=(rows.length+1)*interval;
  return {
    color:'#244796',
    left:copy('A script drove.','The model got'),
    right:copy('no new photo','for '+gap.seconds+' seconds.',white,gold),
    alt:'A script drove the arm. The model went '+gap.seconds+' seconds without a new photo. It received the last photo at '+gap.open.time+' (not shown here) and the next at '+gap.close.time+'. Press R to replay.',
    duration:arrive+520,
    mount(left,right){
      const mount=lift(right,5.91,1.56,3.57,44,0x122860,[-2.63,2.63]);
      const g=group(mount.board);
      g.rotation.z=-.045;
      g.scale.setScalar(.91);
      rect(g,0,3.69,0,8.11,7.31,.12,0xc33116,.122,0xffab57);
      rect(g,0,3.76,.13,7.93,7.12,.09,0xf29537,.07,0xffd880);
      rect(g,0,4.11,.205,7.26,5.53,.06,0x132447,.096,0x801e1a);
      rect(g,0,4.11,.305,6.94,5.24,.02,0x233566,.022);
      corners(group(g,0,4.11,0),7.24,5.49,.41);
      const mountInk=print(g,0,4.11,.35,6.94,5.24,(c,w,h)=>{
        c.lineWidth=.025;c.strokeStyle='#8ba2cb';c.setLineDash([.12,.11]);c.strokeRect(.2,.2,w-.4,h-.4);
        letter(c,'The model saw it.',w/2,h*.42,w-.8,.63,white);
        letter(c,'Picture not shown here.',w/2,h*.59,w-.8,.54,gold);
      });
      const frame=group(g,0,4.11,.36);
      rect(frame,0,0,0,7.11,5.37,.015,0xfffeed,.032);
      picture(frame,'../../'+gap.close.frames[0].src,0,0,.047,6.94,5.2);
      const times=[gap.open,gap.close].map((item,i)=>print(g,0,.79,.25,7.5,.97,(c,w,h)=>{
        letter(c,(i?'New photo  ':'Last photo  ')+item.time,w/2,h*.55,w,.71);
      }));
      const base=group(left,-8.37,.23,-1.90);
      flat(base,0,0,0,3.1,2.55,.22,0x0a1e41,.18,0xff9232);
      flat(base,0,0,.21,2.91,2.42,.18,0xff7021,.125,0xffb655);
      const turn=group(base,0,.33,0);
      turn.rotation.y=rad(174);
      turn.scale.setScalar(22.2);
      turn.add(arm.group);
      const rail=lift(left,-5,2.4,1.14,42,0x0b285f,[-3,3]);
      const b=rail.board;
      rect(b,0,1.08,0,8.92,2.04,.16,0x0f2639,.17,0x639fad);
      rect(b,-3.34,1.08,.175,1.87,1.73,.1,0xffbd49,.062,0xffdc97);
      rect(b,1.02,1.08,.18,6.53,1.72,.03,0xfffeed,.06,0xadcbcb);
      for(const x of [-2.12,4.11])for(let i=0;i<7;i++)rect(b,x,.39+.23*i,.25,.069,.133,.024,0x12253b,.02);
      const rowFaces=rows.map((row,i)=>print(b,0,1.08,.27,8.91,1.73,c=>{
        letter(c,String(i+1),1.115,.94,1.66,1.33);
        letter(c,row.time,3.99,.49,2.61,.62);
        letter(c,row.why,6.74,.49,2.66,.57);
        c.strokeStyle=red;c.lineWidth=.035;c.strokeRect(3.23,.865,4.51,.696);
        letter(c,row.state,5.485,1.26,4.18,.66,red,'Georgia');
      },108));
      let active=-1;
      return (angle,ms)=>{
        const f=angle/Math.PI;
        mount.set(angle);rail.set(angle);
        base.scale.y=.01+.99*ease(f);
        const i=Math.min(rows.length-1,Math.floor(ms/interval));
        const a=rows[i],b=rows[i+1]??a,t=ease(ms/interval-i,.35,1);
        arm.pose(a.joints.map((q,k)=>T.MathUtils.lerp(q,b.joints[k],t)),T.MathUtils.lerp(a.jaw,b.jaw,t));
        if(i!==active){
          active=i;rowFaces.forEach((face,k)=>face.visible=k===i);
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
