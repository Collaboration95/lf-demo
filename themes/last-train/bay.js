// The distant planes of the model, painted once on each cut.
export function paint(canvas,scene,water=document.getElementById('water')){
 const tau=2*Math.PI
 const harbour=['one','gap','cover','grasp','release'].includes(scene)
 water.hidden=!harbour
 let c=canvas.getContext("2d",{willReadFrequently:true})
 let seed=3021
 const r=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const mix=(a,b)=>a+(b-a)*r(), pick=a=>a[Math.floor(a.length*r())]
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 function gradient(g,...s){s.forEach(([t,v])=>g.addColorStop(t,v));return g}
 const grad=(y,y1,...s)=>gradient(c.createLinearGradient(0,y,0,y1),...s)
 function oval(x,y,w,h,f){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=f;c.fill()
 }
 function line(x,y,u,v,w,f){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=f;c.stroke()
 }
 function glow(x,y,w,h,f){
   c.save();c.translate(x,y);c.scale(w,h)
   rect(-1,-1,2,2,gradient(c.createRadialGradient(0,0,0,0,0,1),[0,f],[1,f.slice(0,7)+'00']));c.restore()
 }
 const release=scene==='release', cool=release||scene==='one'||scene==='cockpit', sx=scene==='grasp'?1343:1440, sy=scene==='grasp'?501:733, horizon=896
 rect(0,0,1920,1080,grad(0,horizon,[0,'#061d32'],[.32,'#074259'],[.57,'#08767b'],[.8,cool?'#52cabe':'#e8947d'],[1,cool?'#a3dfcf':'#ffe0a6']))
 glow(296,98,1170,750,'#02192de0')
 glow(1600,366,790,710,cool?'#0b8ce686':'#4182e483')
 glow(280,712,760,520,'#064a70ce')
 glow(sx,sy,735,420,cool?'#9ce5faff':'#ff955dff')
 glow(sx,sy,310,300,cool?'#e1fdffff':'#ffd992ff')
 // Stratus, long wind streaks and the low bank of thunderheads.
 function cloud(x,y,w,h,color,light){
   c.save(); c.translate(x,y); c.scale(w,h)
   c.beginPath();c.moveTo(-1,0)
   for(let i=0;i<13;i++){
     let a=(i-6)/8,b=mix(.22,.95)*(1-a*a),k=mix(.1,.27)
     c.lineTo(a-k,0); c.bezierCurveTo(a-k,-b,a+k,-b,a+k,0)
   }
   c.lineTo(1,0);c.closePath(); c.fillStyle=grad(-.85,0,[0,light],[.2,color],[1,color]);c.fill()
   c.restore()
 }
 c.globalAlpha=.39
 for(let i=0;i<30;i++){
   let x=mix(800,2050),y=mix(75,625)
   cloud(x,y,mix(75,295),mix(1,11),'#73dedc36','#a6ece72a')
 }
 for(let i=0;i<32;i++){
   let x=mix(-100,2100),y=mix(475,815)
   if(Math.abs(x-sx)<330&&y<790)continue
   cloud(x,y,mix(120,370),mix(10,112),'#17548078',cool?'#a3fffd77':'#ffbe9299')
 }
 c.globalAlpha=1
 for(let i=0;i<50;i++){
   let x=mix(390,1920), y=mix(521,785)
   oval(x,y,mix(14,175),mix(.4,2.8),cool?'#d2fff839':'#fff1c645')
 }
 glow(sx,sy,190,190,cool?'#e1fdff99':'#fff0b999')
 const radius=scene==='grasp'?64:74
 oval(sx,sy,radius,radius,cool?'#e3ffff':'#fff5bd')
 for(let i=0;i<6;i++)oval(sx+mix(-80,80),sy+mix(10,80),mix(55,145),mix(.5,3.5),cool?'#81d2f477':'#ffa46d88')
 // Haze and the terminal lights across the water
 function towers(x0,x1,y,lo,hi,w,col,face,lit,n){
   let x=x0
   while(x<x1){
     const a=mix(.34,1)*w, h=mix(lo,hi), b=y-h
     rect(x,b,a,h,col); rect(x,b,a*.26,h,face)
     if(r()<.6)rect(x+a*.17,b-5,a*.53,5,col)
     if(r()<.3){rect(x+a*.7,b-21,1,23,col);rect(x+a*.7,b-22,2,2,lit)}
     for(let j=0;j<n;j++)rect(x+Math.floor(r()*6)*a/7,b+Math.floor(r()*h/6)*6,a/12,2,lit)
     x+=a+mix(-4,9)
   }
 }
 towers(-10,1940,horizon,33,119,54,'#68557a61','#36577949','#ffd6a263',9)
 const start=release?-210:scene==='grasp'?-380:180
 towers(start,start+779,horizon,80,232,88,'#245676','#2a6383','#ffcc9977',18)
 towers(1610,1940,horizon,80,190,63,'#3f6076','#6f7880','#ffdfb148',14)
 // Marina Bay Sands, the three flared hotel towers and the tapering SkyPark.
 function sands(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k)
   for(let i=0;i<3;i++){
     c.save();c.translate(i*83,0)
     c.fillStyle=grad(-169,0,[0,'#19415a'],[1,'#35637a'])
     c.beginPath();c.moveTo(-26,0);c.quadraticCurveTo(0,-84,-3,-161);c.lineTo(42,-161);c.lineTo(47,0);c.fill()
     c.fillStyle='#183f5a';c.beginPath();c.moveTo(33,-161);c.lineTo(51,-161);c.quadraticCurveTo(49,-70,65,0);c.lineTo(32,0);c.fill()
     line(2,-160,-6,-2,2,'#d09979');line(9,-160,6,-2,3,'#558794')
     for(let j=0;j<26;j++) {
       rect(12,-148+5*j,17,1.5,r()>.72?'#ffdda4b0':'#78b7b55a')
       for(let f=0;f<4;f++)if(r()<.35)rect(35+f*4,-148+5*j,3,1.5,'#ffcd92a9')
     }
     c.restore()
   }
   c.fillStyle='#183f5a';c.beginPath();c.moveTo(-39,-181);c.lineTo(288,-181);c.bezierCurveTo(279,-142,63,-160,-22,-162);c.closePath();c.fill()
   rect(-36,-177,315,3,'#ffd798');rect(-30,-181,299,2,'#427787')
   for(let j=0;j<48;j++)oval(mix(-10,254),-181,mix(2,8),mix(2,8),'#15435a')
   c.restore()
 }
 sands(release?639:scene==='grasp'?394:1051,885,.715)
 function flyer(x,y,a){
   line(x-a*.48,y+1,x,y-a*1.12,6,'#274858');line(x+a*.48,y+1,x,y-a*1.12,6,'#274858')
   c.save();c.translate(x,y-a*1.12)
   for(let j=0;j<32;j++){
     c.rotate(tau/32);line(0,0,a,0,.85,'#21536caa');oval(a,0,3.2,4.2,'#364d68');oval(a-1,0,1.9,2.6,'#ffd5a4')
   }
   c.beginPath();c.arc(0,0,a-2,0,tau);c.strokeStyle='#33516a';c.lineWidth=2;c.stroke()
   c.restore()
 }
 flyer(scene==='grasp'?1623:1545,885,68)
 towers(-20,1950,horizon,16,60,55,'#18445a','#295675','#ffc185bb',4)
 rect(0,horizon,1920,202,grad(horizon,1080,[0,'#398696'],[.38,'#14647a'],[1,'#072838']))
 glow(sx,horizon,481,310,cool?'#78cddead':'#ffaa78cc')
 for(let i=0;i<1600;i++){
   let x=mix(0,1920),y=mix(899,1081)
   rect(x,y,mix(1,52),mix(.4,2.1),Math.abs(sx-x)<r()*100?'#ffedb4aa':pick(['#0d384542','#bbfaf728','#154c645a']))
 }
 for(let i=0;i<150;i++){
   const x=mix(5,1915), y=mix(889,896)
   rect(x,y,mix(2,6),3,'#ffd399');glow(x,y,14,11,'#ffbc6766')
   for(let j=1;j<7;j++)rect(x+mix(-5,5),y+8+Math.pow(j,1.8),mix(1,11),2,'#ffcc7999')
 }
 // Bumboat, with a faded enamel awning
 function boat(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   oval(-51,2,119,1.7,'#fff2cd8c');oval(0,7,45,3,'#09263592')
   c.fillStyle='#061d33';c.beginPath();c.moveTo(-53,-11);c.lineTo(50,-11);c.lineTo(39,0);c.lineTo(-41,0);c.fill()
   rect(-38,-24,67,13,'#122e3d');rect(-42,-27,75,4,'#d86646')
   for(let i=0;i<7;i++)rect(-34+i*9,-21,7,8,'#ffc56d')
   rect(-30,-36,2,10,'#192f3e');rect(-30,-37,4,2,'#fff8d6')
   glow(0,-16,56,26,'#ffb55c55');c.restore()
 }
 if(!harbour)boat(1195,987,.82)
 boat(1560,931,.48)
 // Clustered rain trees and dark palms at the edge of the model.
 function trees(x0,x1,base,dip,size,col,top){
   for(let x=x0;x<x1;x+=size*.35){
     let y=base+dip*(x-x0)/(x1-x0)+mix(-size*.53,size*.55)
     rect(x,y,size*.4,Math.max(0,1080-y),col)
     oval(x,y,size*.6,size*.55,col)
     for(let i=0;i<16;i++){
       let u=mix(-.53,.53),v=mix(-.56,.25)
       oval(x+u*size,y+v*size,size*mix(.11,.25),size*.16,v<-.36?top:col)
     }
   }
 }
 function palm(x,y,h,ink){
   c.save();c.translate(x,y);c.scale(h/170,h/170)
   c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(4,-110,-9,-170);c.lineTo(-3,-170);c.quadraticCurveTo(9,-114,8,0);c.fillStyle=ink;c.fill()
   c.translate(-7,-168)
   for(let i=-1;i<=1;i+=2){
     c.save();c.scale(i,1)
     for(let j=0;j<6;j++){
       c.save();c.rotate((j-2.4)*.47+mix(-.18,.18))
       let w=mix(44,96)
       c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.65,-34,w,19)
       for(let u=1;u>0;u-=.04){
         let v=-44*u*(1-u)+19*u*u
         c.lineTo(u*w,v+mix(4,18));c.lineTo(u*w-1,v)
       }
       c.closePath();c.fill();c.restore()
     }
     c.restore()
   }
   c.restore()
 }
 trees(-60,1060,862,245,65,'#0b4551','#105667')
 trees(1550,1980,1100,-207,70,'#064456','#11606a')
 palm(release?920:scene==='grasp'?692:823,1120,190,'#052d3c');palm(1815,1080,312,'#042436')
 trees(-80,1170,1004,183,107,'#041e2d','#093448')
 trees(1490,2100,1182,-184,114,'#041e2d','#093448')
 palm(74,1155,252,'#021723');palm(1910,1110,241,'#021723')
 if(scene==='how'){
   rect(0,0,1920,1080,grad(0,1080,[0,'#06243933'],[.42,'#072438b5'],[.61,'#031d32d4'],[.94,'#05213928']))
   glow(285,840,715,520,'#00122bf9')
   glow(1105,660,405,187,'#042b44d9')
 }
 if(scene==='cockpit'){
   rect(0,0,1920,1080,grad(0,930,[0,'#06192a44'],[.39,'#06283a80'],[.77,'#042332a8'],[1,'#022237ec']))
   towers(315,1920,696,45,207,110,'#114052','#1a5061','#ffd49668',15)
   sands(716,691,.97)
   rect(280,440,1640,255,grad(440,695,[0,'#06263640'],[1,'#062136ac']))
   for(const x of [165]){
     rect(x,198,160,712,'#071e2e');rect(x+10,198,133,712,'#0b2838')
     rect(x+20,198,3,712,'#1d4757')
   }
   rect(0,691,1920,248,grad(691,930,[0,'#123b49'],[.4,'#0a2d40'],[1,'#031927']))
   for(let x=0;x<=1920;x+=137)line(x,692,x*1.6-541,931,1,'#7fbbc935')
   for(let j=0;j<=6;j++)rect(0,691+j*j*6,1920,2,'#75aec32e')
   rect(0,689,1920,5,'#e9b87a')
   glow(750,780,298,65,'#030e1cee')
   rect(0,0,1920,925,gradient(c.createLinearGradient(0,0,500,0),[0,'#051f2ff5'],[.69,'#041b30b9'],[1,'#041b3000']))
 }
 const data=c.getImageData(0,0,1920,1080)
 for(let i=0;i<data.data.length;i+=4){
   const g=(r()+r()-1)*7
   for(let j=i;j<i+3;j++)data.data[j]+=g
 }
 c.putImageData(data,0,0)
 if(!harbour)return
 // Only repaint this patch of water. The 3D model can sleep once the bridge is seated.
 c=water.getContext('2d')
 const reflections=Array.from({length:96},()=>[mix(65,577),mix(3,173),mix(3,23),mix(0,tau)])
 return ms=>{
   c.clearRect(0,0,660,178)
   const t=ms/1000
   for(const [x,y,w,p] of reflections){
     const a=(1+Math.cos(1.53*t+p))*.18
     c.globalAlpha=a
     rect(x+Math.sin(t*.82+p)*4,y,w,1.65,x>346?'#ffe395':'#81ded8')
   }
   c.globalAlpha=1
   boat(200+5.5*t,85+.67*Math.sin(t*1.85),.82)
 }
}
