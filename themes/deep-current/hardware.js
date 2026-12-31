// The track is measured in arc length. A fin spans a fixed fraction of
// its own slot even on the inside of the sharpest bend.
export const curl='M401 441 C379 701 721 713 703 430 C684 109 272 86 185 414 C68 855 548 999 941 880 C1257 808 1355 589 1663 589';

const TAU=2*Math.PI;
const enamel=['#ffcc8e','#ff9464','#ff755c','#ff5d5f','#fa4452','#f43853','#ff8461'];
const rubber=['#124664','#173956','#051a32','#041a34','#154061','#0b2948','#061729'];
export function grad(g,x,y,X,Y,colors){
  const f=g.createLinearGradient(x,y,X,Y);
  colors.forEach((col,i)=>f.addColorStop(i/(colors.length-1),col));
  return f;
}
export function disk(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
function stroke(g,x,y,r,c,s=1,a=0,b=TAU){
  g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=s;g.stroke();
}
function makePort(){
  const c=document.createElement('canvas');c.width=c.height=560;
  const g=c.getContext('2d');g.translate(280,280);g.scale(2,2);g.lineCap='round';
  const V=(...a)=>grad(g,-38,-107,33,111,a);
  const R=(x,y,r,...a)=>{
    const f=g.createRadialGradient(x,y,0,x,y,r);
    a.forEach((col,i)=>f.addColorStop(i/(a.length-1),col));return f;
  };
  const steel=g.createConicGradient(-1.1,0,0);
  ['#04344f','#95d6e1','#1b495c','#041934','#317698','#8aeafd','#357197','#011b33','#00527b','#d5ffff','#04344f'].forEach((v,i)=>steel.addColorStop(i/10,v));
  disk(g,0,8,118,'#031528');
  disk(g,0,5,118,steel);
  disk(g,0,0,119,'#021426');
  disk(g,0,-1,115,steel);
  disk(g,0,0,111,'#06253b');
  disk(g,0,2,106,V('#fffdee','#ffc227','#ffaf00','#c47700','#ffcf21'));
  disk(g,0,-3,106,V('#ffffdb','#fbff81','#ffe63a','#fdb315'));
  disk(g,0,-5,102,R(-39,-70,189,'#ffffd2','#fffd68','#ffef27','#ffd117','#ffeb4c'));
  stroke(g,0,-4,98,'#fffda4',1.5);
  for(let i=0;i<8;i++){
    g.save();g.rotate(TAU*(i+.5)/8);g.translate(0,91);g.rotate(-TAU*(i+.5)/8);
    disk(g,0,1,5.7,'#fffdb1');disk(g,0,0,5.6,'#b48003');disk(g,0,0,4.4,steel);
    disk(g,0,0,2.4,'#042137');g.restore();
  }
  // Polished eye-shaped gasket and an iris under dark pressure glass.
  const almond=new Path2D('M-85 0 Q0 -109 85 0 Q0 109 -85 0Z');
  g.translate(0,-3);g.lineJoin='round';g.lineWidth=12;g.strokeStyle=V('#e6960a','#ffc633','#fff682');g.stroke(almond);
  g.lineWidth=7;g.strokeStyle='#061826';g.stroke(almond);
  g.fillStyle=V('#0b1e33','#041026','#051528');g.fill(almond);
  disk(g,0,0,55,steel);disk(g,0,0,51,'#06192e');
  disk(g,0,0,46,R(-6,22,70,'#0af4fc','#0584d7','#0060ab','#0c2a51'));
  for(let i=0;i<64;i++){
    g.rotate(TAU/64);g.fillStyle='#baffff88';g.fillRect(-.6,38,1.1,6);
  }
  disk(g,0,0,36,'#022243');
  disk(g,0,0,32,R(8,14,45,'#021931','#030d26','#102755'));
  disk(g,0,0,23,'#010717');
  g.fillStyle=grad(g,0,-48,0,7,['#cffdffbb','#4e9cff55','#62e0d500']);
  g.beginPath();g.ellipse(-2,-16,40,29,-.25,0,TAU);g.fill();
  disk(g,-15,-19,10.4,'#fff');
  stroke(g,0,0,42,'#adffff',2.6,.69,1.45);
  stroke(g,0,3,106,'#ffffed',3,3.94,4.68);
  return c;
}
const port=makePort();
export function eye(g,x,y,r=119){
  const dim=r*280/119;
  g.drawImage(port,x-dim/2,y-dim/2,dim,dim);
}
export function track(d){
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',d);
  const L=p.getTotalLength(), cache=new Map();
  function at(s){
    if(cache.has(s))return cache.get(s);
    const {x,y}=p.getPointAtLength(s);
    const a=p.getPointAtLength(s-.5),b=p.getPointAtLength(s+.5);
    const pt={x,y,theta:Math.atan2(b.y-a.y,b.x-a.x)};
    cache.set(s,pt);return pt;
  }
  return {L,at};
}
export function strip(g,line,items,pitch,count,closed,r=119,h=174,arrival=Infinity){
  const {at}=line;
  const collar=r*(143/119);
  const end=2*collar+items.length*pitch;
  const startEye=at(0),endEye=at(end);
  // Piecewise swept trapezoids keep both sides of the gap open.
  const enter=(s)=>{
    const pt=at(s);
    g.save();g.translate(pt.x,pt.y);g.rotate(pt.theta);
    return pt;
  };
  const sleeve=(a,b,width)=>{
    if(b<=a)return;
    g.beginPath();let mid=at(a);
    g.moveTo(mid.x,mid.y);
    for(let s=a+3;s<b;s+=3){const p=at(s);g.lineTo(p.x,p.y)}
    const p=at(b);g.lineTo(p.x,p.y);
    g.lineCap='butt';g.lineWidth=width;g.strokeStyle='#03152c';g.stroke();
    g.lineWidth=width*.83;g.strokeStyle='#104163';g.stroke();
    g.lineWidth=width*.74;g.strokeStyle='#061e38';g.stroke();
  };
  if(count>0)sleeve(r*.55,collar+Math.ceil(count)*pitch,h*.51);
  if(closed){g.save();g.globalAlpha=Number(closed);sleeve(end-collar-6,end-r*.55,h*.51);g.restore();}
  function coupling(s,sign){
    enter(s);g.scale(sign,1);
    const w=69,k=h*.31;
    g.fillStyle=grad(g,0,-k,0,k,rubber);g.beginPath();g.roundRect(-w,-k,w,k*2,5);g.fill();
    g.fillStyle=grad(g,0,-k,0,k,['#64b6cc','#17354e','#4596b5','#102638','#020f24','#154660']);
    g.beginPath();g.roundRect(-13,-k-2,10,k*2+4,3);g.fill();g.restore();
  }
  if(count>0)coupling(collar,1);
  if(closed){g.save();g.globalAlpha=Number(closed);coupling(end-collar,-1);g.restore();}
  for(let i=0;i<count;i++){
    const s=collar+pitch*(i+.5);
    const {theta}=enter(s);
    const curvature=Math.sin(at(s+pitch/2).theta-at(s-pitch/2).theta)/pitch;
    const life=Math.min(1,(arrival-i*15)/280);
    g.scale(1,.08+.92*(1-(1-life)**3));
    const H=h/2,W=pitch*.365;
    const face=(inset,offset,paint)=>{
      const Y=H-inset;
      if(Y<1)return;
      const A=W*(1+Y*curvature)-inset,B=W*(1-Y*curvature)-inset;
      const radius=Math.min(A*.78,B*.78,Y*.44);
      g.beginPath();g.moveTo(-A+radius,-Y+offset);
      g.lineTo(A-radius,-Y+offset);g.quadraticCurveTo(A,-Y+offset,A,-Y+radius+offset);
      g.lineTo(B,Y-radius+offset);g.quadraticCurveTo(B,Y+offset,B-radius,Y+offset);
      g.lineTo(-B+radius,Y+offset);g.quadraticCurveTo(-B,Y+offset,-B,Y-radius+offset);
      g.lineTo(-A,-Y+radius+offset);g.quadraticCurveTo(-A,-Y+offset,-A+radius,-Y+offset);
      g.closePath();g.fillStyle=paint;g.fill();
    };
    const dir=Math.cos(theta+.42);
    const k=Math.sin(theta+.42);
    face(0,4,'#441838');
    face(0,1,grad(g,-k*W,-dir*H,k*W,dir*H,['#ffd192','#ff5362','#ae0d3a','#ed3544','#8d123e']));
    face(Math.min(2.3,W*.13),0,grad(g,-k*W,-dir*H,k*W,dir*H,enamel));
    g.clip();
    g.fillStyle=grad(g,-W,0,W,0,['#fff0c752','#ffd08e26','#ff674500','#e41b4026','#7803288a']);
    g.fillRect(-2*W,-H,W*4,2*H);
    g.fillStyle=grad(g,0,-H,0,H,['#ffb97e11','#ffe2c144','#ff5d5f00','#9e00342e','#fc4c5d22']);
    g.fillRect(-2*W,-H,W*4,2*H);
    // Specular streak on the curved edge of the enamel.
    const side=k>0?-1:1;
    g.beginPath();
    g.moveTo(side*W*.64*(1+H*.86*curvature),-H*.86);
    g.quadraticCurveTo(side*W*.94,-H*.5,side*W*.71*(1-H*.31*curvature),H*.31);
    g.lineWidth=Math.min(3,W*.15);g.lineCap='round';
    g.strokeStyle=grad(g,0,-H,0,H,['#ffffff00','#fffada7a','#fff5a50f','#fffcca00']);g.stroke();
    // A recessed lip at the outer edge catches a thin band of sunlight.
    const outer=curvature>0?-1:1;
    g.save();g.scale(1,outer);
    const u=W*(1-outer*(H-10)*curvature);
    g.lineWidth=2.2;g.lineCap='round';g.strokeStyle='#ffd495ab';
    g.beginPath();g.moveTo(-u*.57,H-6);g.lineTo(u*.32,H-6);g.stroke();
    g.restore();
    g.fillStyle=grad(g,-k*W,-dir*H,k*W,dir*H,['#fffad283','#fff9ba03','#ed0f1900','#b4123d28','#7904338d']);
    g.fillRect(-2*W,-H,W*4,2*H);
    g.fillStyle=grad(g,0,-H,0,H,['#ffdbb52a','#fffefe00','#ffd4944f','#ffffff00','#8d1b2c1f','#fff5bd20','#fff6c800']);
    g.fillRect(-2*W,-H,W*4,2*H);
    if(items[i].state && items[i].state!=='completed'){
      g.rotate(-.4);g.fillStyle='#061d36';g.fillRect(-2*W,-4,W*4,8);
    }
    g.restore();
  }
  eye(g,startEye.x,startEye.y,r);
  if(closed){
    g.save();g.globalAlpha=Number(closed);eye(g,endEye.x,endEye.y,r);g.restore();
  }
}
