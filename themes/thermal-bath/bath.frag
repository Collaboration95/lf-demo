uniform sampler2D field;
uniform float art, banner, singleCount, secondRow;
uniform float bend;
uniform float ui, eyeScale;
uniform float count, pitch, elapsed, arrived, cool, phase;
uniform vec2 origin;
uniform float radius, span, start, collar;
const float PI=3.141592654;
const float TAU=6.283185307;
const vec3 milk=vec3(1.,.98,.905), lemon=vec3(.985,1.,.49);
const vec3 ink=vec3(.041,.018,.102), blue=vec3(.31,.18,1.);
float sat(float x){return clamp(x,0.,1.);}
float mask(float d){return 1.-smoothstep(-.75,.75,d);}
float bell(float x){return exp(-x*x);}
float spot(vec2 v){return exp(-dot(v,v));}
float noiseAt(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}

// A continuous false-colour transfer curve, with the lightest colours reserved for the hot centre.
vec3 spectrum(float t){
  vec3 c=mix(vec3(.091,.034,.14),vec3(.236,.099,.79),smoothstep(.02,.30,t));
  c=mix(c,vec3(.37,.236,1.),smoothstep(.21,.39,t));
  c=mix(c,vec3(.885,.177,.643),smoothstep(.36,.57,t));
  c=mix(c,vec3(1.,.263,.309),smoothstep(.55,.73,t));
  c=mix(c,vec3(1.,.605,.319),smoothstep(.7,.90,t));
  return mix(c,vec3(1.,.994,.591),smoothstep(.86,1.12,t));
}
vec3 liquid(vec2 uv){
  // Slowly fold a ribbon over itself. Only the light field is refracted.
  vec2 p=uv*vec2(1.78,1.);
  float k=phase*.34;
  p+=vec2(.075*sin(6.*p.y+k)+.086*sin(3.5*p.x+5.*p.y-k),
          .12*sin(4.4*p.x+1.3*p.y+k)+.049*sin(7.*p.x-4.*p.y));
  p.y+=.085*sin(4.*p.x+4.*p.y-k);
  float t=.03+.16*p.y;
  t+=.58*bell((p.y-.08+.29*p.x)*4.2);
  t+=.94*bell((p.y-1.43+.38*p.x-.16*cos(5.*p.x+k))*4.6);
  t+=.55*spot((p-vec2(.02,.45))*vec2(3.4,1.8));
  t+=.54*spot((p-vec2(1.76,.03))*vec2(2.,5.));
  t+=.42*bell((p.y-1.38+.51*p.x+.1*cos(p.x*5.+k))*12.);
  t+=.24*bell((p.y+.1-.18*sin(p.x*5.+k))*11.);
  t*=1.-.89*spot((uv-vec2(.735,.49))*vec2(1.05,4.0));
  vec2 tc=uv+.012*sin(p.yx*17.+k);
  vec2 dx=vec2(.008,0.),dy=vec2(0.,.014);
  float heat=(texture2D(field,tc).r*2.+texture2D(field,tc+dx).r+
      texture2D(field,tc-dx).r+texture2D(field,tc+dy).r+texture2D(field,tc-dy).r)/6.;
  t+=heat*(.62+.29*sin(p.x*9.-p.y*3.));
  vec3 c=spectrum(t);
  c=mix(c,vec3(.175,.061,.29),.61*spot((uv-vec2(.86,.523))*vec2(4.1,6.7)));
  c+=vec3(.22,.14,.19)*spot((p-vec2(1.62,.80))*vec2(2.,3.));
  if(cool>0.){
    float river=.52+.37*sin(p.x*2.74+.85)+.18*sin(p.y*4.4+p.x*4.+k);
    float h=(p.y-river);
    float band=bell(h*5.)+.57*bell((h-.22)*10.);
    vec3 cold=mix(vec3(.10,.055,.37),vec3(.246,.114,.96),sat(1.-p.y+.23*p.x));
    cold+=vec3(.21,.24,.59)*band;
    cold=mix(cold,vec3(.55,.89,1.),sat(.99*bell(h*7.)+.54*bell((h-.18)*18.)));
    cold=mix(cold,vec3(.97,.42,.8),sat(.74*bell((h+.19)*6.)+.82*spot(p*vec2(1.7,2.4))));
    float curl=p.y-.98+.29*sin(3.*p.x-.3+k)+.14*sin(4.2*p.x+3.2*p.y);
    cold=mix(cold,vec3(.321,.105,1.),.82*bell((curl+.091)*10.));
    cold=mix(cold,vec3(.95,.324,.72),.91*bell(curl*13.));
    cold=mix(cold,vec3(1.,.74,.596),.75*bell((curl-.061)*19.));
    cold+=vec3(.26,.34,.55)*bell((curl-.126)*15.);
    cold=mix(cold,vec3(.082,.032,.19),.94*spot((uv-vec2(.5,.59))*vec2(1.19,4.85)));
    float wake=uv.y-.89+.26*smoothstep(1.19,1.79,p.x)+.085*sin(5.1*p.x+3.8*p.y+k);
    float wing=smoothstep(1.03,1.68,p.x);
    cold=mix(cold,vec3(.40,.16,1.),wing*bell((wake+.11)*6.));
    cold=mix(cold,vec3(.96,.36,.74),wing*bell(wake*11.));
    cold=mix(cold,vec3(1.,.78,.6),wing*bell((wake-.067)*12.));
    cold+=vec3(.15,.28,.43)*wing*bell((wake-.16)*10.);
    cold+=vec3(.5,.082,.32)*heat;
    c=mix(c,cold,cool);
  }
  return c;
}

// A curved blade is cut in polar space. Nearest sector is unique, including during arrival.
// The distance to the rounded edge also defines the bevel, so light never fuses two slots.
vec3 fins(vec3 bg,vec2 p,float quantity){
  float r=length(p);
  if(abs(r-radius)>span+40.||quantity<1.)return bg;
  float z=(r-radius)/span;
  float sweep=bend*(.068*z+.042*z*z);
  float a=mod(start-atan(p.y,p.x)-collar-sweep+PI*.25,TAU)-PI*.25;
  float id=clamp(floor(a/pitch+.5),0.,quantity-1.);
  float life=sat((elapsed-id*.015)/.28);
  if(life==0.)return bg;
  float u=life-1.;
  float seat=1.+2.8*u*u*u+1.8*u*u;
  float halfSize=span*(.26+.74*seat);
  float w=r*pitch*.369;
  float v=(a-id*pitch)*r;
  float x=v/w;
  float y=(r-radius)/halfSize;
  float roundness=min(w*.77,8.);
  vec2 d=abs(vec2(v,r-radius))-vec2(w,halfSize)+roundness;
  float edge=length(max(d,0.))+min(max(d.x,d.y),0.)-roundness;
  float fade=smoothstep(0.,.34,life);
  bg=mix(bg,vec3(.118,.008,.109),fade*.984*exp(-max(edge-1.,0.)*.068)*(1.-smoothstep(19.,39.,edge)));
  if(edge>1.)return bg;
  float theta=start-id*pitch-collar;
  float gloss=.33*sin(2.*theta+phase*.23)+.22*cos(3.*theta+1.);
  float strip=bell((y-.39-gloss)*5.7);
  vec3 col=mix(vec3(.91,.056,.252),vec3(1.,.39,.289),smoothstep(-.9,.46,y));
  col=mix(col,vec3(1.,.87,.49),.63*strip+.65*smoothstep(.74,1.,y));
  col=mix(col,vec3(1.,.333,.61),.75*bell((y+.86)*8.));
  col*=1.-.55*smoothstep(.28,.97,x);
  col+=vec3(.37,.48,.31)*bell((x+.59)*4.7)*(.55+strip);
  col+=vec3(.17,.3,.18)*bell((x+.77)*12.);
  col+=vec3(.13,.2,.35)*bell((y+.5-gloss)*14.);
  col=mix(col,milk, .71*bell((edge+1.)*1.4)*sat(.6-x+y*.8));
  return mix(bg,col,mask(edge)*fade);
}

// The housing reflects two cool strip lights and the warm bath underneath.
vec3 chrome(float a){
  float v=.5+.5*cos(3.*a-.7+.64*sin(5.*a));
  vec3 c=mix(vec3(.05,.028,.16),vec3(.33,.25,.83),v);
  c=mix(c,vec3(.75,.88,1.),smoothstep(.65,.94,v));
  c+=.34*bell((v-.87)*29.);
  c+=vec3(.81,.17,.31)*bell((sin(a-.17)+.59)*4.);
  return c;
}
vec3 eye(vec3 bg,vec2 p,float seat){
  if(seat<=0.)return bg;
  float q=1.-seat;
  p/=(1.-q*q*(.39-1.42*seat));
  p/=eyeScale;
  vec2 s=p/vec2(131.,101.);
  float r=length(s);
  if(r>1.65)return bg;
  float a=atan(s.y,s.x);
  float shadow=length(s-vec2(-.03,.13));
  bg=mix(bg,ink,.9*bell(shadow*1.02)*(1.-smoothstep(1.1,1.64,r))*smoothstep(0.,.3,seat));
  vec3 c=chrome(a+.64*sqrt(max(0.,1.-r))*1.8);
  c=mix(c,ink,.69*bell((r-.93)*84.));
  c+=.67*bell((r-.986)*141.);
  vec3 glass=mix(ink,vec3(.145,.067,.6),sat(.65-s.y));
  glass+=vec3(.74,.61,.91)*bell((s.y+.65-.26*s.x*s.x)*10.)*sat(.79-s.x);
  glass+=vec3(.21,.32,.95)*bell((r-.81)*19.)*sat(s.y+.22);
  glass+=vec3(.86,.15,.38)*bell((r-.851)*39.)*sat(s.y+s.x*.56);
  c=mix(c,glass,mask((r-.861)*98.));
  // The intersection of two circular apertures makes a clean pointed opening.
  vec2 f=vec2(p.x,abs(p.y)+65.);
  float almond=length(f)-121.+54.*(1.-smoothstep(.07,.67,seat));
  c=mix(c,vec3(.024,.007,.088),mask(almond-5.));
  c+=vec3(.6,.48,.04)*exp(-abs(almond)*.09);
  vec3 light=mix(vec3(1.,.73,.09),lemon,smoothstep(0.,22.,-almond));
  light+=vec3(.04,.09,.24)*sat(-s.y*1.9);
  float ir=length(p);
  float angle=atan(p.y,p.x);
  vec3 iris=mix(vec3(.044,.026,.178),blue,sat(.53+s.y*1.1));
  iris+=vec3(.24,.57,.75)*bell((ir-39.)*.27)*(.7+.3*sin(angle*84.));
  iris=mix(iris,ink,mask(ir-32.));
  iris+=vec3(.23,.17,.91)*spot((p-vec2(11.,23.))/vec2(23.,11.));
  iris+=vec3(.45,.43,.66)*bell((p.y+27.-.01*p.x*p.x)*.09)*sat(.63-p.x*.018);
  iris=mix(iris,vec3(1.),mask(length(p+vec2(14.,16.))-9.));
  light=mix(light,mix(iris,ink,smoothstep(42.,47.,ir)),mask(ir-49.));
  c=mix(c,light,mask(almond));
  return mix(bg,c,mask((r-1.)*98.)*smoothstep(0.,.31,seat));
}
vec2 anchor(float a){return radius*vec2(cos(a),sin(a));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,1080.-gl_FragCoord.y);
  vec2 uv=p/vec2(1920.,1080.);
  vec3 c=liquid(uv);
  vec2 d=p-origin;
  if(ui>.5){
    c=mix(c,vec3(.09,.038,.17),.83*smoothstep(.36,.61,uv.x));
    c=mix(c,ink,.91*smoothstep(.66,.88,uv.y));
    c+=vec3(.22,.094,.45)*spot((d-vec2(38.,-52.))/vec2(247.,250.));
    c+=vec3(.38,.18,.47)*spot((d-vec2(101.,108.))/vec2(171.,25.));
    c*=1.-.75*spot((d-vec2(171.,102.))/vec2(70.,12.));
  }
  if(art>.5){
    c=mix(c,vec3(.095,.04,.185),(.57+.24*spot((uv-vec2(.51,.67))*vec2(2.,4.)))*(1.-.92*smoothstep(.73,1.04,uv.y+.32*(uv.x-.82))));
    c+=vec3(.18,.096,.44)*spot((uv-vec2(.39,.37))*vec2(3.5,3.6));
    c+=vec3(.33,.045,.24)*spot((uv-vec2(.68,.35))*vec2(4.,5.));
    c=eye(c,(p-vec2(1320.,387.))/1.06,1.);
  }else{
  if(banner>.5){
    c=mix(c,vec3(.09,.038,.19),.89*spot((uv-vec2(.67,.688))*vec2(1.68,5.62)));
    vec2 bottom=d-vec2(0.,secondRow);
    c=fins(c,bottom,singleCount);
    c=eye(c,bottom-anchor(start),1.);
    c=eye(c,bottom-anchor(start-2.*collar-(singleCount-1.)*pitch),sat((elapsed-.14)/.42));
  }
  c=fins(c,d,count);
  c=eye(c,d-anchor(start),1.);
  c=eye(c,d-anchor(start-2.*collar-(count-1.)*pitch),arrived);
  }
  c+=.054*(noiseAt(p)-.5)+.009*sin(p.y*2.094395);
  gl_FragColor=vec4(c,1.);
}
