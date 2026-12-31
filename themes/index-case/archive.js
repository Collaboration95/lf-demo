import {gold,rect,disc,screw,shade,tau} from './leather.js'
import {fan,mount} from './fan.js'

// Cutaway drawer, counting mechanism and two impressions pulled at one checkpoint.
export function archive({scene,story,camera,renderer,section}) {
  section.setAttribute('aria-label','Day logs replay in local Langfuse. Our code scores moves per look. The experiment compares what the watcher advises with and without a score.')
  const g=document.querySelector('#case').getContext('2d')
  g.save()
  const brass=['#82401f','#ffcf8c','#fff1b0','#dfa769','#af6031','#fbd28a']
  const wine=['#ac4857','#791835','#380d22']
  const enamel=['#ff9575','#ff534b','#af1936']
  const paper=['#fff0cb','#ffdaaa','#bf7853']
  const ink='#38101e',chalk='#ffead4'
  const gradient=(x,y,w,h,c=brass)=>shade(g.createLinearGradient(x,y,x+w,y+h),c)
  const box=(x,y,w,h,r,c=brass,depth=7)=>{
    if(depth){
      g.save()
      g.shadowColor='#17020b99';g.shadowBlur=17;g.shadowOffsetY=9
      rect(g,x,y+depth,w,h,r,'#260915')
      g.restore()
    }
    rect(g,x,y,w,h,r,gradient(x,y,w*.13,h+w*.13,c))
    rect(g,x+1,y+1,w-2,h-2,r,'#ffe7b870',1.6)
  }
  const label=(x,y,str,size=34,color=chalk,face='Public')=>{
    g.save()
    g.textAlign='center'
    g.font=(face==='Public'?'700 ':'900 ')+size+'px '+face
    g.fillStyle=color
    g.letterSpacing=face==='Public'?'0px':'-1.4px'
    g.fillText(str,x,y)
    g.restore()
  }
  const title=(x,y,str,size=54)=>label(x,y,str,size,chalk,'Bodoni')
  const item=(x,y,angle,fn)=>{
    g.save();g.translate(x,y);g.rotate(angle);fn();g.restore()
  }
  const path=(d,color,width=0)=>{
    const p=new Path2D(d)
    if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke(p)}
    else {g.fillStyle=color;g.fill(p)}
  }
  function arrow(x,y,length,angle=0) {
    item(x,y,angle,()=>{
      const d='M0 -8 H'+(length-34)+' v-18 L'+length+' 0 l-34 26 v-18 H0 Z'
      g.save();g.shadowColor='#190614';g.shadowBlur=7;g.shadowOffsetY=6
      path(d,gradient(0,-12,0,30,['#ffeba9','#f9c475','#ac5529']));g.restore()
      path(d,'#ffdc8a',1.7)
    })
  }
  function bolt(x,y){screw(g,x,y,7,-.56)}
  function tape(x,y,width,beat) {
    item(x,y,0,()=>{
      const unit=width/beat.length
      for(let i=0;i<beat.length;i++){
        const t=beat[i],px=(i+.5)*unit
        rect(g,px-unit*.31,-16,unit*.62,32,1,t==='o'?'#faff87':'#ff7063')
        if(t==='x')rect(g,px-unit*.31,-2,unit*.62,4,0,ink)
      }
    })
  }
  const data=story.runs.find(e=>e.id===story.gap.run)
  // The cut includes both kinds of events. Print the same beat on both copies.
  const strip=data.beat.slice(0,24)
  title(275,172,'Day logs')
  title(775,172,'Local Langfuse')
  title(1260,172,'Watcher')
  title(1667,172,'Next step')
  arrow(452,372,100);arrow(1009,372,102);arrow(1408,372,104)

  // Loose tape, contact sheet and transcripts in a clasped pocket.
  item(272,389,0,()=>{
    for(let i=-2;i<=2;i++){
      item(i*26,-18,i*.166,()=>{
        box(-76,-148,152,239,9,i===-1||i===1?enamel:paper,4)
        for(let j=0;j<3;j++)disc(g,48*j-48,-133,5,ink)
        for(let j=0;j<7;j++)rect(g,-56,j*18-109,108-(i+j+4)%3*17,6,2,'#752238ad')
      })
    }
    box(-149,-22,298,136,15)
    box(-143,-16,286,123,10,wine,0)
    rect(g,-127,0,254,90,6,'#d39768',2)
    box(-95,22,190,46,6,brass,4)
    bolt(-79,44);bolt(79,44)
    rect(g,-50,38,100,14,7,ink)
    rect(g,-47,41,94,8,4,'#b76a3f')
  })

  // The lid holds the actual gap. A rail beneath houses traces and scores.
  box(576,212,400,341,27,brass,12)
  box(584,221,384,323,21,wine,0)
  rect(g,599,236,354,193,10,'#380f20')
  rect(g,599,236,354,193,10,'#de9357',2.4)
  for(const x of [624,927])for(const y of [254,408])bolt(x,y)
  const display=fan(scene,story.gap.items,869,394,.177)
  box(592,450,368,83,9,brass)
  label(776,501,'Traces and scores',30,ink)
  for(const x of [610,941])bolt(x,491)
  // Loupe handle disappears behind its actual turned bezel.
  item(1267,350,-.48,()=>{
    box(-16,90,32,98,5)
    box(-27,158,54,110,18,brass)
    box(-26,168,52,89,8,wine,0)
    for(const i of [167,175,246,253])rect(g,-26,i,52,3,1,'#fcca83')
  })
  mount(scene,1267,359,128)
  item(1666,345,.078,()=>{
    box(-133,-90,251,53,25,brass)
    box(-112,-67,219,244,5,paper)
    for(let j=0;j<4;j++)rect(g,-82,j*21-40,j===3?103:153,8,3,'#833447')
    disc(g,0,95,49,gradient(0,45,0,100,enamel));disc(g,0,95,41,'#9f1e37')
    path('M-23 94 l17 17 33 -36','#ffe8b7',11)
    box(-116,155,237,36,14,paper,2)
  })

  function wheel(x,y,r,teeth){
    item(x,y,0,()=>{
      const shine=shade(g.createConicGradient(.3,0,0),[...gold,...gold])
      disc(g,0,5,r+2,'#2e0c1a')
      for(let j=0;j<teeth;j++){
        g.rotate(tau/teeth)
        rect(g,-8,-r-10,16,28,3,gradient(-8,-r,16,3))
      }
      disc(g,0,0,r,shine);disc(g,0,0,r-6,ink)
      disc(g,0,0,r-12,gradient(-r,-r,r*2,r*2,brass))
      for(let i=0;i<8;i++){
        g.rotate(tau/8);disc(g,0,-.62*r,r*.13,ink)
      }
      screw(g,0,0,r*.28,.4)
    })
  }
  item(354,789,0,()=>{
    wheel(-29,-37,93,26)
    wheel(118,17,54,16)
    box(-196,-9,283,77,11,brass)
    rect(g,-186,1,263,57,6,ink)
    tape(-177,30,244,strip)
    title(-9,142,'Our code',46)
    label(-9,185,'Moves per look',32,'#fbff81')
  })
  arrow(478,617,104,-.70)
  label(371,601,'Score',30,'#ffdfa1')

  // Paired pulls from a single slot, meeting the same watcher.
  rect(g,690,560,174,78,9,gradient(690,560,0,78,paper))
  box(618,595,316,52,10,brass)
  rect(g,636,612,280,20,8,ink)
  for(const [i,name] of ['Trace','Trace + score'].entries()){
    const y=671+i*137
    path('M735 622 V'+(y+52)+' H963',ink,52)
    path('M735 622 V'+(y+52)+' H963',gradient(0,y+30,0,42,paper),40)
    box(815,y,450,101,13,i?brass:paper.slice(0,2))
    rect(g,832,y+17,161,68,5,ink)
    tape(841,y+51,142,strip)
    label(1127,y+63,name,30,ink)
    arrow(1294,y+51,98)
  }
  path('M1414 723 V860 M1414 792 H1570 V555 H1417',ink,19)
  path('M1414 723 V860 M1414 792 H1570 V555 H1417','#f6bd75',9)
  for(const [x,y] of [[1414,792],[1570,792],[1570,555]])screw(g,x,y,14,.7)
  arrow(1500,555,83,Math.PI)
  title(1031,978,'Experiment',48)
  label(1677,694,'Same',30,'#ffdf99')
  label(1677,732,'cutoff',30,'#ffdf99')
  g.restore()
  return t=>{
    display(Math.min(story.gap.items.length,1+Math.floor(t/15)),(t-story.gap.items.length*15-200)/420,t)
    renderer.render(scene,camera)
    return t>=story.gap.items.length*15+620
  }
}
