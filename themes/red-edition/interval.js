import {tailpiece,arch,frame,eye,ink,lemon,plate,red,ridge} from './ink.js'

export const bounded=run=>run.items.filter(it=>it.kind==='move'&&it.at>run.open.at&&it.at<run.close.at)
export const ease=t=>1-(1-Math.max(0,Math.min(t,1)))**3
const radius=331, foot=53, flat=728, quarter=radius*Math.PI/2
const length=2*(foot+quarter)+flat
// The neutral line fixes the pitch, even through both shoulders.
function position(d){
  if(d<foot)return [265,649-d,-Math.PI/2,0]
  if(d<foot+quarter){
    const a=(d-foot)/radius-Math.PI/2
    return [596+radius*Math.sin(a),596-radius*Math.cos(a),a,1/radius]
  }
  if(d<=length/2)return [596+d-foot-quarter,265,0,0]
  const [x,y,a,b]=position(length-d)
  return [1920-x,y,-a,b]
}
export function hero({one,long,short,story,copy,press,play}){
  const pitch=length/long.length
  const moves=one?short:long
  frame(one?lemon:red)
  arch(ink,one)
  if(one){
    tailpiece(1118,247,1.06)
    tailpiece(1118,833,1.06)
  }
  else tailpiece(960,853,.87)
  const line=story.headlines[one?3:2].split(/\d+/)
  const [verb,...ending]=line[1].trim().split(' ')
  copy.innerHTML='<h1><span></span><b></b> <br><span></span> <em></em></h1>'
  copy.querySelector('span').textContent=line[0]
  copy.querySelector('b').textContent=moves.length
  copy.querySelector('span:last-of-type').textContent=verb
  copy.querySelector('em').textContent=ending.join(' ')
  press.canvas.setAttribute('aria-label',moves.length+' commands between consecutive deliveries of fresh pictures.')
  eye(265,817,.93)
  const seat=moves.length*15+130
  play(seat+420,t=>{
    plate(press)
    press.clearRect(0,0,1920,1080)
    moves.forEach((move,i)=>{
      const s=ease((t-15*i)/280)
      if(!s)return
      const [x,y,a,b]=position((i+.5)*pitch)
      ridge(x,y,a,pitch,242,i,s,move.state!=='completed',121*b)
    })
    if(t>seat)eye(one?265:1655,one?817-336-moves.length*pitch:817,.93,-1,ease((t-seat)/420))
  })
}
