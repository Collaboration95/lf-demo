import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {section,fade,line} from './tools.js';
import closes from './closes.json' with {type:'json'};
import {profile} from './profile.js';

// An illustrative waterfall. Each child is contained in its parent interval.
// The hue tracks duration within each depth, with the slow branch in yellow.
export function trace(ctx,c) {
  const root=section('trace',`<h1>${line(c.then,1740)}${line(c.where,1740,'where')}${line(c.now,1740,'now')}</h1>`);
  const spans=[
    [0,1,0,.22],
    [.006,.153,1,.32],[.163,.895,1,.59],[.902,.992,1,.28],
    [.013,.063,2,.13],[.069,.135,2,.22],[.175,.304,2,.39],[.31,.80,2,.94],[.811,.887,2,.37],[.914,.963,2,.18],
    [.084,.128,3,.19],[.184,.208,3,.20],[.22,.297,3,.27],[.317,.37,3,.37],[.38,.763,3,.84],[.821,.865,3,.24],
    [.229,.261,4,.13],[.32,.354,4,.19],[.388,.437,4,.34],[.443,.704,4,.68],[.715,.75,4,.27],
    [.453,.499,5,.23],[.509,.639,5,.47],[.651,.688,5,.19],
    [.519,.56,6,.15],[.57,.629,6,.30],[.578,.604,7,.13]
  ];
  const paint=profile(ctx,{bars:spans.map(s=>new T.Vector4(...s))},`
    uniform vec4 bars[${spans.length}];
    vec3 tint(float f){
      vec3 c=mix(vec3(.17,.09,.66),vec3(.51,.16,1.),smoothstep(.08,.34,f));
      c=mix(c,vec3(1.,.097,.40),smoothstep(.32,.54,f));
      c=mix(c,vec3(1.,.42,.08),smoothstep(.54,.8,f));
      return mix(c,vec3(1.,.99,.41),smoothstep(.79,.98,f));
    }
    vec3 surface(vec2 p){
      float y=p.y-371.;
      float x=p.x-96.;
      float u=x/1728.;
      float front=progress*1.28;
      vec3 ink=vec3(.059,.045,.091);
      vec3 col=ink;
      float zone=smoothstep(-118.,50.,y)*(1.-smoothstep(380.,740.,y));
      col+=vec3(.28,.18,.47)*zone*rule(u*24.,.67)*.32;
      if(y< -265.)return col;
      float a=rock(p*vec2(.003,.021));
      float r=rock(p*vec2(.006,.026)+a*.55);
      float vein=rule(9.*(r+.4*a)+y*.058,.61);
      for(int i=0;i<${spans.length};i++){
        vec4 b=bars[i];
        float end=min(b.y,front);
        float appear=smoothstep(b.x,b.x+.03,front);
        float v=y-b.z*78.;
        vec2 d=vec2(max(b.x-u,u-end)*1728.,abs(v)-32.);
        float dist=length(max(vec2(0.),d))+min(0.,max(d.x,d.y));
        float f=b.w+.12*(r+a)+.062*abs(v/32.);
        vec3 hot=tint(b.w);
        col+=hot*appear*(.235*spike(max(0.,dist),.018)+.21*spike(max(0.,dist),.068));
        if(dist<1.){
          vec3 fill=tint(f)*(.85+.37*a+.38*r+vein*.17+.13*spike(v+29.,.054));
          fill+=hot*spike(dist,.3)*.66+vec3(.67,.52,.41)*spike(dist,.79);
          fill+=vec3(.57,.30,.03)*spike((u-front)*1728.,.045);
          col=mix(col,fill,appear*(1.-smoothstep(-.95,.5,dist)));
        }
      }
      return mix(ink,col,smoothstep(-265.,-85.,y));
    }`);
  return {root,duration:1280,draw(t){paint(fade(t,0,1))}};
}

export function december(ctx,c){
  const {tool,camera,story}=ctx;
  const root=section('december',`
    <h1>${line(c.then,1020)}${line(c.turn,1000,'ice')}</h1>
    <div class="event">${line(c.date,840,'date')}${line(c.event,860)}${line(c.hosts,840,'host')}</div>
    <div class="brief">${line(c.brief,606)}${line(c.goal,606)}</div>`);
  const group=new T.Group();
  tool.mount.add(group);
  const box=new RoundedBoxGeometry(.077,.017,.025,3,.0016);
  const shadowPlane=new T.PlaneGeometry(.115,.058);
  const shadowInk=new T.ShaderMaterial({
    depthWrite:false,transparent:true,
    vertexShader:`varying vec2 st;
      void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
      void main(){
        vec2 d=max(abs(st)*vec2(115.,58.)-vec2(38.,12.),vec2(0.));
        gl_FragColor=vec4(.022,.008,.06,.78*exp(-length(d)*.23));
      }`
  });
  const blocks=[
    [-.32,.098,.2],[-.22,.149,-.1],[-.125,.107,.69],[-.403,.034,-.8],
    [-.18,-.02,-.14],[-.332,-.05,.5],[-.265,.027,-1.27],[-.06,.174,-.4],
    [-.23,-.12,.12],[-.377,.187,-.35],[-.14,.21,.22]
  ];
  for(const [i,[x,z,ang]] of blocks.entries()){
    const color=[0x977dda,0x7b94e2,0xc6b5dd,0x635ad8][i%4];
    const m=new T.Mesh(box,new T.MeshStandardMaterial({color,roughness:.64,metalness:.16}));
    m.position.set(x,.0085,z); m.rotation.y=ang;
    m.castShadow=m.receiveShadow=true;
    group.add(m);
    const contact=new T.Mesh(shadowPlane,shadowInk);
    contact.rotation.order='YXZ';
    contact.rotation.set(-Math.PI/2,ang,0);
    contact.position.set(x,.00025,z);
    group.add(contact);
  }
  const paint=profile(ctx,{},`
    vec3 surface(vec2 p){
      float y=p.y-754.;
      float f=smoothstep(.0,1.,progress);
      float d=length((p-vec2(1360.,794.))*vec2(.72,1.79));
      float r=rock(p*vec2(.004,.018));
      vec3 c=vec3(.05,.039,.089);
      c+=vec3(.088,.049,.28)*spike(d,.00155);
      c+=vec3(.24,.15,.83)*(.80+r)*spike(d,.0023)*f;
      c+=vec3(.25,.19,.67)*spike(y,.019)*(.58+r);
      c+=vec3(.39,.33,.93)*spike(y,.64);
      c+=vec3(.28,.21,.73)*spike(y,.01)*rule(p.x/72.,.74);
      c+=vec3(.18,.13,.48)*rule(y/29.+r*3.,.53)*spike(d,.003);
      return c;
    }`);
  const pose=story.gap.items.at(-1);
  return {root,duration:1190,overlay:tool.render,draw(t){
    const u=fade(t,0,1);
    paint(t);
    group.visible=true;
    tool.arm.pose(pose.joints,pose.jaw);
    tool.camera.position.set(-.12,.45,1);
    tool.camera.lookAt(0,0,0);
    tool.mount.rotation.y=.12+.17*(1-u);
    tool.frame(false,2220,716,200,0,camera);
  },blocks:group};
}

export function empty(ctx,c) {
  const {camera,tool}=ctx;
  const root=section('empty',`
    <h1>${line(c.status,1110)}${line(c.result,1110,'hot')}</h1>
    <div class="grabs">${line(c.motors,1070)}${line(c.failed,1070)}</div>
    <div class="axis"><time>${c.first}</time>${line(c.key,920)}<time>${c.last}</time></div>`);
  // Equal heights for equal events. The horizontal scale is elapsed time,
  // retaining milliseconds to keep the cluster near 12:20 in its true place.
  const times=closes.map(t=>t.split(':').reduce((v,s)=>60*v+Number(s),0));
  const at=times.map(t=>(t-times[0])/(times.at(-1)-times[0]));
  const paint=profile(ctx,{at},`
    uniform float at[${at.length}];
    vec3 surface(vec2 p){
      vec3 ink=vec3(.065,.045,.09);
      float y=930.-p.y;
      if(y>450.)return ink;
      float dx=2000., front=progress*1.13;
      for(int i=0;i<${at.length};i++){
        float d=abs(p.x-(96.+1728.*at[i]));
        dx=min(dx,d+200.*(1.-smoothstep(at[i],at[i]+.11,front)));
      }
      // Sharp, distinct summits even where consecutive closes are 11 s apart.
      float h=265.*exp(-dx*.049);
      float r=rock(p*vec2(.016,.031));
      float v=clamp(y/265.,0.,1.);
      vec3 heat=mix(vec3(.28,.10,.91),vec3(1.,.085,.39),smoothstep(.0,.46,v));
      heat=mix(heat,vec3(1.,.43,.08),smoothstep(.39,.70,v));
      heat=mix(heat,vec3(1.,1.,.45),smoothstep(.68,.95,v));
      float edge=dx+log(clamp(y,1.,265.)/265.)/.049;
      float dist=length(vec2(max(0.,edge),max(0.,y-265.)));
      float stripe=rule(y/12.+r*.72,.68);
      vec3 c=ink+heat*.26*spike(dist,.032)*smoothstep(-2.,40.,y);
      if(y>=0. && y<h){
        c=heat*(.83+.45*r+.19*stripe+.35*spike(dx,.24));
      }
      c+=heat*(.42*spike(y-h,.045)+.68*spike(y-h,.47));
      c+=vec3(1.,.42,.10)*.68*spike(length(vec2(dx,y-265.)),.044);
      c+=vec3(.46,.34,1.)*(.29*spike(y,.029)+.93*spike(y,.52));
      return c;
    }`);
  return {root,duration:1350,overlay:tool.render,draw(t){
    paint(t);
    tool.detail(camera,fade(t,0,1));
  }};
}
