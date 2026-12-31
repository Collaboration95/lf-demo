import {disc, gold, screw, shade, tau} from './leather.js'

// Engraving and enamel for the two instrument faces. The turned rims are separate meshes.
export function dial(pivot=false) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=768
  const g=canvas.getContext('2d')
  g.scale(3,3);g.translate(128,128)
  const cone=(angle,palette=gold)=>shade(g.createConicGradient(angle,0,0),palette)
  const radial=(x,y,r,palette)=>shade(g.createRadialGradient(x,y,0,x,y,r),palette)
  const ring=(r,c)=>disc(g,0,0,r,c)
  const metal=cone(-.3,[...gold,...gold])
  ring(128,'#2b1110');ring(126,metal);ring(123,cone(.54));ring(121,'#542b18')
  ring(119,metal);ring(112,'#401e19');ring(110,'#fdd897')
  if(pivot){
    ring(109,radial(-40,-60,190,['#7c3640','#4a101f','#210911']))
    for(let i=0;i<48;i++){
      g.rotate(tau/48)
      g.beginPath();g.moveTo(0,-103);g.lineTo(2,-82);g.lineTo(0,-50);g.lineTo(-2,-82)
      g.fillStyle=metal;g.fill()
    }
    ring(61,metal);ring(56,'#341421');ring(52,cone(0));screw(g,0,0,37,-.75)
    return canvas
  }
  ring(109,radial(-64,-65,194,['#ffffd6','#fcff83','#f6ee55','#daa22d']))
  g.save()
  g.beginPath();g.arc(0,0,100,0,tau);g.lineWidth=.9;g.strokeStyle='#9b5a1c8a';g.stroke()
  for(const y of [-87,87])screw(g,0,y,5.6,y>0?.41:-.6)
  g.restore()
  function almond(dy,c){
    g.beginPath();g.moveTo(-94,dy);g.bezierCurveTo(-43,dy-83,43,dy-83,94,dy)
    g.bezierCurveTo(43,dy+83,-43,dy+83,-94,dy)
    g.fillStyle=c;g.fill()
  }
  almond(3,'#ffffbe');almond(-2,'#ad6d1e');almond(0,'#19101b')
  ring(58,cone(.33));ring(55,'#130e1f');ring(53,cone(1.4,['#72d4ff','#183562','#739ddb','#1a2757','#afe9fe','#214a70','#72d4ff']))
  g.save()
  for(let i=0;i<104;i++){
    g.rotate(tau/104);g.fillStyle='#08173496';g.fillRect(-.6,45,1.1,7)
  }
  g.restore()
  ring(45,'#0d1228');ring(43,radial(12,23,72,['#568fe3','#103870','#070d24','#476fa7']))
  ring(30,'#070817')
  ring(49,radial(-12,-53,77,['#ecfeff9e','#bbe9ff3a','#b5d6ff00']))
  g.beginPath();g.arc(0,0,39,.42,1.46);g.strokeStyle='#bffaffae';g.lineWidth=2.6;g.stroke()
  disc(g,-17,-20,10.7,'white')
  return canvas
}
