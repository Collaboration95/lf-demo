const tau=2*Math.PI;
function arc(g,r,a,b,w,c) {
  g.beginPath();g.arc(0,0,r,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke();
}
function dot(g,r,c) {
  g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle=c;g.fill();
}
export function eye(g,x,y,age=500,scale=1) {
  if(age<0)return;
  g.save();g.translate(x,y);g.scale(scale,scale);
  const open=1-(1-Math.min(1,age/420))**3;
  g.save(); g.beginPath();g.rect(-180,-146*open,360,292*open);g.clip();
  for(let side=0;side<2;side++){
    g.rotate(Math.PI);
    arc(g,121,.58,2.56,2.5,'#fffc72');
    arc(g,130,1.31,1.83,6,'#fffc72');
    for(let j=-11;j<=11;j++) {
      g.save();g.rotate(j*.079);
      g.fillStyle=j%5?'#eef879':'#ffffac';
      g.fillRect(-1,105,2,j%5?5:10);g.restore();
    }
    g.fillStyle='#faff75';g.fillRect(137,-2,16,4);
  }
  g.beginPath();g.moveTo(-135,0);g.bezierCurveTo(-54,-116,54,-116,135,0);
  g.bezierCurveTo(54,116,-54,116,-135,0);
  g.fillStyle='#f6ff59';g.fill();
  dot(g,73,'#00141a');
  arc(g,61,0,tau,6,'#6ff6ff');
  for(let i=0;i<64;i++) {
    g.rotate(tau/64);g.fillStyle=i%4?'#359fff':'#8effff';
    g.fillRect(-1.55,38,3.1,i%4?15:20);
  }
  arc(g,34,0,tau,3,'#419eff');dot(g,31,'#010b14');
  arc(g,26,.47,1.77,2,'#0e6885');
  arc(g,28,.7,1.16,2,'#94edff');
  g.translate(-17,-19);dot(g,12,'#ffffff');
  g.restore();
  if(age<420) {
    g.globalAlpha=1-open*.9;g.fillStyle='#ffffbd';
    for(const sign of [-1,1])g.fillRect(-151,sign*open*140-3,302,6);
  }
  g.restore();
}
function tooth(g,x,y,age,refused) {
  if(age<0)return;
  g.save();g.translate(x,y);
  const energy=Math.exp(-age/77);
  g.scale(1,1-.85*Math.exp(-age/40));
  const ink=g.createLinearGradient(0,-100,0,100);
  ink.addColorStop(0,'#ffb282');ink.addColorStop(.07,'#ff473c');
  ink.addColorStop(.61,'#ff2538');ink.addColorStop(1,'#ff5944');
  g.beginPath();g.roundRect(-8.5,-100,17,200,4);g.clip();
  g.fillStyle=ink;g.fillRect(-9,-100,18,200);
  g.fillStyle='#ff9e85';g.fillRect(-8.5,-100,2,200);
  g.fillStyle='#a401242f';g.fillRect(5.5,-100,3,200);
  g.fillStyle='#ffdcc0';g.fillRect(-8.5,-99,17,4);
  g.fillStyle='#ffac90';g.fillRect(-8.5,95,17,4);
  if(energy>.01){
    g.globalAlpha=energy;g.fillStyle='#fffdde';g.fillRect(-9,-100,18,200);
    g.globalAlpha=1;
  }
  if(refused){g.rotate(-.56);g.clearRect(-30,-7,60,14)}
  g.restore();
}
// Pitch is horizontal. Each group of five drops one identical step,
// independent of the joint angles, elapsed time or outcomes.
export function sweep(g,moves,{x=246,y=236,drop=40,elapsed=2000,scale=1,arrivals,close,compact=false}={}){
  g.save();g.translate(x,y);g.scale(scale,scale);
  eye(g,0,0,500,compact?.8:1);
  g.save();if(compact)g.scale(1,.6);
  moves.forEach((m,i)=>tooth(g,168+i*26,Math.floor(i/5)*drop,
    elapsed-(arrivals?.[i]??i*15),m.state!=='completed'));
  g.restore();
  const end=close??(moves.length*15+120);
  eye(g,310+26*moves.length,Math.max(0,Math.floor((moves.length-1)/5))*drop*(compact?.6:1),elapsed-end,compact?.8:1);
  g.restore();
}
