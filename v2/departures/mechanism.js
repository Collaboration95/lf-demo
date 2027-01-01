import * as T from 'three';
import {atlas,flecks,letters,random} from './stock.js';

// A half-leaf in units of one half-height. Successive rings form a rolled edge.
// The origin is the spindle, so the reverse face lands exactly on the lower leaf.
function leaf(){
  const pos=[],idx=[], n=5, count=n*4;
  const rings=[[-.024,.021],[-.022,.011],[-.015,.003],[-.006,0],[.006,0],[.015,.003],[.022,.011],[.024,.021]];
  for(let r=0;r<rings.length;r++){
    const [z,inset]=rings[r];
    for(let q=0;q<4;q++){
      const cx=(q===0||q===3)?0.44:-0.44, cy=q<2?.94:.06;
      for(let i=0;i<n;i++){
        const a=(q+i/(n-1))*Math.PI/2;
        pos.push(cx+(.06-inset)*Math.cos(a),cy+(.06-inset)*Math.sin(a),z);
        const u=q*n+i, v=(u+1)%count;
        if(r){
          const p=(r-1)*count;
          idx.push(p+u,p+v,p+u+count,p+u+count,p+v,p+v+count);
        }
      }
    }
  }
  const k=(rings.length-1)*count;
  for(let i=1;i<count-1;i++)idx.push(0,i+1,i,k,k+i,k+i+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}
const vertex=`
attribute vec4 imprint;
attribute vec4 wear;
varying vec4 ink, patina;
varying vec3 local,world,N;
void main(){
  ink=imprint;
  patina=wear;
  local=position;
  vec4 p=instanceMatrix*vec4(position,1.);
  world=p.xyz;
  N=normalize(mat3(instanceMatrix)*normal);
  gl_Position=projectionMatrix*modelViewMatrix*p;
}`;
const fragment=`
uniform sampler2D glyphs;
uniform sampler2D dirt;
varying vec4 ink, patina;
varying vec3 local,world,N;
void main(){
  float flipped=step(local.z,0.);
  float digit=mix(ink.x,ink.y,flipped);
  vec2 pt=vec2(local.x+.5,.5+mix(.5,-.5,flipped)*local.y);
  vec2 origin=vec2(mod(digit,8.),7.-floor(digit/8.));
  float coverage=texture2D(glyphs,(origin+pt)/8.).r;
  vec3 n=normalize(N);
  vec3 v=normalize(cameraPosition-world);
  vec3 l=normalize(vec3(-840.,1290.,1410.)-world);
  vec2 fuv=(pt-.5)*vec2(.68,1.)*patina.z+patina.x*533.;
  vec3 sand=texture2D(dirt,fuv/512.).rgb;
  float mottle=texture2D(dirt,fuv/6680.).r-.5;
  float grain=sand.g-.5;
  float large=step(150.,patina.z);
  float marker=step(${letters.indexOf('|')}.0,digit);
  float gold=max(ink.z,step(${letters.indexOf('#')}.0,digit));
  coverage*=1.-marker*gold;
  float lane=world.x*.00088+world.y*.0013;
  float hall=.5+.5*cos(lane*2.9+.58);
  float shade=mix(.90,1.,hall);
  float stripe=world.x*.0019-world.y*.00135;
  float sky=exp(-abs(stripe+.74)*3.2);
  float windowLight=sky+.36*exp(-abs(stripe+1.33)*14.);
  float nDl=max(0.,dot(n,l));
  float rim=max(0.,dot(n,v));
  float varnish=pow(1.-rim,3.);
  float top=1.-flipped;
  float wear=patina.x-.5;
  vec3 bone=vec3(1.046,1.017,.958);
  vec3 coal=vec3(.107,.106,.104) + wear*.05 + top*.035;
  coal+=vec3(.068,.067,.063)*hall;
  coal-=.035*(top*(1.-local.y)+(1.-top)*local.y);
  vec3 yellow=vec3(1.04,.772,.17)+vec3(.04,.083,.04)*wear;
  vec3 base=mix(mix(coal,bone,coverage), mix(yellow,vec3(.083,.066,.04),coverage),gold);
  float low=1.-smoothstep(.0,.16,local.y);
  float high=smoothstep(.71,1.,local.y);
  float side=smoothstep(.41,.5,abs(local.x));
  float occlude=1.-high*(.053+.34*top)-low*.108-side*.113;
  float center=length(vec2((abs(local.x)-.5)*.97,local.y*.92));
  occlude*=1.-.64*exp(-center*15.);
  occlude*=1.-.28*exp(-abs(local.y-.977)*32.)*top;
  float catchAO=length(vec2(abs(local.x)-.302,(local.y-.969)*.81));
  occlude*=1.-.82*large*exp(-catchAO*19.);
  occlude*=1.-.07*large*exp(-abs(local.x+.456)*21.);
  float penumbra=1.-smoothstep(ink.w-.34,ink.w+.06,local.y);
  occlude*=1.-patina.w*penumbra;
  vec3 col=base*(.70+.34*nDl)*occlude*shade;
  vec3 h=normalize(l+v);
  float spec=pow(max(dot(n,h),0.),17.);
  col+=vec3(1.,.922,.802)*(spec*.105*(1.-coverage*.72)+.13*varnish);
  col+=.102*pow(max(0.,dot(n,normalize(vec3(.08,.78,.71)))),6.);
  col+=vec3(.81,.86,1.)*.095*pow(max(0.,dot(n,normalize(vec3(.91,.26,.35)))),18.);
  float matte=.046*grain+.037*mottle+.24*sand.b;
  col+=matte;
  float glare=pow(max(0.,dot(n,normalize(vec3(-.31,.15,.94)))),11.);
  col+=vec3(.97,.95,.916)*windowLight*(.062+.09*glare)*(1.-coverage*.8);
  col+=.199*exp(-abs(local.y-.981)*108.)*high*(1.-top);
  col+=.152*exp(-abs(abs(local.x)-.48)*260.)*side;
  col+=.11*exp(-abs(local.y-.021)*140.)*low;
  col+=.08*sand.b*low;
  col*=1.-.07*large*high;
  col+=.07*(1.-smoothstep(.0,.004,abs(local.y-.953)))*high*top*(.5+grain);
  gl_FragColor=vec4(col,1.);
}`;

let font,noise;
export class Mechanism {
  constructor(scene,audio,capacity=1024){
    this.audio=audio;
    const g=leaf();
    this.imprint=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4);
    this.wear=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4);
    g.setAttribute('imprint',this.imprint);g.setAttribute('wear',this.wear);
    this.mesh=new T.InstancedMesh(g,new T.ShaderMaterial({
      uniforms:{glyphs:{value:font??=atlas()},dirt:{value:noise??=flecks()}},
      vertexShader:vertex,fragmentShader:fragment
    }),capacity);
    this.mesh.count=0;
    this.mesh.frustumCulled=false;
    scene.add(this.mesh);
    this.entropy=random(532);
    this.matrix=new T.Matrix4();
    this.cells=[];
  }
  register(x,y,w,h,count,gold=false){
    const bank=[];
    for(let i=0;i<count;i++){
      const cell={x:x+(i+.5)*w-960, y:540-y, w:w-Math.max(2.5,w*.037),
        h, gold:+gold, seed:this.entropy(), tilt:.012+this.entropy()*.043,
        before:0, after:0, start:-Infinity, duration:200};
      bank.push(cell);
      this.cells.push(cell);
    }
    return bank;
  }
  reset(){
    for(const c of this.cells){
      c.start=c.previousHit=-Infinity;
      c.before=c.after=0;
    }
    this.lastTime=-Infinity;
  }
  set(bank,str,time=0,delay=0,speed=1,stagger=8){
    bank.forEach((cell,i)=>{
      const val=Math.max(0,letters.indexOf(str[i]||' '));
      if(val===cell.after)return;
      // At clock speed a landing can fall between the previous paint and
      // the next release. Keep that impact even when we load a new leaf.
      cell.previousHit=cell.start+cell.duration*.86;
      cell.before=cell.after;
      cell.after=val;
      cell.start=time+delay+(stagger*i+cell.seed*stagger*4)*speed;
      cell.duration=(cell.h>150?262:179+cell.seed*50)*speed;
    });
  }
  place(c,angle,lift,a,b,cast=0,shadow=0) {
    const i=this.mesh.count++, m=this.matrix;
    const half=c.h*.5, s=Math.sin(angle), q=Math.cos(angle);
    const inset=Math.max(.9,half*.016);
    m.set(c.w,0,0,c.x, 0,half*q,-half*s,c.y+q*inset,
      0,half*s,half*q,6+lift+s*inset, 0,0,0,1);
    this.mesh.setMatrixAt(i,m);
    this.imprint.setXYZW(i,a,b,c.gold,cast);
    this.wear.setXYZW(i,c.seed,c.tilt,c.h,shadow);
  }
  draw(now){
    this.mesh.count=0;
    let moving=false;
    for(const c of this.cells){
      const p=(now-c.start)/c.duration;
      const active=p>=0&&p<1;
      if(p<1)moving=true;
      const hit=c.start+c.duration*.86;
      if(this.audio?.enabled){
        for(const at of [c.previousHit,hit]){
          if(at>this.lastTime && now>=at && now-at<45)this.audio.strike(c.h>150,c.seed,now-at);
        }
      }
      const top=p<0?c.before:c.after, bottom=p<1?c.before:c.after;
      const a=c.tilt,b=Math.PI-c.tilt*.32;
      if(active){
        // Release the detent, fall, then bounce against the lower stop.
        const t=Math.min(1,p/.86);
        const k=t*t*(1.74-.74*t);
        const swing=a+(b-a)*k-(p>.86?.057*Math.sin(Math.PI*(p-.86)/.14):0);
        const cast=Math.cos(swing)-Math.sin(swing)*1.04;
        this.place(c,a,0,top,top,1,Math.max(0,cast)*.65);
        this.place(c,b,0,bottom,bottom,-cast,Math.sin(swing)*.57);
        this.place(c,swing,c.h*.026+.15,c.before,c.after);
      }else {
        this.place(c,a,0,top,top);
        this.place(c,b,0,bottom,bottom);
      }
    }
    this.mesh.instanceMatrix.needsUpdate=true;
    this.imprint.needsUpdate=this.wear.needsUpdate=true;
    this.lastTime=now;
    return moving;
  }
}
