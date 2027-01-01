import * as T from 'three';
import {group,mesh,rect,card,dot,flat,line,path,rad} from './paper.js';
import {pin,white,dark,gold,letter,print,picture,ease} from './tools.js';
import {random} from './studio.js';

const pine=0x125644,green=0x66b545,lime=0xafd244,forest=0x103b30,ice=0xfffeed,navy=0x112641;
const fire=0xf03f1d,orange=0xff9925,sun=0xffd65a,berry=0xa41334,blue=0x2857b1;

function files(p){
  rect(p,0,.84,0,2.46,1.68,.1,orange);
  for(let i=0;i<5;i++){
    const slip=group(p,(i-2)*.32,.84,.09+i*.07);
    slip.rotation.z=(2-i)*.23;
    rect(slip,0,.68,0,1.06,1.89,.04,ice,.048);
    rect(slip,0,1.47,.06,.95,.19,.02,[fire,orange,0x12b3b3,blue,berry][i],.015);
    for(let j=0;j<4;j++)rect(slip,-.06,1.21-j*.18,.058,.71,.053,.01,navy,.015);
  }
  card(p,[[-1.19,0],[-1.36,1.4],[-.12,1.4],[.13,1.14],[1.36,1.14],[1.17,0]],sun,.52,.09,orange);
  rect(p,0,.53,.63,1.61,.12,.04,orange);
  rect(p,0,.76,.63,1.61,.055,.02,orange);
}
function rewind(p){
  rect(p,0,.13,0,2.45,.3,.07,navy,.38);
  card(p,[[-1,.22],[0,1.9],[1,.22]],berry,.22,.18);
  const reel=group(p,0,1.65,.48);
  dot(reel,0,0,0,1.39,berry,.21);
  dot(reel,0,0,.22,1.32,fire,.05);
  dot(reel,0,0,.29,1.11,ice,.04);
  dot(reel,0,0,.34,1.01,navy,.04);
  for(let i=0;i<6;i++){
    const spoke=group(reel,0,0,.4);spoke.rotation.z=i*Math.PI/3;
    rect(spoke,0,.64,0,.21,.97,.04,fire,.08);
  }
  dot(reel,0,0,.47,.48,fire,.11);
  pin(reel,0,0,.6,.29);
  rect(reel,.47,-.49,.77,.19,1.55,.08,sun,.12).rotation.z=.77;
  dot(reel,1.01,-1,.88,.24,navy,.36);
  dot(reel,1.01,-1,1.24,.19,orange,.05);
}
function flag(parent,x,y,col){
  rect(parent,x,y,0,.06,1.15,.019,navy);
  card(parent,[[x,y+.54],[x+.93,y+.47],[x+.7,y+.23],[x+.91,y+.04],[x,y+.1]],col,.08,.045);
}
function library(p){
  for(const s of [-1,1]){
    const wing=group(p,s*1.52,0,0);
    rect(wing,0,1.21,0,1.11,2.46,.03,sun,.55,orange);
    rect(wing,0,2.39,.54,1.21,.19,.02,berry);
    card(wing,[[-.7,2.47],[0,3.85],[.7,2.47]],fire,.53,.11,orange);
    card(wing,[[0,3.85],[.7,2.47],[.16,2.47]],berry,.65,.025);
    for(let i=0;i<3;i++){
      rect(wing,0,.62+i*.56,.58,.29,.45,.145,navy);
      rect(wing,-.063,.67+i*.56,.66,.057,.28,.023,0x79c1c8,.017);
    }
  }
  flag(p,0,4.53,fire);
  rect(p,0,1.53,.46,2.27,3.04,.05,ice,.3,sun);
  card(p,[[-1.48,3],[0,4.34],[1.48,3]],fire,.79,.12,orange);
  card(p,[[0,4.34],[1.48,3],[.4,3]],berry,.92,.02);
  rect(p,0,3,.89,2.96,.15,.015,berry,.1);
  rect(p,0,.8,.8,.98,1.17,.48,navy);
  rect(p,0,.7,.87,.66,1.04,.33,blue);
  rect(p,0,.71,.95,.034,.82,.01,navy);
  rect(p,0,.21,.91,4.43,.22,.04,berry);
  rect(p,0,.36,.94,2.48,.17,.023,fire);
  const logo=picture(p,'./langfuse-icon.svg',0,2.19,.811,1.76,1.76);
  logo.material=new T.MeshBasicMaterial({map:logo.material.map,transparent:true});
}
function quill(p){
  rect(p,0,.54,.07,1.47,1.01,.16,navy,.52,0x357586);
  rect(p,0,1.1,.21,1.16,.24,.06,sun,.43,orange);
  rect(p,0,.56,.63,.85,.12,.035,0x479eae);
  const q=group(p,0,1.21,.24);q.rotation.z=-.55;
  card(q,[[0,0],[-.46,.76],[-.64,1.4],[-.26,1.24],[-.65,1.62],[-.68,2.15],[-.35,1.97],[-.64,2.4],[-.45,3.06],[0,3.89],[.54,3.32],[.76,2.52],[.33,2.17],[.7,2.26],[.62,1.33],[.22,1],[.53,1.06]],ice,0,.06,0xb4cdda);
  card(q,[[0,.08],[0,3.89],[.54,3.32],[.76,2.52],[.33,2.17],[.7,2.26],[.62,1.33],[.22,1],[.53,1.06]],0xffd973,.067,.03);
  rect(q,0,1.54,.11,.06,3.22,.018,0x893618);
}
function note(p){
  const e=group(p,0,.15,.2);
  e.rotation.z=-.105;
  rect(e,0,1.03,0,2.4,2.04,.03,ice);
  for(let i=0;i<3;i++)rect(e,0,1.81-i*.21,.08,1.85,.068,.02,blue);
  card(e,[[-1.47,0],[-1.47,1.49],[0,.51],[1.47,1.49],[1.47,0]],orange,.2,.075);
  card(e,[[-1.47,0],[0,.95],[1.47,0]],sun,.29,.08);
  dot(e,0,.6,.38,.26,berry);
  dot(e,0,.6,.46,.205,fire);
}
function abacus(p){
  for(const y of [.08,2.21])rect(p,0,y,0,3.46,.22,.03,berry,.26,fire);
  for(const s of [-1,1])rect(p,s*1.57,1.13,0,.19,2.23,.02,fire,.26,orange);
  for(let i=0;i<3;i++){
    const y=.53+i*.6;
    rect(p,0,y,.1,2.97,.06,.01,navy);
    for(let j=0;j<5;j++){
      const x=-1.23+j*.385+(j>i? .92:0);
      rect(p,x,y,.17,.32,.48,.15,j<=i?blue:sun,.14,j<=i?navy:orange);
    }
  }
}
function tests(p){
  for(const s of [-1,1]){
    const tent=group(p,s*1.3,0,.28);
    const col=s<0?fire:blue;
    flag(tent,0,1.86,col);
    card(tent,[[-1.39,0],[0,1.93],[1.39,0]],col,0,.16);
    card(tent,[[-.96,0],[0,1.93],[.96,0]],ice,.18,.035);
    card(tent,[[-.61,0],[0,1.26],[.61,0]],navy,.23,.035);
    card(tent,[[-.61,0],[0,1.26],[-.32,.25]],sun,.27,.04);
  }
}
// Each island has three separate contour cuts, with the grain offset.
function island(g,x,z,w,h,seed){
  const rand=random(seed);
  const pts=Array.from({length:36},(_,i)=>{
    const a=i*Math.PI/18,r=.92+rand()*.1;
    return [Math.cos(a)*r,Math.sin(a)*r];
  });
  for(const [i,col] of [0x7ce1ca,0xfeda83,0x96cc51].entries()){
    const cut=card(g,pts.map(([a,b])=>[a*(w/2-i*.21),b*(h/2-i*.21)]),col,0,.059,col,.005);
    cut.rotation.x=-Math.PI/2;cut.position.set(x,.098+i*.07,z);
  }
}
function tree(g,x,z,h){
  const pineTree=group(g,x,.2,z);
  pineTree.scale.setScalar(h);
  rect(pineTree,0,.35,0,.106,.7,.02,0x722c14);
  for(let i=0;i<2;i++){
    const crown=mesh(pineTree,new T.ConeGeometry(.35-.08*i,.84,5),i?pine:forest,0,.6+.38*i,0);
    crown.rotation.y=i;
  }
}
function trail(g,pts,col=0xfffbed){
  const dots=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,.405,z)));
  const n=Math.ceil(dots.getLength()/.316);
  for(let i=0;i<n-1;i++){
    const p=dots.getPointAt(i/n);
    const dash=flat(g,p.x,p.z,p.y,.19,.089,.044,col,.033);
    const d=dots.getTangentAt(i/n);dash.rotation.z=-Math.atan2(d.z,d.x);
  }
  const p=dots.getPointAt(1),d=dots.getTangentAt(1);
  const arrow=group(g,p.x,.42,p.z);arrow.rotation.y=-Math.atan2(d.z,d.x);
  const head=card(arrow,[[-.48,-.29],[.065,0],[-.48,.29],[-.36,0]],col,0,.05);
  head.rotation.x=-Math.PI/2;
}
function legend(p,x,z,str,w,sub){
  const label=group(p,x,.52,z);
  label.rotation.x=-rad(62);
  const h=sub?1.54:1.01;
  card(label,[[-w/2-.23,.12],[-w/2-.1,h*.51],[-w/2-.23,h-.06],[w/2+.23,h-.06],[w/2+.1,h*.51],[w/2+.23,.12]],0xf77920,-.09,.055);
  rect(label,0,h/2,0,w,h,.045,navy,.08,0xffb641);
  print(label,0,h/2,.096,w,h,(c,w,h)=>{
    letter(c,str,w/2,sub?.48:.545,w-.23,.64,white);
    if(sub)letter(c,sub,w/2,1.145,w-.26,.51,gold);
  });
}
export function map(){
  return {
    color:'#083e55',left:[],right:[],
    alt:'My replay carried five logs into local Langfuse. My counter read the trace from Langfuse, counted moves between photos and wrote the score back to Langfuse. My AI watcher read from Langfuse and gave one next step. In Langfuse Experiments, the same watcher saw different inputs for the same moments.',
    mount(left){
      const root=group(left,0,.23,0),rises=[],wings=[];
      for(const s of [-1,1]){
        const hinge=group(root,s*6.86,0,0);
        const panel=group(hinge,-s*6.86,0,0);
        wings.push({hinge,s});
        for(const [p,x,w] of [[root,3.43,6.86],[panel,9.04,4.36]]){
          flat(p,x*s,0,0,w,12.74,.055,0x168aa1,.09,0x81e5db);
          for(const z of [-6.14,6.14])flat(p,x*s,z,.099,w-.14,.041,.01,0x85e1df,.01);
          const r=random(109+x*s);
          for(let j=0;j<13;j++){
            const u=x*s+(r()-.5)*(w-1.2),v=r()*11.4-5.6;
            line(p,Array.from({length:7},(_,k)=>[u-.48+k*.16,.117,v+Math.sin(k*2.4)*.061]),0x69cdd1,.018);
          }
        }
        flat(root,s*6.83,0,.09,.04,12.66,.005,0x0f607a,.01);
      }
      const center=group(root);
      root.scale.setScalar(.977);
      const [west,east]=wings.map(({hinge,s})=>{
        const face=hinge.children[0];
        // The outside of the folded map covers the mechanisms inside it.
        const back=group(face,s*9.04,-.02,0);
        flat(back,0,0,-.03,4.34,12.73,.05,0x166779,.024);
        for(const x of [-2.01,2.01])flat(back,x,0,-.054,.039,12.31,.01,sun,.012);
        for(const z of [-6.14,6.14])flat(back,0,z,-.054,4,.039,.01,sun,.012);
        const seal=group(back,0,-.063,0);seal.rotation.x=Math.PI/2;
        dot(seal,0,0,0,1.47,0x114655);
        for(let i=0;i<8;i++){
          const ray=group(seal,0,0,.08);ray.rotation.z=i*Math.PI/4;
          const r=i%2?.82:1.3;
          card(ray,[[0,0],[0,r],[-.19,.19]],sun);
          card(ray,[[0,0],[0,r],[.19,.19]],orange);
        }
        return group(face);
      });
      function stop(g,x,z,w,h,model,label,span,sub){
        island(g,x,z-.47,w,h,w*135);
        const hinge=group(g,x,.32,z);
        const toy=group(hinge,0,sub?.35:0,0);
        model(toy);rises.push(hinge);
        legend(g,x,z+(sub?1.57:1.46),label,span,sub);
      }
      stop(west,-9.05,-2.26,4.22,5.28,files,'Five logs',3.31);
      stop(center,-4.84,-2.42,3.89,5.16,rewind,'My replay',3.35);
      stop(center,0,-1.98,5.83,6.57,library,'Local Langfuse',4.85);
      stop(center,4.86,-2.34,3.87,5.32,quill,'My AI watcher',3.9);
      stop(east,9.05,-2.21,4.18,5.1,note,'One next step',3.75);
      stop(center,-4.27,4.32,5.07,4.33,abacus,'My counter',5.89,'Moves between photos');
      stop(center,3.24,4.31,6.5,4.37,tests,'Langfuse Experiments',7.86,'Same AI, same moments, new inputs');
      for(const [p,x,z,h] of [[west,-10.39,-3.95,1.21],[west,-10.59,-3.46,.83],[center,-5.97,-4.32,1],[center,-1.86,-4.65,1.58],[center,-2.34,-4,1.1],[center,1.97,-4.5,1.19],[center,5.91,-3.34,1.1],[east,10.37,-3.37,1.37],[east,10.61,-2.73,.95],[center,-6.03,3.34,.89],[center,5.74,3.44,1.26],[center,5.22,3.36,.82]])tree(p,x,z,h);
      trail(center,[[-7.81,-2.68],[-7,-3.26],[-6.08,-2.61]]);
      trail(center,[[-3.63,-2.68],[-3,-3.13],[-2.13,-2.65]]);
      trail(center,[[2,-2.58],[2.95,-3.5],[4.19,-2.78]]);
      trail(center,[[5.65,-2.52],[6.61,-3.08],[7.65,-2.62]]);
      trail(center,[[-2,-.23],[-7.63,1.14],[-6.55,2.46]]);
      trail(center,[[-2.53,3.92],[-1.26,3.5],[-.91,.07]],0xffd656);
      legend(center,-1.42,2.68,'Score',2.13);
      trail(center,[[1.92,-.17],[7.17,.96],[5.54,2.17]]);
      // A folded paper boat on one wing, a compass rose on the other.
      const boat=group(west,-8.86,.24,4.11);
      rises.push(boat);
      card(boat,[[-1.28,.66],[1.28,.66],[.72,0],[-.76,0]],ice,0,.065);
      card(boat,[[-1.28,.66],[1.28,.66],[.13,.31]],0x83c8de,.07,.03);
      card(boat,[[-.18,.74],[-.18,2.32],[-1.07,.74]],sun,0,.08);
      card(boat,[[-.06,.74],[-.06,2.64],[1,.74]],ice,0,.08);
      card(boat,[[-.06,2.64],[.26,.74],[1,.74]],fire,.09,.045);
      const compass=group(east,9.23,.16,3.55);compass.rotation.x=-Math.PI/2;
      dot(compass,0,0,0,1.29,navy,.05);
      dot(compass,0,0,.06,1.2,sun,.03);
      dot(compass,0,0,.1,1.13,0x126587,.03);
      for(let k=0;k<8;k++){
        const point=group(compass,0,0,k%2?.14:.21);point.rotation.z=k*Math.PI/4+.19;
        const h=k%2?1:1.53;
        card(point,[[-.28,0],[0,h],[0,0]],k?ice:fire,0,.024);
        card(point,[[.28,0],[0,h],[0,0]],k?0x72c3dc:berry,0,.024);
      }
      pin(compass,0,0,.27,.19);
      return angle=>{
        const f=angle/Math.PI;
        const close=1-ease(f,.03,.63);
        for(const {hinge,s} of wings){
          hinge.rotation.z=s*rad(179)*close;
          hinge.position.y=.53*close;
        }
        for(const floor of [west,east,center]){
          floor.position.y=.131*(1-ease(f,.32,.74));
          floor.scale.y=.091+.909*ease(f,.32,.74);
        }
        for(const [k,h] of rises.entries())h.rotation.x=rad(-89+41*ease(f,.32+k*.038,.83+k*.021));
      };
    }
  };
}
