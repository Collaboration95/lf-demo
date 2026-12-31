// A static, recessed drawer under the moving mechanism.
const grain = new Image()
grain.src = './leather.jpg'
export const leatherReady = grain.decode()
export const tau = 2 * Math.PI
export function shade(gradient, stops) {
  for (const [i,c] of stops.entries()) gradient.addColorStop(i/(stops.length-1),c)
  return gradient
}
export const gold=['#794122','#f7c078','#fff0b8','#cca16c','#a15b2a','#613117','#df914a','#ffdaa0','#874320']
export function rect(g,x,y,w,h,r,fill,stroke=0){
  g.beginPath();g.roundRect(x,y,w,h,r)
  if (stroke) {g.strokeStyle=fill;g.lineWidth=stroke;g.stroke()}
  else {g.fillStyle=fill;g.fill()}
}
export function disc(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
}
export function screw(g,x,y,r,a){
  g.save();g.translate(x,y)
  disc(g,0,1,r+1,'#ffe2a5')
  disc(g,0,0,r+1.2,'#32171a')
  disc(g,0,0,r,shade(g.createConicGradient(.4,0,0),gold))
  g.rotate(a);rect(g,-r*.82,-1,r*1.64,3,1,'#ffd28e');rect(g,-r*.82,-1.5,r*1.64,2.5,1,'#402024')
  g.restore()
}
export function drawCase(mode) {
  const g=document.querySelector('#case').getContext('2d')
  const cool=mode==='one'
  const pat=g.createPattern(grain,'repeat')
  const rim=(k,r,c,w=0)=>rect(g,k,k,1920-k*2,1080-k*2,r,c,w)
  const line=(x,y,colors)=>shade(g.createLinearGradient(0,0,x,y),colors)
  const metal=line(1800,1080,gold)
  g.save()
  g.fillStyle='#190c12';g.fillRect(0,0,1920,1080)
  rim(10,44,metal);rim(12,43,'#29121b')
  rim(15,42,line(850,1180,cool?['#694058','#42223d','#241229']:['#a04150','#56152e','#300b1f']))
  rim(41,26,'#ffc28a88',3);rim(43,26,'#1e0410',5)
  rim(49,24,metal,5);rim(53,23,'#240817',6)
  const light=g.createRadialGradient(559,189,0,679,421,1260)
  rim(56,21,shade(light,cool?['#713353','#42213f','#321732','#220d24']:['#95344b','#6a1b37','#53122c','#30091c']))
  g.globalCompositeOperation='overlay';g.globalAlpha=.29;rim(15,39,pat)
  g.globalAlpha=1;g.globalCompositeOperation='source-over'
  g.shadowColor='#0f000bcf';g.shadowBlur=24;g.shadowOffsetY=11
  rim(53,24,'#281120',7);g.shadowBlur=0;g.shadowOffsetY=0
  g.setLineDash([7,5]);rim(31,30,'#160811bc',3)
  rect(g,31,32,1858,1018,30,'#ec9f787d',1.4);g.setLineDash([])
  for (const x of [0,1920]) for(const y of [0,1080]){
    g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1)
    g.beginPath();g.moveTo(10,126);g.lineTo(10,49);g.arcTo(10,10,50,10,40)
    g.lineTo(126,10);g.lineTo(126,35);g.lineTo(96,35);g.bezierCurveTo(65,35,35,65,35,96);g.lineTo(35,126);g.closePath()
    g.fillStyle=line(66,68,gold);g.fill()
    g.strokeStyle='#ffd998';g.lineWidth=1.6;g.stroke()
    screw(g,23,108,6,.6);screw(g,108,23,6,-.6);screw(g,34,34,7,.8)
    g.restore()
  }
  for (const x of [442,1478]){
    const barrel=shade(g.createLinearGradient(0,12,0,53),gold)
    rect(g,x-89,12,178,41,5,'#210913')
    for(const dx of [-86,30, -28]){
      rect(g,x+dx,13,56,39,3,barrel)
      for(const t of [4,51]) rect(g,x+dx+t,14,1.5,37,0,'#40161c94')
    }
  }
  g.restore()
}
