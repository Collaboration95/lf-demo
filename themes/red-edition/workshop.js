import {arch,frame,eye,ink,lemon,coral,red,ox,warm,plate,place,shape,dot,rect,ridge} from './ink.js'

const tau=Math.PI*2
function arrow(x,y,w,color=lemon){
  place(x,y,w/100,0,()=>shape('M0 -6L63 -6L50 -26L100 0L50 26L64 6L0 6Z',color))
}
function wheel(x,y,s,c,phase){
  place(x,y,s,phase,()=>{
    for(let i=0;i<12;i++)place(0,0,1,i*tau/12,()=>shape('M-11 -42L-8 -58H8L12 -40Z',c))
    dot(0,0,47,c);dot(0,0,35,ink);dot(0,0,28,c)
    for(let i=0;i<6;i++)place(0,0,1,i*tau/6,()=>dot(0,-20,5,ink))
    dot(0,0,12,ink);dot(0,0,6,warm)
  })
}
function reels(beat,angle){
  // The thin cuts in the paper are events from the same recorded run.
  for(let j=0;j<3;j++)place(-20+j*22,16,.9,(j-1)*.37,()=>{
    shape('M-72 -135L71 -135L71 57L-72 57Z',[red,lemon,warm][j],ink,7)
    for(let i=0;i<5;i++){
      rect(-54,-118+i*20,97-i%2*32,6,ink)
      rect(-54,-109+i*20,67+i%2*31,2,ink)
    }
  })
  shape('M-143 105H112L141 127H-151Z',ox)
  shape('M-121 96V-29H120L136 -14V103H-89Z',coral,ink,8)
  shape('M-75 -19H125L118 67H-75Z',warm,ink,6)
  for(let i=0;i<37;i++)rect(-51+i*4,3,2.8,beat[i]==='o'?15:37,beat[i]==='o'?red:ink)
  for(const [j,x] of [-76,92].entries())place(x,32,j?.7:1,angle,()=>{
    dot(0,0,76,ink); dot(-3,-3,68,coral);dot(-3,-3,60,ink);dot(0,0,53,lemon)
    for(let k=0;k<6;k++)place(0,0,1,tau*k/6,()=>dot(0,-36,12,ink))
    dot(0,0,18,ink);dot(0,0,8,coral)
  })
}
function machine(angle,moves){
  shape('M-188 118L-165 95H173L199 126H-188Z',ox)
  shape('M-173 106V-89L-133 -130H142L179 -92V106Z',coral)
  shape('M-159 -79L-124 -114H128L161 -79V93H-159Z',ink)
  for(const side of [-1,1]){
    place(0,0,1,0,()=>{
      shape('M116 -103L141 -74L146 74H121Z',ox)
      dot(148,86,8,warm);dot(148,86,4,ink)
      shape('M137 -91L152 -77L156 13Z',warm)
    },side)
  }
  rect(-117,-90,234,132,warm)
  rect(-112,-85,224,122,ink)
  eye(-75,-24,.206)
  const w=30
  moves.forEach((m,i)=>ridge((i+.5-moves.length/2)*w,-24,0,w,43,i))
  eye(75,-24,.206,-1)
  shape('M-95 46H95L128 94H-128Z',lemon)
  for(let i=0;i<3;i++)rect(-73,55+i*11,[101,150,117][i],4,ink)
  rect(-102,-138,204,24,red);rect(-99,-136,190,4,warm)
  wheel(-148,45,.97,lemon,angle)
  wheel(-91,92,.57,coral,-angle)
}
function watcher(angle){
  place(0,-22,1,-.57,()=>{
    shape('M-24 67L-27 201Q0 217 27 201L24 67Z',coral,ink,7)
    shape('M-13 101L-16 190L-6 194L-4 98Z',warm)
    rect(-24,123,48,10,ink)
    dot(-5,7,114,ox)
    dot(0,0,111,lemon);dot(0,0,98,ink)
    dot(0,0,92,coral);dot(0,0,87,ink)
    place(0,0,1,.57,()=>eye(0,0,.48))
    for(let k=0;k<11;k++)place(0,0,1,k*tau/11+angle,()=>dot(0,-104,3,ink))
  })
  for(let k=-1;k<2;k++)place(-83,-114,1,-.7+k*.5,()=>shape('M-7 -17L-3 -51L5 -18Z',coral))
}
function note(){
  place(0,0,1,.13,()=>{
    const sheet='M-96 -117H94V100L76 115L59 101L41 115L22 101L4 115L-16 100L-36 115L-56 102L-76 115L-96 100Z'
    place(9,12,1,0,()=>shape(sheet,coral))
    shape(sheet,warm)
    rect(-72,-93,144,5,ink)
    for(let i=0;i<4;i++)rect(-67,8+i*17,[131,93,128,65][i],6,ink)
    shape('M-46 -37L-9 -53L-18 -42H15L2 -71L59 -43L4 -14L15 -33H-26Z',red)
  })
}
function roller(x,y,phase,scored){
  place(x,y,1,0,()=>{
    shape('M-80 -46L-156 -33V24L-75 45L17 43L17 -45Z',ink)
    rect(-142,-25,120,48,warm)
    for(let j=0;j<4;j++)rect(-129,-16+9*j,62-j%2*20,4,ink)
    shape('M-49 -44L-3 -52V54L-47 45Z',ox)
    dot(0,0,55,ink);dot(0,0,47,red);dot(0,0,37,ink)
    if(scored)wheel(0,0,.57,lemon,phase)
    else{
      dot(0,0,29,warm);dot(0,0,19,ink)
      place(0,0,1,phase,()=>shape('M-12 1L0 -8L12 -1L0 8Z',warm))
    }
    shape('M41 -44L319 -44L306 -24L319 -9L306 5L319 22L306 43L39 43Q69 3 41 -44',warm,ink,5)
  })
}
export function workshop({story,stock,press,copy,play,short}){
  plate(stock)
  frame()
  arch(ink,true)
  const beat=story.runs.find(r=>r.id===story.gap.run).beat
  const label=(x,y,size,words,style='')=>{
    const span=document.createElement('span')
    span.className='legend '+style
    span.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+size+'px'
    span.textContent=words
    copy.append(span)
  }
  label(310,201,53,'Day logs')
  label(757,201,48,'Local Langfuse')
  label(1232,201,53,'Watcher')
  label(1590,201,53,'Next step')
  label(307,557,33,'Replay at original times','italic')
  label(757,559,38,'Traces and scores','italic')
  label(1232,559,38,'History so far','italic')
  label(1615,559,38,'Saved advice','italic')
  arrow(459,364,91);arrow(974,385,96);arrow(1370,385,93)
  shape('M141 650H1779L1775 951H146Z',ox)
  shape('M133 642L1770 639V941L134 946Z',red)
  shape('M146 654L1757 652V928L147 933Z',null,ink,4)
  label(346,758,52,'Experiment','black')
  label(346,821,39,'Same checkpoint','italic black')
  shape('M527 790H570V725H606M570 790V863H606',null,ink,7)
  arrow(585,725,48,ink);arrow(585,863,48,ink)
  label(966,726,35,'Trace','black')
  label(966,864,29,'Trace + scores','black')
  shape('M1121 725H1171V863H1121M1171 794H1238',null,ink,7)
  arrow(1187,794,62,ink)
  place(1330,792,1,0,()=>{dot(0,0,67,ink);eye(0,0,.38)})
  label(1567,762,46,'Compare','black')
  label(1567,812,46,'advice','black')
  shape('M191 609H652M1268 609H1729',null,lemon,3)
  dot(657,609,6,lemon);dot(1263,609,6,lemon)
  label(960,609,32,'Our code counts moves per look','lemon')
  press.canvas.setAttribute('aria-label','Day logs replayed in local Langfuse. A watcher sees history up to a checkpoint. Compare its next step with and without scores.')
  play(910,t=>{
    plate(press)
    press.clearRect(0,0,1920,1080)
    const spin=(1-t/910)**3*2.8
    place(290,386,.92,0,()=>reels(beat,spin))
    place(757,386,1,0,()=>machine(spin,short))
    place(1232,385,.87,0,()=>watcher(spin))
    place(1615,379,1,0,note)
    roller(788,725,spin,false)
    roller(788,863,spin,true)
  })
}
