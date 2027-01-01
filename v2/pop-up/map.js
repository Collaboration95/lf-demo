import * as T from 'three';
import {group,mesh,rect,card,dot,flat,rad} from './paper.js';
import {pin,white,gold,picture,ease,text,fill} from './tools.js';

const ice=0xfffeed,navy=0x112641;
const fire=0xf03f1d,orange=0xff9925,sun=0xffd65a,berry=0xa41334,blue=0x2857b1;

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
  return reel;
}
function note(p){
  const e=group(p,0,.15,.2);
  e.rotation.z=-.105;
  rect(e,0,1.03,0,2.4,2.04,.03,ice);
  card(e,[[-.51,1.6],[-.41,1.75],[-.11,1.55],[.5,1.99],[.62,1.87],[-.08,1.32]],0x006e58,.075,.047);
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

// The three pop-ups are hinged to a fold-out insert. Distances in each
// panel run up the paper from its crease, including the raised arrows.
function files(p,c){
  for(const [i,label] of c.sources.entries()){
    const slip=group(p,0,5.58-i*.862,.09*i);
    slip.rotation.z=.028-i*.012;
    rect(slip,0,-.52,0,5.48,1.96,.055,[sun,0x97e7db,0xf9b174,0xc1ead3,ice][i],.07,0xffe5ae);
    text(slip,0,.005,.087,label,5.28,.599);
  }
  card(p,[[-2.88,0],[-2.88,1.57],[-.84,1.57],[-.58,1.28],[2.88,1.28],[2.88,0]],orange,.52,.082,sun);
  rect(p,0,.66,.62,5.54,1.1,.042,navy,.07);
  text(p,0,.664,.71,c.logs,5.1,.783,white);
}
function machine(p,c,containers){
  // Six drawers stand proud of the dark liner. The dog-ears fold over
  // just the corners so the longest container has the full drawer width.
  rect(p,0,3.54,0,10.12,7.08,.12,fire,.22,berry);
  rect(p,0,3.52,.227,9.94,6.91,.065,navy,.12,sun);
  rect(p,0,6.12,.36,9.71,1.55,.048,ice,.24,orange);
  const logo=picture(p,'./langfuse-icon.svg',-3.1,6.12,.63,1.49,1.49);
  logo.material=new T.MeshBasicMaterial({map:logo.material.map,transparent:true});
  text(p,.825,6.22,.64,c.home,7.33,1.29);
  text(p,0,4.86,.418,c.docker,9.36,.762,white);
  for(const [i,container] of containers.entries()){
    const box=group(p,i%2?2.44:-2.44,3.826-Math.floor(i/2)*.96,.365);
    const color=[0xffcf62,0x94e5d7,0xffe6a0][Math.floor(i/2)];
    rect(box,0,0,0,4.766,.838,.024,color,.317,0xe97227);
    card(box,[[2.105,.412],[2.37,.412],[2.37,.146]],0xf58a20,.691,.018);
    rect(box,0,-.363,.69,4.68,.034,.008,0xe48c27,.014);
    text(box,-.022,.04,.73,fill(c.box,{container}),4.56,.611);
  }
  text(p,0,.762,.425,c.address,9.3,.986,gold);
}
function experiment(p,c){
  for(const [i,label] of c.sheets.entries()){
    const sheet=group(p,(i-.5)*2.69,2.41,.105);
    sheet.rotation.z=i?-.088:.074;
    const color=i?blue:fire;
    rect(sheet,0,1.03,0,2.62,2.17,.045,color,.076,sun);
    rect(sheet,0,1.03,.097,2.43,1.98,.022,ice,.055);
    rect(sheet,0,2.01,.172,.94,.265,.034,orange,.069);
    // Miniatures of the nested trace on the opening page.
    rect(sheet,0,1.567,.166,1.91,.168,.024,navy,.048);
    rect(sheet,-.31,1.27,.166,1.07,.159,.02,0x13797b,.048);
    rect(sheet,-.41,.979,.166,.59,.16,.02,0x13797b,.048);
    if(i)rect(sheet,.696,1.119,.166,.474,.461,.052,orange,.048);
    text(sheet,0,.494,.182,label,2.27,.538);
  }
  rect(p,0,1.205,.34,5.68,2.4,.064,navy,.102,orange);
  text(p,0,1.915,.47,c.test,5.4,.769,white);
  c.inputs.forEach((line,i)=>text(p,0,1.105-i*.622,.47,line,5.45,.544,gold));
}
function arrow(board,x,y,length,angle,col=ice){
  const shaft=group(board,x,y,.164);shaft.rotation.z=rad(angle);
  const a=length/2;
  card(shaft,[[-a,-.105],[a-.46,-.105],[a-.46,-.335],[a,0],[a-.46,.335],[a-.46,.105],[-a,.105]],col,0,.079,navy);
}
export function map(c,story,talk){
  return {
    color:'#083e55',left:[],right:[],
    mount(left){
      const root=group(left,0,.23,0),rises=[];
      root.scale.setScalar(.977);
      flat(root,0,0,0,11.8,12.74,.044,0x11657a,.085,0x81e5db);
      const wings=[-1,1].map(s=>{
        const hinge=group(root,s*5.9,0,0);
        const panel=group(hinge,s*2.795,0,0);
        flat(panel,0,0,0,5.56,12.74,.053,0x168b93,.089,0x81e5db);
        flat(panel,-s*2.735,0,.095,.057,12.56,.01,0x0d5364,.014);
        for(const x of [-2.6,2.6])flat(panel,x,0,-.028,.043,12.29,.01,sun,.015);
        for(const z of [-6.14,6.14])flat(panel,0,z,-.028,5.24,.043,.01,sun,.015);
        return {hinge,panel,s};
      });
      const [{panel:west},{panel:east}]=wings;
      function popup(parent,x,z,delay=0,scale=1){
        const board=group(parent,x,.22,z);
        board.scale.setScalar(scale);
        rises.push({board,delay,scale});
        return board;
      }
      const rack=popup(root,0,.64);
      machine(rack,c,talk.docker.containers);
      const source=popup(west,0,-.48,.03);
      files(source,c);
      const reelBase=popup(west,0,3.53,.07,.91);
      const reel=rewind(reelBase);
      const play=popup(west,0,5.87,.09);
      rect(play,0,1.05,0,5.42,2.08,.052,navy,.11,orange);
      text(play,0,1.519,.14,c.replay,5.17,.675,white);
      text(play,0,.614,.14,c.steps,5.15,.804,gold);
      const advice=popup(east,0,-.65,.13);
      const envelope=group(advice,-.16,2.36,0);
      envelope.scale.setScalar(1.52);
      note(envelope);
      rect(advice,0,1.142,.31,5.38,2.28,.057,navy,.117,sun);
      text(advice,0,1.642,.46,c.watcher,5.1,.846,white);
      text(advice,0,.628,.46,c.advice,5.1,.735,gold);
      experiment(popup(east,0,5.87,.17),c);

      const base=popup(root,0,5.87,.12);
      rect(base,0,1.184,0,10.02,2.361,.068,navy,.12,orange);
      const beads=group(base,-3.301,.185,.146);beads.scale.setScalar(.835);
      abacus(beads);
      text(base,1.552,1.635,.156,c.counter,6.34,.859,white);
      text(base,1.552,.629,.156,c.metric,6.32,.618,gold);
      const routes=popup(root,0,2.815,.12);
      arrow(routes,-3.37,.786,1.13,-90);
      text(routes,-1.798,.801,.218,c.trace,2.06,.682,white);
      arrow(routes,3.37,.786,1.13,90,sun);
      text(routes,1.826,.801,.218,c.score,2.14,.699,gold);
      arrow(popup(root,-6.26,2.15,.09),0,.754,2.1,18);
      arrow(popup(root,5.54,-2.21,.12),0,.871,.89,0);
      arrow(popup(root,5.54,1.10,.17),0,.674,1.19,-31);
      return angle=>{
        const f=angle/Math.PI;
        const close=1-ease(f,.03,.63);
        reel.rotation.z=(1-ease(f,.25,1))*-Math.PI*1.7;
        for(const {hinge,s} of wings){
          hinge.rotation.z=s*rad(179)*close;
          hinge.position.y=.53*close;
        }
        for(const {board,delay,scale} of rises){
          const open=ease(f,.33+delay,.82+delay);
          board.rotation.x=rad(-89+41*open);
          board.scale.z=scale*(.055+.945*open);
        }
      };
    }
  };
}
