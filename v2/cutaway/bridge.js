import {group,card,sheet,shadow,Stock,disk,rect,path,cos,sin,tau,PI,clamp,ease} from './paper.js';
const lemon='#fbff81',ink='#101538';
const polar=(r,a)=>[r*cos(a),r*sin(a)];
function bracket(g){
  card(g,[[-56,-77],[0,-77],[0,77],[-56,77]],0,['#384078','#131833'],3);
  card(g,rect(-16,-83,13,166),3,['#7e75c4','#3b3e7c'],2);
}
function lens(g){
  const base=new Stock();
  base.card(disk(135,20,1,5),1,'#181742',5);
  base.card(disk(134,20),5,'#ba741a',4);
  base.card(disk(134,20),9,['#ffff95','#ffbd21'],4);
  base.card(disk(125,20),11,'#d88718',2);
  base.card(disk(122,20),12,'#ffdc32',2);
  base.mount(g);
  const iris=group(g,0,0,16);
  const blades=new Stock();
  for(let i=0;i<10;i++){
    const a=i*tau/10,b=(i+1)*tau/10;
    const f=polar(122,a),t=polar(122,b),v=polar(92,b+.32),u=polar(92,a+.32);
    const color=i%2?'#ffda31':'#fff357';
    blades.plane([[...f,1],[...polar(122,(a+b)/2),1],[...t,1],[...v,2]],[lemon,color,'#ed9e19','#ffdf3b']);
    blades.plane([[...f,1],[...v,2],[...u,2]],[lemon,'#eba920',lemon]);
    blades.plane([[...f,2],[...u,3],[...polar(122,a+.023),2]],'#ac6515');
  }
  blades.mount(iris);
  const eye=group(g,0,0,23);
  const aperture=path(-105,0,[-60,-83,55,-83,105,0],[55,83,-60,83,-105,0]);
  const face=new Stock();
  face.card(disk(98,40),1,'#bd711a',3).card(disk(98,40),6,[lemon,'#ffe848'],3);
  face.card(aperture.map(([x,y])=>[x*1.044,y*1.09+1]),8,'#fbff9c',1);
  face.card(aperture.map(([x,y])=>[x*1.035,y*1.08-2]),9,'#c0870e',1);
  face.card(aperture,10,['#080b29',ink],1);
  face.card(disk(57,48),12,['#1c1c74','#5c6cff'],2);
  face.card(disk(51,32),14,['#56d7ff','#2943ec'],2);
  for(let i=0;i<16;i++){
    const a=i*tau/16,b=a+tau/16;
    face.plane([[...polar(48,a),15],[...polar(48,b),15],[...polar(30,b-.35),16],[...polar(30,a-.35),16]],
      [i%2?'#4e9cff':'#6ad8ff','#304ee9','#3836bd','#2733a1']);
  }
  face.card(disk(34,32),18,'#07092a',2);
  face.card(disk(24,32,4,6),19,['#0b0a27','#23346b'],0);
  face.card(disk(12,36,-18,-20),20,'#fff',0);
  face.mount(eye);
  for(const y of [-81,81]){
    card(g,disk(5,20,0,y),31,'#e2ab23',1);
    card(g,disk(3,20,0,y),32,ink,0);
  }
  return p=>{iris.rotation.z=(1-p)*.9;eye.scale.y=Math.max(.01,p)};
}
function bridgeEye(g,curve,s,first,string){
  const {x,y}=curve(s);
  const body=group(g,x,y,37);
  shadow(body,disk(135,20),-30,32,.8);
  if(string){
    card(body,rect(-2,-980,4,881),1,'#24216e',1);
    card(body,rect(-1.7,-980,1.8,881),2,'#7876ca',0);
    sheet(body,disk(22,24,0,-133),6,['#ffed57','#c07218'],6,2);
    card(body,disk(10,24,0,-135),7,'#312771',1);
    card(body,rect(-2,-148,4,17),8,'#302265',1);
  }
  const {x:u,y:v,a:b}=curve(s+(first?1:-1)*155);
  const mount=group(body,u-x,v-y,9,b);
  if(!first)mount.scale.x=-1;
  bracket(mount);
  const open=lens(group(body,0,0,14));
  return {show(p){
    body.visible=p>0;
    if(!body.visible)return;
    const q=ease(p);
    body.scale.set(.85+.15*q,.85+.15*q,1);
    body.position.y=-y+(1-q)*74;
    open(ease((p-.15)/.85));
  }};
}
export function span(n){return 310+26*n}
export function valleyCurve(n){
  const r=952,m=span(n)/2;
  return s=>{
    const a=(m-s)/r;
    return {x:960-r*sin(a),y:473+r*(cos(a)-cos(m/r)),a};
  };
}
function point(curve,s,h,z){
  const {x,y,a}=curve(s);
  return [x-h*sin(a),y+h*cos(a),z];
}
function fold(g,curve,s,item,look){
  const {x,y,a}=curve(s+13);
  const k=new Stock();
  function section(u,h,z){
    const p=point(curve,s+u,h,z);
    const dx=p[0]-x,dy=p[1]-y;
    return [dx*cos(a)+dy*sin(a),dy*cos(a)-dx*sin(a),z];
  }
  // Alternating mountain and valley folds with the narrow, exposed paper edge on top.
  const cuts=[
    [0,93,0,'#8a1038','#700e2e'],[2,95,5,'#db2544','#b81635'],
    [12,114,25,'#ff8164','#ff4144'],[13.6,115,26,'#ffbea1','#ff8772'],
    [14.5,113,24,'#f53643','#d3133a'],[24,95,4,'#971034','#720e36'],[26,93,0,'#66092f','#52072c']
  ];
  for(let i=1;i<cuts.length;i++){
    const [u,h,z,c,d]=cuts[i-1],[v,H,Z,C,D]=cuts[i];
    const tl=section(u,-h,z),tr=section(v,-H,Z),br=section(v,H,Z),bl=section(u,h,z);
    k.plane([tl,tr,br,bl],[c,C,D,d]);
    k.plane([tl,tr,section(v,-H+3,Z+.2),section(u,-h+3,z+.2)],i<4?'#ffb696':'#ff5756');
    k.plane([bl,br,section(v,H+3,Z-1),section(u,h+3,z-1)],'#721035');
  }
  const m=k.mount(g);
  m.position.set(x,-y,8);
  m.rotation.z=-a;
  m.userData={move:item.id,look:look.id};
  return m;
}
export function bridge(g,curve,items,look,strings=false){
  const n=items.length;
  const folds=items.map((item,i)=>fold(g,curve,155+26*i,item,look));
  const edge=side=>Array.from({length:n+1},(_,i)=>point(curve,155+i*26,97*side,0));
  const shade=shadow(g,[...edge(-1),...edge(1).reverse()],0,33,.88);
  // Unmask the shadow as the accordion unfurls.
  shade.material.onBeforeCompile=shader=>{
    shader.uniforms.end=limit;
    shader.fragmentShader='uniform float end;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a *= 1. - smoothstep(end - .035, end, vMapUv.x);');
  };
  const limit={value:1.1};
  bridgeEye(g,curve,0,true,strings);
  const right=bridgeEye(g,curve,span(n),false,strings);
  return (progress,end)=>{
    let p=0;
    folds.forEach((m,i)=>{
      const q=clamp(progress(i));

      m.visible=q>0;
      if(m.visible){
        const f=ease(q);
        const {x,y,a}=curve(155+26*p+13*f);
        m.position.set(x,-y,8+21*(1-f));
        m.rotation.z=-a;
        m.scale.set(f,.6+.4*f+.07*sin(q*PI),1);
        p+=f;
      }
    });
    const endX=curve(155+26*p).x;
    limit.value=p===n?1.1:.52+(endX-shade.position.x)/shade.geometry.parameters.width;
    shade.visible=p>0;
    right.show(end);
  };
}
