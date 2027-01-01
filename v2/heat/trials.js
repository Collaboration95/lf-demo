import {section,fade} from './tools.js';
import {profile,samples} from './profile.js';

export function alarm(ctx){
  const {story,day}=ctx, {bell,human_call}=story;
  const run=day.events.filter(e=>e.run===story.gap.run);
  const first=run.findIndex(e=>e.count===bell.limit);
  const step=1350/run.length, start=190;
  const x=start+first*step;
  const root=section('alarm',`
    <h1>I set the alarm at <b>${bell.limit} moves</b><br>without a new picture.</h1>
    <div style="left:${x}px"><strong>${bell.first.slice(0,5)}</strong>First alarm on replay</div>
    <div style="left:${start+step*run.length+110}px"><strong>${human_call.at}</strong>I chose to drop scripts</div>`);
  const paint=profile(ctx,{track:samples(run.map(e=>e.count)),start,step,first:x,
    total:run.length,limit:bell.limit,highest:day.peak.count},`
    uniform sampler2D track;
    uniform float start,step,first,total,limit,highest;
    float count(float i){
      if(i<0. || i>=total)return 0.;
      return texture2D(track,vec2((i+.5)/total,.5)).r;
    }
    vec3 surface(vec2 p){
      float x=p.x, y=(777.-p.y)/11.1;
      float n=(x-start)/step;
      float h=mix(count(floor(n)),count(floor(n)+1.),fract(n));
      float cut=y-limit;
      float last=start+step*total+110.;
      float fire=1.-smoothstep(first+10.,first+135.,x-progress*1920.);
      float mark=length(vec2(first-x,cut*11.1));
      vec3 c=vec3(.061,.051,.094);
      float sky=spike(y-.8,.075);
      c+=vec3(.09,.034,.28)*sky;
      float a=clamp(h/highest,0.,1.);
      float r=rock(vec2(x*.011,y*.18));
      float u=y/highest;
      float signal=spike(cut,1.5);
      if(y>=0. && y<=h){
        float d=(y+r*.69);
        float l=rule(d,.67)+rule(d/5.,.91);
        vec3 coals=mix(vec3(.17,.079,.76),vec3(.98,.08,.37),smoothstep(.0,.49,u));
        coals=mix(coals,vec3(1.,.93,.31),smoothstep(.4,.95,u));
        c=coals*(.74+r*.41+l*.15+.43*spike(h-y,.16));
        c+=vec3(.25,.17,.27)*l*.37;
      }
      c+=vec3(.98,.17,.08)*spike(h-y,.23)*min(1.,a*1.75)*.43;
      c+=vec3(.72,.48,1.)*spike(h-y,3.6);
      c+=vec3(.32,.19,.58)*spike(y,4.8);
      c+=vec3(1.,.2,.045)*spike(cut,.37)*.37;
      c+=vec3(1.,.91,.49)*(signal*.35+spike(cut,7.3))*fire;
      c+=vec3(1.,.25,.07)*spike(mark,.017);
      c+=vec3(1.,.84,.23)*spike(mark,.059);
      c+=vec3(1.,.99,.63)*(1.-smoothstep(9.,10.,mark));
      float needle=min(abs(x-first)+max(0.,cut*11.1),abs(x-last)+max(0.,y*11.1));
      if(y>-4.2)c+=vec3(1.,.95,.87)*(1.-smoothstep(.4,1.65,needle));
      return c;
    }`);
  return {root,duration:1290,draw(t){paint(fade(t,0,1));}};
}

export function experiment(ctx) {
  const data=ctx.story.eval;
  const before=data.calls.filter(c=>c.at<ctx.story.human_call.at);
  const times=[...new Set(before.map(c=>c.at))].sort();
  const versions=['trace','definition'].map(key=>{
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
    <h1>The right call was to let the model pick each move.</h1>
    <p class="asks">I gave the watcher ${data.tries} tries at each of ${times.length} moments.</p>
    ${versions.map((v,i)=>`<div style="left:${96+i*900}px"><strong>${v.right}</strong> of ${v.of} right
      <span>${i?'Trace + three lines, no scores':'Trace alone'}</span></div>`).join('')}
    <p>Those lines explained the count. They almost gave away how I scored the test.</p>`);
  const paint=profile(ctx,{results:samples(versions.flatMap(v=>v.results),times.length),
    columns:times.length,tries:data.tries},`
    uniform sampler2D results;
    uniform float columns,tries;
    vec3 surface(vec2 p){
      float which=step(960.,p.x);
      vec2 at=(p-vec2(96.+which*900.,543.))/67.;
      vec2 cell=floor(at);
      vec2 offset=fract(at)-.5;
      float inField=step(0.,cell.x)*step(0.,cell.y)*(1.-step(columns,cell.x))*(1.-step(tries,cell.y));
      vec2 lookup=(cell+.5)/vec2(columns,tries*2.)+vec2(0.,which*.5);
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
          glow+=texture2D(results,lookup+n/vec2(columns,tries*2.)).r*spike(length(offset-n),2.37);
        }
      }
      float l=rule((r+.12)*6.4,.62);
      c+=vec3(.13,.067,.38)*(.34+r+l*.56)*spike(p.y-706.,.0051);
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
