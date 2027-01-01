import {rand,pick,pi} from './model.js';

const chalk='#fff6d9', milk='#fffce9', peach='#ffac74', green='#75c7ad', lagoon='#247d81', teal='#155466';
export const H=1.16, base=1.85, roof=base+14*H;
const pitch=1.075, first=-22*pitch-1.4625;
const xAt=i=>first+(i+.5)*pitch+Math.floor(i/11)*.975;
const start=xAt(0)-.68,end=xAt(43)+.68;
const center=(start+end)/2;
const long=end-start;

function blockNumber(n,caption) {
  const c=document.createElement('canvas'); c.width=900;c.height=650;
  const g=c.getContext('2d');
  g.fillStyle='#103e55';
  g.font='1000 519px "Avenir Next Condensed","Arial Black",sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  g.fillText(n,450,270,850);
  g.font='800 219px "Avenir Next Condensed","Arial Black",sans-serif';
  g.fillStyle='#136370';
  g.fillText(caption,450,555,826);
  return c;
}

// Painted on the gable, a spray of orchids among bird's nest ferns.
function mural(){
  const c=document.createElement('canvas'); c.width=640;c.height=1540;
  const g=c.getContext('2d');
  const greens=['#238e82','#46b69a','#86ce84','#197476','#096065'];
  function blade(x,y,a,len,w,fill){
    g.save();g.translate(x,y);g.rotate(a);
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(w,-len*.1,w*.55,-len*.88,0,-len);
    g.bezierCurveTo(-w*.45,-len*.68,-w,-len*.46,0,0);
    g.fillStyle=fill;g.fill();g.restore();
  }
  for(let j=0;j<5;j++){
    const x=j%2?685:-80,y=920+j*175;
    for(let i=0;i<9;i++)blade(x,y,(j%2?-1:1)*(i*.19),rand(260,800),rand(85,142),pick(greens));
  }
  g.lineWidth=12;g.strokeStyle='#266b5b';g.beginPath();g.moveTo(310,1450);g.bezierCurveTo(215,600,660,690,300,285);g.stroke();
  for(let [x,y,s] of [[325,270,.66],[490,432,.74],[340,565,1],[510,775,.86],[260,930,1.13]]){
    for(let i=0;i<5;i++)blade(x,y,i*pi*.4+.08,161*s,122*s,i%2?'#ffacc3':'#fff6db');
    for(let i=0;i<3;i++)blade(x,y,i*.8+2.4,92*s,61*s,'#e04f74');
    blade(x,y,0,48,39,'#ffc037');
  }
  return c;
}

export function slab(M,day,caption,opening=false){
  const {box,rod,fade,paint,leaf}=M;
  const towerW=4*pitch+.05;
  box(chalk,center,(roof+base)/2,-3.58,long,roof-base,7.16);
  // Undercroft and tiled plinth.
  box('#517572',center,base/2,-4,long-.5,base,2.3);
  box('#efddc7',center,.095,-2,long+.2,.19,7);
  box('#e4c898',center,.19,-2,long+.3,.04,7.1);
  for(let i=0;i<=22;i++){
    const x=start+.26+i*(long-.52)/22;
    box(milk,x,.99,-.35,.39,1.65,.99);
    box(lagoon,x,.43,-.35,.415,.47,1.018);
    box(chalk,x,1.605,-.35,.67,.35,1.15);
    if(i%5===3){
      box(peach,x+.96,.98,-.67,1.35,1.58,1.8);
      box('#45797a',x+.96,.86,.24,.92,1.31,.08);
      box('#a5c8ba',x+.96,.86,.3,.035,1.31,.04);
    }
  }
  for(let i=1;i<5;i++)box(chalk,start+.24,.99,-i*1.56,.48,1.66,.4);
  for(const z of [-.4,-4.6])fade(center,.225,z,long*1.45,5,.84);
  box(lagoon,center,base,-3.52,long+.64,.31,7.94);
  box(chalk,center,base+.09,-3.50,long+.77,.18,8.1);
  // The gable can be read around the edge as the viewer travels past.
  box('#bfe9c5',start-.013,(roof+base)/2,-3.6,.05,roof-base,6.8);
  paint(mural(),start-.05,base+8.1,-3.55,6.7,16,-pi/2);
  for(const z of [-7,-.2])box(chalk,start-.092,(roof+base)/2,z,.21,roof-base,.32);
  // Roof plant, access stairs, tiled crowns, tank cages, vents and TV aerials.
  box('#d9cdb8',center,roof,-3.5,long+.56,.19,7.68);
  box('#e7dabe',center,roof+.125,-3.5,long+.72,.14,7.86);
  // Painted coping and roof expansion joints.
  for(let i=0;i<13;i++)box('#cabc9f',start+1+i*4,roof+.2,-3.54,.034,.032,6.87);
  for(let z of [-1.2,-5.89])box('#cabc9f',center,roof+.199,z,long,.025,.051);
  box(lagoon,center,roof-.055,.34,long+.46,.12,.08);
  for(const z of [-6.98,-.06])box(chalk,center,roof+.27,z,long,.21,.14);
  for(const x of [start,end])box(chalk,x,roof+.27,-3.5,.14,.21,7.1);
  for(const x of [-19.96,-10.28,1.23,13.6,21.7]){
    const h=rand(.58,1.39);
    box(chalk,x,roof+.2+h/2,-3.7,2.42,h,3.31);
    box(peach,x,roof+.21+h,-3.7,2.72,.21,3.57);
    box(milk,x,roof+.32+h,-3.7,2.78,.08,3.66);
    for(let k=0;k<4;k++) box(teal,x+.5,roof+.42+k*.105,-2.03,.82,.063,.02);
    box('#659e98',x-.73,roof+.5,-2.01,.38,.61,.04);
    for(let i=0;i<4;i++){
      const dx=x-1.4+rand(-2.2,0);
      box('#dfdbc4',dx,roof+.35,-5+i*.82,.45,.49,.5);
      box(milk,dx,roof+.645,-5+i*.82,.54,.07,.58);
    }
    if(x<18){
      const a=x+.8,y=roof+h+.26;
      rod('#4e736e',[a,y,-4],[a,y+1,-4],.022);
      for(let j=0;j<3;j++)rod('#4e736e',[a-.41,y+.78+j*.11,-4],[a+.28,y+.78+j*.11,-4],.014);
    }
    fade(x,roof+.202,-3.62,6,6,.62);
  }
  // Service stacks in the three breaks between flats.
  for (let i=1;i<4;i++){
    const x=xAt(i*11)-pitch/2-.49;
    box('#ffbe85',x,base+7*H,.012,1.02,14*H,.03);
    for(let j=-1;j<=1;j+=2){
      box(milk,x+j*.46,base+7*H,.15,.14,14*H,.35);
      rod(j===1?chalk:'#c26739',[x+j*.245,base,.14],[x+j*.245,roof,.14],.059);
    }
    for(let k=0;k<14;k++){
      const y=base+k*H;
      box(chalk,x,y+.11,.17,.92,.11,.32);
      box('#d68856',x,y+.58,.153,.694,.052,.055);
      box('#fcdea7',x,y+.57,.13,.087,.95,.091);
    }
  }
  // Weatherproof roof tanks and their shaded frames.
  for(const [x,h] of [[-14.89,.8],[7.7,.52],[8.99,.52]]){
    const baseY=roof+.35;
    box('#cfb999',x,baseY,-4.78,1.243,.3,1.58);
    box('#85b7ad',x,baseY+.12+h*.5,-4.78,1.09,h,1.46);
    for(let j=0;j<3;j++)box('#53908e',x,baseY+.201+j*h*.345,-4.78,1.111,.044,1.48);
    for(let j of [-1,0,1])box('#cee3ca',x+j*.49,baseY+.14+h*.5,-4.05,.047,h,.04);
    box('#ece9d4',x,baseY+.16+h,-4.78,1.224,.104,1.55);
    rod(lagoon,[x+.46,baseY+.32,-4.01],[x+.67,baseY+.32,-3.89],.054);
    rod(lagoon,[x+.67,baseY+.32,-3.89],[x+.67,roof+.204,-3.89],.056);
  }
  const tile=['#efc996','#f0ce9c','#ebc397','#efd2a3'];
  const fullW=towerW+.1;
  box('#ffbc85',start+fullW*.5,roof-H*2,.22,fullW,4*H,.48);
  box(chalk,start+fullW*.5,roof-H*2,.469,fullW-.38,4*H-.12,.08);
  paint(blockNumber(day.moves.length,caption),start+fullW*.5,roof-1.87*H,.525,fullW-.53,3.26);
  for(let i=0;i<3;i++)box([peach,green,lagoon][i],start+fullW*.5,roof-3.54*H-i*.166,.519,fullW-.38,.17,.02);
  box(milk,start+fullW*.5,roof+.085,.26,fullW+.22,.17,.92);
  for (const {floor,slots,offset} of day.floors){
    const y=roof-(floor+.5)*H;
    const focus=!opening && slots[0].focus;
    const left=floor<4?start+fullW:start;
    const band=focus?'#f75a2a':[2,7,8,12].includes(floor)?'#fec398':'#ace0c5';
    for(let k=0;k<4;k++){
      const l=Math.max(left,xAt(k*11)-pitch*.5-.04);
      const r=xAt(k*11+10)+pitch*.5+.04;
      box(band,(l+r)/2,y-.42,.035,r-l,.274,.079);
    }
    box(milk,(left+end)*.5,y+.52,.116,end-left+.06,.097,.25);
    fade((left+end)*.5,y+.25,.077,end-left,.5,.32,'wall');
    if(focus){
      box('#ff7538',center,y,.25,long+.16,1.13,.16);
      box('#ff7132',center,y-.508,.356,long+.22,.135,.143);
      box(milk,center,y+.588,.343,long+.32,.076,.183);
    }
    for(const [col,move] of slots.entries()){
      const x=xAt(col+offset);
      const z=focus?.38:.103;
      const frame=focus?'#ffce84':milk;
      const glass=pick(['#124559','#12465c','#205069','#184e63','#103f53']);
      const color=move.shut?(focus?'#ff3e0b':pick(tile)):glass;
      // A frame, a recessed reveal and an individual bank of louvres.
      box(frame,x,y+.012,z-.025,.916,.921,.083,0,0,0,false);
      box('#184858',x,y+.015,z+.019,.79,.798,.069,0,0,0,false);
      box(focus?'#b62713':move.shut?'#c09064':color,x,y+.003,z+.063,.739,.744,.022,0,0,0,false,focus?'highlight':'infill');
      box(frame,x,y-.414,z+.065,.96,.085,.245);
      if(move.shut){
        for(let n=0;n<5;n++)
          box(color,x,y-.28+n*.146,z+.138,.749,.128,.038,-.32,0,0,false,focus?'shutters':'slats');
      } else {
        box('#467878',x-.24,y+.017,z+.088,.153,.692,.027,0,0,0,false);
        for (let n=0;n<3;n++)box('#56919a',x,y+.301-n*.237,z+.098,.744,.021,.088,.26,0,0,false);
        box('#72a59e',x+.15,y,z+.1,.028,.74,.032,0,0,0,false);
      }
      if(move.fresh&&move.shut)box(focus?'#fff4c7':'#19787e',x-.418,y,z+.093,.072,.88,.08);
      if(!focus && rand()<.145){
        const xx=x+rand(-.27,.27);
        box('#697d77',xx,y-.389,z+.18,.47,.29,.25);
        box('#faf4db',xx,y-.36,z+.226,.47,.28,.219);
        for(let s=0;s<4;s++)box('#658284',xx-.048,y-.43+s*.047,z+.34,.26,.021,.015,0,0,0,false);
      }else if(!focus && floor!==3 && rand()<.12){
        const a=x-.28,b=x+.28, len=rand(.54,.94);
        for (const t of [a,b]) rod('#a16d38',[t,y-.14,z+.11],[t,y-.11,z+len+.1],.018);
        const fabric=pick(['#fffbe8','#ffb82f','#f76d70','#4289bc','#f29994','#fafbea']);
        if(move.number%3===0){
          for(let sign of [-1,1])box(fabric,x+.28*sign,y-.174,z+len+.105,.205,.176,.04,.07,0,-.3*sign);
          box('#fff6d3',x,y-.116,z+len+.136,.168,.067,.024);
        }
        box(fabric,x,y-.206,z+len-.075,.54,.235,.36,-.13);
        box(fabric,x,y-.325,z+len+.11,.53,.47,.024,.07);
        box('#fff4d0',x,y-.503,z+len+.136,.53,.041,.022,.07);
      }else if(!focus && floor!==3 && rand()<.12){
        box('#b65f3b',x,y-.322,z+.226,.46,.129,.192);
        for(let n=-2;n<=2;n++)leaf(pick(['#558335','#357755','#89b73b']),x+n*.074,y-.168,z+.2,.086,rand(.09,.186),.087,0,0,rand(-.6,.6));
      }
    }
  }
}
