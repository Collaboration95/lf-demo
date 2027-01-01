import {line,section,fade} from './tools.js';
import {profile,samples} from './profile.js';

export function tower(ctx,c){
  const run=ctx.story.runs.at(-1);
  const last=ctx.day.events.filter(e=>e.run===run.id);
  const photos=ctx.story.final.items.filter(e=>e.frames);
  // Use overhead stills at four distinct heights, then hold the last frame.
  const cuts=[0,30,60,90,photos.length-1].map(i=>photos[i]);
  const root=section('tower',`
    <h1>${line(c.start,946)}${line(c.next,946)}${line(c.repeat,946,'ice')}</h1>
    <div class="tower-photos">
      ${cuts.map(e=>`<img hidden src="../../${e.frames[0].src}" alt="">`).join('')}
      <canvas width="396" height="297" role="img" aria-label="${c.alt}"></canvas>
    </div>
    <time></time>
    ${line(c.result,937,'standing hot')}
    <div class="signal">${line(c.moves,420)}${line(c.photos,500)}</div>
    ${line(c.changed,1728,'changed')}`);
  const images=root.querySelectorAll('img'), stamp=root.querySelector('time');
  const photo=root.querySelector('canvas').getContext('2d');
  const paint=profile(ctx,{track:samples(last.map(e=>e.count)),events:last.length},`
    uniform sampler2D track;
    uniform float events;
    float heightAt(float x){
      float a=clamp(x,0.,1919.9)*events/1920.;
      float h=texture2D(track,vec2((floor(a)+.5)/events,.5)).r;
      return h*max(0.,1.-abs(fract(a)-.5)*2.);
    }
    vec3 surface(vec2 p){
      float y=p.y-829.;
      float x=p.x;
      float m=heightAt(x);
      float tip=y+m*36.;
      float glow=spike(x-progress*2070.,.012);
      vec3 ink=vec3(.056,.049,.092);
      vec3 dawn=vec3(.18,.098,.55)+vec3(.12,.13,.27)*glow;
      vec3 c=ink+dawn*(.58*spike(y,.005)+.72*spike(y,.022));
      c+=vec3(.48,.36,.91)*spike(y,.066);
      if(tip>0.){
        float z=max(0.,y);
        vec2 at=vec2(x*.006,log(1.+z*.035)*4.);
        float wave=rock(at+vec2(.05*progress,1.));
        float shine=heightAt(x+(14.+z*.62)*wave);
        float r=wave*.65+.31*shine;
        float tag=rule(at.y*2.35+wave*3.,.58);
        vec3 floorColor=ink+vec3(.11,.051,.45)*spike(y,.0037);
        c=mix(c,floorColor,smoothstep(-36.,52.,y));
        c+=vec3(.38,.23,.65)*(r+.49*shine*spike(y,.03)+tag*.34)*spike(y,.004);
        c+=vec3(.38,.34,.53)*spike(y,.033);
        c+=vec3(.44,.33,.55)*m*spike(y,.055);
      }
      c+=vec3(.55,.53,.62)*(spike(tip,.68)+glow*spike(tip,.055));
      return mix(c,ink,.77*smoothstep(38.,172.,y));
    }`);
  let shown=-1;
  return {root,duration:1860,draw(t){
    const n=Math.min(cuts.length-1,Math.floor(t*5.6));
    if(n!==shown){
      // Keep the lower-right corner out of every projected overhead frame.
      photo.drawImage(images[n],0,0,396,297,0,0,396,297);
      stamp.textContent=cuts[n].time;
      shown=n;
    }
    root.querySelector('.standing').style.opacity=fade(t,.70,.89);
    paint(t);
  }};
}

export function end({field},c){
  const root=section('end',`
    <h1>${line(c.start,1030)}${line(c.when,1030,'hot')}</h1>
    <table><thead><tr>${[c.agent,c.action,c.view].map((s,i)=>`<th>${line(s,[353,265,385][i])}</th>`).join('')}</tr></thead>
    <tbody>${c.examples.map(e=>`<tr>${[e.agent,e.did,e.saw].map((s,i)=>`<td>${line(s,[353,265,385][i])}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <img src="qr.svg" alt="${c.alt}">`);
  return {root,duration:1,draw(){field.visible=false}};
}
