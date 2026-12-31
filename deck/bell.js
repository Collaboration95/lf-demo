import {canvas,node,story} from '../themes/pocket-bellows/studio.js';
import {timeline,straightDay} from '../themes/pocket-bellows/pictures.js';

function brass(g) {
  const grad=(stops,x=70,w=340)=>{
    const gr=g.createLinearGradient(x,0,x+w,0);
    stops.forEach(([p,c])=>gr.addColorStop(p,c));
    return gr;
  };
  const enamel=grad([[0,'#c46817'],[.08,'#fed83e'],[.24,'#ffffb7'],[.39,'#ffef51'],[.68,'#ffa920'],[.87,'#ba5113'],[1,'#fff599']]);
  const gold=grad([[0,'#973914'],[.2,'#ffd539'],[.31,'#fffece'],[.6,'#f98d19'],[.89,'#b94d10'],[1,'#ffb55a']]);
  function path(d,f) {g.fillStyle=f;g.fill(new Path2D(d))}
  function ellipse(x,y,rx,ry,c) {g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
  const dark='#31132b';
  g.lineWidth=22;g.strokeStyle=gold;g.beginPath();g.arc(240,107,32,0,Math.PI*2);g.stroke();
  path('M65 335 C65 307 118 309 120 230 Q125 110 240 109 Q355 110 360 230 C362 309 415 307 415 335 Z',enamel);
  path('M94 301 Q230 276 386 301 L379 292 Q235 271 101 292Z',gold);
  path('M135 230 Q142 151 201 138 Q160 162 160 230 Q160 252 146 253 Q134 253 135 230Z','#ffffd8aa');
  ellipse(240,335,175,42,gold);ellipse(240,340,162,34,dark);
  ellipse(240,342,145,26,'#73312b');
  ellipse(240,355,45,45,grad([[0,'#ffc14e'],[.39,'#ffdd57'],[.76,'#ef7c24'],[1,'#9c3625']],195,90));
  ellipse(225,337,12,9,'#fffbc7');
  g.lineCap='round';g.lineWidth=12;g.strokeStyle='#fbff81';
  g.stroke(new Path2D('M93 132 Q67 162 62 205 M60 108 Q25 148 19 204 M387 132 Q413 162 418 205 M420 108 Q455 148 461 204'));
}
export function alarm(stage) {
  const result=story.eval?.counter, marks=timeline();
  const band=canvas(stage,1920,382,'daystrip');
  const at=i=>116+(i+.5)*1688/marks.length;
  straightDay(band,116,169,1688,154,marks);
  if(!result?.first) return ()=>{};
  const idx=marks.findIndex(m=>m?.n===result.limit);
  if(idx<0) return ()=>{};
  const x=at(idx);
  const bell=canvas(stage,480,430,'bell');
  bell.canvas.style.left=x-240+'px';
  brass(bell);
  // The builder spoke between runs. Point into that break, never at a move.
  const next=story.runs.find(run=>run.from>story.human_call.at);
  const start=marks.findIndex(m=>m?.run===next.id);
  const prev=marks.slice(0,start).findLastIndex(Boolean);
  const me=at((start+prev)/2);
  function pointer(from,to,color) {
    band.strokeStyle=band.fillStyle=color;
    band.lineWidth=6;
    band.lineJoin='round';
    band.stroke(new Path2D('M'+from+' 0V23H'+to+'V41'));
    band.fill(new Path2D('M'+(to-17)+' 31h34l-17 35Z'));
  }
  pointer(820,x,'#fbff81');
  pointer(1500,me,'#fffdf7');
  const times=node(stage,'div','times');
  function moment(owner,stamp) {
    const time=node(times,'time');
    time.dateTime=stamp;
    node(time,'span').textContent=owner;
    time.append(stamp);
  }
  moment('Bell',result.first.slice(0,5));
  times.insertAdjacentHTML('beforeend','<svg viewBox="0 0 170 100" aria-hidden="true"><path d="M5 50H153M110 8L154 50L110 92" fill="none" stroke="#fffdf7" stroke-width="14"/></svg>');
  moment('Me',story.human_call.at);
  return t=>{
    const u=Math.min(1,t/1150);
    bell.canvas.style.transform='rotate('+(23*Math.sin(u*15)*(1-u)**2)+'deg)';
    times.style.opacity=Math.min(1,t/420);
  };
}
