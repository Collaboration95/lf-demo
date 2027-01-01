import * as T from 'three';
import {group,card,rect,dot,lift,rad,path,fitType} from './paper.js';
import {white,gold,red,print,text,letter,pin,picture,ease,fill} from './tools.js';

const navy=0x112239,sun=0xffbf39,ice=0xf6ffef,rust=0xda4019;
function stencil(board,data,c,version,row){
  const {of,right}=data.table.find(t=>t.version===version);
  // The evaluation table uses just the initial moments where taking over
  // was correct. Keep attempts in source order, five under each moment.
  const attempts=data.calls.filter(d=>d.version===version).slice(0,of);
  if(attempts.filter(d=>d.right).length!==right)throw Error('Wrong set of test moments');
  const panel=group(board,0,5.53-row*2.14,.26);
  const slip=group(panel);
  const shape=path([[-10.34,-.98],[-10.34,.98],[10.04,.98],[10.34,.68],[10.34,-.98]]);
  const punches=group(panel);
  rect(panel,0,0,-.22,20.84,2.04,.05,0x096d6f,.115,0x073842);
  rect(panel,.69,0,-.074,6.48,1.96,.02,navy,.031);
  for(const [i,call] of attempts.entries()){
    const x=.69+(Math.floor(i/data.tries)-(of/data.tries-1)/2)*.532;
    const y=.69-(call.try-1)*.345;
    const hole=new T.Path();
    hole.absarc(x,y,.145,0,Math.PI*2,true);
    shape.holes.push(hole);
    if(call.right)dot(punches,x,y,-.024,.162,0x1def8a,.021);
  }
  card(slip,shape,ice,.034,.053,0x93a69f,.004);
  for(const x of [-2.66,4.04])rect(slip,x,0,.11,.038,1.85,.023,0x15716f,.018);
  const lines=c.versions[row].split('\n');
  lines.forEach((s,i)=>text(slip,-6.37,(.5*(lines.length-1)-i)*.77,.119,s,6.94,.718));
  const grade=group(slip,7.11,0,.13);
  grade.rotation.z=rad(row===2?2:-2);
  const colour=row===2?'#006949':red;
  print(grade,0,0,0,5.81,1.77,(ctx,w,h)=>{
    ctx.strokeStyle=colour;ctx.lineWidth=.04;ctx.strokeRect(.065,.071,w-.13,h-.142);
    letter(ctx,fill(c.score,{of,right}),w/2,h*.55,w-.42,1.24,colour);
  });
  for(const s of [-1,1]){
    const end=group(panel,s*10.44,-.012,.13);
    rect(end,0,0,0,.48,1.97,.06,rust,.064,sun);
    pin(end,0,.41,.09,.14);
    pin(end,0,-.41,.09,.14);
  }
  return f=>{
    const a=ease(f,.34+row*.09,.82+row*.09);
    punches.position.x=(1-a)*.264;
    slip.position.x=(a-1)*.264;
    panel.position.y=1.25+(2-row)*2.14*ease(f,.18,.82);
    panel.position.z=.26+(1-a)*.28*row;
  };
}
export function marking(c,{eval:data}){
  return {
    color:'#433272',
    left:[[c.headline[0],4.07,white,1.22],[c.headline[1],5.49,white,1.16]],
    right:[[c.rule[0],4.07,white,1.10],[c.rule[1],5.49,gold,1.16]],
    mount(left){
      const a=lift(left,0,2.22,3.67,44,0x591250,[-7.26,7.26]);
      const g=a.board;
      rect(g,0,7.127,.04,20.41,1.965,.14,navy,.13,sun);
      text(g,-3.1,7.335,.19,c.question,13.39,.768,white);
      text(g,6.97,7.688,.19,c.mark,5.94,.667,gold);
      text(g,6.97,6.975,.19,c.sample,6.06,.535,white);
      const cuts=['trace','scores','definition'].map((version,i)=>stencil(g,data,c,version,i));
      return angle=>{a.set(angle);cuts.forEach(set=>set(angle/Math.PI))};
    }
  };
}

function plane(board){
  const g=group(board,-4.12,7.48,.54);
  g.rotation.z=.36;g.scale.setScalar(.52);
  card(g,[[-2.55,1.76],[2.45,0],[-1.15,-.47]],0xff902b,0,.058,0xffba4b);
  card(g,[[-1.15,-.47],[2.45,0],[-1.43,-1.52]],0xb8271c,.067,.057);
  card(g,[[-1.43,-1.52],[.07,-.75],[2.45,0]],0xffb547,.136,.039);
  const wing=group(g,0,0,.185);
  card(wing,[[-.78,-.64],[2.45,0],[.31,-2.11]],0xff572a,0,.05,0xffab4b);
  card(wing,[[-.78,-.64],[2.45,0],[-.49,-.84]],0xffb451,.061,.02);
  return wing;
}
export function closing(c,story,{any_agent:agents}){
  return {
    color:'#14335c',
    left:[[c.headline[0],-4.42,white,1.28],[c.headline[1],-2.42,gold,1.55],[c.intro,-1.117,white,.82]],
    right:[],
    mount(left,right){
      const a=lift(left,-5.16,5.8,2.1,39,0x1b6271,[-2.82,2.82]);
      const b=lift(right,5.14,4.72,3.64,42,0x1b6271,[-2.14,2.14]);
      const ledger=group(a.board);
      ledger.rotation.z=.022;
      rect(ledger,0,2.24,0,9.64,4.68,.1,0x0a686c,.12,0x84d7c4);
      const xs=[-2.855,.435,3.29],widths=[3.57,2.63,2.64];
      const rows=agents.map(agent=>fill(c.pair,agent));
      const ctx=document.createElement('canvas').getContext('2d');
      // Set the entire ledger from its widest cell, including future edits.
      let size=.506;
      for(const row of [c.columns,...rows])row.forEach((s,i)=>{
        for(const line of s.split('\n'))size=fitType(ctx,line,widths[i],size);
      });
      c.columns.forEach((label,i)=>{
        const lines=label.split('\n');
        lines.forEach((line,k)=>text(ledger,xs[i],3.834+((lines.length-1)/2-k)*.543,.148,line,widths[i],size,white));
      });
      const slips=rows.map((row,j)=>{
        const slip=group(ledger,0,2.57-j*.985,.14+j*.055);
        rect(slip,0,0,0,9.42,.919,.048,[ice,0xffd172,0x84e7cb][j],.051,0x93beac);
        for(const x of [-.982,1.857])rect(slip,x,0,.064,.029,.75,.009,0x38848c,.014);
        row.forEach((s,i)=>text(slip,xs[i],0,.076,s,widths[i],size));
        return slip;
      });
      const q=b.board;
      q.scale.setScalar(1.151);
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
      const wing=plane(q);
      return angle=>{
        const f=angle/Math.PI;
        a.set(angle);b.set(angle);
        slips.forEach((s,i)=>s.position.y=.6+(2-i)*.985*ease(f,.22,.95));
        wing.rotation.x=-.48*ease(f,.1,1);
      };
    }
  };
}
