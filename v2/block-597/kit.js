import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {pi,rand,pick} from './model.js';
import {sky} from './sky.js';
export const ink='#0a3b4d',cream='#fff4cf',teal='#087a7c',fire='#fa5127',jade='#67c7a6',milk='#fffce7',wood='#b96738';
export const ease=p=>1-(1-p)**3;
export const clamp=t=>Math.max(0,Math.min(1,t));
export function view(camera,el=12,az=0,x=0,y=0,z=0,zoom=1){
  const at=new T.Vector3(x,y,z);
  camera.position.setFromSphericalCoords(78,pi/2-el*pi/180,az*pi/180).add(at);
  camera.lookAt(at);
  camera.zoom=zoom;camera.updateProjectionMatrix();
}
export function daylight(scene,time,span=14,dir=1,inside=false){
  sky(scene);
  const [h,m]=time.split(':').map(Number);
  const t=clamp((h+m/60-12)/3);
  const sun=new T.DirectionalLight(new T.Color('#ffeed3').lerp(new T.Color('#ffc584'),t*t),4.12+t*.92);
  sun.position.set(dir*(15+11*t),25-t*15,inside?10:14);
  sun.castShadow=true;
  sun.shadow.camera.layers.enable(1);
  sun.shadow.bias=-.00017;sun.shadow.normalBias=.008;sun.shadow.radius=2;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:70});
  scene.add(sun,new T.HemisphereLight(0xd3ecff,0xcabcf5,inside?1.98:1.76));
  const fill=new T.DirectionalLight(0xffe0ad,.43);
  fill.position.set(-dir*4,1,5);scene.add(fill);
  return sun;
}
export function print(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';draw(g,w,h);return c;
}
export function type(g,text,x,y,size,max,color=ink,weight=1000){
  g.fillStyle=color;g.font=weight+' '+size+'px "Avenir Next Condensed","Arial Black",sans-serif';
  g.fillText(text,x,y,max);
}
export function kit(M){
  const {box,shape,rod,leaf,puff,fade,paint}=M;
  const smooth=new T.CylinderGeometry(1,1,1,40);
  const round=new T.SphereGeometry(1,24,16);
  const cone=new T.CylinderGeometry(1,.78,1,30);
  const cache=new Map();
  const tube=(c,x,y,z,r,h,rx=0,rz=0)=>shape(smooth,c,x,y,z,r,h,r,rx,0,rz);
  const bead=(...a)=>shape(round,...a);
  function soft(c,x,y,z,w,h,d,r=.05,rx=0,ry=0,rz=0,batch=''){
    const key=[w,h,d,r].join();
    if(!cache.has(key))cache.set(key,new RoundedBoxGeometry(w,h,d,2,r));
    shape(cache.get(key),c,x,y,z,1,1,1,rx,ry,rz,true,batch);
  }
  function pipe(c,points,r=.04){
    points.forEach((p,i)=>{if(i)rod(c,points[i-1],p,r);bead(c,...p,r,r,r);});
  }
  function pot(x,y,z,s=1,color='#dd693c',flowers=false){
    shape(cone,color,x,y+s*.37,z,.47*s,.74*s,.47*s);
    tube(color,x,y+s*.7,z,.5*s,.16*s);tube('#52392c',x,y+s*.79,z,.44*s,.03*s);
    tube(color,x,y+s*.05,z,.46*s,.09*s);
    for(let i=0;i<18;i++){
      const a=i*2.4,f=rand(.38,.96),r=(1-f)*s;
      const p=[x+Math.cos(a)*r,y+s*(.91+f*.65),z+Math.sin(a)*r];
      const col=pick(['#568a26','#8eb931','#197647','#3a982f','#1b6955']);
      const v=new T.Vector3(p[0]-x,p[1]-y-.82*s,p[2]-z).normalize();
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v);
      puff(col,...p,.16*s,s*(.36+f*.37),.089*s,q);
    }
    if(flowers)for(let i=0;i<4;i++){
      const a=i*2.7,xx=x+Math.cos(a)*.48*s,zz=z+Math.sin(a)*.53*s,yy=y+s*(2.1+rand(-.23,.3));
      rod('#286f39',[x,y+s,z],[xx,yy,zz],.018*s);
      for(let j=0;j<5;j++){
        const u=j*pi*.4;
        bead(i%2?'#ff6a92':'#ed2455',xx+.12*s*Math.sin(u),yy+.12*s*Math.cos(u),zz,.095*s,.146*s,.084*s,0,0,-u);
      }
      bead('#ffb322',xx,yy,zz+.09*s,.063*s,.063*s,.056*s);
    }
    fade(x,y+.009,z,s*1.93,s*1.5,.65);
  }
  function tiles(x0,y0,z,w,h,s,colors,grout='#dfd4ae'){
    box(grout,x0+w/2,y0+h/2,z-.08,w,h,.14);
    const n=Math.ceil(w/s),m=Math.ceil(h/s);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      box(pick(colors),x0+(i+.5)*w/n,y0+(j+.5)*h/m,z,w/n-.019,h/m-.019,.026,0,0,0,false);
  }
  function window(x,y,z,w,h,slats=6){
    box('#89dbf6',x,y,z-.52,w,h,.1,0,0,0,false);
    for(let i=0;i<16;i++)puff(pick(['#9cbf41','#81c137','#509f5c']),rand(x-w*.39,x+w*.39),y-h*.37+rand(-.2,.25),z-.32,w*.115,h*.134,.09);
    for(let s of [-1,1]){
      box(cream,x+w*.5*s,y,z,.145,h+.2,.32);
      box(cream,x,y+h*.5*s,z,w+.25,.16,.35);
    }
    for(let i=0;i<slats;i++){
      const yy=y-h*.5+(i+.66)*h/slats;
      box('#b9e7d3',x,yy,z,w,.057,.4,.37);
      box('#fdfbeb',x,yy-.071,z+.19,w,.057,.045,.37);
    }
    for(let s of [-1,1])box(teal,x+(w*.5-.095)*s,y,z,.047,h,.18);
    box(milk,x,y-h*.5,z+.18,w+.46,.143,.66);
  }
  function stripes(dir=1,y=6,x=5,z=1,angle=.26){
    // Invisible high louvres cast the sun from the other wall.
    for(let i=0;i<8;i++)box('#aec2af',x+dir*i*1.18,y,z,.29,.08,18,0,angle,0,true,'sunshade');
  }
  function mug(x,y,z,s=1){
    tube(milk,x,y+.44*s,z,.39*s,.84*s);
    tube('#205968',x,y+.826*s,z,.413*s,.057*s);
    tube('#542e22',x,y+.859*s,z,.36*s,.012*s);
    tube('#205968',x,y+.061*s,z,.383*s,.052*s);
    const points=[];
    for(let i=0;i<=12;i++){
      let a=i*pi/12;
      points.push([x+s*(.34+.31*Math.sin(a)),y+s*(.48+.257*Math.cos(a)),z]);
    }
    pipe(milk,points,.066*s);
    for(let i=0;i<5;i++){
      const a=i*pi*.4;
      bead('#e74732',x+s*.112*Math.sin(a),y+s*(.458+.112*Math.cos(a)),z+.37*s,.067*s,.108*s,.026*s,0,0,-a);
    }
    bead('#ffb235',x,y+s*.46,z+s*.405,.055*s,.055*s,.032*s);
    for(let side of [-1,1])bead('#0c8364',x+s*.2*side,y+s*.31,z+.32*s,.104*s,.047*s,.052*s,0,side*.52,side*.45);
    fade(x,y+.008,z,1.6*s,1.38*s,.72);
  }
  return {soft,bead,tube,pipe,pot,tiles,window,stripes,mug};
}
export function placeArm(scene,arm,x,y,z,scale,angle,pose,jaw=pose.jaw){
  const mount=new T.Group();mount.position.set(x,y,z);mount.scale.setScalar(scale);mount.rotation.y=angle;
  mount.add(arm.group);scene.add(mount);arm.pose(pose.joints,jaw);return mount;
}
