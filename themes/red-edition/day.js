// A look punches a yellow slit. The cutter nicks a refused move without
// taking away its place on the strip. Empty leading between runs stays dark.
import {ink,lemon,warm,red,coral,ox,place,shape,rect,dot,stamp} from './ink.js'

export function timeline(story){
  const marks=[]
  const breakWidth=9
  let first,human
  for(const run of story.runs){
    if(marks.length){
      // The decision was between runs. Centre its pointer in the leading.
      if(run.from>story.human_call.at)human??=marks.length+(breakWidth-1)/2
      marks.push(...Array(breakWidth).fill(null))
    }
    let count=0
    for(const symbol of run.beat){
      count=symbol==='o'?0:count+1
      if(count===story.bell.limit)first??=marks.length
      marks.push(symbol)
    }
  }
  return {marks,first,human}
}

// Integrate the pitch along the centre of the slip. A mark on a turn is
// wider at the outside edge so both edges keep their gutters.
function imprint(symbol,pitch,h,bend){
  const d=symbol==='o'?h*.64:h
  const l=pitch*(symbol==='o'?.47:.425)
  const a=l*(1+d*bend),b=l*(1-d*bend)
  if(symbol==='o'){
    shape(`M0 ${-d}L${a} ${-d*.71}L${b} ${d*.71}L0 ${d}L${-b} ${d*.71}L${-a} ${-d*.71}Z`,lemon)
    return
  }
  shape(`M${-a} ${-d}H${a}L${b} ${d}H${-b}Z`,coral)
  if(symbol==='x')shape(`M${-l*1.2} 11L${l*1.2} 3V-11L${-l*1.2} -3Z`,ink)
}

const radius=116,turn=Math.PI*radius,lead=790,run=505,tail=637
const length=lead+turn+run+turn+tail
function path(d){
  if(d<lead)return [820+d,416,0,0]
  d-=lead
  if(d<turn){
    const a=d/radius
    return [1610+radius*Math.sin(a),532-radius*Math.cos(a),a,1/radius]
  }
  d-=turn
  if(d<run)return [1610-d,648,Math.PI,0]
  d-=run
  if(d<turn){
    const a=d/radius
    return [1105-radius*Math.sin(a),764-radius*Math.cos(a),Math.PI-a,-1/radius]
  }
  return [1105+d-turn,880,0,0]
}
export function strip(marks,portion=1,straight=false){
  const pitch=(straight?1640:length)/marks.length
  for(let i=0;i<marks.length*portion;i++){
    if(!marks[i])continue
    const d=(i+.5)*pitch
    const [x,y,angle,bend]=straight?[140+d,828,0,0]:path(d)
    place(x,y,1,angle,()=>imprint(marks[i],pitch,straight?94:63,bend))
  }
}
function rosette(r,teeth,size,color){
  for(let i=0;i<teeth;i++)place(0,0,1,i*Math.PI*2/teeth,()=>{
    shape(`M${-size} ${-r+6}l3 ${-size*1.48}h${size*2-6}l3 ${size*1.48}Z`,color)
  })
  dot(0,0,r,color)
}
function source(i,x,y,a,color){
  place(x,y,1,i<3?(i-1)*.08+a:(i-3.5)*.22,()=>{
    if(i<2){
      place(0,0,1,0,()=>{
        shape('M-68 -45H68V36H-8L-51 68L-45 36H-68Z',ox)
        shape('M-72 -53H64V29H-12L-56 50L-50 29H-72Z',color)
        shape('M-54 -34H42L47 -24L-53 -22ZM-53 -6H14L11 5L-54 7Z',ink)
      },i?-1:1)
    }else if(i===2){
      rect(-49,-48,108,111,ox)
      rect(-54,-55,108,110,color)
      rect(-28,-59,56,22,ink)
      rect(-20,-65,40,20,warm)
      for(const y of [-19,5,29]){
        dot(-33,y,7,ink)
        shape('M-15 '+(y-5)+'l54 -1 -4 12 -50 0Z',ink)
      }
    }else{
      rect(-58,-44,123,97,ox)
      rect(-62,-50,124,97,color)
      rect(-53,-41,106,77,ink)
      if(i===3){
        rect(-62,-63,54,17,color)
        dot(25,-20,10,warm)
        shape('M-47 25L-17 -20L3 7L13 -4L44 25Z',color)
        shape('M-27 13L-17 -10L-7 10L-17 4Z',ink)
      }else{
        shape('M-42 -23L-31 -25L-4 -3L-33 21L-44 17L-20 -3Z',color)
        rect(4,12,36,8,color)
      }
    }
  })
}
function roller(spin,mark){
  place(646,648,1,0,()=>{
    dot(4,11,237,ox)
    place(0,0,1,spin,()=>{
      rosette(224,32,16,coral)
      dot(0,0,215,ink);dot(0,0,206,warm);dot(0,0,182,ink)
      for(let i=0;i<24;i++)place(0,0,1,i*Math.PI/12,()=>{
        dot(0,-194,7,ink)
        rect(-5,-196,10,3,coral)
      })
    })
    stamp(mark,0,0,362)
  })
}
const colors=[warm,coral,lemon,coral,warm]
const ports=[[328,385],[242,521],[193,648],[242,780],[328,905]]
export function pressDay({marks},mark){
  // Two chats, job list, camera folder and terminal.
  ports.forEach(([x,y],i)=>{
    const end=648+(i-2)*40
    const cable=`M${x} ${y}C${x+136} ${y} 417 ${end} 626 ${end}`
    shape(cable,null,ox,52)
    shape(cable,null,colors[i],40)
    shape(cable,null,ink,6)
  })
  shape('M591 509V402Q591 327 670 327H821V504Z',coral)
  shape('M606 477V408Q606 344 666 344H811V462Z',ink)
  shape('M646 409Q646 367 690 367L810 366V472Z',ox)
  rect(727,340,49,158,warm)
  for(let i=0;i<5;i++)shape(`M${733+i*9} 344l3 103 3 -103Z`,ink)
  return t=>{
    const u=Math.min(1,t/1110),spin=(1-u)**2*2.25
    strip(marks,1-(1-u)**1.6)
    ports.forEach(([x,y],i)=>source(i,x,y,(i%2?1:-1)*spin*.07,colors[i]))
    roller(spin,mark)
  }
}
