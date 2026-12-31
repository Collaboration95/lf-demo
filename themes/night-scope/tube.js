// Full-screen CRT. The source is unlit phosphor excitation, never typography.
const fragment = `#version 300 es
precision highp float;
uniform sampler2D source;
uniform float cool;
uniform vec2 viewport;
out vec4 pixel;
const vec2 size = vec2(1920.,1080.);
float sq(float x){ return x*x; }
float rect(vec2 p,vec2 r,float radius){
  vec2 q=abs(p)-r+radius;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
}
float noise(vec2 p){
  vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
vec3 halo(vec2 p,float level){
  vec2 d=vec2(.67,.31)*exp2(level)/size;
  return .25*(textureLod(source,p+d,level).rgb+textureLod(source,p-d,level).rgb+
    textureLod(source,p+vec2(d.y,-d.x),level).rgb+textureLod(source,p-vec2(d.y,-d.x),level).rgb);
}
float hair(float p,float w){ return 1.-smoothstep(0.,w,abs(p)); }
float pane(vec2 q, vec2 halfSize,float softness){
  return 1.-smoothstep(-softness,softness,rect(q,halfSize,3.));
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,viewport.y-gl_FragCoord.y)*size/viewport;
  float density=viewport.x/size.x;
  vec2 u=px/size*2.-1.;
  vec2 r=u*u;
  vec2 p=(u*(1.+r.yx*vec2(.023,.043)))*size*.5;
  float edge=-rect(p,vec2(947.,527.),93.);
  float t=dot(u,u);
  float grain=noise(px)-.5;

  // The graticule is printed on the inner curved surface. The beam compensates
  // for most of its curvature so that adjacent commands keep their pitch.
  vec2 uv=.5+mix(px-size*.5,p,.21)/size;
  vec2 cell=abs(mod(p+60.,120.)-60.);
  vec2 tick=abs(mod(p+12.,24.)-12.);
  float grid=hair(min(cell.x,cell.y),1.25)*.092;
  grid+=hair(min(cell.x,cell.y),1.7)*hair(max(cell.x,cell.y),10.)*.42;
  grid+=hair(p.x,6.)*hair(tick.y,1.4)*.37+hair(p.y,6.)*hair(tick.x,1.4)*.37;
  grid+=hair(min(abs(p.x),abs(p.y)),1.1)*.15;
  vec3 phosphor=vec3(.026,.113,.122)+vec3(.007,.115,.13)*exp(-1.65*t);
  phosphor+=vec3(.01,.13,.165)*exp(-3.*dot(u-vec2(.72,-.65),u-vec2(.72,-.65)));
  phosphor+=cool*vec3(.005,.09,.19)*exp(-2.*dot(u-vec2(.4,.16),u-vec2(.4,.16)));
  phosphor+=vec3(.11,.52,.52)*grid;

  vec4 beam=textureLod(source,uv,max(0.,log2(1./density)-.82));
  vec3 nearGlow=halo(uv,2.32),midGlow=halo(uv,4.55),fog=halo(uv,6.65);
  // Two rows of offset RGB slots. Fixed scan phase avoids temporal aliasing.
  // Fade out frequencies above Nyquist for thumbnails.
  float row=px.y+.17*p.y*r.x*.043;
  float scan=.885+.155*smoothstep(.42,.82,density)*sin(1.5707963*row);
  float slot=px.x+1.5*mod(floor(row*.125),2.);
  vec3 mask=.98+.058*smoothstep(.6,.98,density)*cos(2.0943951*slot+vec3(0.,2.094,4.188));
  vec3 glow=nearGlow*.27+midGlow*.29+fog*.54;
  glow*=vec3(1.,.84,.85)*mix(.79,1.,smoothstep(.21,.7,density));
  vec3 col=(phosphor*(1.-beam.a)+beam.rgb*1.08)*scan*mask;
  col+=glow*(1.-beam.a*.84);
  col*=1.-.27*smoothstep(.65,1.95,t);
  col*=.47+.53*smoothstep(1.,49.,edge);

  // A pair of ceiling tubes, a shaded window and a warm desk reflected
  // in the outside of the glass, independently of the electron beam.
  vec2 q=u*(1.+.21*t)*size*.5;
  vec2 roof=q-vec2(657.,-530.);
  roof.y-=roof.x*.085;
  float ceiling=pane(roof,vec2(330.,13.),10.)+.64*pane(roof-vec2(6.,44.),vec2(330.,10.),9.);
  ceiling+=.44*pane(roof,vec2(372.,73.),101.);
  col+=vec3(.07,.142,.164)*ceiling;
  vec2 win=q-vec2(-1080.,150.);
  win.x+=win.y*.12;
  col+=vec3(.044,.095,.117)*pane(win,vec2(128.,350.),44.)*
       (.25+.75*pane(vec2(mod(win.x,59.)-29.5,0.),vec2(19.,2.),8.));
  col+=vec3(.2,.078,.045)*pane(q-vec2(-646.,594.),vec2(279.,24.),69.);
  col+=vec3(.025,.079,.092)*exp(-abs(edge-8.)*.065);
  vec3 lip=vec3(.009,.021,.026)+vec3(.09,.17,.194)*hair(edge+2.,2.6)*smoothstep(-.4,1.,u.y-u.x*.45);
  col=mix(lip,col,smoothstep(-.9,1.,edge));
  pixel=vec4(col+grain*.042,1.);
}`;

export function createTube(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
  const input=document.createElement('canvas');
  input.width=1920; input.height=1080;
  const g=input.getContext('2d');
  if(!gl){
    const output=canvas.getContext('2d');
    return {g,show(){
      output.fillStyle='#0c333b'; output.fillRect(0,0,1920,1080);
      output.filter='blur(22px)'; output.drawImage(input,0,0);
      output.filter='none'; output.drawImage(input,0,0);
    }};
  }
  const program=gl.createProgram();
  function attach(kind,src){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,src); gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      gl_Position=vec4(float((gl_VertexID<<1)&2)*2.-1.,float(gl_VertexID&2)*2.-1.,0.,1.);
    }`);
  attach(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const cool=gl.getUniformLocation(program,'cool');
  const viewport=gl.getUniformLocation(program,'viewport');
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texStorage2D(gl.TEXTURE_2D,11,gl.RGBA8,1920,1080);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  return {g,show(blue=0){
    const scale=Math.min(devicePixelRatio*innerWidth/1920,devicePixelRatio*innerHeight/1080,1);
    const width=Math.max(1,Math.round(1920*scale)),height=Math.max(1,Math.round(1080*scale));
    if(width!==canvas.width||height!==canvas.height){
      canvas.width=width;canvas.height=height;
      gl.viewport(0,0,width,height);
    }
    gl.uniform2f(viewport,width,height);
    gl.uniform1f(cool,blue);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,input);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }};
}
