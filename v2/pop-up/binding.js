import * as T from 'three';
import {group,mesh,rect,card,dot,flat,line,lift,rad,rectangle} from './paper.js';
import {copy,text,white,dark,gold,letter,print,ease,pin} from './tools.js';

const navy=0x0d263c,spine=0x103352,teal=0x0b797e,edge=0x86e2ca;
function ring(g,x,y){
  for(const [r,col,z] of [[.103,0x85421a,0],[.069,0xffb337,.066],[.02,0xffeb97,.138]]){
    const wire=mesh(g,new T.TorusGeometry(.54,r,8,36),col,x,y,.11+z);
    wire.rotation.x=1.06;
  }
}
function ledger(board,story){
  const p=group(board,0,0,0);
  p.rotation.z=-.057;
  rect(p,0,3.64,-.38,7.21,7.21,.16,spine,.15,teal);
  for(let i=0;i<4;i++)rect(p,.03,3.68,-.22+i*.08,7.08-i*.042,7.08,.135,0xe0e7ad,.074,0xffe6a6);
  rect(p,0,3.78,.12,7.24,7.21,.19,teal,.19,edge);
  rect(p,-2.99,3.78,.32,1.19,7.21,.13,spine,.09,navy);
  for(const y of [1,1.72,5.73,6.45]){
    rect(p,-3.01,y,.42,1.28,.21,.05,0xff8f32,.09);
    rect(p,-3.01,y+.03,.515,1.27,.052,.02,0xffdd84,.023);
  }
  for(const s of [1,-1]){
    const tab=group(p,3.58,3.78+s*3.58,.33);
    tab.scale.y=-s;
    card(tab,[[0,0],[-1.14,0],[0,1.14]],0xffb83d,0,.065,0xffd67b);
    pin(tab,-.29,.29,.08,.102);
  }
  print(p,.55,3.78,.344,5.61,6.92,(c,w,h)=>{
    c.lineWidth=.038;c.strokeStyle='#ffce6b';c.setLineDash([.09,.059]);
    c.strokeRect(.092,.11,w-.2,h-.22);
    const moves='#ffca52',looks='#9bfbcf';
    letter(c,story.totals.moves+' moves',w/2,1.33,4.91,1.04,moves);
    letter(c,story.totals.looks+' looks',w/2,2.52,4.92,1.04,looks);
    c.setLineDash([]);c.fillStyle='#102739';c.fillRect(.33,3.39,w-.66,2.91);
    // One pair per run, in time order. Both counts share a linear scale.
    const peak=Math.max(...story.runs.flatMap(r=>[r.moves,r.looks]));
    const pitch=(w-1)/story.runs.length;
    for(const [i,run] of story.runs.entries()){
      const x=.5+pitch*i;
      for(const [offset,count,ink] of [[0,run.moves,moves],[.4,run.looks,looks]]){
        const height=2.43*count/peak;
        c.fillStyle=ink;c.fillRect(x+pitch*offset,6.03-height,pitch*.35,height);
      }
    }
    c.fillStyle='#ffc45a';
    for(let i=0;i<2;i++)c.fillRect(.4,3.18+i*.084,w-.8,.027);
  });
  return p;
}
function folio(p,story){
  const sheets=[];
  const colors=[0xffbd3e,0x5fb0d5,0xfa6854,0xa8dd9b,0xffec75];
  const labels=[story.runs[0].agent,story.runs[1].agent,'Robot jobs','Pictures','Terminal'];
  for(const [i,label] of labels.entries()){
    const tab=group(p,-.59,.22,.14*i);
    const g=group(tab,0,0,0);
    const w=6.23-i*.09,h=7.58-i*1.14;
    card(g,[[-w/2,0],[-w/2,h],[-w/2+.04,h+.09],[w/2-.54,h+.09],[w/2,h-.47],[w/2,0]],colors[i],0,.09,0xf7efb1);
    card(g,[[w/2-.54,h+.09],[w/2-.54,h-.47],[w/2,h-.47]],0xfffae8,.097,.036);
    rect(g,0,(h-1.07)/2,.11,w-.29,h-1.15,.06,0xfdf9e8,.04);
    text(g,-.19,h-.465,.126,label,w-1.17,.64,dark);
    print(g,0,(h-1.15)/2,.174,w-.4,h-1.4,(c,a,b)=>{
      c.fillStyle='#b5402c';c.fillRect(.45,.01,.023,b);
      c.fillStyle='#74acb3';
      for(let j=0;j<b/.23;j++)c.fillRect(.08,j*.23,a-.16,.025);
    });
    sheets.push(tab);
  }
  return sheets;
}
export function binding(story){
  return {
    color:'#63336f',left:copy('Afterwards,','I replayed'),
    right:copy('all five logs','in Langfuse.',white,gold),
    alt:'After the hackathon, I replayed all five logs in Langfuse. The ledger shows '+story.totals.moves+' moves and '+story.totals.looks+' looks, grouped by run.',
    mount(left,right){
      const a=lift(left,-4.78,2.18,3.37,43,0x452862,[-1.78,1.44]);
      const b=lift(right,4.78,2.04,3.41,46,0x452862,[-2.42,2.42]);
      const folder=folio(a.board,story);
      // Stagger the five binding tapes so their cut ends emerge in order.
      const tapes=[];
      for(let i=0;i<5;i++){
        const y=.49+i*.756;
        const col=[0xffbd3e,0x5fb0d5,0xfa6854,0xa8dd9b,0xffec75][i];
        const tape=group(a.board,4.77,y,.069);
        rect(tape,0,.17,0,6.21,.39,.027,col,.045);
        for(const s of [-1,1])rect(tape,0,.17+.117*s,.06,6.16,.024,.01,navy,.01);
        ring(tape,0,.17);
        tapes.push(tape);
      }
      const pocket=group(a.board,0,0,.93);
      card(pocket,[[-4.03,.02],[-4.36,1.92],[-1.48,1.92],[-1.06,1.54],[3.51,1.54],[3.29,.02]],0xf06b24,0,.08,0xffab43);
      rect(pocket,-.33,.83,.09,7.44,1.16,.11,0xffb33a,.06);
      text(pocket,-.33,.83,.18,story.gap.check.time+'   Empty grip',6.45,.56);
      for(const x of [-3.67,3.04])pin(pocket,x,.81,.19,.115);
      ledger(b.board,story);
      return angle=>{
        a.set(angle);b.set(angle);
        const f=angle/Math.PI;
        for(const [i,sheet] of folder.entries()){
          sheet.rotation.z=rad(4.6-i*3.0)*ease(f,.29,.98);
          sheet.position.y=.18-.36*(1-f)*i;
        }
        for(const [i,tape] of tapes.entries())tape.scale.x=ease(f,.17+i*.07,.8+i*.05);
      };
    }
  };
}
