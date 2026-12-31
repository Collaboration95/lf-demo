import {story,canvas} from './studio.js';
import {drawBellows} from '../../shared/bellows.js';
const PI=Math.PI;
const ink='#14132f', white='#fffdf7', yellow='#fbff81';
const colors={
  lemon:['#ffffd1','#fcff80','#ffd535','#c87a22'], blue:['#b3efff','#60bcff','#2664ef','#15236e'],
  coral:['#ffd6ae','#ff735a','#ee3350','#8c123b'], black:['#777797','#37365b','#16162e','#06061a'],
  lilac:['#efeaff','#bfacff','#8266e0','#42268e'], ice:['#ffffff','#fffdf7','#cad0ef','#777ba6'],
  aqua:['#e6ffff','#75f6e1','#17b6cc','#125377']
};
function fill(g,color,y,h) {
  if(!colors[color]) return color;
  const grad=g.createLinearGradient(0,y,0,y+h);
  colors[color].forEach((c,i)=>grad.addColorStop([0,.22,.79,1][i],c));
  return grad;
}
function rect(g,x,y,w,h,r,c) {
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill(g,c,y,h);g.fill();
}
function circle(g,x,y,r,c) {
  g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=fill(g,c,y-r,r*2);g.fill();
}
function label(g,text,x,y,size=38,col=white) {
  g.font='680 '+size+'px Geist';g.textAlign='center';g.letterSpacing='-1px';g.fillStyle=col;
  g.fillText(text,x,y);
}
function line(g,path,width,color) {
  g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.strokeStyle=color;
  g.stroke(new Path2D(path));
}
function arrow(g,x,y,w,rotate=0,c=white) {
  g.save();g.translate(x,y);g.rotate(rotate);
  line(g,'M0 0 H'+w+' l-19 -17 m19 17 l-19 17',9,c);g.restore();
}
function body(g,x,y,w,h,r,c) {
  rect(g,x,y+13,w,h,r,ink);
  rect(g,x,y+7,w,h,r,colors[c][3]);
  rect(g,x,y,w,h,r,c);
  rect(g,x+4,y+3,w-8,h-8,r-3,'#fffffe55');
  rect(g,x+5,y+6,w-10,h-12,r-4,c);
}
// Five physical ends, in order: two transcripts, robot jobs, frames, terminal.
export function feed(g,x,y,s=1) {
  g.save();g.translate(x,y);g.scale(s,s);
  const paints=['lilac','aqua','coral','blue','ice'];
  paints.forEach((c,i)=>{
    const h=(i-2)*133, dx=-650-Math.cos((i-2)*.78)*90;
    const path='M'+dx+' '+h+' C-310 '+h+' -390 '+(h*.26)+' -116 '+(h*.26)+' H0';
    line(g,path,66,ink);line(g,path,57,colors[c][3]);line(g,path,49,colors[c][2]);
    g.save();g.translate(0,-9);line(g,path,29,colors[c][1]);
    g.translate(0,-9);line(g,path,6,colors[c][0]);g.restore();
    g.save();g.translate(dx,h);g.rotate(-(i-2)*.058);
    if(i<2) {
      // Opposite tails distinguish the conversations even without colour.
      if(i===1) g.scale(-1,1);
      body(g,-70,-51,140,85,23,c);
      const tail=new Path2D('M-43 28 V64 L-4 28Z');
      g.fillStyle=ink;g.fill(tail);
      g.fillStyle=colors[c][2];g.fill(new Path2D('M-37 20 V52 L-7 24Z'));
      line(g,'M-42 -21 H40 M-42 3 H7',10,ink);
    } else if(i===2) {
      body(g,-55,-54,110,103,13,c);
      body(g,-24,-64,48,16,7,'black');
      for(const y of [-22,2,26]) {
        circle(g,-30,y,6,ink);
        rect(g,-13,y-5,48,10,5,ink);
      }
    } else {
      if(i===3) rect(g,-70,-58,56,29,10,c);
      body(g,-70,-45,140,90,15,c);
      rect(g,-57,-31,114,62,7,'black');
      if(i===3) {
        circle(g,-23,-12,8,yellow);
        line(g,'M-41 17 L-11 -2 L3 10 L22 -14 L41 17 Z',6,white);
      } else line(g,'M-31 -14 L-15 0 L-31 14 M1 14 H30',7,'#bbf8dd');
    }
    g.restore();
  });
  g.restore();
}

// Every recorded beat has one address. A gap in the paper separates runs.
export function timeline() {
  const marks=[];
  for(const run of story.runs) {
    if(marks.length) marks.push(...Array(11).fill(null));
    let n=0;
    for(const [i,kind] of [...run.beat].entries()) {
      n=kind==='o'?0:n+1;
      marks.push({run:run.id,i,kind,n});
    }
  }
  return marks;
}
function band(g,marks,at,length,h) {
  const pitch=length/marks.length;
  const make=(pal)=>{
    const gr=g.createLinearGradient(0,-h/2,0,h/2);
    pal.forEach((c,i)=>gr.addColorStop([0,.095,.23,.42,.88,1][i],c));
    return gr;
  };
  const red=make(['#ffbe92','#ff6144','#ffa58b','#ff5354','#a91649','#f45868']);
  const gold=make(['#fffde1','#fcff87','#fffdb8','#ffed58','#f7ad2f','#ffdb6e']);
  marks.forEach((m,i)=>{
    if(!m) return;
    const [x,y,a,curve]=at((i+.5)*pitch);
    const look=m.kind==='o', height=look?h*1.16:h;
    g.save();g.translate(x,y);g.rotate(a);
    const w=pitch*.92;
    if(curve) {
      // Match the pitch along both radii so turns never fan into spikes.
      const half=height/2, outer=w/2*(1+half*curve), inner=w-outer;
      g.beginPath();
      g.moveTo(-outer,-half);g.lineTo(outer,-half);
      g.lineTo(inner,half);g.lineTo(-inner,half);
      g.fillStyle=look?gold:red;g.fill();
    } else rect(g,-w/2,-height*.5,w,height,w/2,look?gold:red);
    if(m.kind==='x') rect(g,-w/2,-5,w,10,0,ink);
    g.restore();
  });
}
export function straightDay(g,x,y,width,h,marks) {
  band(g,marks,d=>[x+d,y,0],width,h);
}
// Paper exits the slot above the drum. The hub carries the official mark.
function press(g,mark) {
  body(g,738,104,289,376,53,'black');
  for(let i=0;i<4;i++) body(g,893+29*i,125,22,120,10,'ice');
  g.save();g.translate(812,395);
  circle(g,0,12,228,ink);
  circle(g,0,0,228,'black');
  circle(g,0,0,218,'ice');
  circle(g,0,0,209,'blue');
  circle(g,0,0,181,ink);
  circle(g,0,0,169,'ice');
  circle(g,0,0,159,white);
  for(let i=0;i<36;i++){
    if(i%9===0) {
      circle(g,0,-195,11,ink);circle(g,0,-196,9,'ice');
      line(g,'M-5 -193 L5 -199',4,ink);
    } else rect(g,-4,-204,8,18,4,ink);
    g.rotate(PI/18);
  }
  g.drawImage(mark,-166,-166,332,332);
  g.restore();
}
export function processDay(stage,mark) {
  const ribbon=canvas(stage,1920,850,'machine');
  const g=canvas(stage,1920,850,'machine');
  g.canvas.style.top=ribbon.canvas.style.top='220px';
  feed(g,870,391,.87);
  const r=102, span=421, bend=PI*r, start=1007, L=646;
  const at=d=>{
    if(d<L) return [start+d,187,0];
    d-=L;
    if(d<bend) return [start+L+r*Math.sin(d/r),289-r*Math.cos(d/r),d/r,1/r];
    d-=bend;
    if(d<span) return [start+L-d,391,PI];
    d-=span;
    if(d<bend) return [start+L-span-r*Math.sin(d/r),493-r*Math.cos(d/r),PI-d/r,-1/r];
    return [start+L-span+d-bend,595,0];
  };
  // A dark backing keeps run breaks visible even at a turn.
  const spool='M1007 187 H1653 A102 102 0 0 1 1653 391 H1232 A102 102 0 0 0 1232 595 H1768';
  line(ribbon,spool,93,ink);
  line(ribbon,spool,84,'#3e3a5a');
  line(ribbon,spool,61,ink);
  band(ribbon,timeline(),at,L+span*2+2*bend+115,101);
  press(g,mark);
  g.canvas.setAttribute('role','img');
  g.canvas.setAttribute('aria-label','Two agent chats, robot jobs, camera frames and a terminal feed a Langfuse press. It prints every move and look in run order.');
  return t=>{
    // Reveal each pass in its actual direction while the press stays put.
    const travel=Math.max(0,Math.min(3,(t-140)/306));
    if(travel>=3) {ribbon.canvas.style.clipPath='none';return}
    const a=1000+852*Math.min(1,travel);
    const b=1852-825*Math.max(0,Math.min(1,travel-1));
    const c=1027+821*Math.max(0,travel-2);
    const poly=travel<1 ? [[1000,100],[a,100],[a,291],[1000,291]]
      : travel<2 ? [[1000,100],[1852,100],[1852,493],[b,493],[b,291],[1000,291]]
      : [[1000,100],[1852,100],[1852,493],[c,493],[c,701],[1000,701]];
    ribbon.canvas.style.clipPath='polygon('+poly.map(([x,y])=>x+'px '+y+'px').join(',')+')';
  };
}
function gear(g,x,y,r) {
  g.save();g.translate(x,y);
  for(let i=0;i<16;i++) {
    rect(g,-8,r-8,16,22,4,'#ffba49');g.rotate(PI/8);
  }
  circle(g,0,0,r,'lemon');circle(g,0,0,r-10,'black');
  circle(g,0,0,r-18,'lemon');circle(g,0,0,r*.32,'black');
  for(let i=0;i<6;i++) {circle(g,0,r*.56,7,ink);g.rotate(PI/3)}
  g.restore();
}
export function architecture(stage) {
  const g=canvas(stage,1920,1080,'machine');
  feed(g,493,382,.45);
  rect(g,443,313,49,138,13,'black');
  label(g,'Day logs',294,172,53);
  arrow(g,512,382,102);
  label(g,'Replay',546,263,34);
  label(g,'at original times',546,296,24);
  // Inspection window and scoring mechanism share the same camera body.
  body(g,650,133,604,793,73,'blue');
  body(g,678,238,547,238,48,'black');
  label(g,'Local Langfuse',952,207,55,ink);
  drawBellows(g,{x:738,y:357,folds:story.gap.items,width:505});
  body(g,682,508,541,107,25,'ice');
  label(g,'Traces and scores',954,577,44,ink);
  body(g,679,651,547,239,35,'black');
  label(g,'Experiment',953,715,40);
  label(g,'Trace',797,790,31);
  label(g,'Trace + metric',797,837,27);
  label(g,'+ meaning',797,866,27);
  arrow(g,907,780,90);arrow(g,907,842,90);
  label(g,'Same',1106,803,30,yellow);
  label(g,'watcher',1106,840,30,yellow);
  // The wheel is outside the store. The scorer lives in our code.
  line(g,'M652 461 H414 Q366 461 366 508 V567',10,'#84cdff');
  line(g,'M349 548 L366 567 L383 548',9,'#84cdff');
  arrow(g,467,653,168,-.47,yellow);
  gear(g,366,698,91);
  label(g,'Our code',368,855,40);
  label(g,'Moves per look',368,912,45,yellow);
  arrow(g,1290,350,130);
  label(g,'History',1355,266,32);label(g,'so far',1355,305,32);
  label(g,'Watcher',1616,173,53);
  // Loupe, brass feet and an opaque shutter over the later history.
  rect(g,1491,426,36,54,12,'lemon');rect(g,1667,426,36,54,12,'lemon');
  g.save();g.translate(1599,345);g.rotate(-.82);
  body(g,-34,82,68,173,30,'lilac');g.restore();
  circle(g,1599,352,136,ink);circle(g,1599,344,135,'lilac');
  circle(g,1599,344,110,'black');
  drawBellows(g,{x:1535,y:344,folds:story.final.moves,scale:.38,right:false});
  rect(g,1604,264,73,158,11,'lilac');
  line(g,'M1530 296 Q1560 253 1614 262',11,'#ffffff77');
  arrow(g,1599,514,67,PI/2,yellow);
  body(g,1457,604,274,85,13,'ice');
  label(g,'Next step',1594,660,44,ink);
  arrow(g,1292,819,117);
  label(g,'Replay',1349,780,30);
  body(g,1448,858,376,32,12,'black');
  drawBellows(g,{x:1505,y:811,folds:story.final.moves,scale:.38});
  // Tabletop arm leaning over the two apertures.
  for(const [w,c] of [[38,ink],[29,'#ff555d'],[11,'#ff9976']])
    line(g,'M1773 844 L1793 735 L1688 735 L1641 738',w,c);
  for(const [x,y] of [[1773,844],[1793,735],[1688,735]]) {
    circle(g,x,y,23,'black');circle(g,x,y,16,'lemon');circle(g,x,y,7,'black');
  }
  line(g,'M1631 727 L1616 739 L1616 755 M1647 730 L1659 739 L1659 755',7,'#ffde61');
  label(g,'Cockpit',1609,960,45);
  return t=>{g.canvas.style.opacity=Math.min(1,.62+t/355)};
}
