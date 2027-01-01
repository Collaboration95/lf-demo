import * as T from 'three';
import {put,wire,block,texture,finish,box,contact} from './objects.js';
import {terminal,type,tape,green,cream,navy} from './lettering.js';

// Looking from in front of the base, left to right in the overhead is +Z.
// The pairs run along X, then Z. The last placement spans the middle.
export function stack(root,wood){
  const yellow=0xffc200,red=0xd51333,blue=0x119ae0,orange=0xf26014,mint=0x00a271;
  const levels=[
    [[yellow,0,-.021,.017],[red,-.001,.022,-.018]],
    [[blue,.021,0,1.56],[red,-.021,.001,1.585]],
    [[blue,.001,-.022,.012],[mint,.002,.021,.024]],
    [[yellow,.021,-.002,1.578],[orange,-.021,0,1.547]],
    [[blue,-.001,-.022,-.014],[yellow,.002,.022,.003]],
    [[mint,.001,.001,1.541]]
  ];
  const pile=put(root,new T.Group(),-.211,0,.012);
  pile.rotation.y=.038;
  for(const [n,pair] of levels.entries()){
    for(const [color,x,z,a] of pair){
      const brick=block(pile,wood,color,true,pile.children.length);
      if(n)brick.children[1].visible=false;
      brick.position.set(x,n*.014+.0001,z);brick.rotation.y=a;
    }
  }
  // Local contact shading depends on the actual neighbours in the pile.
  // Use each block’s oriented box to attenuate light under overhangs.
  pile.updateWorldMatrix(true,false);
  const toPile=pile.matrixWorld.clone().invert();
  for(const piece of pile.children){
    const others=pile.children.filter(b=>b!==piece);
    const neighbours=others.map(b=>new T.Vector4(...b.position.toArray(),b.rotation.y));
    const material=piece.children[0].material;
    const paint=material.onBeforeCompile;
    material.onBeforeCompile=s=>{
      paint(s);
      s.uniforms.neighbours={value:neighbours};
      s.uniforms.toPile={value:toPile};
      const definitions='varying vec3 pilePos;\n';
      s.vertexShader=definitions+'uniform mat4 toPile;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        pilePos=(toPile*modelMatrix*vec4(position,1.)).xyz;
      `);
      s.fragmentShader=definitions+'uniform vec4 neighbours['+neighbours.length+'];\n'+
        s.fragmentShader.replace('#include <opaque_fragment>',`
          float relativeHeight=pilePos.y-.007;
          float occlusion=0.;
          for(int i=0;i<${neighbours.length};i++){
            vec4 other=neighbours[i];
            float ca=cos(other.w),sa=sin(other.w);
            vec2 dxz=mat2(ca,sa,-sa,ca)*(pilePos.xz-other.xz);
            vec3 q=abs(vec3(dxz.x,relativeHeight-other.y,dxz.y))-vec3(.035,.007,.0115);
            float distanceToWood=length(max(q,vec3(0.)));
            float contribution=.54*exp(-distanceToWood*290.)+.34*exp(-distanceToWood*98.);
            occlusion+=contribution*mix(.75,1.,step(relativeHeight,other.y));
          }
          outgoingLight*=exp(-occlusion);
          #include <opaque_fragment>
        `);
    };
  }
  const line=finish(0x231f22,.65);
  const corner=[[-.29,-.143],[-.12,-.139],[-.123,.149],[-.29,.15]];
  corner.forEach(([x,z],i)=>{
    const [a,b]=corner[(i+1)%4];
    wire(root,line,.00089,[[x,.00012,z],[(x+a)*.5+.00074,.00012,(z+b)*.5-.00069],[a,.00012,b]]);
  });
  const hub=put(root,new T.Group(),-.033,0,-.165);hub.rotation.y=-.96;
  box(hub,finish(0x777a7e,.46,.73),.086,.012,.027,.002,0,.006,0);
  contact(hub,.085,.026,0,.00018,0);
  wire(hub,line,.0022,[[.043,.006,0],[.052,.006,.001],[.08,.0025,-.026],[.111,.0024,-.051],[.17,.0026,-.019],[.21,.0024,.106]]);
  return pile;
}
export function tower({world,props,story,sun}){
  const root=put(world,new T.Group());
  stack(root,props.wood);
  const finalRun=story.runs.find(r=>r.id===story.final.items.at(-1).id.split('/')[0]);
  const {computer,screen,lid}=props.notebook;
  const title='I let the model pick each move.';
  const map=texture(2048,1250,(c,w,h)=>{
    terminal(c,w,h);
    type(c,'I let the model',89,250,202,720,cream);
    type(c,'pick each move.',89,465,202,720,cream);
    type(c,finalRun.worst+' move → new picture',91,730,129,630,green,'Mono');
    type(c,'I recalibrated the arm',91,937,149,610,cream);
    type(c,'and wrote a new brief.',91,1094,149,610,cream);
  });
  const eye=new T.PerspectiveCamera(26,16/9,.02,3);
  const result=finalRun.blocks_placed+' blocks on '+finalRun.outcome.split(' on ')[1];
  tape(root,-.283,.00094,-.089,.116,.066,-.853,(c,w,h)=>{
    c.scale(1,3);type(c,result,w/2,h*.166,181,710,navy,'Geist','center',w*.92);
  });
  return {
    root,camera:eye,title,
    enter(){
      computer.visible=true;props.leads.visible=false;
      computer.position.set(-.111,0,-.33);computer.rotation.y=-.87;
      computer.scale.setScalar(.62);lid.rotation.x=-.24;
      screen.material.map=map;
      props.pen.visible=true;props.pen.position.set(-.388,.009,.141);
      props.pen.rotation.y=-.28;
      sun.color.setHex(0xffe6c5);sun.position.set(.3,.54,.012);
    },
    frame(t){
      const drift=(1-t)**3;
      eye.position.set(-.495-.032*drift,.087+.106*drift,.185-.076*drift);
      eye.lookAt(-.244,.050,-.036);
    }
  };
}
