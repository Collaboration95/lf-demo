// A fixed key block with two movable cuts. Both views turn on the same rivets.
import {ink, lemon, warm, coral, red, ox, shape, place, rect, dot, eye, ridge, tailpiece, random} from './ink.js'

function bolt(x,y,s=1,a=-.67){
  place(x,y,s,a,()=>{
    dot(0,0,19,ink)
    dot(0,0,12,warm)
    shape('M-14 -3L14 -4V3L-14 4Z',ink)
  })
}
function casing(){
  // Top socket and the uninked sliver down the bevel.
  shape('M-153 -109L-130 -211H124L151 -109Z',coral,ink,10)
  shape('M-126 -206H124L132 -188H-128Z',warm)
  for(let i=-5;i<=5;i++)shape(`M${i*22-6} -181l14 -1 -2 44 -14 3Z`,ink)
  const outline='M-266 -91L-207 -151H173L261 -81V75L224 115H-230L-266 78Z'
  place(6,11,1,0,()=>shape(outline,ox,ink,9))
  shape(outline,lemon,ink,7)
  shape('M-253 -87L-202 -139H168L246 -76L166 -104H-201Z',ink)
  shape('M-219 -111L-201 -132H155L184 -112Z',warm)
  shape('M152 -146L200 -102V71L169 107H222L257 74V-77L178 -146Z',coral)
  shape('M185 -138L251 -72L246 67L234 -59Z',ox)
  for(let i=0;i<14;i++)shape(`M202 ${-55+i*10}l${24+i*.61} -9 -2 5Z`,ink)
  shape('M-246 32L-227 86L171 99L189 43L126 -13H-184Z',ink)
  // The drive pulley sits off-centre, leaving room for the scored casting.
  place(-61,-6,1,0,()=>{
    dot(0,0,92,ink);dot(-3,-3,81,coral);dot(0,0,70,ink)
    for(let i=0;i<24;i++)place(0,0,1,i*Math.PI/12,()=>shape('M-3 -72L0 -87L4 -72Z',ink))
    dot(0,0,55,warm);dot(0,0,49,ink)
    for(let i=0;i<6;i++)place(0,0,1,i*Math.PI/3,()=>dot(0,-37,5,lemon))
    shape('M-25 0L-13 -22H13L25 0L13 22H-13Z',coral)
    dot(0,0,12,ink)
  })
  bolt(-213,-54,.84)
  bolt(160,-55,.78,.6)
  for(let i=0;i<5;i++)shape(`M${48+i*15} -65l10 -2 -20 46 -12 2Z`,ink)
  for(let i=0;i<7;i++)shape(`M${-247+i*11} -18l8 1 -6 45Z`,ox)
  shape('M-233 90L-197 62H115L159 102L-219 100Z',ox)
  shape('M-88 82H85L91 104H-75Z',warm)
  rect(-71,90,130,5,ink)
}

function finger(side,open){
  // Flat inner edges seat together when the two hinge cuts turn in.
  const tip=open?'L-96 455':'L-118 455L-125 449'
  const silhouette='M-88 4L-61 -61H65L99 -27L112 90L-33 442'+tip+'L-128 414L-78 94Z'
  place(4,11,1,0,()=>shape(silhouette,ox,ink,14))
  shape(silhouette,coral,ink,9)
  shape('M100 -4L112 92L-36 440L-89 450L-45 408L66 74Z',ox)
  shape('M-83 46L-113 406L-95 437L-68 420L-31 89Z',warm)
  shape('M-78 63L-110 395L-102 413L-61 103Z',lemon)
  shape('M-50 70L90 65L-50 409L-92 425Z',ink)
  // Gouges widen at the heel. Leave the inside faces clean at the nip.
  const r=random(75+side)
  for(let i=0;i<12;i++){
    const x=-45-3.42*i,y=87+27*i,w=117-i*8.6
    shape(`M${x} ${y}l${w} -7 -6 17 -${w-6} 6Z`,i<9?coral:red)
    shape(`M${x+1} ${y}l${w*.76} -4 -${w*.76} 11Z`,warm)
    shape(`M${x+w-9} ${y-7}l-6 17 -${w*(.23+r()*.31)} 3Z`,ox)
  }
  shape('M92 103L-29 418L-18 396Z',warm)
  shape('M-92 429L-52 423L-66 440L-86 445Z',ink)
}
// Print both contact faces last so neither jaw's outline masks the other.
function pad(){
  shape('M-113 408L-128 414L-125.6 449L-116 453L-99 435Z',coral)
  shape('M-128 414L-125.6 449L-118 445Z',lemon)
}
function pin(){
  dot(0,0,79,ink);dot(-3,-4,67,lemon);dot(0,0,54,ink)
  dot(0,0,42,coral);dot(0,0,36,ink)
  bolt(0,0,1.26)
  for(let i=0;i<16;i++)place(0,0,1,i*Math.PI/8,()=>shape('M-2 -53L1 -65L3 -54Z',ink))
}

// A separate three-colour cut. The block stays outside the sweep of both jaws.
function block(){
  place(1666,820,1,.085,()=>{
    shape('M-86 -55L-43 -98H88L89 47L47 89H-85Z',ox,ink,8)
    shape('M-89 -62L-48 -104L85 -102L43 -61Z',lemon,ink,6)
    shape('M43 -61L85 -102L84 40L42 81Z',coral,ink,6)
    shape('M-89 -62L43 -61L42 81L-89 79Z',warm,ink,6)
    shape('M-84 -55H38L-66 -44L-82 67Z',lemon)
    shape('M-84 72L-8 66L33 59L36 -51L39 78Z',coral)
    shape('M-69 -40L14 -44L-58 -34L-71 39Z',ink)
    shape('M-71 -69L-44 -98L57 -96L-40 -91Z',warm)
    for(let i=0;i<12;i++)shape(`M50 ${-51+i*10}l29 -32 -1 6Z`,ink)
    for(let i=0;i<5;i++)shape(`M${-6+i*9} 63l8 -26 -2 24Z`,ox)
  })
}
export const contactTime=3050
function snap(t){
  const s=Math.min(1,Math.max(0,(t-contactTime)/145))
  if(!s)return
  for(const side of [-1,1])place(0,510,1,0,()=>{
    for(let i=0;i<4;i++)place(0,0,1,.09+i*.27,()=>{
      const r=128-i*26
      shape(`M${r} -5L${r+s*(i%2?38:60)} 0L${r} 5Z`,i%2?coral:lemon)
    })
  },side)
}

export function grip(open,moves){
  if(open){
    for(const side of [-1,1])place(571,680,1,0,()=>{
      shape("M240 0Q265 -19 364 0Q300 12 240 0M259 -14Q264 -39 329 -56Q299 -24 259 -14M259 14Q264 39 329 56Q299 24 259 14",coral)
      dot(244,0,5,warm)
    },side)
  }else{
    tailpiece(597,271,.85)
    tailpiece(597,803,.85)
    block()
  }
  return t=>{
    const u=Math.min(1,Math.max(0,open?(t-66)/550:1+(t-contactTime)/540))
    const angle=open?-.61*(1-(1-u)**3):-.225+.294*u*u*(3-2*u)
    place(open?1388:1262,open?370:365,1,open ? .07 : -.12,()=>{
      if(!open)snap(t)
      casing()
      for(const side of [-1,1])place(156*side,76,1,0,()=>{
        place(0,0,1,angle,()=>finger(side,open))
        pin()
      },side)
      if(!open)for(const side of [-1,1])place(156*side,76,1,angle*side,pad,side)
    })
    if(open){
      const s=Math.min(1,Math.max(0,(t-310)/275))
      if(s){
        const x=1352,y=774,w=39
        eye(x-127,y,.65,1,s)
        for(let i=0;i<moves;i++)ridge(x+(i-(moves-1)/2)*w,y,0,w,165,i,s)
        eye(x+127,y,.65,-1,s)
      }
    }
  }
}
