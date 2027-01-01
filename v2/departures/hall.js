import {Reflector} from 'three/addons/objects/Reflector.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {board,ease} from './machine.js';
import {strip} from './cabinet.js';
import {random,surface} from './stock.js';

function night(){
  const rng=random(1004);
  const g=surface(2048,1152);
  strip(g,0,0,2048,1152,['#030a12','#0d2234','#294257','#56636a','#263037','#161817']);
  for(let i=0;i<190;i++){
    g.fillStyle=rng()>.3?'#19242a':'#131e26';
    const x=rng()*2048;
    g.fillRect(x,842-rng()*64,16+rng()*130,109);
  }
  for(let i=0;i<650;i++){
    const x=rng()*2048,y=803+rng()*125,r=1.1+Math.pow(rng(),4)*8;
    const color=['#ffeabf','#fead4f','#ec883a','#ffe0a0','#e8f9ff','#73d2ff'][Math.floor(rng()*6)];
    g.shadowBlur=r*4;g.shadowColor=color;
    g.fillStyle=color;g.globalAlpha=rng()*.86+.13;
    g.beginPath();g.arc(x,y,r,0,7);g.fill();
    g.globalAlpha*=.29;
    g.fillRect(x-r,940,2*r,210*rng());
  }
  g.shadowBlur=0;g.globalAlpha=1;
  for(let i=0;i<13;i++){
    const x=i*184-110;
    strip(g,x,0,21,1152,['#101718','#313b3c','#0d1419','#13191b'],false);
    g.fillStyle='#d7f6ff10';g.fillRect(x+22,0,3,1152);
    g.fillStyle='#090d1350';g.fillRect(x+22,0,162,1152);
  }
  for(const y of [262,579,965,1021,1096]){
    strip(g,0,y,2048,11,['#414a46','#101a1d','#000407']);
  }
  const soft=surface(2048,1152);
  soft.filter='blur(3.3px)';soft.drawImage(g.canvas,0,0);
  const tex=new T.CanvasTexture(soft.canvas);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
let horizon;
export function hang(scene){
  scene.userData.suspended=true;
  scene.background=horizon??=night();
  const hardware=new T.MeshStandardMaterial({color:0x4a4641,roughness:.36,metalness:.87,envMapIntensity:.44});
  const rafters=new T.MeshStandardMaterial({color:0x151921,roughness:.53,metalness:.82,envMapIntensity:.13});
  const paint=new T.MeshStandardMaterial({color:0x070a0f,roughness:.66,metalness:.51,envMapIntensity:.09});
  const bright=new T.MeshBasicMaterial({color:0xfff3c9});
  for(const stock of [hardware,rafters,paint,bright]){
    stock.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float distanceInHall=gl_FragCoord.z / gl_FragCoord.w;
        float haze=smoothstep(3200.,7500.,distanceInHall);
        outgoingLight=mix(outgoingLight,vec3(.019,.036,.058),.54*haze);
        outgoingLight*=.77-.41*haze;
        #include <opaque_fragment>`);
    };
  }
  const parts=new Map();
  const glow=surface(256,128);
  glow.filter='blur(17px)';glow.fillStyle='#fcba64c2';glow.fillRect(51,48,154,32);
  const glowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(glow.canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const closeGlow=surface(256,128);
  closeGlow.filter='blur(4px)';closeGlow.fillStyle='#ffcc82f3';closeGlow.fillRect(54,56,148,16);
  const closeMat=glowMat.clone();closeMat.map=new T.CanvasTexture(closeGlow.canvas);
  function part(g,m,x,y,z,r=0){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.rotateZ(r).translate(x,y,z).toNonIndexed());
  }
  const beam=(m,x,y,z,w,h,d,r)=>part(new T.BoxGeometry(w,h,d),m,x,y,z,r);
  function rod(m,x,y,z,r,h){part(new T.CylinderGeometry(r,r,h,14),m,x,y,z)}
  for(const side of [-1,1]){
    const x=side*697;
    rod(hardware,x,834,-131,31,652);
    rod(rafters,x,608,-131,48,78);
    rod(paint,x,645,-131,52,15);
    rod(hardware,x,583,-131,61,21);
    for(let j=0;j<5;j++)rod(paint,x,661+j*8,-131,33,3);
    beam(paint,side*977,0,-114,55,1158,214);
    beam(hardware,side*982,0,-206,48,1150,18);
    for(let y=-470;y<500;y+=58){
      beam(rafters,side*1006,y,-108,11,22,159);
      beam(hardware,side*1011,y+10,-108,6,3,157);
    }
    for(let i=0;i<3;i++){
      const u=side*(1450+350*i),z=-1180-i*1250;
      beam(rafters,u,137,z,95,2950,135);
      beam(paint,u+side*36,41,z,52,2500,180);
      beam(rafters,u-side*244,343,z,45,5600,62,-side*.57);
      beam(hardware,u-side*90,370,z,9,5600,9,-side*.36);
    }
  }
  beam(paint,0,0,-118,1990,1140,217);
  for(const y of [-559,559]){
    beam(rafters,0,y,-126,2008,34,241);
    beam(hardware,0,y,-215,2014,41,11);
  }
  // The dark underside, fluorescent tubes and long truss of the concourse.
  for(let i=0;i<6;i++){
    const z=-730-650*i;
    beam(paint,0,1231,z,14100,115,658);
    beam(rafters,0,1027,z,14100,205,93);
    beam(hardware,0,930,z,14100,36,182);
    for(let j=-8;j<9;j++){
      const x=j*745+(i%2)*147;
      beam(paint,x,910,z,548,47,152);
      beam(bright,x,880,z,478,14,96);
      if(i<3)for(const [mat,h] of [[glowMat,530],[closeMat,229]]){
        const glowPanel=new T.Mesh(new T.PlaneGeometry(852,h),mat);
        glowPanel.position.set(x,856,z+85);scene.add(glowPanel);
      }
      beam(rafters,x+365,774,z,28,392,39,j%2?.51:-.51);
    }
    beam(paint,0,609,z,14100,45,44);
  }
  for(const [mat,geos] of parts)scene.add(new T.Mesh(mergeGeometries(geos),mat));
  const ambient=new T.DirectionalLight(0xffc778,1);
  ambient.position.set(0,-3,-2);scene.add(ambient);
}

export function day(ctx){
  const {scene,type,label,g,band,view,finish}=board(ctx,2620,1.5);
  hang(scene);
  label('FIVE HACKATHON LOGS, REPLAYED LATER IN LANGFUSE.',98,70,1724,59);
  band(168,93);
  label('RUNS WITH MOVES',99,193,376,44);
  label('PICKED BY',540,193,310,44);
  label('MOST MOVES BETWEEN PICTURES',914,193,892,44);
  for(const x of [503,879])strip(g,x,177,4,856,['#131310','#6b695d'],false);
  const runs=ctx.data.runs.filter(r=>r.moves>0);
  const max=Math.max(...runs.map(r=>r.worst));
  runs.forEach((r,i)=>{
    const y=332+i*107,at=i*84;
    type(112,y,345,86,r.from,false,at);
    type(541,y,302,86,r.pilot.toUpperCase().padEnd(6),false,at+58);
    const peak=r.worst===max;
    type(918,y,138,86,String(r.worst).padStart(2),peak,peak?990:at+142);
    // A leaf for every move in the longest gap, all runs on one scale.
    const marks=(peak?'#':'|').repeat(r.worst).padEnd(max);
    type(1090,y,710,60,marks,false,at+166,.96,peak?22:10);
  });
  return finish(1640,t=>{
    const p=1-ease(t/1420);
    view(254-715*p,-362+302*p,3300-790*p,28,1,.006);
  });
}

// Polished tile below the clocks. In the reflected camera, rough stone smears
// the bright faces vertically and the grout interrupts them at floor level.
export function concourse(scene){
  hang(scene);
  scene.scale.x=1.43;
  const mirror=new Reflector(new T.PlaneGeometry(15500,15500),{
    textureWidth:768,textureHeight:432,multisample:0
  });
  mirror.rotation.x=-Math.PI/2;
  mirror.position.y=-605;
  mirror.material.vertexShader=`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec2 tile;
    void main(){
      tile=position.xy;
      vUv=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  mirror.material.fragmentShader=`
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec2 tile;
    float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    void main(){
      vec2 uv=vUv.xy/vUv.w;
      float noise=grain(gl_FragCoord.xy);
      float spread=.004+.029*smoothstep(0.,2200.,abs(tile.y));
      vec3 reflected=vec3(0.);
      for(int i=-5;i<=5;i++){
        vec2 offset=vec2((noise-.5)*.21,(float(i)+noise-.5)*.28);
        reflected+=texture2D(tDiffuse,uv+spread*offset).rgb;
      }
      vec2 d=abs(fract(tile*vec2(1.43,1.)/580.+vec2(.0,.2))-.5);
      vec2 edge=(.5-d)/max(fwidth(d),vec2(.0001));
      float seam=smoothstep(.05,1.35,min(edge.x,edge.y));
      float shade=smoothstep(.0,245.,length(max(vec2(0.),abs(tile)-vec2(975.,10.))));
      vec3 floorColor=mix(vec3(.041,.054,.066),vec3(.07,.084,.095),noise);
      floorColor+=reflected*(.049-.022*smoothstep(110.,1550.,-tile.y));
      gl_FragColor=vec4(floorColor*(.22+.78*shade)*(.44+.56*seam),1.);
    }`;
  scene.add(mirror);
  const footing=new T.Mesh(new T.BoxGeometry(1980,49,222),new T.MeshStandardMaterial({color:0x181717,roughness:.32,metalness:.78}));
  footing.position.set(0,-582,-112);scene.add(footing);
}
