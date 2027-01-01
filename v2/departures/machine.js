import * as T from 'three';
import {Mechanism} from './mechanism.js';
import {casing,hinges,well,strip,bolt,enamel,screenPrint} from './cabinet.js';
import {random} from './stock.js';
export const yellow='#ffcb44';
export const ivory='#fff9e7';
export const ease=p=>1-Math.pow(1-T.MathUtils.clamp(p,0,1),3);
export const smooth=(n,min,max)=>T.MathUtils.smoothstep(n,min,max);
export function chassis({renderer,env},lens=3420){
  const scene=new T.Scene();
  scene.environment=env;
  scene.environmentIntensity=.8;
  scene.background=new T.Color(0x0c0b09);
  const light=new T.DirectionalLight(0xffedcc,2.1);
  light.position.set(-2,4,3);
  scene.add(light);
  const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(540/lens),16/9,10,18000);
  function view(x=0,y=0,z=lens,tx=0,ty=0,roll=0){
    camera.position.set(x,y,z);
    camera.lookAt(tx,ty,0);
    camera.rotateZ(roll);
  }
  function render(){renderer.render(scene,camera)}
  return {scene,view,camera,render};
}

export function board(ctx,lens,scale){
  const frame=chassis(ctx,lens);
  const {scene}=frame;
  const mech=new Mechanism(scene,ctx.clatter);
  const g=casing(scale);
  const rng=random(44);
  const fixed=[];
  function slot(x,y,w,h,n,gold=false){
    const margin=h>150?9:5;
    well(g,x-margin,y-h/2-margin,w+2*margin,h+2*margin);
    for(let j=0;j<3;j++){
      g.fillStyle=['#24221d','#39362e','#28251f'][j];g.fillRect(x,y+h/2+j*1.9,w,1);
    }
    return mech.register(x,y,w/n,h,n,gold);
  }
  function type(x,y,w,h,str,gold=false,at=-Infinity,speed=1,spread=8){
    const reg=slot(x,y,w,h,str.length,gold);
    fixed.push([reg,str,at,0,speed,spread]);
    return reg;
  }
  function band(y,h){
    const edge=['#57534a','#181711','#080705','#080705','#726e62'];
    strip(g,38,y-5,1844,6,edge);
    strip(g,38,y,1844,h,['#363531','#302f2b','#22211e']);
    strip(g,38,y+h,1844,7,edge);
    for(const x of [57,1863])bolt(g,x,y+h/2,7.5,rng()*3);
  }
  function label(text,x,y,w,h,ink=ivory,tracking=2){
    screenPrint(g,text,x,y,h,w,tracking,ink);
  }
  function finish(duration,move=()=>frame.view(),reset=()=>{}){
    for(const x of [52,1868])for(const y of [46,1033])bolt(g,x,y,6,rng()*3);
    enamel(scene,g);
    hinges(scene,mech.cells);
    return {duration,reset(){
      mech.reset();fixed.forEach(args=>mech.set(...args));reset();
    },tick(t){
      move(t);mech.draw(t);frame.render();
      return t>=duration;
    }};
  }
  return {...frame,g,mech,type,slot,label,band,finish};
}

export function picture(scene,img,x,y,w,h,z=3){
  const tex=new T.Texture(img);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
  panel.position.set(x+w/2-960,540-y-h/2,z);
  scene.add(panel);
  return panel;
}
