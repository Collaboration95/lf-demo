import {arch,frame,grain,ink,lemon,red,plate} from './ink.js'
import {pressDay,timeline} from './day.js'
import {alarm} from './bell.js'
import {bounded,hero} from './interval.js'
import {grip,contactTime} from './jaws.js'
import {notes} from '../../deck/notes.js'

const main=document.querySelector('main'),aside=document.querySelector('aside')
const slides=[...main.querySelectorAll('section')]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const still=new URLSearchParams(location.search).has('still')
const fit=()=>main.style.setProperty('--fit',Math.min(innerWidth/1920,innerHeight/1080))
fit()
addEventListener('resize',fit)
const mark=new Image()
mark.src='langfuse-icon-monochrome-white.svg'
const [story]=await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),
  document.fonts.load('900 100px Archivo'),
  document.fonts.load('italic 600 100px Newsreader'),
  document.querySelector('img').decode(),mark.decode()
])

const day=timeline(story)
const descriptions=[
  'The jaws meet, holding nothing. A block sits untouched to their right.',
  'Two agent chats, robot jobs, camera frames and a terminal meet at a Langfuse press that prints the day in order. Yellow slits mark looks and coral strokes mark moves. A cut marks a refusal.',
  null,null,
  'The bell points to the first counter alert at '+story.bell.first.slice(0,5)+'. The builder worked it out at '+story.human_call.at+'.',
  'The same jaws open around two eyes separated by a single move.'
]
function layer(parent){
  const c=document.createElement('canvas')
  c.width=1920;c.height=1080
  c.setAttribute('aria-hidden','true')
  parent?.append(c)
  return c.getContext('2d')
}
const tooth=layer()
grain(tooth)
function title(page,i,cut,italic){
  const words=story.headlines[i].split(' ')
  const h=document.createElement('h1'),e=document.createElement('em')
  h.append(words.slice(0,cut).join(' '),' ',document.createElement('br'))
  if(italic>cut)h.append(words.slice(cut,italic).join(' '),' ')
  e.textContent=words.slice(italic).join(' ')
  h.append(e)
  page.append(h)
}
function prepare(i){
  const page=slides[i],stock=layer(page),press=layer(page)
  const copy=document.createElement('div')
  plate(stock)
  let duration,draw
  if(i===2||i===3){
    // Share the original gallery plate, pitch, cuts and seating times.
    hero({one:i===3,long:bounded(story.gap),short:bounded(story.final),story,copy,press,
      play(ms,paint){duration=ms;draw=paint}
    })
  }else{
    frame(i===5?lemon:red)
    arch(ink,true)
    let paint
    if(i===0||i===5){
      title(copy,i,i===0?2:3,3)
      paint=grip(i===5,story.final.moves)
      duration=i===0?contactTime+145:616
    }else if(i===1){
      const words=story.headlines[i].split(' ')
      const h=document.createElement('h1'),span=document.createElement('span'),em=document.createElement('em')
      span.textContent=words[0]
      em.textContent=words.slice(-2).join(' ')
      h.append(span,' '+words.slice(1,-2).join(' ')+' ',em)
      copy.append(h)
      paint=pressDay(day,mark)
      duration=1110
    }else{
      title(copy,i,4,6)
      for(const [owner,stamp] of [['Bell',story.bell.first.slice(0,5)],['Me',story.human_call.at]]){
        const time=document.createElement('time')
        const label=document.createElement('span')
        label.textContent=owner
        time.dateTime=stamp
        time.append(label,stamp)
        copy.append(time)
      }
      paint=alarm(day)
      duration=915
    }
    draw=t=>{
      plate(press)
      press.clearRect(0,0,1920,1080)
      paint(t)
    }
  }
  press.canvas.removeAttribute('aria-hidden')
  press.canvas.setAttribute('role','img')
  if(descriptions[i])press.canvas.setAttribute('aria-label',descriptions[i])
  const paper=layer(page)
  paper.drawImage(tooth.canvas,0,0)
  page.append(copy,...page.querySelectorAll('img,.address'))
  // Printing a transparent canvas clear as a vector operation can knock
  // out the entire page. Composite only the art and keep the type live.
  function print(){
    draw(duration)
    paper.drawImage(stock.canvas,0,0)
    paper.drawImage(press.canvas,0,0)
    paper.drawImage(tooth.canvas,0,0)
  }
  function restore(){
    paper.clearRect(0,0,1920,1080)
    paper.drawImage(tooth.canvas,0,0)
  }
  return {duration,draw,print,restore}
}
// Lay down all six key plates before Chromium starts recording print commands.
const drawings=story.headlines.map((_,i)=>prepare(i))
let active,raf
function show(i){
  cancelAnimationFrame(raf)
  active=i
  window.__ready=false
  slides.forEach((slide,n)=>slide.hidden=n!==i)
  aside.replaceChildren()
  for(const [time,words] of notes[i]??[]){
    const row=document.createElement('p'),label=document.createElement('b')
    label.textContent=time
    row.append(label,words)
    aside.append(row)
  }
  aside.scrollTop=0
  if(i===6){aside.hidden=true;window.__ready=true;return}
  const {duration,draw}=drawings[i]
  let start
  function step(now){
    start??=now
    const t=still||reduce.matches?duration:Math.max(0,Math.min(duration,now-start))
    draw(t)
    if(t<duration)raf=requestAnimationFrame(step)
    else window.__ready=true
  }
  step(performance.now())
}
const fromHash=()=>show(/^#[0-6]$/.test(location.hash)?(+location.hash[1]||7)-1:0)
addEventListener('hashchange',fromHash)
reduce.addEventListener('change',()=>show(active))
let printing=false
function setPrint(enabled){
  if(printing===enabled)return
  printing=enabled
  cancelAnimationFrame(raf)
  if(enabled)drawings.forEach(d=>d.print())
  else{
    drawings.forEach(d=>d.restore())
    show(active)
  }
}
addEventListener('beforeprint',()=>setPrint(true))
addEventListener('afterprint',()=>setPrint(false))
const printMode=matchMedia('print')
printMode.addEventListener('change',()=>setPrint(printMode.matches))
addEventListener('keydown',event=>{
  if(event.metaKey||event.altKey||event.ctrlKey||event.repeat)return
  const key=event.key.toLowerCase()
  let next
  if(key==='arrowright'||key==='arrowdown'||key===' '&&!event.shiftKey)next=active===6?0:Math.min(5,active+1)
  else if(key==='arrowleft'||key==='arrowup'||key===' ')next=active===6?6:Math.max(0,active-1)
  else if(/^[0-6]$/.test(key))next=(+key||7)-1
  else if(key==='n'&&active!==6)aside.hidden=!aside.hidden
  else if(key==='c')window.open('../../cockpit/','_blank','noopener')
  else if(key==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  else return
  event.preventDefault()
  if(next!=null){
    history.replaceState(null,'','#'+(next===6?0:next+1))
    show(next)
  }
})
fromHash()
if(printMode.matches)setPrint(true)
