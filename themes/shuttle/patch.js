import {pi,sin,cos,stamp,eye,bundle,lettering,cream,gold,peach,jade,mint,lilac,flower,leaf,knot,cord,box,stroke,satin,sprite} from './silk.js'

// A dense merrow edge: needle holes on the inside, gold purl on the outside.
function boundEdge(g){
  const r=225,m=64
  const path=box(m,m,1920-2*m,1080-2*m,r)
  g.save()
  g.shadowColor='#010e0b';g.shadowOffsetY=20;g.shadowBlur=25
  stroke(g,path,'#041c13',45);g.restore()
  stroke(g,path,'#092e25',46)
  g.save()
  g.setLineDash([8,9])
  stroke(g,box(m+38,m+38,1920-2*m-76,1080-2*m-76,r-38),'#ecda8b',2.8)
  g.restore()
  const seam=(len,rad=0)=>{
    const point=(t,z)=>{
      if(!rad)return [t*len,z]
      const angle=pi/2*t
      return [sin(angle)*(r-z),r-cos(angle)*(r-z)]
    }
    for(const [outside,inside,c] of [[-19,18,'#ddb14d'],[-20,-12,cream],[9,18,gold]]){
      satin(g,Math.ceil(len/1.56),t=>[...point(t,outside),...point(t+3/len,inside)],c,2.33)
    }
  }
  g.save();g.translate(m+r,m)
  for(let i=0;i<4;i++){
    const length=(i%2?1080:1920)-2*(m+r)
    seam(length);g.translate(length,0);seam(r*pi/2,r)
    g.translate(r,r);g.rotate(pi/2)
  }
  g.restore()
}
function garland(){
  return sprite('garland',583,299,g=>{
    g.translate(-252,-45)
    cord(g,'M0 -18 C108 95 290 120 466 26',mint,8)
    for(const [x,y,a,l,w,c] of [
      [73,37,-1.68,108,54,jade],[97,49,2.99,104,51,mint],
      [131,61,-2.13,97,53,mint],[173,70,2.69,115,53,jade],
      [171,69,-1.9,106,46,peach],[232,77,2.11,93,56,mint],
      [277,78,1.01,99,57,jade],[291,76,-1.22,121,61,mint],
      [342,71,-1.06,133,57,jade],[363,67,.44,109,58,mint],
      [405,50,-.36,107,41,peach]
    ])leaf(g,x,y,a,l,w,c)
    flower(g,35,8,60,peach)
    flower(g,242,54,85,lilac)
    for(const [x,y,r] of [[462,72,10],[430,-28,11],[132,-41,8],[41,106,10],[354,139,7]])knot(g,x,y,r,gold)
  },1.5)
}
function corner(){
  return sprite('corner',340,170,g=>{
    cord(g,'M-115 39 Q-6 -18 118 21',mint,6)
    leaf(g,23,11,-.78,92,43,mint)
    leaf(g,-18,7,-2.47,87,44,jade)
    leaf(g,60,12,.68,76,43,jade)
    leaf(g,-43,15,2.49,76,40,mint)
    flower(g,0,0,50,lilac)
    knot(g,121,19,9,gold);knot(g,-119,39,9,gold)
  })
}
export function cover(g,moves,final){
  g.fillStyle='#021e2d94'
  const p=new Path2D();p.rect(0,0,1920,1080);p.addPath(box(64,64,1792,952,225));g.fill(p,'evenodd')
  boundEdge(g)
  lettering(g,'Between Looks',960,252,140,cream,994)
  for(const sign of [-1,1]){
    stamp(g,corner(),960+sign*662,254,0,-sign*.92,.92)
    stamp(g,garland(),960+sign*549,756,0,-sign*.85,.91)
  }
  const step=23.8,span=152
  function row(items,y){
    const x=960-items.length*step/2
    stamp(g,eye(),x-span,y,0,.74)
    items.forEach((m,i)=>stamp(g,bundle(147,step,1,1,i%5),x+(i+.5)*step,y,-pi/2))
    stamp(g,eye(),1920-x+span,y,0,.74)
  }
  row(moves,487);row(final,772)
}
