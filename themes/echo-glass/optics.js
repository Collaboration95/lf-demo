// Units are stage pixels. Analytic surfaces keep the silhouettes stable at every pitch.
export const vertexShader = `
varying vec2 p;
uniform vec2 extent;
void main(){
  p=vec2(uv.x-.5,.5-uv.y)*extent;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

export const common = `
varying vec2 p;
const float pi=3.14159265;
const vec3 ice=vec3(.46,.76,1.);
const vec3 blue=vec3(.13,.27,.96);
const vec3 gold=vec3(1.,.95,.35);
const vec3 coral=vec3(1.,.23,.22);
const vec3 lilac=vec3(.50,.36,1.);
float sq(float v){return v*v;}
float g(float d,float w){return exp(-sq(d/w));}
float ramp(float a,float b,float x){return smoothstep(a,b,x);}
float cut(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float mask(float d){return cut(-.62,.62,d);}
float noise(vec2 uv){
  vec3 t=fract(uv.xyx*vec3(.1031,.1030,.0973));
  t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
}
float ball(vec2 q, vec2 w){vec2 v=q/w;return exp(-dot(v,v));}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float box(vec2 v,vec2 b,float r){
  vec2 d=abs(v)-b+r;
  return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
vec3 spectrum(float x){return .53+.47*cos(vec3(0.,2.094,4.188)+x);}
vec3 dispersion(float d,float w,float spread){
  return vec3(g(d-spread,w),g(d,w),g(d+spread,w));
}
`;

export const field=common+`
uniform float cool,mode;
uniform vec2 focus;
void main(){
  vec2 pos=p+vec2(960,540);
  vec2 q=pos-focus;
  float grain=noise(floor(pos))-.5;
  vec3 c=vec3(.015,.021,.063)+vec3(.026,.033,.079)*ball(p+vec2(420,40),vec2(1180,890));
  vec3 warm=mix(vec3(.74,.077,.126),vec3(.01,.29,.95),cool);
  float hero=1.-step(.5,mode);
  c+=vec3(.031,.041,.132)*ball(q,vec2(625,1180));
  c+=warm*.26*ball(q-vec2(155.,10.),vec2(368,545));
  c+=ice*.084*ball(q+vec2(231,220),vec2(170,460));
  c+=vec3(.049,.083,.36)*ball(pos-vec2(300,1180),vec2(820,290));

  // A defocused caustic off the circular collector. The dispersion widens outside the focal plane.
  vec2 v=rot(.49)*(q+vec2(342.,-38.));
  v.y*=1.96;
  float rad=length(v);
  float t=atan(v.y,v.x);
  float d=rad-1010.+32.*sin(3.*t);
  float w=3.+54.*sq(cos(2.3*t+.1))+25.*sq(sin(4.*t));
  float fade=(.023+.87*ramp(-.85,.58,cos(t)))*(.11+.73*abs(sin(1.65*t-.3)));
  vec3 col=mix(mix(lilac,blue,.6),ice,.18+.25*cos(4.*t));
  vec3 arc=col*(.24*g(d,180.)+.43*g(d,w*1.7)+.28*g(d,23.+w*.15));
  arc+=dispersion(d,w*.68+4.,15.+19.*sin(t))*vec3(.14,.31,.63);
  arc+=col*.21*g(d-54.,w+.5);
  arc+=mix(warm,lilac,.38)*.46*g(d+115.,125.);
  c+=arc*fade*mix(.19,1.,hero);
  vec2 z=rot(.31)*(q-vec2(-87,126));
  float k=length(z*vec2(.68,1.))-535.;
  c+=(blue*.35*g(k,96.)+ice*.39*g(k,17.)+dispersion(k,8.,7.)*.22)
     *g(z.x-320.,370.)*hero*.53;
  vec2 floorPos=pos-vec2(focus.x,1011.);
  float ground=ball(floorPos,vec2(560.,64.));
  float line=floorPos.y-14.+sq(floorPos.x/76.);
  float edge=length(floorPos*vec2(.66,6.))-170.;
  vec3 pool=vec3(.31,.36,.88)*ground+gold*.32*ball(floorPos,vec2(188.,27.));
  pool+=ice*dispersion(line,1.9,1.4)*.34*g(floorPos.x,489.);
  pool+=dispersion(edge,12.,9.)*.44*g(floorPos.x+83.,124.)*ramp(0.,10.,floorPos.y);
  pool+=gold*.42*ball(floorPos-vec2(-123.,13.),vec2(130.,8.));
  pool+=vec3(.26,.47,.81)*ball(floorPos-vec2(54.,24.),vec2(47.,22.));
  c+=pool*hero;
  c+=warm*.37*ball(q,vec2(270.,387.))*hero*(1.-cool);
  c*=1.-.86*ball(q,vec2(288.,508.))*hero*(1.-cool);
  c*=1.-.46*ball(p-vec2(-580.,0.),vec2(973.,881.));
  c+=blue*.19*ball(p+vec2(960.,535.),vec2(755.,290.));
  c*=1.-.37*smoothstep(.65,1.43,length(p/vec2(960,540)));
  // Dispersed fringe reflected out of focus across the near edge of the bench.
  vec2 b=rot(.53)*(pos-vec2(990.,-46.));
  float f=length(b*vec2(.76,1.))-1006.;
  float h=g(b.x+103.,659.)*hero;
  c+=h*(blue*.32*g(f,116.)+ice*.21*g(f,30.)+dispersion(f-9.,14.,23.)*vec3(.074,.16,.33));
  c+=hero*cool*ice*.14*ball(q-vec2(112.,-363.),vec2(307.,576.));
  if(mode>1.5){
    float dif=length(rot(-.28)*(p+vec2(42,170))*vec2(.54,1.))-498.;
    c+=(blue*.43*g(dif,82.)+dispersion(dif,9.,15.)*vec3(.10,.18,.34))*g(p.x-41.,638.);
    c+=ice*.18*g(dif-41.,19.)*g(p.x+342.,393.);
    c+=blue*.21*ball(p-vec2(-611,255),vec2(425,325));
  }
  c+=grain*.029;
  gl_FragColor=vec4(c,1.);
}`;

// A stack of lenticular wafers. The sections sampled along the optical axis
// have equal pitch. A rotating oval gives each polished end a different normal.
export const wafers=common+`
uniform float count,elapsed,pitch,beam;
uniform vec2 extent;
uniform float refused;
void main(){
  float h=extent.y*.5-p.y;
  float id=floor(h/pitch);
  if(id>=count) discard;
  float t=clamp((elapsed-id*15.)/280.,0.,1.);
  if(t<=0.) discard;
  float seated=1.-pow(1.-t,3.);
  float a=.24+id*.112;
  float s=sin(a),co=cos(a);
  float width=sqrt(sq(248.*co)+sq(139.*s));
  float x=p.x/(.23+.77*seated);
  float u=x/width;
  float y=(fract(h/pitch)-.5)*pitch;
  float b=4.95-.64*u*u;
  float dist=box(vec2(x,y),vec2(width,b),3.8);
  if(dist>1.)discard;
  float rim=max(0.,1.+dist/2.3);
  float z=sqrt(max(.0001,1.-u*u));
  float tilt=sin(a*2.)*.42;
  vec2 slope=vec2(u*.72/z+tilt, y*.048+sign(y)*rim*1.37);
  vec3 N=normalize(vec3(slope,1.));
  vec3 ray=vec3(0,0,-1);
  vec3 refl=reflect(ray,N);
  vec3 trans=refract(ray,N,.655);
  float fres=.055+.945*pow(1.-N.z,4.);
  float caustic=u+trans.x*.88+tilt*.83;
  float key=refl.x+refl.y*.12;
  float e=abs(u);
  float pulse=g(id-beam,3.5);
  vec3 stud=vec3(.22,.29,.58)*g(key+.26,.24)+ice*g(key+.45,.066)
    +vec3(1.,.94,.78)*g(key-.78,.123)+coral*g(key-.19,.18);
  vec3 core=vec3(.047,.011,.059)+vec3(.13,.009,.034)*sq(z);
  core+=coral*(.59*g(e-1.,.18)+.32*g(caustic-.36,.28));
  core+=vec3(.44,.064,.042)*g(caustic+.37,.099);
  core+=stud*(.24+fres*.61)+vec3(.55,.43,.38)*dispersion(caustic+.27,.014,.021);
  core+=coral*.22*g(x,35.)+pulse*(ice*1.6*g(x,68.)+coral*.41);
  core+=vec3(.16,.029,.053)*g(u-.035,.48)*g(y+.85,1.1);
  // One bright upper bevel and a dark, fully open valley, even at grazing angles.
  float ridge=g(y-b+1.72,1.63);
  vec3 c=core*(.58+.42*g(y-1.,3.7));
  c+=coral*(ridge*1.04+.16*g(y-b+2.,3.6)+.38*g(y+b-.7,.96));
  c+=vec3(1.,.77,.62)*g(y-b+1.5,.73)*(.08+.25*sq(cos(7.*u+a))+.39*g(caustic+.1,.29));
  c+=ice*pow(e,39.)*.32+fres*coral*.33;
  float bend=.28*sin(2.4*a+.4)-.25;
  c+=vec3(.54,.33,.22)*g(u-bend,.12)*g(y-1.,4.);
  c+=ice*dispersion(u-bend-.072,.009,.008)*.82*g(y-.15,2.6);
  c+=vec3(.88,.33,.22)*g(x-width+13.,12.)*g(y,.77);
  c+=vec3(.49,.24,.39)*g(x+width-14.,8.)*g(y,1.7);
  c+=lilac*.29*g(key+.09,.064)*g(y+1.,1.2);
  c=1.19*(1.-exp(-c*vec3(1.49,1.19,1.21)));
  c+=dispersion(width-abs(x)-4.,1.3,1.2)*.49;
  c+=pulse*ice*(.28*g(x,77.)+.47*g(x,6.))*g(y,3.1);
  c+=.035*(noise(floor(p))-.5);
  float alpha=mask(dist)*smoothstep(0.,.22,t);
  if(id==refused)alpha*=smoothstep(3.,4.5,abs(x-y*.55));
  gl_FragColor=vec4(c,alpha);
}`;

export const opticalParts = common+`
vec3 chrome(float x){
  return vec3(.047,.056,.102)+vec3(.24,.25,.34)*g(x+.59,.21)
    +ice*(.44*g(x+.64,.047)+.93*g(x-.52,.036))
    +vec3(.96,.84,.63)*(.61*g(x-.64,.14)+.42*g(x+.92,.08))
    +lilac*.29*g(x+.12,.15)+vec3(.14,.26,.4)*g(x-.94,.019);
}
vec3 sapphire(vec2 uv){
  float r=length(uv), a=atan(uv.y,uv.x);
  float l=dot(uv,vec2(.53,.85));
  float gleam=pow(abs(sin(a+.83)),6.);
  vec3 c=vec3(.01,.029,.09);
  float blades=cos(mod(a+.16,.785398)-.392699)*r;
  float joint=fract(a*1.27324+r*.94);
  c+=vec3(.05,.117,.35)*(.45+.67*joint)*ramp(.325,.344,blades)*cut(.61,.64,r);
  c+=ice*.13*g(joint,.05)*ramp(.32,.4,r);
  c+=blue*(.6+.5*gleam)*g(r-.65,.082);
  c+=spectrum(a+2.)*.69*dispersion(r-.675,.012,.021);
  c+=ice*(.41*g(r-.584,.009)+.55*g(r-.83,.016))*(.45+.55*gleam);
  c+=blue*.73*g(r-.79,.025);
  c+=vec3(.25,.39,.61)*g(r-.76,.077)*(.5+.5*cos(124.*a))*ramp(.7,.76,r);
  c+=ice*.61*ball(uv-vec2(.30,.48),vec2(.36,.26));
  c+=blue*.71*ball(uv-vec2(.26,.53),vec2(.48,.32));
  c+=vec3(.3,.61,.78)*g(r-.55,.041)*g(a-.93,.69);
  c+=lilac*.35*g(l+.45,.27);
  c+=vec3(.22,.1,.31)*g(r-.31,.03)*g(a+1.94,.68);
  return c;
}
vec3 gloss(vec2 uv){
  float r=length(uv);
  vec3 n=vec3(uv,sqrt(max(.0001,1.-r*r)));
  vec3 reflected=reflect(vec3(0,0,-1),n);
  vec2 st=rot(-.54)*reflected.xy;
  float strip=box(st-vec2(-.75,-.38),vec2(.245,.088),.039);
  vec3 c=vec3(.86,.96,1.)*(cut(-.02,.018,strip)*.94+.37*g(strip,.14))*ramp(-.12,.21,reflected.z);
  c+=ice*.6*g(st.y-.42,.048)*g(st.x-.73,.25)*ramp(.59,.83,r);
  c+=ice*.65*g(r-.938,.013)*g(uv.x+.66,.33);
  c+=vec3(.36,.2,.89)*pow(1.-n.z,4.);
  c+=vec3(.39,.69,.92)*g(st.y+.57,.21)*g(st.x+.23,.43)*ramp(.12,.69,reflected.z);
  return c;
}
`;

export const lens=opticalParts+`
uniform sampler2D frame;
uniform float photo,opacity,side,cover;
uniform vec2 aspect;
void main(){
  float x=p.x,y=p.y*side;
  float u=x/224.;
  vec2 iris=mix(p,vec2(-1.34*p.y,.657*p.x),cover);
  float rr=length(iris);
  float a=atan(iris.y,iris.x);
  vec3 c=vec3(0.);
  float alpha=0.;
  // Turned graphite collars.
  float top=abs(x)/175.;
  float v=y+2.6*top*top;
  float w=146.+18.*ramp(79.,83.,v)-9.*ramp(90.,92.,v);
  if(v>=0. && v<=101. && abs(x)<w){
    float k=x/w;
    c=chrome(k)*(.5+.32*cos(x*3.1)*ramp(79.,80.,v)*cut(89.,90.,v));
    c+=vec3(.24,.23,.31)*g(v-80.,.8);
    c+=ice*.59*g(v-90.,.77)+coral*(.65*g(v-99.,2.)+.18*g(v-93.,6.));
    c*=.36+.64*ramp(63.,80.,v);
    alpha=1.;
  }
  // A yellow optical crown with curved working faces and diamond-cut rims.
  float foot=length(vec2(p.x/224.,(p.y-10.)/79.));
  if(foot<1.01){
    float bevel=(1.-foot)*100.;
    c=chrome(u)*(.69+.17*cos(425.*asin(clamp(u,-1.,1.))))+.052;
    c+=.66*ice*g(bevel-1.,.71)+.23*gold*g(bevel-6.,1.5);
    c*=.63+.37*cos(bevel*1.36);
    alpha=max(alpha,mask(-bevel));
  }
  float edge=length(vec2(p.x/224.,p.y/79.));
  float d=(edge-1.)*mix(79.,186.,pow(abs(u),6.));
  if(d<1.){
    float f=sqrt(max(.0001,1.-edge*edge));
    vec3 n=normalize(vec3(u*.55,p.y/79.,f*.83));
    vec3 R=reflect(vec3(0,0,-1),n);
    vec3 T=refract(vec3(0,0,-1),n,.66);
    float spec=R.x-.22*R.y;
    float band=u+.62*T.x+.12*T.y;
    c=mix(vec3(.64,.30,.018),vec3(1.,1.,.45),ramp(-.93,.24,-n.y-.22*n.x));
    c*=.69+.23*g(band+.58,.13)+.25*g(band-.42,.22);
    c+=gold*(.42*g(d+8.,4.)+.38*g(d+1.,1.))+vec3(.49,.37,.12)*g(d+15.,2.);
    c+=vec3(.27,.30,.37)*g(spec+.65,.21)+vec3(.42,.42,.45)*g(spec-.87,.098);
    c+=vec3(1.,1.,.88)*(.75*g(R.y+.86,.073)+.9*g(d+2.6,1.2))*ramp(-.34,.24,R.z);
    c*=1.-.57*g(d+4.5,1.8);
    c+=dispersion(d+1.4,.98,1.1)*vec3(.63,.74,1.);
    c+=ice*.26*pow(1.-n.z,4.);
    c*=.67+.33*ramp(-.94,-.64,u);
    c+=vec3(.37,.32,.17)*dispersion(band+.46,.019,.021);
    c+=gold*g(u-.86,.049)*.31;
    // Recessed almond around the objective.
    float cone=length(vec2(p.x*(1.-.28*cover),(abs(p.y)+126.)*.92))-170.;
    c*=1.-.53*g(cone,9.);
    c+=gold*g(cone-3.8,2.);
    vec3 socket=chrome(u*1.68)*.31+vec3(.004,.006,.023);
    socket+=ice*.33*g(cone+3.,1.5)+blue*.35*g(cone+12.,5.);
    c=mix(c,socket,mask(cone));
    c*=1.-.66*g(rr-73.,11.);
    alpha=max(alpha,mask(d));
  }
  if(rr<80.){
    float r=rr/63.;
    float z=sin(2.*a+.1);
    vec3 ring=chrome(z)*.84+.042;
    ring*=.72+.26*cos(rr*1.87);
    ring+=gold*(g(rr-78.,1.23)+.32*g(rr-69.,.69))*(.73+.27*sin(a));
    ring+=ice*g(rr-65.,1.1)*(.73-.27*sin(a));
    ring+=vec3(.073,.089,.113)*(.5+.5*sin(a*160.))*g(rr-72.,2.1);
    c=mix(c,ring,mask(rr-79.));
    alpha=max(alpha,mask(rr-79.));
    if(r<=1.){
      vec2 uv=iris/63.;
      c=sapphire(uv);
      if(photo>.5){
        vec2 st=uv*vec2(1,-1)*(.46+.044*r*r)*aspect;
        vec3 capture=texture2D(frame,st+.5).rgb;
        c=mix(c,capture,cut(.81,.94,r));
      }
      c+=gloss(uv)*mix(1.,.53,photo);
    }
  }
  c+=.038*(noise(floor(p))-.5);
  gl_FragColor=vec4(c,opacity*alpha);
}`;

export const loupe=opticalParts+`
uniform sampler2D robot;
void main(){
  vec2 uv=p/294.;
  float r=length(uv);
  float a=atan(uv.y,uv.x);
  vec3 c=vec3(0.);
  float alpha=1.;
  if(r<=1.){
    vec3 n=vec3(uv,sqrt(max(0.,1.-dot(uv,uv))));
    vec2 st=uv*vec2(1,-1)*(.473+.027*r*r)+.5;
    vec4 under=texture2D(robot,st);
    c=vec3(.026,.046,.15)+vec3(.15,.25,.61)*ball(uv+vec2(.48,.23),vec2(.81,.69));
    c+=lilac*.49*g(r-.94,.18)*g(uv.y-.62,.51)+ice*.24*g(r-.96,.12);
    c+=ice*.32*g(uv.y-.45,.084)*g(uv.x,.71);
    c*=1.-.78*ball(uv-vec2(.54,.45),vec2(.29,.059));
    c=mix(c,pow(under.rgb,vec3(.4545)),under.a);
    c+=gloss(uv)*(.086+.43*ramp(.8,.96,r));
    c+=blue*.64*pow(1.-n.z,2.)+dispersion(r-.986,.007,.007)*.54;
  }else{
    float f=length(p)-294.;
    if(f>30.)discard;
    vec3 met=chrome(sin(a*2.-.9));
    c=met*(.54+.32*cos(f*1.8))+.045;
    c+=ice*.58*g(f-1.,1.)+lilac*.72*g(f-22.,1.3)+ice*.34*g(f-27.,.91);
    c+=vec3(.28,.54,.79)*g(f-13.,3.)*(.45+.47*sin(a*270.));
    c+=spectrum(a*2.)*.46*g(f-5.,1.);
    alpha=mask(f-29.);
  }
  c+=.025*(noise(p)-.5);
  gl_FragColor=vec4(c,alpha);
}`;
