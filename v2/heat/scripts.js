import {section,line,fade} from './tools.js';
import {profile,samples} from './profile.js';

const minute=t=>t.split(':').reduce((h,m)=>h*60+Number(m),0);
export function scripts(ctx,c){
  const files=c.scripts, asks=c.asks;
  const start=minute(files[0].time), span=minute(files.at(-1).time)-start;
  const index=e=>minute(e.time)-start;
  const trace=Array.from({length:span+1},(_,i)=>files.filter(e=>index(e)<=i).length);
  const root=section('scripts',`
    <h1>${line(c.request,807)}${line(c.response,784)}</h1>
    <div class="requests">${asks.map(e=>`<div><time>${e.time}</time>${line(e.text,648)}</div>`).join('')}</div>
    <div class="files">${files.map(e=>`<div><time>${e.time}</time>${line(e.name,336)}</div>`).join('')}</div>
    <div class="counts">${line(c.files,800,'hot')}${line(c.blocks,800)}</div>
    <div class="axis">${[files[0],files.at(-1)].map(e=>`<time>${e.time}</time>`).join('')}</div>`);
  const nodes=[...root.querySelectorAll('.requests > div, .files > div')];
  const stamps=[...asks,...files].map(e=>index(e)/span);
  const paint=profile(ctx,{curve:samples(trace),minutes:span,amount:files.length,
    sparks:asks.map(e=>index(e)/span)},`
    uniform sampler2D curve;
    uniform float minutes,amount,sparks[${asks.length}];
    vec3 surface(vec2 p){
      vec3 c=vec3(.061,.048,.089);
      float x=(p.x-96.)/1728., y=985.-p.y;
      float t=progress*1.16;
      float r=rock(p*vec2(.004,.025));
      float h=texture2D(curve,vec2((floor(clamp(x,0.,1.)*minutes)+.5)/(minutes+1.),.5)).r;
      float a=1.-smoothstep(t,t+.03,x);
      float level=4.3*h;
      float u=y/amount/4.3;
      vec3 hot=mix(vec3(.25,.08,.94),vec3(.96,.069,.45),smoothstep(.0,.70,u+r*.19));
      hot=mix(hot,vec3(1.,.83,.23),smoothstep(.59,.99,u+r*.2));
      float bounds=step(0.,x)*step(x,1.);
      float band=rule(y/4.3+r*.28,.55);
      c+=hot*a*bounds*((.81+band*.23+r*.54)*step(0.,y)*step(y,level)+.52*spike(y-level,.06)+.67*spike(y-level,.51));
      c+=vec3(.45,.36,1.)*(.47*spike(y,.033)+spike(y,.47));
      for(int i=0;i<${asks.length};i++){
        float k=sparks[i];
        float dx=(x-k)*1728.;
        float v=texture2D(curve,vec2((round(k*minutes)+.5)/(minutes+1.),.5)).r*4.3;
        float d=length(vec2(dx,y-v));
        float lit=smoothstep(k,k+.029,t);
        c+=lit*vec3(1.,.41,.119)*(.55*spike(d,.031)+.52*spike(dx,.57)*spike(y-v,.014));
        c+=lit*vec3(1.,1.,.55)*(1.4*spike(d,.12)+spike(dx,.24)*spike(y-v,.03));
      }
      return c;
    }`);
  return {root,duration:1790,draw(t){
    paint(t);
    nodes.forEach((el,i)=>el.style.opacity=fade(t*1.16,stamps[i],stamps[i]+.078));
    root.querySelector('.counts').style.opacity=fade(t,.84,1);
  }};
}
