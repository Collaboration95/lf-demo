/**
 * drawBellows(ctx, {x, y, folds, left, right, width, scale, elapsed, still, light})
 * Canvas2D, no clearing or internal clock. (x,y) is the first eye centre (246,540).
 * folds = count OR array of states / story move objects. Non-completed = cut.
 * left/right default true; false = open edge (keep the nominal eye slot empty),
 * or pass a loaded Image/canvas for that delivery. Left eye never animates.
 * Natural width incl. both slots = bellowsWidth(count); override width OR scale.
 * elapsed in ms since arrival (omit for final); still forces final; light = radians.
 * Returns {endX, duration, settled}. For replay pass only observed folds, right:false
 * until delivery, then right:true or the delivered picture. No time interpolation.
 */
export const bellowsWidth = n => 570 + 26 * n;
const tau = 2 * Math.PI, D = 4;
const sat = x => Math.max(0, Math.min(1, x));
function surface(w,h) {
  const canvas = document.createElement('canvas');
  canvas.width = w*D; canvas.height = h*D;
  const g = canvas.getContext('2d');
  g.scale(D,D);
  return g;
}
function ramp(gradient, stops) {
  for (const [t,c] of stops) gradient.addColorStop(t,c);
  return gradient;
}
function disc(g,x,y,r,fill) {
  g.beginPath(); g.arc(x,y,r,0,tau); g.fillStyle = fill; g.fill();
}
function rect(g,x,y,w,h,r,fill) {
  g.fillStyle = fill; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill();
}
function aperture(g) {
  g.beginPath(); g.moveTo(-103,0);
  g.bezierCurveTo(-50,-89,50,-89,103,0);
  g.bezierCurveTo(50,89,-50,89,-103,0);
  g.closePath();
}
function lens() {
  const g = surface(260,278);
  g.translate(130,130);
  const V = (...s) => ramp(g.createLinearGradient(0,-129,0,129),s);
  const R = (x,y,r,...s) => ramp(g.createRadialGradient(x,y,0,x,y,r),s);
  const metal = ramp(g.createConicGradient(-1.1,0,0),[
    [0,'#252338'],[.073,'#484768'],[.11,'#d7ebff'],[.15,'#747594'],[.23,'#282437'],
    [.33,'#aaa5b8'],[.38,'#42394f'],[.48,'#130e21'],[.58,'#454367'],[.65,'#c3ddff'],
    [.72,'#3b3c5a'],[.8,'#222138'],[.9,'#cad0ea'],[1,'#252338']]);
  const ring = (r,c) => disc(g,0,0,r,c);
  for (const [y,f] of [[18,metal],[15,'#141124'],[10,metal],[7,'#17142d'],[4,metal]])
    disc(g,0,y,129,f);
  ring(129,V([0,'#ffffeb'],[.47,'#fffbc0'],[.72,'#edc037'],[.93,'#b87d16'],[1,'#ffcb57']));
  ring(126,R(-29,-53,181,[0,'#ffffca'],[.33,'#fdff8a'],[.67,'#f8f744'],[.93,'#f6c72c'],[1,'#fff576']));
  ring(125,R(0,0,125,[0,'#fffbc000'],[.88,'#fff49300'],[.965,'#b9881325'],[1,'#fff8c28a']));
  // Recessed enamel insert, bevel catch and opposing captive screws.
  ring(115,V([0,'#bda735'],[.4,'#ddbf2b'],[1,'#fff9ad']));
  ring(113.8,V([0,'#fffde2'],[.4,'#ffff75'],[1,'#c38e1f']));
  ring(111.8,R(-45,-77,200,[0,'#ffffc5'],[.32,'#fcff81'],[.78,'#f7f44b'],[1,'#f5cc3b']));
  for (const y of [-92,92]) {
    disc(g,0,y+1,7.5,'#fffeb4'); disc(g,0,y,7.5,'#c49619');
    disc(g,0,y,6.2,'#322539'); disc(g,0,y,5.6,R(-2,y-4,10,[0,'#fffed9'],[.5,'#99825c'],[1,'#453047']));
    g.save(); g.translate(0,y); g.rotate(y*.008);
    rect(g,-4.8,-1,9.6,2,.7,'#272037'); g.restore();
  }
  g.save(); aperture(g); g.lineJoin='round';
  g.lineWidth=6; g.strokeStyle=V([.21,'#c58e20'],[.48,'#eece30'],[.75,'#fffed7']); g.stroke();
  g.clip(); g.fillStyle=V([.27,'#020312'],[.56,'#100e22'],[.72,'#24203b']);
  g.fillRect(-105,-70,210,140);
  ring(63,'#050415'); ring(59,metal); ring(56,'#08091d'); ring(54,metal); ring(53,'#0b0a22');
  ring(51,ramp(g.createConicGradient(-1.15,0,0),[
    [0,'#8bcbff'],[.18,'#204bcb'],[.33,'#2833c9'],[.49,'#6599fb'],[.61,'#59e2ff'],
    [.7,'#3079ff'],[.82,'#27399d'],[1,'#8bcbff']]));
  for(let i=0;i<144;i++) {
    g.rotate(tau/144);
    const len = 7+6*Math.sin(13*i)**2;
    rect(g,-.47,50-len,.94,len,0,i%3 ? '#13269c8c':'#ccffff86');
  }
  ring(41,'#0e1658'); ring(40,R(12,33,71,[0,'#3453b1'],[.45,'#131c51'],[1,'#030618']));
  ring(28,'#050615');
  ring(50,R(-4,-54,82,[0,'#effaffb3'],[.45,'#f2fbff26'],[.72,'#d5e0ff00'],[1,'#3733cc00']));
  g.restore();
  return g.canvas;
}
function coupling() {
  const g = surface(64,156);
  const steel = ramp(g.createLinearGradient(0,0,0,156),[
    [0,'#121125'],[.04,'#56536c'],[.1,'#161423'],[.215,'#54566f'],[.25,'#b5b9cf'],
    [.29,'#737689'],[.36,'#56566d'],[.5,'#26253e'],[.77,'#0d0b1e'],[.96,'#444266'],[1,'#100f20']]);
  rect(g,0,6,64,144,0,steel); rect(g,41,0,16,156,4,steel);
  g.globalCompositeOperation='source-atop';
  for(let y=0;y<156;y+=.7) rect(g,0,y,64,.2,0,Math.sin(y*23)>0?'#ffffff27':'#00000038');
  for(const x of [41,54]) {
    rect(g,x,0,1,156,0,'#0000008a'); rect(g,x+1.5,0,1,156,0,'#ebecff78');
  }
  rect(g,0,0,64,156,0,ramp(g.createLinearGradient(0,0,64,0),[[0,'#000116'],[.58,'#070518a0'],[.72,'#08041d00'],[.96,'#0900234a'],[1,'#05041c']]));
  return g.canvas;
}
// Orthographic sampler for one lathed silicone pleat. Bake once at 4x. The
// rounded profile darkens towards the seam, including under the strip lights.
function ridge(cut) {
  const g = surface(26,200), w=26*D, h=200*D, img=g.createImageData(w,h);
  for(let i=0;i<w;i++) {
    const x = (i+.5)/w*2-1, k=Math.sqrt(1-x*x), radius=87+13*k;
    for(let j=0;j<h;j++) {
      const py=(j+.5)/D-100, y=py/radius;
      if(Math.abs(y)>1) continue;
      const z=Math.sqrt(1-y*y);
      const lobe=(u,v,s,t)=>Math.exp(-(((x-u)/s)**2+((y-v)/t)**2));
      const key=.62*lobe(-.18,-.49,.49,.16)+.45*lobe(-.2,-.48,.34,.057);
      const rim=lobe(-.26,-.945,.32,.017)+.37*lobe(-.23,-.97,.74,.048);
      const blue=lobe(.36,.959,.75,.067);
      const glow=.82+.20*z-.28*y;
      const ao=.21+.83*k**1.28-.11*x;
      const shine=key+rim;
      let r=(254*glow+25*shine+57*blue)*ao;
      let b=(65*glow+112*shine+89*blue+7*(1-ao))*ao+19;
      let a=(70*glow+118*shine+58*blue-26*y)*ao;
      const slit=py+9*x;
      if(cut && Math.abs(slit)<10) {
        if(slit < -7) { r=255; a=169; b=124; }
        else { r=31; a=12; b=41; }
      }
      let p=(j*w+i)*4;
      img.data[p]=r; img.data[p+1]=a; img.data[p+2]=b; img.data[p+3]=255;
    }
  }
  g.putImageData(img,0,0);
  return g.canvas;
}
let kit;
function eye(g,delivery,phase) {
  g.drawImage(kit.eye,-130,-138,260,278);
  g.save(); g.translate(0,-8);
  if (typeof delivery==='object') {
    aperture(g); g.clip();
    const w=delivery.naturalWidth || delivery.width, h=delivery.naturalHeight || delivery.height;
    const s=Math.max(206/w,134/h);
    if (w && h) g.drawImage(delivery,-w*s/2,-h*s/2,w*s,h*s);
  } else {
    g.rotate(-.42+Math.sin(phase)*.045);
    g.beginPath(); g.ellipse(5,35,19,3.2,0,0,tau); g.fillStyle='#8deaff80'; g.fill();
    rect(g,-13,-34,24,16,6,'#ffffff');
  }
  g.restore();
}
export function drawBellows(g, {
  x=246, y=540, folds=0, left=true, right=true, width, scale,
  elapsed=Infinity, still=false, light=0
}={}) {
  kit ??= {eye:lens(), collar:coupling(), fold:ridge(false), cut:ridge(true)};
  const n=Array.isArray(folds) ? folds.length : folds;
  const s=width==null ? (scale??1) : width/bellowsWidth(n);
  const end=310+n*26, t=still ? Infinity : elapsed;
  const duration=right ? n*15+420 : n ? (n-1)*15+280 : 0;
  g.save(); g.translate(x,y); g.scale(s,s);
  if(left) {
    g.drawImage(kit.collar,91,-78,64,156);
    eye(g,left,0);
  }
  for(let i=0;i<n;i++) {
    const u=sat((t-i*15)/280);
    if (!u) break;
    const h=100*(1-(1-u)**3*.52*Math.cos(u*5));
    const f=folds[i], state=f?.state ?? f;
    g.save(); g.globalAlpha*=sat(5*u);
    g.drawImage(state==null||state==='completed'||state==='|' ? kit.fold : kit.cut,155+26*i,-h,26,h*2);
    g.restore();
  }
  const u=sat((t-n*15)/420);
  if(right && u) {
    g.save(); g.globalAlpha*=sat(u*3.4);
    g.translate(end,0); g.scale(-1,1); g.drawImage(kit.collar,91,-78,64,156);
    g.scale(-1,1); g.translate(-16*(1-u)**3,0);
    eye(g,right,still?0:light); g.restore();
  }
  g.restore();
  return {endX:x+s*end, duration, settled:t>=duration};
}
export default drawBellows;
