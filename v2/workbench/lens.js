import * as T from 'three';
import {texture} from './objects.js';

// A defocused tree line beyond the mullions. Blur the entire silhouette
// together so distant patches of daylight merge naturally.
export function windows(){
  return texture(1280,720,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#b6d5e4');sky.addColorStop(.48,'#fffbe7');sky.addColorStop(1,'#e3dec4');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    const pane=document.createElement('canvas');
    pane.width=w+200;pane.height=h+200;
    const g=pane.getContext('2d');
    g.translate(100,100);
    let seed=41;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<3;i++){
      g.fillStyle=['#97ae9b','#6f927a','#435f52'][i];
      g.beginPath();g.moveTo(-100,h+100);
      for(let x=-100;x<=w+120;x+=16){
        const y=295+140*i+125*Math.sin(x*.008-1.6+i*.6)+59*Math.cos(x*.022+i)+rand()*100;
        g.lineTo(x,y);
      }
      g.lineTo(w+120,h+100);g.fill();
    }
    c.filter='blur(46px)';c.globalAlpha=.68;c.drawImage(pane,-100,-100);
    c.globalAlpha=1;
    c.filter='blur(29px)';
    c.fillStyle='#fffff2b0';c.fillRect(710,-100,282,h+200);
    c.fillStyle='#e7eff0ac';c.fillRect(36,-100,336,h+200);
    c.filter='blur(19px)';
    for(const x of [124,490,1092]){
      c.fillStyle='#4b514fd9';c.fillRect(x,-100,52,h+200);
      c.fillStyle='#fffde9';c.fillRect(x-29,-100,37,h+200);
    }
    c.fillStyle='#fffce4c2';c.fillRect(-90,474,w+180,40);
  });
}

// Split the near and far subjects before filtering. A constant disc kernel
// on the back plate never sees fragments from the rubber pads or the wrist.
export function lens(renderer,camera) {
  const back=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
  const uniforms={image:{value:back.texture},radius:{value:1},desk:{value:4}};
  const flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D image;
      uniform float radius,desk;
      void main(){
        float r=mix(radius,desk,smoothstep(.58,.81,1.-coord.y));
        vec2 delta=vec2(1./1920.,1./1080.)*r;
        vec3 color=texture2D(image,coord).rgb;
        vec2 ray=vec2(1.,0.);
        for(int i=0;i<32;i++){
          ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
          color+=texture2D(image,coord+delta*ray*sqrt((float(i)+1.)/32.)).rgb;
        }
        gl_FragColor=vec4(color/33.*(1.13-.62*dot(coord-.5,coord-.5)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  return {
    resize(){const s=renderer.getDrawingBufferSize(new T.Vector2());back.setSize(s.x,s.y)},
    render(scene,arm,radius,desk=5){
      uniforms.radius.value=radius;uniforms.desk.value=desk;
      const bg=scene.background;
      // Layer 1 only filters the camera. The light still casts the arm's shadow.
      arm.traverse(o=>{
        o.layers.set(1);
        // At macro scale the shadow map's sampling pattern is visible
        // on the shell itself. Keep the cast shadow on the bench.
        if(o.isMesh)o.receiveShadow=false;
      });
      camera.layers.set(0);
      renderer.setRenderTarget(back);renderer.render(scene,camera);
      renderer.setRenderTarget(null);renderer.render(pass,flat);
      renderer.autoClear=false;
      scene.background=null;
      camera.layers.set(1);renderer.render(scene,camera);
      scene.background=bg;
      renderer.autoClear=true;camera.layers.set(0);
      arm.traverse(o=>{o.layers.set(0);if(o.isMesh)o.receiveShadow=true});
    }
  };
}
