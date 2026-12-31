import {ink,lemon,warm,red,coral,ox,place,dot,shape,rect} from './ink.js'
import {strip} from './day.js'

function shell(clapper){
  dot(1,0,36,lemon)
  dot(0,0,22,ink)
  shape('M-172 239C-169 202 -109 208 -112 131C-114 -22 106 -22 112 131C116 197 155 194 172 239Z',lemon)
  shape('M-159 226Q-131 213 -108 183Q-68 165 93 180L118 214Z',warm)
  shape('M-93 145Q-92 62 -36 46Q-69 76 -68 143L-78 169L-98 171Z',ink)
  shape('M-88 131Q-86 79 -55 62Q-74 84 -78 135Z',warm)
  shape('M2 19Q96 22 105 128Q105 203 155 214L55 198Q30 165 44 96Q46 57 2 19Z',coral)
  shape('M39 31Q94 52 93 129Q94 182 118 196L90 187C66 154 100 83 39 31Z',ox)
  for(let i=0;i<12;i++){
    const x=6+i*5
    shape(`M${x} 170l${11+i*1.55} ${-24-i*6}l${-5-i*.6} ${23+i*6}Z`,ink)
  }
  shape('M-83 60Q-7 22 85 59L78 51Q-4 12 -74 47Z',ink)
  shape('M-117 176Q-18 150 119 176L124 187Q-6 163 -122 186Z',ink)
  shape('M-126 192Q-8 170 126 193L136 203Q7 184 -134 205Z',red)
  shape('M-179 245C-181 193 172 185 179 243Q132 311 -112 279Q-161 267 -179 245Z',coral,ink,6)
  shape('M-171 244C-157 201 143 196 170 243C142 281 -136 283 -171 244Z',ink)
  shape('M-155 239Q-35 188 147 234Q2 207 -155 239Z',lemon)
  shape('M-145 248Q-5 215 143 248Q47 274 -145 248Z',ox)
  place(0,157,1,clapper,()=>{
    rect(-10,68,20,31,ink)
    dot(0,111,42,ink);dot(0,111,34,coral)
    dot(-6,105,27,lemon)
    shape('M-21 119Q-3 136 17 107Q13 131 -21 119Z',red)
  })
}
function sound(side,v){
  place(0,95,1,0,()=>{
    for(let i=0;i<5;i++)place(0,0,1,.93+i*.256,()=>{
      const l=v*(i%2?66:102)
      if(l)shape(`M-6 -153L2 ${-153-l}L8 -151Z`,i%2?coral:lemon)
    })
  },side)
}
export function alarm({first,human,marks}){
  strip(marks,1,true)
  const x=140+1640*(first+.5)/marks.length
  const me=140+1640*(human+.5)/marks.length
  shape(`M810 640V672H${x}V695`,null,lemon,6)
  shape(`M1516 640V672H${me}V697`,null,warm,6)
  shape(`M${me} 724l-21 -39h42Z`,warm)
  place(1186,546,.80,Math.PI,()=>{
    shape('M-100 0L-18 -41L-37 -10H55L99 -34L88 -9L111 0L88 9L99 34L55 10H-37L-18 41Z',coral)
    shape('M-86 0L-23 -37L-42 -8Z',warm)
    shape('M67 0L100 -3L87 0L99 2Z',ink)
    shape('M-24 0L59 -3L49 1Z',ink)
  })
  return t=>{
    const u=Math.min(t/915,1),phase=u*Math.PI*4
    const sweep=Math.sin(phase)*(1-u)**2
    const v=1-(1-Math.min(t/390,1))**3
    place(x,383,.89,0,()=>{
      sound(1,v)
      sound(-1,v)
      place(0,0,1,.33*sweep,()=>shell(-.59*sweep))
    })
    // Use the very same event centre as the straight strip, including run breaks.
    if(t>232)place(x,724,Math.min(1,(t-232)/171),0,()=>{
      shape('M0 0L-23 -43H24Z',lemon)
      shape('M0 -9L-4 -33H3Z',ink)
    })
  }
}
