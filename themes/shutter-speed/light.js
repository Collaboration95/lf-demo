// All drawing is in film coordinates. No displacement or blur on the time axis.
const tau=2*Math.PI
export const clamp=t=>Math.max(0,Math.min(1,t))
export function random(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function sheet(w,h){
  const c=document.createElement('canvas')
  c.width=w; c.height=h
  return c.getContext('2d')
}
export function stops(g,colors){
  for(const [k,v] of colors)g.addColorStop(k,v)
  return g
}
export function glow(g,x,y,w,h,color,amount=1) {
  g.save()
  g.translate(x,y); g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  for(const [k,a] of [[0,1],[.14,.78],[.38,.34],[.67,.085],[1,0]])grad.addColorStop(k,'rgba('+color+','+a*amount+')')
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function circle(g,r,paint,x=0,y=0){
  g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=paint;g.fill()
}
function valueNoise(){
  const rand=random(371),field=Float32Array.from({length:65536},rand)
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),n=(i&255)+((j&255)<<8)
    let u=x-i,v=y-j
    u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (1-v)*(field[n]*(1-u)+field[(n+1)&65535]*u)+v*(field[(n+256)&65535]*(1-u)+field[(n+257)&65535]*u)
  }
}
export function grain(g){
  const r=random(7028),p=g.createImageData(1920,1080)
  for(let i=0;i<p.data.length;i+=4){
    const v=(r()+r())*128
    p.data[i]=v;p.data[i+1]=v;p.data[i+2]=v;p.data[i+3]=255
  }
  g.putImageData(p,0,0)
}
// Develop a low-frequency, smoke-filled cyclorama and a grazing-angle rough floor.
export function room(g,cool=false,ground=842){
  const n=valueNoise(),rand=random(561)
  const field=sheet(960,540),p=field.createImageData(960,540)
  for(let j=0,i=0;j<540;j++)for(let k=0;k<960;k++,i+=4){
    const x=k*2,y=j*2
    const u=x/360,v=y/320,a=n(u+1,v+5),b=n(3*u+a,3*v+a),f=n(7*u+b,7*v+a)
    const fog=(.5*a+.32*b+.18*f)**2
    const beam=(x+.56*y)/1920
    const blue=(.38+fog*1.7)*Math.exp(-((beam-.88)**2)/.078)*(cool?1.7:1)
    const red=(.24+fog*2)*Math.exp(-((beam-.33)**2)/.13)*(cool?.28:1)
    const vig=.4+.6*(1-((x-960)/1410)**2-((y-510)/1100)**2)
    p.data[i]=(12+35*red+11*blue)*vig;p.data[i+1]=(11+9*red+18*blue)*vig
    p.data[i+2]=(15+7*red+42*blue)*vig;p.data[i+3]=255
  }
  field.putImageData(p,0,0);g.drawImage(field.canvas,0,0,1920,1080)
  if(ground>=1080)return
  const floor=g.createImageData(1920,1080-ground)
  for(let j=0,i=0;j<floor.height;j++){
    const z=(j+35)/220,fade=clamp(j/45),d=n(7,j/2)
    for(let x=0;x<1920;x++,i+=4){
      const texture=n(x/(90*z),j/7)*.42+n(x/(30*z),j/2)*.26+n(x/(9*z),j)*.2+rand()*.12
      const m=(.5+d*.24+texture**2*1.8)*(.5+.5*Math.cos((x-980)/800))
      floor.data[i]=10+m*10;floor.data[i+1]=9+m*10;floor.data[i+2]=13+m*17
      floor.data[i+3]=fade*255
    }
  }
  g.putImageData(floor,0,ground)
  // Soft edge where the wall rolls down to the floor.
  g.fillStyle=stops(g.createLinearGradient(0,ground-72,0,ground+60),[[0,'#0c091000'],[.54,'#0c0910'],[1,'#0c091000']])
  g.fillRect(0,ground-72,1920,132)
}
function floorSpill(){
  const g=sheet(600,270),p=g.createImageData(600,270),n=valueNoise(),r=random(112)
  for(let y=0,i=0;y<270;y++)for(let x=0;x<600;x++,i+=4){
    const z=(y+20)/280,w=(x-300)/(32+z*74)
    const a=n(x/(14*z+5),y/1.3),b=n(x/(60*z+9),y/3),d=n(x/6,y/2)
    const t=(.22*a+.39*b+.17*d+.22*r())
    const m=(.12+4*t**3+.32*r())*Math.exp(-w*w)*clamp(y/58)*(1-y/270)**1.7
    p.data[i]=p.data[i+1]=p.data[i+2]=255;p.data[i+3]=m*220
  }
  g.putImageData(p,0,0)
  return color=>{
    const tinted=sheet(600,270)
    tinted.drawImage(g.canvas,0,0);tinted.globalCompositeOperation='source-in'
    tinted.fillStyle=color;tinted.fillRect(0,0,600,270);return tinted.canvas
  }
}
const tint=floorSpill(),red=tint('#ff361e'),gold=tint('#ffda64'),blue=tint('#568cff')
export function spill(g,x,y,w,h,strength,hue='red'){
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=strength
  g.drawImage(hue==='red'?red:hue==='gold'?gold:blue,x-w/2,y,w,h);g.restore()
}
function buildEye(){
  const g=sheet(600,400),r=random(563)
  g.scale(2,2);g.translate(150,100)
  // Overexposed cut mask, black shutter, a blue optical iris and a softbox reflection.
  const eye=new Path2D('M-130 0 Q 0 -154 130 0 Q0 154 -130 0Z')
  g.fillStyle=stops(g.createRadialGradient(-40,-25,0,0,0,127),[[0,'#fffff5'],[.55,'#fcff86'],[.95,'#fff661'],[1,'#fffacc']])
  g.fill(eye)
  circle(g,67,'#120f0d')
  circle(g,58,stops(g.createRadialGradient(0,0,0,0,0,58),[[0,'#123951'],[.5,'#79cbff'],[.67,'#3478e4'],[.89,'#17368f'],[1,'#050815']]))
  for(let j=0;j<660;j++){
    g.rotate(tau/660)
    g.beginPath();g.moveTo(0,25+r()*11);g.lineTo(r()*5-2,41+r()*16)
    g.strokeStyle=r()>.5?'#abebff66':'#0c104477'
    g.lineWidth=r()*1.7;g.stroke()
  }
  circle(g,34,'#070911')
  circle(g,30,'#010109')
  g.globalCompositeOperation='lighter'
  glow(g,8,39,52,24,'54,112,255',.64)
  glow(g,-21,-25,58,52,'100,171,255',.64)
  g.rotate(-.22);g.fillStyle='#fff';g.fillRect(-26,-35,23,15)
  return g.canvas
}
const eye=buildEye()
export function exposeEye(g,x,y,scale=1,progress=1){
  if(progress<=0)return
  g.save();g.translate(x,y);g.scale(scale,scale)
  const flash=(1-progress)**3
  g.globalCompositeOperation='lighter'
  glow(g,0,0,380,320,'255,174,41',.34+flash*.46)
  glow(g,0,0,191,146,'255,201,48',.55)
  for(let i of [-1,1]){
    glow(g,i*116,0,288,7,'255,186,84',.3)
    glow(g,i*121,0,160,1.8,'255,245,147',.5)
    glow(g,i*130,0,36,19,'255,252,200',.78)
    glow(g,i*101,0,82,35,'255,243,120',.6)
  }
  g.globalCompositeOperation='source-over'
  g.drawImage(eye,-150,-100,300,200)
  if(flash>.001){
    g.globalCompositeOperation='lighter';glow(g,0,0,690,328,'255,251,172',flash)
    glow(g,0,0,900,50,'255,255,251',flash)
  }
  g.restore()
}
// A slit of light dragged through one shutter interval. Every strand stays
// inside the same stroke. Bends taper on the inside to keep black gutters.
function brush(id,bend) {
  const g=sheet(400,680),r=random(1111+id*801)
  g.scale(2,2);g.translate(100,170);g.globalCompositeOperation='lighter'
  const dx=(v,u)=>u*(1-bend*v*.0056)-v*.235+.00055*v*v
  g.rotate(.22)
  glow(g,0,0,93,163,'255,22,17',.23)
  glow(g,0,-4,47,135,'255,34,17',.46)
  g.rotate(-.22)
  const start=-88+r()*12,end=73+r()*16
  const grad=stops(g.createLinearGradient(0,start,0,end),[[0,'#ff351100'],[.08,'#ff4023a0'],[.27,'#ff5245'],[.64,'#ff363e'],[.88,'#ff482bbe'],[1,'#ff200900']])
  g.globalCompositeOperation='source-over'
  g.beginPath()
  for(let j=0;j<=36;j++){
    const v=start+(end-start)*j/36
    g.lineTo(dx(v,-14),v)
  }
  for(let j=36;j>=0;j--){
    const v=start+(end-start)*j/36
    g.lineTo(dx(v,14),v)
  }
  g.fillStyle=grad;g.fill()
  g.globalCompositeOperation='lighter'
  for(let i=0;i<108;i++){
    const u=(r()-.5)*31
    const s=start+r()*27-Math.abs(u)*r(),e=end-r()*23+r()*22
    const hot=Math.exp(-(((u+5)/6)**2))
    g.lineWidth=.6+r()*1.45
    g.strokeStyle=stops(g.createLinearGradient(0,s,0,e),[[0,'#ff4a3300'],[.09,'#ff512e48'],[.38,'#ff6a5c83'],[.85,'#ff362d67'],[1,'#ff594100']])
    g.globalAlpha=.11+.54*hot+.25*r()
    g.beginPath()
    for(let j=0;j<=16;j++){
      let v=s+(e-s)*j/16
      g.lineTo(dx(v,u)+(r()-.5)*.95,v)
    }
    g.stroke()
  }
  g.globalAlpha=1
  for(let v of [start+13,end-17])glow(g,dx(v,-5),v,18,16,'255,82,42',.55)
  return g.canvas
}
const cache=new Map()
export function stroke(g,{x,y,a=0,bend=0},i,width,height,t=1){
  if(t<=0)return
  const key=(i%9)+'/'+bend
  if(!cache.has(key))cache.set(key,brush(i%9,bend))
  g.save();g.translate(x,y);g.rotate(a)
  g.scale(width/56,height/168)
  g.globalCompositeOperation='lighter'
  if(t<1){
    const f=1-(1-t)**4
    g.translate(0,-78*(1-f));g.scale(1,f)
    glow(g,-11,72,30,38,'255,174,106',1-t)
  }
  g.drawImage(cache.get(key),-100,-170,200,340);g.restore()
}
