import {section,fade,line} from './tools.js';
import {profile,samples} from './profile.js';

// Magnify a complete, uninterrupted sequence from the script run.
// The next event is the actual picture that brought the count to zero.
export function alarm(ctx,c){
  const events=ctx.day.events.filter(e=>e.run===ctx.story.gap.run);
  const end=events.findIndex((e,i)=>e.beat==='o' && events[i-1]?.count>=ctx.story.bell.limit);
  const sequence=events.slice(end-events[end-1].count,end+1);
  const count=sequence.length-1, start=105, width=125, base=756, height=45;
  const root=section('map',`
    <h1>${line(c.title,1195)}${line(c.condition,960,'ice')}</h1>
    ${sequence.map((e,i)=>`<div class="level" style="left:${start+(i+.5)*width+(e.count?0:110)}px;top:${base-e.count*height}px">${e.count?'':line(c.reset,346)}${e.count}</div>`).join('')}
    <div class="times">
      <div>${line(c.first,342,'time hot')}${line(c.alarm,497)}</div>
      <div>${line(c.decision,342,'time')}${line(c.human,497)}</div>
    </div>`);
  const labels=root.querySelectorAll('.level');
  labels[ctx.story.bell.limit-1].classList.add('ring');
  const times=root.querySelector('.times');
  const paint=profile(ctx,{steps:samples(sequence.map(e=>e.count)),count,start,width,base,height,limit:ctx.story.bell.limit},`
    uniform sampler2D steps;
    uniform float count,start,width,base,height,limit;
    float readStep(float i){
      return texture2D(steps,vec2((clamp(i,0.,count)+.5)/(count+1.),.5)).r*step(0.,i);
    }
    vec3 heat(float f){
      vec3 c=mix(vec3(.18,.07,.63),vec3(.51,.16,.99),smoothstep(.0,.34,f));
      c=mix(c,vec3(.99,.12,.44),smoothstep(.29,.61,f));
      c=mix(c,vec3(1.,.43,.13),smoothstep(.58,.84,f));
      return mix(c,vec3(1.,.96,.36),smoothstep(.82,1.,f));
    }
    vec3 surface(vec2 p){
      float x=(p.x-start)/width, y=base-p.y;
      float i=floor(x);
      float front=progress*(count+1.4);
      float level=readStep(i);
      float top=level*height*smoothstep(i,i+.77,front);
      float face=(x-count)*width;
      vec3 ink=vec3(.065,.051,.093);
      vec3 c=ink;
      float grain=rock(vec2(p.x*.005,y*.013));
      float fold=rock(p*.011+grain*.42);
      float v=(y+(grain+.34*fold)*51.)/height;
      float isHot=step(.5,top);
      float rim=spike(y-top,.25);
      float line=rule(v*3.,.62)+rule(v,.93);
      float fill=step(0.,y)*step(y,top)*isHot;
      float wall=smoothstep(count-.38,count,front);
      float cool=smoothstep(count,count+1.,front);
      vec3 warmth=heat(level/count);
      vec3 rockFace=heat(v/count)*(.69+.53*grain+.35*fold+.13*line);
      vec3 aura=vec3(0.);
      for(int k=-1;k<=1;k++){
        float n=i+float(k);
        float f=readStep(n);
        float dx=max(0.,abs(x-n-.5)-.5)*width;
        float h=f*height*smoothstep(n,n+.77,front);
        vec2 delta=vec2(dx,y-h);
        aura+=heat(f/count)*spike(length(delta),.016)*smoothstep(0.,height,h)*(1.-smoothstep(75.,159.,dx));
      }
      c+=aura*.31;
      c+=vec3(1.,.17,.036)*.24*spike(length(vec2(face,y-count*height)),.005)*wall;
      c=mix(c,rockFace+heat(v/count)*.15,fill);
      c+=warmth*isHot*(.38*spike(y-top,.062)+.49*rim);
      c+=vec3(.82,.65,.57)*spike(y-top,.47)*isHot;
      // Follow the leading edge of each step, then the much larger
      // fall to the baseline when the picture arrives.
      float dx=fract(x+.5)-.5;
      float j=floor(x+.5);
      float edge=step(j*height,y)*step(y,(j+1.)*height)*step(0.,j)*step(j,count-1.);
      c+=heat((j+1.)/count)*edge*spike(dx*width,.25)*smoothstep(j,j+.77,front);
      vec3 ice=vec3(.35,.29,1.);
      c+=mix(vec3(1.,.68,.32),ice,cool)*wall*spike(max(0.,max(-y,y-count*height)),.046)*(spike(face,.012)*.39+spike(face,.21));
      if(y<0.){
        float ripple=rock(vec2(p.x*.004,7.*log(1.-.022*y)));
        c+=warmth*isHot*(.25+ripple*.38)*spike(y,.023);
        c+=ice*(.33+ripple*.51)*spike(y,.012);
      }
      c+=ice*(.12*spike(y,.012)+.27*spike(y,.062)+spike(y,.47));
      c+=vec3(.61,.74,1.)*spike(y,.13)*smoothstep(-22.,45.,face)*cool;
      c+=ice*spike(length(vec2(face,y)),.018)*cool;
      vec2 relative=vec2((x-limit+.5)*width,y-limit*height);
      float distanceToBell=length(relative);
      float ring=smoothstep(limit-.35,limit,front);
      float wave=(front-limit+.33)*123.;
      c+=vec3(1.,.37,.065)*ring*spike(distanceToBell,.012)*.84;
      c+=vec3(1.,1.,.48)*ring*spike(distanceToBell,.058)*1.8;
      c+=vec3(1.,.77,.29)*ring*spike(distanceToBell-wave,.25)*spike(wave,.009);
      return c;
    }`);
  return {root,duration:1990,draw(t){
    paint(t);
    times.style.opacity=fade(t,.76,.90);
    labels.forEach((node,i)=>node.style.opacity=fade(t*(count+1.4),i+.22,i+1));
  }};
}
