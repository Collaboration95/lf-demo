import * as T from 'three';

export function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
export function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width=w; c.height=h;
  draw(c.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
const fibres = paint(768,768,(ctx,w,h)=>{
  const r=random(229), img=ctx.createImageData(w,h);
  for(let i=0;i<img.data.length;i+=4) {
    img.data[i]=img.data[i+1]=img.data[i+2]=Math.round(128+(r()+r()-1)*115);
    img.data[i+3]=255;
  }
  ctx.putImageData(img,0,0);
  for(let i=0;i<14000;i++) {
    const x=r()*w,y=r()*h,l=r()*12+2,a=r()*Math.PI;
    ctx.strokeStyle=r()<.5?'rgba(255,255,255,.35)':'rgba(0,0,0,.28)';
    ctx.lineWidth=r()*1.45+.25;ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+Math.cos(a)*l*.6+r()*4-2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);ctx.stroke();
  }
});
fibres.colorSpace=T.NoColorSpace;
fibres.wrapS=fibres.wrapT=T.RepeatWrapping;
fibres.anisotropy=2;
const quality={value:1};

// A window casts a sharp line at the foot of a tab and a broad shadow at the tip.
// Estimate blocker distance, then grow the sampling disc by its angular size.
const shadow = T.ShaderChunk.shadowmap_pars_fragment.replace(
  /float depth = textureLod\( shadowMap, shadowCoord.xy, 0.0 \).r;[\s\S]*?#endif/,
  `vec2 uv=shadowCoord.xy;
   float z=shadowCoord.z;
   float angle=6.2831853 * fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   vec2 spoke=vec2(cos(angle),sin(angle));
   mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
   float blocker=0., weight=0.;
   for(int i=0; i<6; i++){
     float gap=z-textureLod(shadowMap,uv+spoke*(float(i)*.0025),0.).r;
     if(gap>.0005){blocker+=gap; weight+=1.;}
     spoke=turn*spoke;
   }
   float dist=blocker/max(1.,weight);
   float radius=clamp(dist*.206,.00055,.024);
   float hits=0.;
   int n=uFine==1 ? 36:9;
   for(int i=0;i<36;i++){
      if(i==n) break;
      float r=radius*sqrt((float(i)+.5)/float(n));
      float depth=textureLod(shadowMap,uv+spoke*r,0.).r;
      hits+=step(z-r*.52,depth);
      spoke=turn*spoke;
   }
   shadow=hits/float(n);`);
const surfaces = new Map();
export function stock(color, map=null, roughness=.87, metalness=0) {
  if (color.isMaterial) return color;
  const key=[color,map?.uuid,roughness,metalness].join(',');
  if(surfaces.has(key)) return surfaces.get(key);
  const mat = new T.MeshStandardMaterial({color,map,roughness,metalness,side:T.DoubleSide});
  mat.shadowSide = T.DoubleSide;
  mat.onBeforeCompile = shader=>{
    shader.uniforms.uPulp={value:fibres};
    shader.uniforms.uFine=quality;
    shader.vertexShader = 'varying vec3 vBoard, vTable;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBoard=position;vTable=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader = 'uniform int uFine; varying vec3 vBoard, vTable;uniform sampler2D uPulp;\n'+shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', shadow)
      .replace('#include <map_fragment>',`#include <map_fragment>
      // Project a window and the shadow of its mullion along the key light.
      // Use the same opening for the wood, curved leaves and raised cutouts.
      vec2 foot=vTable.xz+vTable.y*vec2(.8125,.125);
      float pane=foot.x+.54*foot.y;
      float sunPatch=(1.-smoothstep(1.,12.,pane))*smoothstep(-20.,-13.,pane);
      sunPatch*=.32+.68*smoothstep(.08,1.74,abs(pane+6.8));
      vec2 paperUV=vec2(vBoard.x+vBoard.z*.31,vBoard.y-vBoard.z*.87);
      float pulp=texture2D(uPulp,paperUV*.166).r-.5;
      float grain=texture2D(uPulp,paperUV*.045).r-.5;
      diffuseColor.rgb *= 1.+pulp*.52+grain*.15;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      // Leave room for the fibre in white paper under the brightest pane.
      float headroom=1.-.91*smoothstep(.26,.81,dot(diffuseColor.rgb,vec3(.24,.66,.10)));
      sunPatch*=headroom;
      reflectedLight.directDiffuse*=1.+vec3(.43,.36,.25)*sunPatch;
      reflectedLight.indirectDiffuse*=1.+vec3(.12,.105,.085)*sunPatch;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal=normalize(normal+vec3(dFdx(pulp),dFdy(pulp),0.)*.23);`);
  };
  if(map?.image?.src?.includes("wood.jpg")){
    mat.emissiveMap=map;mat.emissive.set(0xfff0da);mat.emissiveIntensity=1.1;
    const compile=mat.onBeforeCompile;
    mat.onBeforeCompile=shader=>{
      compile(shader);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        totalEmissiveRadiance *= (.74+3.47*sunPatch);
        totalEmissiveRadiance += vec3(.117,.085,.047)*sunPatch;`);
    };
  }
  surfaces.set(key,mat);
  return mat;
}

export function studio() {
  const renderer=new T.WebGLRenderer({alpha:false,antialias:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.BasicShadowMap;
  document.body.append(renderer.domElement);
  const scene=new T.Scene();
  scene.background=new T.Color(0x22100b);
  const camera=new T.PerspectiveCamera(23,16/9,12,62);
  scene.add(new T.HemisphereLight(0xfffaff,0xbbdbde,1.03));
  const sun=new T.DirectionalLight(0xffeed7,2.95);
  sun.position.set(-13,16,-2);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:38});
  sun.shadow.normalBias=.012;
  sun.shadow.bias=-.00031;
  scene.add(sun);
  const rim=new T.DirectionalLight(0xd8f6ff,.78);
  rim.position.set(3,6,9);
  scene.add(rim);

  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:4});
  target.texture.colorSpace=T.SRGBColorSpace;
  const quad = new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const screen=new T.Vector2(), focus={value:32};
  const material = new T.ShaderMaterial({
    uniforms:{screen:{value:screen},colorMap:{value:target.texture},depthMap:{value:target.depthTexture},uFine:quality,focus},
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    uniform vec2 screen;
    uniform sampler2D colorMap,depthMap;
    uniform int uFine;
    uniform float focus;
    varying vec2 vUv;
    float depth(vec2 p){return (12.*62.)/(62.-50.*texture2D(depthMap,p).r);}
    float hash(vec2 p){return fract(52.982 * fract(dot(p,vec2(.06711,.005837))));}
    void main(){
      vec2 uv=vUv;
      float z=depth(uv);
      float a=hash(gl_FragCoord.xy)*6.28318;
      vec2 dir=vec2(cos(a),sin(a));
      mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
      vec3 c=texture2D(colorMap,uv).rgb;
      float ao=0.;
      int n=uFine==1 ? 16 : 5;
      for (int i=0;i<16;i++){
        if(i==n) break;
        float t=(float(i)+.5)/float(n);
        float len=.024+.48*t*t;
        vec2 off=dir*len*screen.y/screen/13.;
        vec2 dz=z-vec2(depth(uv-off),depth(uv+off));
        vec2 horizon=dz/sqrt(vec2(len*len)+dz*dz);
        float occ=max(0.,horizon.x+horizon.y-.035);
        ao+=occ*(1.-smoothstep(.45,2.2,max(dz.x,dz.y)));
        dir=turn*dir;
      }
      float blur=smoothstep(3.75,6.55,abs(z-focus)) * 4.5;
      if(blur>.25 && uFine==1){
        float count=1.;
        for(int i=1;i<=12;i++){
          vec2 p=uv+dir*blur*sqrt(float(i)/12.)*screen.y/screen/1080.;
          float w=step(abs(depth(p)-z),1.);
          c+=texture2D(colorMap,p).rgb*w;
          count+=w; dir=turn*dir;
        }
        c/=count;
      }
      c*=exp(-ao/float(n)*1.65);
      vec2 d=uv-.5;
      c*=1.14-.52*dot(d,d)-.085*d.x+.055*d.y;
      c*=1.+(hash(gl_FragCoord.yx)-.5)*.037;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  });
  quad.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  let movingRatio=1;
  function show(settled,open) {
    quality.value=settled?1:0;
    const aspect=innerWidth/innerHeight;
    const ratio=Math.min(settled?Math.max(1.45,devicePixelRatio):devicePixelRatio,settled?2:movingRatio,Math.sqrt((settled?6200000:2400000)/(innerWidth*innerHeight)));
    const w=Math.round(innerWidth*ratio), h=Math.round(innerHeight*ratio);
    if(w!==screen.x || h!==screen.y) {
      renderer.setSize(w,h,false);
      target.setSize(w,h); screen.set(w,h);
    }
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    const dist=(37.05+4*(1-open))*Math.max(1,(16/9)/aspect);
    const angle=T.MathUtils.degToRad(48.5+14*(1-open));
    const up=.15+2*(1-open);
    camera.position.set(0,dist*Math.sin(angle)+up,dist*Math.cos(angle));
    camera.lookAt(0,up,-.16);
    focus.value=dist-1.45+3.3*(1-open);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(quad,ortho);
  }
  // Press the closed mechanisms onto both sides of the turning leaf.
  // Orthographic projection keeps each cut aligned to its real hinge.
  const press=new T.Scene();
  press.add(new T.HemisphereLight(0xfffaff,0xbbdbde,1.16));
  const key=new T.DirectionalLight(0xffeed7,2.88);
  key.position.copy(sun.position);press.add(key);
  const top=new T.OrthographicCamera(-10,10,6.625,-6.625,.1,34);
  top.position.set(0,18,0);top.up.set(0,0,-1);top.lookAt(0,0,0);
  function imprint(root,target=new T.WebGLRenderTarget(1800,1192)){
    target.texture.colorSpace=T.SRGBColorSpace;
    const parent=root.parent;
    press.add(root);root.visible=true;
    renderer.setClearColor(0x000000,0);
    renderer.setRenderTarget(target);
    renderer.render(press,top);
    renderer.setRenderTarget(null);
    root.visible=false;parent.add(root);
    return target;
  }
  function prime(leaf){
    renderer.setRenderTarget(target);
    const ready=renderer.compileAsync(leaf,camera,scene);
    renderer.setRenderTarget(null);
    return ready;
  }
  return {scene,show,imprint,prime,adapt(ms){if(ms>22) movingRatio=Math.max(.67,movingRatio-.045)}};
}
