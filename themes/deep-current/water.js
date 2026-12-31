// Light pass only. The field never samples the data layer.
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform float t, clearWater, shade;
uniform sampler2D grain;

float n(vec2 q){return texture(grain,q/256.).x;}
float noise(vec2 p){
  vec2 f=fract(p);
  return n(floor(p)+.5+f*f*(3.-2.*f));
}
const mat2 spin=mat2(.8,-.6,.6,.8);
float ripples(vec2 p, float time){
  float a=noise(p+time*.18);
  p=spin*p*2.;
  a+=.54*noise(p-time*.26);
  p=spin*p*2.2;
  a+=.30*noise(p+time*.44);
  p=spin*p*2.1;
  a+=.18*noise(p-time*.61);
  return a*.50;
}
// Two crossing trains of waves. Their slope focuses incident light
// into folds where the projected surface mapping turns back on itself.
float caustic(vec2 p,float time) {
  p+=vec2(sin(p.y*1.4+time*.5),cos(p.x*1.3-time*.45))*.26;
  vec2 q=p+.33*vec2(sin(2.3*p.y-time)+cos(p.x*1.5+time*.7),
                     cos(p.x*2.8+time*.6)+sin(p.y*1.9-time*.65));
  q+=.17*vec2(sin(p.x*4.+p.y*2.-time*.8),cos(p.y*3.-p.x*2.+time*.7));
  vec2 a=dFdx(q),b=dFdy(q);
  float area=abs(a.x*b.y-a.y*b.x)/max(1.e-9,length(dFdx(p))*length(dFdy(p)));
  return min(1.5,.124/(area+.052));
}
void main(){
  vec2 u=vec2(uv.x,1.-uv.y);
  float x=u.x,y=u.y;
  float s=t*.34;
  float source=.23+.05*clearWater;
  float d=(x-source)/(1.+y*1.44);
  float halo=exp(-d*d*21.-2.7*y);
  float shadow=smoothstep(.28,.61,x)*(1.-smoothstep(.38,.78,y));
  float beam=(x-source-.22*y)/(.47+.57*y);
  float cloud=ripples(vec2(beam*2.4,y*.86),s);
  float w=beam+.016*(cloud-.5);
  float rays=noise(vec2(w*15.,s*.22+7.))*.6+
             noise(vec2(w*36.,s*.17))*.28+noise(vec2(w*92.,s*.3))*.12;
  float light=exp(-w*w*2.1-1.94*y)*(.19+.95*cloud+1.8*(rays-.42));
  vec3 blue=mix(vec3(.006,.036,.126),vec3(.0,.225,.55),
                exp(-pow(abs(x-.48)*1.65,2.)-1.3*y));
  blue+=vec3(.0,.095,.16)*cloud;
  blue+=vec3(.005,.23,.17)*halo;
  blue+=vec3(.047,.38,.39)*light;
  blue+=vec3(.015,.135,.06)*clearWater*light;
  blue+=vec3(.0,.063,.116)*noise(vec2(w*5.,y*2.)+s*.07);
  // Foreshortened ceiling, refracted sun and bright folds near the surface.
  vec2 p=vec2((x-source)*8.,1.7)/(y+.28);
  p.y+=s*.22;
  float h=ripples(p,s);
  float skin=1.-smoothstep(-.08,.24,y+.12*(h-.5));
  float spark=caustic(p+2.4*h,s);
  float rim=pow(smoothstep(.37,.81,h),2.);
  blue+=skin*vec3(.57,.64,.49)*(.16+.9*halo)*(rim*1.5+spark*.39);
  blue+=vec3(.32,.26,.17)*pow(halo,5.)*(.56+h);
  // Lower pool, with a much softer and larger caustic pattern.
  vec2 pool=vec2((x-.4)*11.,y*7.);
  pool+=spin*vec2(cloud,ripples(pool*.48+7.,s))*1.4;
  float bounce=caustic(pool,s*.79);
  blue+=vec3(.0,.17,.24)*(bounce*.41+.5*cloud)*smoothstep(.41,1.,y);
  blue+=clearWater*vec3(.0,.145,.09)*smoothstep(.35,1.1,y)*(.3+cloud);
  blue*=1.-shadow*.54;
  blue*=1.-shade*(.37+.23*(1.-smoothstep(.04,.21,y)));
  blue+=(n(gl_FragCoord.xy)-.5)*.019;
  pixel=vec4(blue,1.);
}`;

export function createSea(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
  if(!gl) return ()=>{};
  const pr=gl.createProgram();
  function attach(type,src){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(pr,shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`);
  attach(gl.FRAGMENT_SHADER,fragment);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  let seed=728;
  const bytes=Uint8Array.from({length:65536},()=> (seed=Math.imul(seed,1664525)+1013904223|0)>>>24);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,bytes);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const loc=x=>gl.getUniformLocation(pr,x);
  const time=loc('t'),clear=loc('clearWater'),shade=loc('shade');
  return (seconds,scene)=>{
    const width=Math.max(480,Math.min(1600,Math.ceil(canvas.getBoundingClientRect().width)));
    if(canvas.width!==width){
      canvas.width=width;canvas.height=Math.round(width*9/16);
      gl.viewport(0,0,width,canvas.height);
    }
    gl.uniform1f(time,seconds);
    gl.uniform1f(clear,+(scene==='one'));
    gl.uniform1f(shade,+(scene==='cockpit'||scene==='how'));
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
