import {disk,grad} from './hardware.js';

// Layers of cut silhouettes. Only the light field behind them changes.
export function paintReef(g,scene){
  g.clearRect(0,0,1920,1080);
  let seed=809;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const quiet=scene==='cockpit'||scene==='how';
  const school=new Path2D('M-33 0 Q-10 -16 18 -3 Q24 -3 33 -13 L29 -1 34 10 Q24 3 17 3 Q-10 14 -33 0 M-11 -6 L1 -12 8 -5 M3 5 L11 9 8 4');
  function fish(x,y,s,a,color){
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    g.fillStyle=color;g.fill(school);g.restore();
  }
  // Tint the distant reef through successively deeper water.
  function ridge(side,base,depth,paint){
    g.save();g.translate(side>0?0:1920,1080);g.scale(side,1);
    g.beginPath();g.moveTo(0,0);
    let r=0;
    for(let x=0;x<=960;x+=4){
      r=r*.85+(rnd()-.5)*9;
      g.lineTo(x,-depth-Math.exp(-x/240)*base*(.85+.12*Math.sin(x/46)+.09*Math.cos(x/31))+r);
    }
    g.lineTo(960,0);g.fillStyle=paint;g.fill();g.restore();
  }
  for(const side of [-1,1]){
    ridge(side,side>0?300:455,81,'#00295057');
    ridge(side,side>0?209:338,44,'#00204299');
    ridge(side,side>0?156:289,6,'#001834cd');
  }
  function kelp(x,y,h,w,lean,paint){
    g.save();g.translate(x,y);g.rotate(lean);g.scale(w,h);
    g.fillStyle=paint;
    g.beginPath();g.moveTo(-.4,0);
    g.bezierCurveTo(.94,-.47,-1.65,-.58,.32,-1);
    g.bezierCurveTo(-.57,-.68,1.42,-.45,.4,0);
    g.fill();g.restore();
  }
  for(let i=0;i<48;i++){
    let side=rnd()>.5;
    let x=450*rnd()**2;
    let h=(side?370:245)*Math.exp(-x/270);
    kelp(side?1920-x:x,1100-h*.23,h*(.57+rnd()*.77),11+rnd()*26,(side?-.43:.17)+(rnd()-.5)*.63,i<20?'#01305a92':'#001b37dc');
  }
  function fan(x,y,s,angle,color){
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(angle);
    function sprout(d,l){
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.19*l,-l*.48,0,-l);
      g.strokeStyle=color;g.lineWidth=d*1.9;g.lineCap='round';g.stroke();g.translate(0,-l+1);
      if(d<=1)return;
      for(const sign of [-1,1]){
        g.save();g.rotate(sign*(rnd()*.55+.2));sprout(d-1,l*(.53+rnd()*.4));g.restore();
      }
    }
    sprout(6,45);g.restore();
  }
  fan(1645,1108,1.38,-.19,'#003159');fan(1456,1103,.92,-.33,'#002549');
  fan(1811,1087,1.63,-.53,'#00142e');fan(169,1120,1.4,.28,'#001833');
  fan(1860,1064,1.36,.38,'#00132c');
  // Marine snow and small air pockets with a reflected crescent.
  for(let i=0;i<1250;i++){
    let x=rnd()*1920,y=rnd()*1080,r=.42+1.75*rnd()**5;
    g.globalAlpha=(.06+rnd()**3*.54)*(quiet?.45:1);
    disk(g,x,y,r,'#97f4ff');
  }
  g.globalAlpha=1;
  function bubbles(x,y,mag){
    for(let i=0;i<10;i++){
      const r=mag*(2+14*rnd()**4);
      const dx=x+rnd()*69+Math.sin(i*.9)*20,dy=y-i*23-rnd()*17;
      disk(g,dx,dy,r,grad(g,dx-r/2,dy-r,dx,dy+r,['#baffff99','#38bcdb33','#00488219','#98fcff7f']));
      g.lineWidth=r*.11;g.strokeStyle='#a6f7f9';g.beginPath();g.arc(dx,dy,r*.79,3.58,4.65);g.stroke();
      disk(g,dx-r*.5,dy-r*.48,r*.15,'#ebffff');
    }
  }
  if(!quiet){
    bubbles(1797,scene==='one'?310:573,.9);bubbles(44,314,1.08);
    if(scene==='gap')bubbles(893,735,.75);
    if(scene==='cover')return;
    g.save();if(scene==='one')g.translate(-685,298);
    for(let i=0;i<18;i++){
      let x=(i%6+rnd()*.44)/6,y=(Math.floor(i/6)+rnd()*.55)/3;
      fish(942+405*x,612-x*121+(y-.55)*(145-x*54),.28+.63*rnd(),-.3+.23*y,'#001633b8');
    }
    g.restore();
    for(let i=0;i<9;i++){
      let x=rnd(),y=rnd();
      fish(1410+310*x,945-x*130+y*90,.44+.49*rnd(),-.25+y*.15,'#001736af');
    }
  }
}
