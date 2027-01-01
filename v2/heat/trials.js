import {section,fade,line} from './tools.js';
import {profile,samples} from './profile.js';

export function experiment(ctx,c) {
  const data=ctx.story.eval;
  const before=data.calls.filter(c=>c.at<ctx.story.human_call.at);
  const times=[...new Set(before.map(c=>c.at))].sort();
  const versions=['trace','scores','definition'].map(key=>{
    const summary=data.table.find(d=>d.version===key);
    const results=[];
    for(let t=1;t<=data.tries;t++){
      for(const at of times){
        const match=before.filter(c=>c.version===key&&c.at===at&&c.try===t);
        if(match.length!==1)throw Error('Missing or repeated experiment call');
        results.push(+match[0].right);
      }
    }
    if(summary.of!==results.length || summary.right!==results.reduce((a,b)=>a+b))throw Error('Score mismatch');
    return {...summary,results};
  });
  const root=section('experiment',`
    <h1>${line(c.title,1740)}</h1>
    ${line(c.task,1160,'task')}${line(c.trials,550,'trials')}
    ${versions.map((v,i)=>`<div style="left:${96+i*592}px">
       ${line(c.versions[i],537,'variant')}
       ${i===2?line(c.noScores,527,'no-scores'):''}
       <div class="result"><strong>${v.right}</strong> ${c.of} ${v.of} ${c.right}</div>
    </div>`).join('')}
    ${line(c.caveat,1728,'caveat')}`);
  const paint=profile(ctx,{results:samples(versions.flatMap(v=>v.results),times.length),
    columns:times.length,tries:data.tries},`
    uniform sampler2D results;
    uniform float columns,tries;
    vec3 surface(vec2 p){
      float which=clamp(floor((p.x-68.)/592.),0.,2.);
      vec2 at=(p-vec2(96.+which*592.,598.))/45.;
      vec2 cell=floor(at);
      vec2 offset=fract(at)-.5;
      float inField=step(0.,cell.x)*step(0.,cell.y)*(1.-step(columns,cell.x))*(1.-step(tries,cell.y));
      vec2 lookup=(cell+.5)/vec2(columns,tries*3.)+vec2(0.,which/3.);
      float good=texture2D(results,lookup).r*inField;
      float k=smoothstep(-.1,.06,progress*1.22-(cell.x+.2*cell.y)/columns);
      float r=rock(p*.012);
      vec2 v=abs(offset);
      float d=pow(pow(v.x,4.)+pow(v.y,4.),.25);
      float dist=d+.055*r;
      float h=clamp(1.-dist*1.97,0.,1.);
      vec3 c=vec3(.064,.051,.094);
      float glow=0.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 n=vec2(x,y);
        vec2 pos=cell+n;
        if(pos.x>=0.&&pos.x<columns&&pos.y>=0.&&pos.y<tries){
          glow+=texture2D(results,lookup+n/vec2(columns,tries*3.)).r*spike(length(offset-n),2.37);
        }
      }
      float l=rule((r+.12)*6.4,.62);
      c+=vec3(.13,.067,.38)*(.34+r+l*.56)*spike(p.y-710.,.0051);
      c+=vec3(.88,.076,.12)*glow*.58*k;
      float mask=inField*(1.-smoothstep(.413,.44,d));
      vec3 basalt=mix(vec3(.213,.17,.39)+r*.08,vec3(.48,.42,.73),smoothstep(.352,.397,d));
      c=mix(c,basalt,mask);
      float hot=good*k;
      float j=rule(h*5.,.46);
      vec3 lava=mix(vec3(1.,.105,.025),vec3(1.,1.,.53),smoothstep(.12,.51,h));
      lava+=vec3(.7,.61,.19)*(j*.39+smoothstep(.4,.75,h)*.5);
      c=mix(c,lava*(.97+r*.16),mask*hot);
      return c;
    }`);
  return {root,duration:1230,draw(t){paint(fade(t,0,1));}};
}
