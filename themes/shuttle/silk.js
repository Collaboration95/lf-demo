// A tiny satin-stitch renderer. All the thread paths are in local sewing coordinates.
// Bake once, then move the finished motifs as sprites.
export const pi=Math.PI, tau=pi*2, {sin,cos,sqrt,abs,min,max,round}=Math
let seed=149
export function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function surface(w,h,d=1){
  const c=document.createElement('canvas')
  c.width=Math.ceil(w*d);c.height=Math.ceil(h*d)
  const g=c.getContext('2d');g.scale(d,d);g.lineCap=g.lineJoin='round'
  return g
}
export const cream='#fff1c7',gold='#ffe650',mint='#68c79b',lilac='#bbb0ff',jade='#209979',ink='#091c23',red='#ff4643',peach='#ff9b5e'
const cache=new Map()
export function sprite(key,w,h,paint,d=2){
  if(!cache.has(key)){
    const g=surface(w,h,d)
    g.translate(w/2,h/2);paint(g)
    cache.set(key,{c:g.canvas,w,h})
  }
  return cache.get(key)
}
export function stamp(g,s,x,y,angle=0,sx=1,sy=sx){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(sx,sy)
  g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);g.restore()
}
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
function tone([r,g,b],v){
  const light=max(0,v-1)*140
  return 'rgb('+round(r*v+light)+','+round(g*v+light)+','+round(b*v+light)+')'
}
export function shadow(g,blur=7){
  g.shadowColor='#000e0dcc';g.shadowBlur=blur*1.7;g.shadowOffsetY=blur*1.15;g.shadowOffsetX=blur*.4
}
export function relief(g,path,color,blur){
  g.save();shadow(g,blur);g.fillStyle=color;g.fill(path);g.restore()
}
export function stroke(g,path,color,w){
  g.strokeStyle=color;g.lineWidth=w;g.stroke(path)
}
export function disc(x,y,r){let p=new Path2D();p.arc(x,y,r,0,tau);return p}
export function box(x,y,w,h,r){let p=new Path2D();p.roundRect(x,y,w,h,r);return p}

// Two-over-one twill. A change in twist catches the raking light on alternate yarns.
export function fabric(g,cool=false){
  const swatch=sprite('cloth',480,480,t=>{
    t.translate(-240,-240)
    const im=t.createImageData(480,480),a=im.data
    const yarn=Array.from({length:240},()=>random()-.5)
    for(let j=0,k=0;j<480;j++)for(let i=0;i<480;i++){
      const x=i+.28*sin(j*tau/60)+.38*sin(i*tau/80)+.25*random()
      const y=j+.3*cos(i*tau/48)+.45*sin(j*tau/96)+.25*random()
      const u=Math.floor(x/4),v=Math.floor(y/4),warp=(u+v+120)%3!==0
      const phase=warp?x:y,other=warp?y:x
      const ridge=cos((phase+.6)*pi/2)
      const f=(warp?1:.88)-.17*ridge-.085*cos(other*pi/2)+.09*sin(phase*2.9+other*2.2)+.25*(random()-.5)+.16*yarn[60+(warp?u:v)]
      a[k++]=21*f+random()*7;a[k++]=80*f;a[k++]=63*f;a[k++]=255
    }
    t.putImageData(im,0,0)
    for(let i=0;i<1400;i++){
      const x=random()*480,y=random()*480
      t.beginPath();t.moveTo(x,y);t.quadraticCurveTo(x+random()*8-4,y-5,x+random()*12-6,y-10*random())
      t.lineWidth=.5;t.strokeStyle=random()>.4?'#dcf9bb21':'#0610104f';t.stroke()
    }
  },1)
  g.fillStyle=g.createPattern(swatch.c,'repeat');g.fillRect(0,0,1920,1080)
  let field=g.createRadialGradient(730,275,50,887,475,1150)
  field.addColorStop(0,cool?'#0c989959':'#4393471c')
  field.addColorStop(.61,cool?'#06637135':'#03261e47')
  field.addColorStop(1,cool?'#031435a0':'#010e14b5')
  g.fillStyle=field;g.fillRect(0,0,1920,1080)
  let folds=g.createLinearGradient(0,0,1920,480)
  ;['#011f2044','#fff09906','#06131033','#ffeed806','#01111222','#ffefc408','#060d1522'].forEach((c,i)=>folds.addColorStop(i/6,c))
  g.fillStyle=folds;g.fillRect(0,0,1920,1080)
}

// Lay satin thread between paired contours. The base, ply and stray fibres have
// independent specular responses. Bow the strand slightly in the stitch direction.
export function satin(g,n,ends,color,width=2.45){
  const palette=rgb(color)
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    let [x,y,u,v,l=1]=ends(t)
    x+=(random()-.5)*1.4;y+=(random()-.5)*1.4
    u+=(random()-.5)*1.4;v+=(random()-.5)*1.4
    const k=l*(.87+random()*.23),dx=u-x,dy=v-y
    const length=Math.hypot(dx,dy)||1,nx=-dy/length,ny=dx/length
    const bow=(random()-.5)*min(length*.16,3)
    const m=.32+.08*sin(t*11)+random()*.06
    const gr=g.createLinearGradient(x,y,u,v)
    for(const [p,b] of [[0,.5],[.08,.8],[m,1.18],[m+.16,1.03],[.8,.9],[1,.49]]) gr.addColorStop(p,tone(palette,k*b))
    const strand=(a,b,w,c,offset=0)=>{
      g.beginPath();g.moveTo(x+dx*a+nx*offset,y+dy*a+ny*offset)
      g.quadraticCurveTo(x+dx*(a+b)/2+nx*(offset+bow),y+dy*(a+b)/2+ny*(offset+bow),x+dx*b+nx*offset,y+dy*b+ny*offset)
      g.lineWidth=w;g.strokeStyle=c;g.stroke()
    }
    strand(0,1,width+1,tone(palette,k*.55))
    strand(0,1,width,gr)
    strand(.03,.96,.55,'#fff9c85c',-width*.22)
    if(i%3===0)strand(-random()*3/length,1+random()*3/length,.51,'#fff4cf49',random()*width)
  }
}
export function ring(g,x,y,r,w,c){
  g.save();g.translate(x,y)
  const r1=r-w/2,r2=r+w/2
  const p=disc(0,0,r);g.save();shadow(g,3);stroke(g,p,ink,w+1);g.restore()
  satin(g,Math.ceil(tau*r2/1.85),t=>{
    const a=t*tau,b=a+.08*w/r
    return [cos(a)*r1,sin(a)*r1,cos(b)*r2,sin(b)*r2,.99-.11*sin(a+.6)]
  },c,2.4);g.restore()
}

function almond(w,h){
  return new Path2D('M '+(-w)+' 0 Q 0 '+(-h*2)+' '+w+' 0 Q 0 '+(h*2)+' '+(-w)+' 0Z')
}
export function eye(){
  return sprite('eye',398,280,g=>{
    relief(g,almond(181,114),'#755027',11)
    relief(g,almond(178,111),ink,4)
    for(const sign of [-1,1]){
      satin(g,242,t=>{
        const a=t*2-1,b=a+sin(a*pi)*.09
        return [b*122,sign*65*(1-b*b),a*178,sign*109*(1-a*a),sign===1?.96:1.04]
      },gold,3.1)
      satin(g,263,t=>{
        const a=t*2-1
        return [a*176,sign*107*(1-a*a),a*182,sign*115*(1-a*a),1]
      },'#fff68c',2.7)
    }
    relief(g,almond(129,68),ink,3)
    satin(g,143,t=>{
      const a=t*2-1,h=66*(1-a*a)
      return [125*a,-h,125*a,h]
    },'#122535',2.6)
    ring(g,0,0,45,32,'#8986ff')
    ring(g,0,0,57,6,'#b7cbff')
    relief(g,disc(0,0,32),ink,4)
    satin(g,36,t=>{
      const a=t*2-1,b=sqrt(1-a*a)
      return [a*30,-b*30,a*30,b*30]
    },'#08121d',2.8)
    knot(g,-21,-21,12,cream)
    knot(g,-3,-31,4,cream)
  })
}
export function knot(g,x,y,r,c){
  relief(g,disc(x,y,r),c,2)
  satin(g,Math.ceil(r*1.3),t=>{
    const a=t*2-1,b=sqrt(1-a*a)
    return [x-r*b,y+r*a,x+r*b,y+r*a]
  },c,2.4)
}

// The footprint is a tapered band on a curve. A single padded bundle is sewn
// across the path, never along it. Neighbouring bundles share no red pixels.
export function bundle(len,pitch,left=1,right=1,variant=0){
  const w=pitch*.78,h=max(left,right)*pitch
  return sprite(['bundle',len,pitch,left,right,variant].join(),len+38,h+42,g=>{
    const d=len/2,l=w*left/2,r=w*right/2
    const path=new Path2D()
    path.moveTo(-d+8,-l);path.lineTo(d-8,-r)
    path.quadraticCurveTo(d+6,-r,d+5,0);path.quadraticCurveTo(d+5,r,d-8,r)
    path.lineTo(-d+8,l);path.quadraticCurveTo(-d-6,l,-d-5,0);path.quadraticCurveTo(-d-5,-l,-d+8,-l)
    relief(g,path,'#3c141a',10)
    const n=Math.ceil(max(l,r)*1.45)
    for(let i=0;i<n;i++){
      const a=2*(i+.5)/n-1,q=sqrt(1-a*a),stretch=12*q-8
      const x=-d-stretch+random()*2,y=d+stretch-random()*2
      const cy=a*l,ey=a*r
      const depth=.47+.52*q-.18*a
      const shade=depth*(.93+random()*.16),b=random()*2-1
      const gr=g.createLinearGradient(x,0,y,0)
      const highlight=.21+.055*sin(a*2+variant)+random()*.055
      for(const [p,c] of [[0,'#771d35'],[.045,'#df373c'],[.1,'#f44137'],[highlight,'#ff8566'],[highlight+.13,'#ff5244'],[.67,'#e3142a'],[.86,'#fb4440'],[.98,'#aa1931'],[1,'#601623']])gr.addColorStop(p,tone(rgb(c),shade))
      const line=(offset,size,c)=>{
        g.beginPath();g.moveTo(x,cy+offset)
        g.bezierCurveTo(x*.65,cy+offset+b,y*.45,ey+offset+b,y,ey+offset)
        g.strokeStyle=c;g.lineWidth=size;g.stroke()
      }
      line(0,2.55,gr);line(-.55,.54,'#fff7cc44')
      // The helical filaments of one strand cross in and out of the light.
      for(let j=x+random()*5;j<y-4;j+=4.5+random()){
        let t=(j-x)/(y-x),z=cy+(ey-cy)*t+b*3*t*(1-t)
        g.beginPath();g.moveTo(j,z-.68);g.lineTo(j+2.3,z+.64)
        g.strokeStyle=random()>.5?'#ffdd9956':'#49071742';g.lineWidth=.67;g.stroke()
      }
    }
    for(let j=0;j<85;j++){
      let t=random(),x=len*(t-.5),y=(random()>.5?1:-1)*(l+(r-l)*t)*(1-random()*.18)
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+10,y+random()*10-5,x+10,y+random()*8-4)
      g.lineWidth=.53;g.strokeStyle=random()>.3?'#ffdbb368':'#96343a88';g.stroke()
    }
  },1.6)
}

// Use the glyph silhouettes as a stencil. Measure the distance to a puncture
// on both ends of each diagonal pass for the rolled edge of the lettering.
export function lettering(g,text,x,y,size,color=cream,maxWidth=Infinity){
  const font='900 '+size+'px Fraunces'
  g.font=font;g.letterSpacing=(-size*.016)+'px';g.wordSpacing=(size*.052)+'px'
  const measure=g.measureText(text),w=Math.ceil(measure.width)+32,h=Math.ceil(size*1.5)
  const s=sprite(['type',text,size,color].join(),w,h,t=>{
    t.translate(-w/2,-h/2)
    t.font=font;t.fillStyle=color;t.letterSpacing=g.letterSpacing;t.wordSpacing=g.wordSpacing
    t.fillText(text,16,h/2+size*.32)
    let im=t.getImageData(0,0,w,h),a=im.data
    const [cr,cg,cb]=rgb(color)
    for(let j=0;j<h;j++){
      for(let i=0;i<w;i++){
        let k=(j*w+i)*4
        if(!a[k+3])continue
        let u=i,v=j
        const slope=.47+.35*sin(i*.034+j*.019)
        let f=0,b=0
        while(f<28&&a[4*((v+f)*w+u-round(f*slope))+3]>96)f++
        while(b<28&&a[4*((v-b)*w+u+round(b*slope))+3]>96)b++
        const phase=tau*(i+.47*j-4.3*cos(i*.028+j*.02))/2.83
        let l=.99+.13*cos(phase)+.075*sin(i*2-j*1.8)+.12*(random()-.5)
        l+=.085*cos((b/(f+b||1)-.3)*5.8)-.25*Math.exp(-f/2.3)-.095*Math.exp(-b/1.8)
        a[k]=cr*l;a[k+1]=cg*l;a[k+2]=cb*l
      }
    }
    t.putImageData(im,0,0)
  },1)
  g.save();shadow(g,5)
  stamp(g,s,x,y,0,min(1,maxWidth/measure.width),1);g.restore()
  g.letterSpacing=g.wordSpacing='0px'
}
export function cord(g,d,color,width=6){
  let p=new Path2D(d)
  g.save();shadow(g,2);stroke(g,p,'#081d1a',width+2);g.restore()
  stroke(g,p,color,width)
  g.save();g.setLineDash([1,2.6]);stroke(g,p,'#12261454',width-.5)
  g.translate(-.7,-.9);stroke(g,p,'#fff8cf71',width*.45);g.restore()
}
export function leaf(g,x,y,angle,length,width,color){
  g.save();g.translate(x,y);g.rotate(angle)
  const p=new Path2D('M0 0 Q '+(length*.35)+' '+(-width)+' '+length+' 0 Q '+(length*.55)+' '+width+' 0 0')
  relief(g,p,ink,3)
  for(const side of [-1,1])satin(g,Math.ceil(length*.64),t=>{
    const h=width*2*t*(1-t)
    return [(t+.14*sin(pi*t))*length,side*h,t*length,-side,side===1?.81:1.05]
  },color,2.6)
  g.restore()
}
export function flower(g,x,y,r,col=lilac){
  g.save();g.translate(x,y)
  for(let i=0;i<8;i++){
    g.rotate(pi/4)
    satin(g,Math.ceil(r*.52),t=>{
      const a=2*t-1,b=sqrt(1-a*a)
      return [r*.2,a*r*.05,r*(.7+.3*b),a*r*.3]
    },col,2.9)
  }
  for(let j=0;j<14;j++){
    g.rotate(tau/14)
    knot(g,r*.35,0,r*.052,cream)
  }
  knot(g,0,0,r*.27,gold)
  g.restore()
}
export function flourish(){
  return sprite('sprig',600,188,g=>{
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1)
      cord(g,'M20 4 Q94 48 165 10 T245 0',mint,4.8)
      leaf(g,48,17,-.92,78,50,jade)
      leaf(g,80,22,.61,70,43,mint)
      leaf(g,108,21,-.54,66,39,mint)
      leaf(g,156,15,.3,68,33,jade)
      leaf(g,193,0,-.7,48,32,peach)
      knot(g,246,-2,9,gold)
      g.restore()
    }
    flower(g,0,0,61)
  })
}

// A single loose tail, threaded through a polished darning needle.
export function needle(g){
  cord(g,'M282 617 C345 956 736 954 856 852 C1007 722 741 731 774 863 C810 1009 1175 839 1374 889',lilac,9)
  
  g.save();g.translate(1374,889);g.rotate(-.29)
  const p=new Path2D('M-30 0 C-30 -18 32 -11 90 -9 Q414 -6 445 0 Q410 6 90 9 C32 11 -30 18 -30 0 M-17 0 C-17 9 44 4 44 0 C44 -4 -17 -9 -17 0')
  let f=g.createLinearGradient(0,-10,0,10)
  ;['#e6fff9','#49697d','#ffffff','#98c7ca','#1d364c','#afdcd3'].forEach((c,i)=>f.addColorStop(i/5,c))
  relief(g,p,f,9)
  cord(g,'M6 0 C105 -81 143 -20 162 25',lilac,9)
  g.restore()
}
