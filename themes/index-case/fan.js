import * as T from '../../shared/three.module.min.js'
import {dial} from './dial.js'
const pi=Math.PI
const vertex=`
varying vec2 coord;
varying vec3 p;
uniform float flip;
uniform float height;
void main(){
  coord=uv;
  vec3 v=position;
  v.z+=height;
  v.z+=flip*max(0.,uv.y)*44.;
  p=(modelMatrix*vec4(v,1.)).xyz;
  p.xy+=vec2(-.08,-.22)*p.z;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment=`
varying vec2 coord;
varying vec3 p;
uniform float kind;
uniform float fifth;
uniform float light;
uniform sampler2D image;
float sq(float x){return x*x;}
float glow(float t,float w){return exp(-sq(t/w));}
float grain(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711,.00584))))-.5;}
vec3 brass(vec3 n,float sh){
  vec3 ray=reflect(vec3(.13,.19,-1.),n);
  float a=ray.x*.84+ray.y*.55+.14*sin(p.x*.012+p.y*.007)+.04*light;
  vec3 base=mix(vec3(.37,.155,.064),vec3(.97,.67,.32),.5+.46*cos(8.*a+1.1));
  base+=vec3(.65,.58,.44)*(glow(a+.48,.155)+glow(a-.4,.09)+.52*glow(a+.08,.05));
  return base*sh+.045*grain(p.xy);
}
void main(){
  if(kind==4.){
    vec4 col=texture2D(image,coord);
    gl_FragColor=vec4(col.rgb+.018*grain(p.xy),1.);
    return;
  }
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  if(n.z<0.)n=-n;
  float u=coord.x,v=coord.y;
  float l=dot(n,normalize(vec3(-.54,-.7,.85)));
  float fac=.70+.35*l;
  vec3 color=brass(n,fac);
  if(kind==1.){
    float crossLight=.32*u+.14*sin(p.x*.0053+p.y*.0062-.55*light)+.26*n.x+.18*n.y;
    float a=v-.097*sin(.005*p.x+.005*p.y)-.05*light;
    float shine=.55*glow(a-.88,.055)+.25*glow(a-.67,.08)+.34*glow(a-1.01,.047);
    vec3 red=mix(vec3(.68,.021,.09),vec3(1.,.24,.235),smoothstep(.52,.93,v));
    red+=vec3(.35,.21,.155)*shine+vec3(.11,.038,.05)*sin(.008*p.x+.004*p.y);
    red*=.78+.27*l+.09*cos(3.7*u);
    red+=vec3(.85,.56,.46)*(.46*glow(crossLight+.22,.057)+.58*glow(u+.74,.09)+.22*glow(u-.65,.05))*smoothstep(.4,.9,v);
    red*=1.-.52*smoothstep(.72,1.,u);
    red+=vec3(.94,.59,.43)*glow(v-1.044,.007);
    red+=vec3(.17,.16,.12)*glow(a-.866,.012)*glow(u+.19,.4);
    red+=.02*grain(p.xy);
    color=red;
    if(v<.565 || (v>.589&&v<.594) || (v>.975 && v<.98))color=brass(n,fac+.1);
    if(fifth>.5 && abs(v-1.011)*53.+abs(u)*1.5<.9)color=vec3(1.,.88,.57)*fac+.17;
  }
  if(kind==2.){
    if(abs(u)<.87 && abs(abs(u)-.72)>.026){
      color=vec3(.17,.031,.06)*fac+vec3(.22,.059,.066)*glow(u+.31,.55)+.033*grain(p.xy)
         +vec3(.21,.122,.066)*glow(u+.58,.095)*glow(v-.69,.21);
    }
  }
  gl_FragColor=vec4(color,1.);
}`

// Arc length, rather than angle, sets the spacing on the elliptical rail.
const rx=1590,ry=620,origin=.652
const angles=[origin]
for(let i=0;i<1900;i++){
  const a=angles[i]
  angles.push(a+1/Math.hypot(rx*Math.sin(a),ry*Math.cos(a)))
}
function ray(distance){
  const i=Math.floor(distance),f=distance-i
  const a=i<0?origin+distance/1060:angles[i]*(1-f)+angles[i+1]*f
  return [-rx*Math.cos(a),-ry*Math.sin(a)]
}
function grid(rows,cols,sample) {
  const pos=[],uv=[],idx=[]
  for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++){
    const [x,y,z,u,v]=sample(i,j)
    pos.push(x,y,z);uv.push(u,v)
    const k=pos.length/3-1
    if(i&&j)idx.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(idx)
  return geom
}
function tex(canvas){
  const t=new T.CanvasTexture(canvas)
  t.flipY=false;t.needsUpdate=true
  return t
}
const faces={}
const illumination={value:0}
function piece(parent,geometry,kind=0,z=0,extra={}){
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment,
    uniforms:{height:{value:z},flip:{value:0},kind:{value:kind},fifth:{value:0},image:{value:null},light:illumination,...extra}
  })
  const m=new T.Mesh(geometry,mat)
  parent.add(m);return m
}
function lathe(parent,profile,z){
  return piece(parent, grid(profile.length-1,144,(i,j)=>{
    const [r,h]=profile[i],a=j*pi/72
    return [r*Math.cos(a),r*Math.sin(a),h,0,0]
  }),0,z)
}
function shadeUnder(parent,r,z) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  const shade=g.createRadialGradient(128,128,62,128,128,128)
  for(const [v,a] of [[0,.96],[.31,.78],[.52,.36],[1,0]])shade.addColorStop(v,'rgba(16,0,11,'+a+')')
  g.fillStyle=shade;g.fillRect(0,0,256,256)
  const m=new T.Mesh(new T.PlaneGeometry(r*3,r*3),new T.MeshBasicMaterial({map:tex(canvas),transparent:true,depthWrite:false,side:T.DoubleSide}))
  m.position.set(r*.05,r*.13,z)
  parent.add(m)
}
export function mount(parent,x,y,r,pivot=false){
  const group=new T.Group()
  group.position.set(x,y,0);parent.add(group)
  group.scale.set(r/120,r/120,1)
  const base=pivot?57:45
  shadeUnder(group,120,base-1)
  lathe(group,[[112,0],[119,3],[120,6],[120,10],[117,12],[117,15],[121,16],[121,21],[120,23],[116,27],[113,27],[111,26],[110,24],[108,24]],base)
  faces[pivot]??=tex(dial(pivot))
  piece(group,grid(1,144,(i,j)=>{
    const x=i*Math.cos(j*pi/72),y=i*Math.sin(j*pi/72)
    return [x*110,y*110,0,.5+x*.5,.5+y*.5]
  }),4,base+24,{image:{value:faces[pivot]}})
  return group
}
function slat(group,d,wide,profile,kind,z,fifth=false){
  const steps=[-1,-.97,-.9,-.8,-.67,-.4,0,.4,.67,.8,.9,.97,1]
  return piece(group,grid(profile.length-1,steps.length-1,(i,j)=>{
    const [v,k,h]=profile[i], u=steps[j]
    const [x,y]=ray(d+wide*u*k)
    return [x*v,y*v,h+Math.sqrt(1-u*u)*4,u,v]
  }),kind,z,{fifth:{value:+fifth}})
}
const leaf=[[.537,.4,0],[.543,.94,4],[.562,1,6],[.584,.99,6],[.6,.93,6],[.94,.96,6],[1.033,.99,6],[1.045,.97,5],[1.049,.74,4],[1.05,.53,2],[1.05,.5,-12]]
const reed=[[.03,1,0],[.17,.61,0],[.31,.33,2],[.51,.37,3],[.56,.83,4],[.565,.84,1]]
const guard=Array.from({length:24},(_,i)=>{
  const v=.035+.965*i/23
  return [v,(.43+.47*(v-.58)**2+.32*v**7)/Math.max(.23,v),v*4]
})
// Contact shadows on the hide and in the channels. A single soft-edged strip
// follows the hinge and the active outer rail as the fan opens.
function wash(group,geometry,z,opacity=.8,edge=false) {
  const mat=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{opacity:{value:opacity},edge:{value:edge?1:2}},
    vertexShader:`varying vec2 st;varying float turn;void main(){
      turn=position.z;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 st;varying float turn;uniform float opacity;uniform float edge;void main(){
      float a=smoothstep(0.,.08,st.y)*(1.-smoothstep(.92,1.,st.y));
      a*=1.-smoothstep(edge-.063,edge,turn);
      gl_FragColor=vec4(.064,.006,.03,opacity*a*(1.-smoothstep(.42,1.,abs(st.x))));
    }`
  })
  const obj=new T.Mesh(geometry,mat)
  group.add(obj);obj.position.z=z
  return obj
}
function shadow(g,d){
  const [x,y]=ray(d),l=Math.hypot(x,y)
  wash(g,grid(1,1,(i,j)=>{
    const delta=(j*2-1)*74
    return [x*i-y/l*delta+8,y*i+x/l*delta+16,0,j*2-1,i]
  }),0)
}
function rail(g,total) {
  const rows=172,cols=12
  const under=wash(g,grid(rows,cols,(i,j)=>{
    const [x,y]=ray(space-44+(total+88)*i/rows),v=j/cols*1.1
    return [x*v+6,y*v+15,i/rows,Math.pow(Math.abs(2*i/rows-1),10),j/cols]
  }),0,total<2*pitch?.18:.69,true)
  const rim=piece(g,grid(rows,cols,(i,j)=>{
    const [x,y]=ray((total+space*2)*i/rows),u=2*j/cols-1,v=.947+.013*u
    return [x*v,y*v,Math.sqrt(1-u*u)*5,u,v]
  }),0,2)
  return (progress,closed)=>{
    const railEnd=closed?1:progress?(space+total*progress)/(total+2*space):0
    const shadeEnd=progress?(44+total*progress+35)/(total+88):0
    under.material.uniforms.edge.value=shadeEnd
    under.geometry.setDrawRange(0,Math.ceil(shadeEnd*rows)*cols*6)
    rim.geometry.setDrawRange(0,Math.ceil(railEnd*rows)*cols*6)
  }
}
const pitch=26,space=197
export function fan(parent,items,x=1500,y=841,scale=1){
  const group=new T.Group()
  parent.add(group);group.position.set(x,y,0);group.scale.setScalar(scale)
  const distance=2*space+items.length*pitch
  function end(d){
    const g=new T.Group();group.add(g)
    slat(g,d,78,guard,2,26)
    shadow(g,d)
    mount(g,...ray(d),116)
    return g
  }
  end(0)
  const extend=rail(group,items.length*pitch)
  const dividers=items.map((item,i)=>{
    const d=space+pitch*(i+.5)
    const holder=new T.Group();holder.name=item.id;group.add(holder)
    slat(holder,d,13,reed,0,9)
    wash(holder,grid(2,1,(r,c)=>{
      const v=[.035,.54,1.065][r],u=c*2-1,[x,y]=ray(d+u*(r<2?13:17))
      return [v*x+3,v*y+8,0,u,r/2]
    }),8,.87)
    const red=slat(holder,d,11.1,leaf,1,13,i%5===4)
    return {holder,flip:red.material.uniforms.flip}
  })
  const last=end(distance)
  mount(group,0,0,89,true)
  return (count,close,time=Infinity)=>{
    extend(Math.max(0,Math.min(count,(time-87)/15))/items.length,close>0)
    illumination.value=Math.min(time/1400,1)
    for(let i=0;i<items.length;i++){
      const {holder,flip}=dividers[i]
      holder.visible=i<count
      if (!holder.visible) continue
      const t=Math.min(1,Math.max(0,(time-15*i)/280))
      const rise=(1-t)**3
      holder.rotation.z=-.075*rise+.002*Math.sin(3*pi*t)*(1-t)
      holder.scale.setScalar(1-.19*rise)
      flip.value=rise
    }
    last.visible=close>0
    if(last.visible){
      const t=Math.min(close,1)
      last.scale.setScalar(1-.22*(1-t)**3+.025*Math.sin(t*2*pi)*(1-t))
      last.position.z=65*(1-t)**3
    }
  }
}
