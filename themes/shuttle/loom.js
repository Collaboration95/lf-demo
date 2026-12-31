import {pi,tau,sin,cos,sqrt,min,max,round,sprite,stamp,satin,cord,flower,leaf,knot,eye,ring,relief,disc,box,ink,cream,jade,lilac,peach,mint,gold,red,lettering,stroke} from './silk.js'

function label(g,text,x,y,size=35,color=cream){
  g.save();g.font='700 '+size+'px Manrope';g.textAlign='center'
  g.fillStyle=color;g.shadowColor=ink;g.shadowBlur=4;g.shadowOffsetY=3
  g.fillText(text,x,y);g.restore()
}
// Padded bars with stitches sewn across the short dimension.
function beam(g,x,y,length,width,c,angle=0){
  g.save();g.translate(x,y);g.rotate(angle)
  const d=length/2,r=width/2
  relief(g,box(-d,-r,length,width,min(10,r)),ink,6)
  satin(g,Math.ceil(length*.63),t=>{
    const u=(t*2-1)*d,a=max(0,absEnd(u,d)),v=r*sqrt(1-a*a)
    return [u-1,-v,u+1,v]
  },c,2.6)
  g.restore()
}
function absEnd(u,d){return (Math.abs(u)-d+7)/7}
function arrow(g,x,y,w,angle=0,c=gold){
  g.save();g.translate(x,y);g.rotate(angle)
  beam(g,w/2-5,0,w-10,16,c)
  for(const sign of [-1,1])beam(g,w-19,sign*16,58,16,c,-sign*.79)
  g.restore()
}
function bobbin(g,x,y,c,a){
  g.save();g.translate(x,y);g.rotate(a)
  relief(g,box(-48,-61,96,122,7),ink,9)
  satin(g,65,t=>{
    const v=t*116-58
    return [-46,v+4,46,v-4]
  },c,2.8)
  for(const sign of [-1,1]){
    beam(g,0,sign*65,119,20,peach)
    cord(g,'M-45 '+(sign*68)+'h90',cream,2)
  }
  g.restore()
}
function logs(){
  return sprite('spools',570,427,g=>{
    const spools=[[-40,-107,lilac,-.15],[96,-99,mint,.19],[-110,74,gold,-.19],[33,65,red,.04],[164,75,'#929def',.15]]
    g.translate(-102,0)
    spools.forEach(([x,y,c],i)=>{
      const end=[-65,-42,41,62,83][i]
      cord(g,'M'+x+' '+y+' C 226 '+y+' 227 '+end+' 392 '+end,c,7)
    })
    for(const args of spools)bobbin(g,...args)
    arrow(g,250,0,94)
  },1.5)
}
function loom(story){
  return sprite('loom',594,510,g=>{
    const x=177
    relief(g,box(-x,-162,x*2,324,8),'#0c2e2a',9)
    for(let j=-x;j<=x;j+=9)cord(g,'M'+j+' -148v303',j%2===0?mint:'#417c70',3.5)
    for(const sign of [-1,1]){
      beam(g,sign*201,-4,403,44,peach,pi/2)
      beam(g,sign*201,195,113,34,peach)
      knot(g,sign*201,-204,25,gold)
    }
    beam(g,0,-154,496,45,peach)
    beam(g,0,143,496,48,peach)
    // The day is woven in source order, one row per run. The two thread colours
    // encode deliveries and commands. Empty space at right is bare warp.
    const scale=322/max(...story.runs.map(r=>r.beat.length))
    const beats=story.runs
    const rows=beats.length
    for(const [i,run] of beats.entries()){
      const y=-112+i*220/rows
      beam(g,0,y,342,220/rows-3,'#196653')
      for(let j=0;j<run.beat.length;j++){
        const ch=run.beat[j]
        g.fillStyle=ch==='o'?gold:ch==='x'?'#d88ec3':red
        g.fillRect(-161+j*scale,y-10,scale,20)
      }
    }
    for(const sign of [-1,1]){
      for(const y of [-154,143])knot(g,sign*201,y,12,gold)
    }
    // A boat shuttle carries the thread across the warp.
    g.save();g.translate(73,65);g.rotate(-.23)
    relief(g,new Path2D('M-132 0 Q-50 -70 132 0 Q-50 70 -132 0'),ink,6)
    satin(g,169,t=>[-132+264*t,-140*t*(1-t),-132+264*t,140*t*(1-t)],cream)
    beam(g,-12,0,130,32,ink)
    beam(g,-12,0,94,24,red)
    g.restore()
    flower(g,0,-155,39,lilac)
  },1.5)
}
function loupe(){
  return sprite('loupe',478,466,g=>{
    g.translate(-22,-26)
    beam(g,119,122,229,58,lilac,.82)
    beam(g,173,180,67,24,gold,-.75)
    relief(g,disc(0,0,142),'#16312f',11)
    ring(g,0,0,132,34,lilac);ring(g,0,0,112,8,mint)
    stamp(g,eye(),0,0,0,.54)
  },1.6)
}
function slip(){
  return sprite('slip',328,410,g=>{
    g.rotate(.095)
    beam(g,-12,-134,260,55,peach)
    relief(g,box(-112,-146,224,294,9),cream,9)
    satin(g,140,t=>[-112+224*t,-148,-112+224*t,137],cream,2.65)
    for(let j=0;j<3;j++)beam(g,j===2?-18:0,18+j*31,j===2?114:152,11,ink)
    beam(g,-20,-58,56,21,jade,.78)
    beam(g,24,-77,102,21,jade,-.83)
    beam(g,0,140,248,35,peach)
    knot(g,-106,140,13,gold)
  })
}
function wheel(){
  return sprite('wheel',296,296,g=>{
    relief(g,disc(0,0,108),ink,6)
    for(let j=0;j<16;j++){
      g.rotate(tau/16);beam(g,0,106,31,35,mint)
      if(j%2===0)beam(g,0,54,96,23,mint,pi/2)
    }
    ring(g,0,0,92,32,mint)
    ring(g,0,0,72,7,gold)
    flower(g,0,0,44,lilac)
  },1.4)
}
function swatch(g,x,y,score){
  g.save();g.translate(x,y);g.rotate(score?.055:-.06)
  relief(g,box(-98,-61,196,122,6),ink,5)
  for(let i=-87;i<=90;i+=11)cord(g,'M'+i+' -72v144',cream,6)
  for(let i=0;i<6;i++)beam(g,0,-48+i*19,196,15,[lilac,jade,mint,peach,jade,lilac][i])
  if(score)stamp(g,wheel(),41,27,0,.45)
  g.restore()
}

export function how(g,story){
  const art=[logs(),loom(story),loupe(),slip()]
  const centers=[238,746,1282,1698]
  const titles=['Day logs','Local Langfuse','Watcher','Next step']
  const description=(titles.join(' to ')+'. Our code scores moves per look. The experiment compares advice at the same checkpoint.')
  for(const [i,title] of titles.entries())lettering(g,title,centers[i],113,65,cream,i===1?525:328)
  stamp(g,art[0],307,380,0,.835)
  stamp(g,art[1],746,372,0,.903)
  stamp(g,art[2],1280,381,0,.91)
  stamp(g,art[3],1698,371,0,.92)
  arrow(g,996,360,91)
  arrow(g,1441,360,96)
  label(g,'Replay',234,613,38,'#ade7c8')
  label(g,'Traces and scores',746,619,38,'#ade7c8')
  label(g,'History so far',1267,613,38,'#ade7c8')
  // The scoring loop returns to Langfuse. The experiment compares two
  // versions of the same checkpoint without feeding future data to either.
  stamp(g,wheel(),234,832)
  lettering(g,'Our code',526,800,53)
  label(g,'Moves per look',526,867,38,'#fff293')
  cord(g,'M234 696 C234 665 340 668 369 636 S409 562 471 555',gold,9)
  arrow(g,437,559,52,-.28)
  cord(g,'M746 655 V831 Q746 868 793 868 H847',mint,8)
  arrow(g,774,868,85,0,mint)
  lettering(g,'Experiment',1167,729,59)
  swatch(g,1010,868,false)
  swatch(g,1308,868,true)
  label(g,'Trace',1010,1000,35)
  label(g,'Trace + scores',1308,1000,35)
  arrow(g,1455,869,91,0,mint)
  label(g,'Compare',1691,856,43,'#fff293')
  label(g,'advice',1691,911,43,'#fff293')
  return description
}
