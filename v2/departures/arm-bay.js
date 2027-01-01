import * as T from 'three';


import {surface,random} from './stock.js';

function perforatedSteel(){
  const g=surface(1536,768);
  const rng=random(5);
  g.fillStyle='#34342f';g.fillRect(0,0,1536,768);
  for(let y=0;y<768;y+=12)for(let x=y%24?6:0;x<1536;x+=12){
    g.fillStyle='#555043';g.beginPath();g.arc(x,y+1,3.1,0,7);g.fill();
    g.fillStyle='#0f0e0b';g.beginPath();g.arc(x,y,3.1,0,7);g.fill();
  }
  for(let y=0;y<768;y++){
    g.fillStyle='rgba(0,0,0,'+rng()*.15+')';g.fillRect(0,y,1024,1);
  }
  const tex=new T.CanvasTexture(g.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
function tableStock(){
  const g=surface(1536,1536),rng=random(312);
  g.fillStyle='#393936';g.fillRect(0,0,1536,1536);
  for(let i=0;i<5600;i++){
    g.fillStyle=rng()>.5?'#15141055':'#6a625d55';
    g.fillRect(rng()*1780-240,rng()*1536,rng()*410,.8);
  }
  for(let k=0;k<1536;k+=128){
    g.fillStyle='#141414';g.fillRect(0,k,1536,2.5);g.fillRect(k,0,2.5,1536);
    g.fillStyle='#8c887e';g.fillRect(0,k+3,1536,1.6);g.fillRect(k+3,0,1.6,1536);
  }
  const tex=new T.CanvasTexture(g.canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
function shadow(){
  const g=surface(256,256);
  const fade=g.createRadialGradient(128,128,0,128,128,126);
  fade.addColorStop(0,'#000e');fade.addColorStop(.36,'#000a');fade.addColorStop(1,'#0000');
  g.fillStyle=fade;g.fillRect(0,0,256,256);
  return new T.CanvasTexture(g.canvas);
}
export async function armBay({renderer,arm},scene,bay){
  const room=new T.Scene();
  room.add(arm.group);
  room.environment=scene.environment;
  room.environmentIntensity=.19;
  scene.environmentIntensity=.81;
  const sun=new T.DirectionalLight(0xfff8e9,3.2);
  sun.position.set(-.48,.65,.49);
  sun.target.position.set(-.17,0,.07);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{top:.4,bottom:-.37,left:-.4,right:.4,near:.01,far:2});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-.00035;
  sun.shadow.normalBias=.00068;
  sun.shadow.radius=2.8;
  const rim=new T.DirectionalLight(0xffdc96,4.1);
  rim.position.set(.12,.32,-.44);
  room.add(sun,sun.target,rim,new T.HemisphereLight(0xfff4da,0xc4bba9,.18));
  const floor=new T.Mesh(new T.PlaneGeometry(1.2,1.2),new T.MeshStandardMaterial({map:tableStock(),color:0x918e87,metalness:.07,roughness:.86}));
  floor.rotation.x=-Math.PI/2;floor.position.x=-.1;
  floor.receiveShadow=true;
  room.add(floor);
  const ao=new T.Mesh(new T.PlaneGeometry(.22,.17),new T.MeshBasicMaterial({map:shadow(),transparent:true,depthWrite:false}));
  ao.rotation.x=-Math.PI/2;
  ao.position.y=.0005;room.add(ao);
  const baseContact=ao.clone();
  baseContact.scale.set(.78,.88,1);baseContact.position.x=-.02;
  room.add(baseContact);
  const shadows=[arm.links.gripper_frame_link,arm.links.wrist_link,arm.links.lower_arm_link].map(node=>{
    const patch=ao.clone();
    patch.material=ao.material.clone();
    room.add(patch);
    const p=new T.Vector3();
    return ()=>{
      node.getWorldPosition(p);
      const spread=.54+3.3*p.y;
      patch.position.set(p.x,.0003,p.z);
      patch.material.opacity=.99/(1+10*p.y);
      patch.scale.set(spread,spread,1);
    };
  });
  const back=new T.Mesh(new T.PlaneGeometry(1.04,.52),new T.MeshStandardMaterial({map:perforatedSteel(),metalness:.5,roughness:.69}));
  back.position.set(-.21,.245,-.13);
  back.receiveShadow=true;room.add(back);
  // Recessed lip and worklight. The cabinet lamp grazes both rear wall and arm.
  const lamp=new T.PointLight(0xffdfa6,.46,.58,2);
  lamp.position.set(-.31,.33,-.015);
  room.add(lamp);
  const trim=new T.Mesh(new T.BoxGeometry(1.05,.012,.023),new T.MeshStandardMaterial({color:0x58544e,roughness:.47,metalness:.64}));
  trim.position.set(-.18,.006,-.123);room.add(trim);
  const seam=new T.Mesh(new T.PlaneGeometry(1.03,.055),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.2,depthWrite:false}));
  seam.rotation.x=-Math.PI/2;seam.position.set(-.18,.0003,-.09);
  room.add(seam);
  const target=new T.WebGLRenderTarget(bay.w*2,bay.h*2,{samples:4,type:T.HalfFloatType});
  const w=.62,h=w*bay.h/bay.w;
  const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.02,3);
  const center=new T.Vector3(-.16,.149,.062);
  cam.position.copy(center).add(new T.Vector3(-.575,.148,1.1));cam.lookAt(center);
  const glass=new T.Mesh(new T.PlaneGeometry(bay.w,bay.h),new T.ShaderMaterial({
    uniforms:{interior:{value:target.texture}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D interior;
      varying vec2 st;
      void main(){
        vec2 rim=min(st,1.-st);
        float edge=min(rim.x*1.95,rim.y);
        float thin=st.x+.25*(1.-st.y);
        float reflectance=exp(-abs(thin-.29)*11.);
        vec3 c=texture2D(interior,st).rgb;
        c*=1.01;
        c=pow(c/(c+.78),vec3(1.13));
        c+=vec3(.036,.031,.025)*exp(-abs(st.y-.985)*17.);
        float streak=thin-.35;
        float light=smoothstep(.04,.05,streak)*(1.-smoothstep(.17,.2,streak));
        c+=vec3(.019,.018,.017)*light*st.y*st.y;
        c+=vec3(.015,.015,.016)*(1.-smoothstep(.004,.009,abs(streak)))*st.y;
        c*=.64+.36*smoothstep(.02,.14,edge);
        c+=vec3(.95,.95,1.)*(.0008+.009*reflectance);
        c*=.19+.81*smoothstep(0.,.045,edge);
        c*=1.-.48*length(st-.5);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  glass.position.set(bay.x+bay.w*.5-960,540-bay.y-bay.h*.5,2);scene.add(glass);
  const joints=Array(5);
  return (from,to,p)=>{
    for(let i=0;i<5;i++)joints[i]=T.MathUtils.lerp(from.joints[i],to.joints[i],p);
    arm.pose(joints,T.MathUtils.lerp(from.jaw,to.jaw,p));
    shadows.forEach(update=>update());
    renderer.setRenderTarget(target);
    renderer.render(room,cam);
    renderer.setRenderTarget(null);
  };
}
