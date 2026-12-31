import {opticalParts} from './optics.js';

// A front cutaway. Both ruby fingers pivot about their pins while a pencil
// of light passes straight through the air between them.
export const gripper = opticalParts+`
uniform float open,tilt,light,finish;
vec3 frost=vec3(.75,.91,1.);
float hexagon(vec2 q) {
  q=abs(q);
  return max(q.y,.866025*q.x+.5*q.y);
}
vec3 bearing(vec2 q,float size,float phase){
  q*=90./size;
  float r=length(q), a=atan(q.y,q.x);
  float t=sin(2.*a+.82);
  vec3 steel=chrome(t)+.15*ice+.1*gold*g(cos(a+.5),.6);
  vec3 metal=steel*(.87+.13*cos(2.2*r));
  metal+=dispersion(r-86.,1.2,.65)*.94+.47*ice*g(r-78.,1.);
  metal*=1.-.84*g(r-81.,1.6);
  metal*=1.-.62*g(r-71.,1.5);
  if(r<70.){
    metal=.16*steel+vec3(.016,.023,.075);
    metal+=blue*(.35*g(r-62.,6.)+.5*g(r-48.,2.5));
    metal+=ice*(.8*g(r-66.,.85)+.19*g(r-58.,6.))*ramp(-.35,.3,cos(64.*(a+phase)));
    metal+=ice*.47*g(r-48.,1.15);
  }
  if(r<44.){
    metal=steel+.08;
    metal*=.93+.07*sin(r*2.5);
    metal+=frost*.76*g(r-41.,1.3);
    float d=hexagon(rot(phase+.17)*q)-20.;
    metal*=1.-.91*mask(d);
    metal+=frost*g(d-1.,1.1)*(.46+.4*sin(a));
    metal+=ice*g(d+4.,2.)*.18;
  }
  return metal;
}
float smoothMax(float a,float b,float r){
  return max(a,b)+sq(max(r-abs(a-b),0.))*.25/r;
}
vec3 finger(vec2 q,float side,vec3 under,inout float alpha){
  // Local dimensions in stage pixels, with the pin at (212,0).
  vec2 axis=vec2(212,0);
  vec2 v=rot(open)*(q-axis)+axis;
  float h=v.y, y=clamp(h/660.,0.,1.);
  float left=36.+105.*sq(1.-y)-4.*ramp(540.,615.,h)*(1.-finish);
  float right=317.-210.*y*y;
  float l=v.x-left, r=right-v.x;
  float d=smoothMax(max(-l,-r*.88),h-660.,19.);
  if(d>2.||h<0.)return under;
  float a=(v.x-left)/(right-left);
  float cutout=box(vec2((a-.51)*(right-left),(h-310.)) ,vec2(21.*(1.-y*.55),150.),19.);
  float rib=mod(h-4.,24.);
  vec3 c=vec3(0.);
  if(l<24.){
    // Inner friction strip, with a narrow stripe reflected from the centre.
    float tooth=box(vec2(l-13.,rib-12.),vec2(11.,10.5),2.);
    c=vec3(.006,.009,.041)+ice*(.18*g(l-6.,6.)+.54*g(l-3.,.92));
    c+=blue*(.41*g(l-8.,5.)+.11);
    c+=ice*.41*g(rib-4.,2.2);
    c*=.46+.54*mask(tooth);
    c+=ice*.63*g(l-1.,1.4)*light;
  }else{
    d=smoothMax(d,24.-l,8.);
    d=max(d,-cutout);
    if(d>1.)return under;
    float u=(l-24.)/(right-left-24.);
    // A convex polished edge over the angled back facet of each finger.
    vec2 slopes=vec2((u-.5)*.75+.29*y, .14-.19*y);
    slopes.x+=1.1*(g(r,11.)-g(l-24.,11.));
    slopes.y+=1.2*g(h-660.,14.);
    vec3 n=normalize(vec3(slopes.x*side,slopes.y,1.));
    vec3 R=reflect(vec3(0,0,-1),n);
    vec3 T=refract(vec3(0,0,-1),n,.64);
    float line=u+.71*side*T.x+.32*y;
    float spec=R.x+.43*R.y;
    c=vec3(.075,.001,.019)+coral*(.09+.52*g(u-.78,.2)+.57*g(d,16.));
    c+=coral*.49*g(line-.43,.154)+lilac*.28*g(line-.71,.055);
    c+=vec3(.92,.29,.19)*.32*g(u-.20,.13);
    c*=.39+.61*ramp(-.02,.09,u);
    c*=1.-.61*g(u-.73,.054);
    c+=frost*.89*g(spec+.47,.031)+ice*.28*g(spec+.37,.098);
    c+=vec3(1.,.74,.48)*(.51*g(spec-.73,.061)+.29*g(spec-.36,.025));
    c+=ice*.34*dispersion(line-.46,.012,.025);
    c+=dispersion(d+4.,1.7,1.)*.87+coral*.63*g(d+9.,2.7);
    c+=frost*.56*g(d+.8,1.05);
    c+=coral*.38*g(cutout-6.,7.);
    c+=coral*.34*g(l-30.,8.)*light;
    c*=.44+.56*ramp(72.,139.,h);
    c+=coral*.26*g(h-126.,22.);
    c+=vec3(.04,.1,.28)*g(h-642.,8.);
    c=1.26*(1.-exp(-c*vec3(1.47,1.24,1.17)));
  }
  alpha=max(alpha,mask(d));
  return mix(under,c,mask(d));
}
vec3 drive(vec2 v,float side,vec3 back,inout float alpha){
  float x=v.x,y=v.y;
  float ax=x*side;
  // Turned spindle with fluted rings.
  float y1=y-12.*sq(x/176.);
  float w=128.+23.*ramp(-201.,-195.,y1)+19.*ramp(-179.,-176.,y1);
  float u=ax/w;
  vec3 c=back;
  if(y1< -100.&&y1> -211.&&x<w){
    c=chrome(u)+.035;
    c*=.82+.17*sin(y1*1.85);
    c*=.23+.77*cut(-159.,-121.,y1);
    c+=ice*(.56*g(y1+197.,1.9)+.34*g(y1+177.,1.4));
    c+=coral*(.87*g(y1+184.,2.)+.24*g(y1+184.,6.));
    c+=blue*.18*g(y1+165.,4.)*cos(x*2.28);
    alpha=1.;
  }
  float d=box(vec2(x,y+15.),vec2(331.,128.),87.);
  d=-smoothMax(-d,-box(vec2(x,y+63.),vec2(211.,82.),31.),21.);
  if(d<1.){
    float a=ax/331.;
    c=chrome(a)*(.74+.21*cos(d*1.7))+.016;
    c+=ice*(.81*g(d+2.,1.1)+.65*g(d+12.,1.));
    c+=coral*.5*g(d+7.,1.8)*ramp(35.,91.,y);
    c*=.78+.22*cos(d*.61);
    c+=dispersion(d+1.,.93,.8)*.54;
    alpha=max(alpha,mask(d));
    if(d< -16.){
      float face=d+16.;
      vec3 n=normalize(vec3(.48*a+.94*side*g(x-312.,18.),(y+32.)*.0031+sign(y)*g(face,12.),1.));
      vec3 R=reflect(vec3(0,0,-1),n);
      float key=R.x-.39*R.y;
      float band=ax*.0032-.00092*y;
      c=mix(vec3(.37,.12,.002),vec3(1.,.88,.25),cut(-80.,122.,y));
      c*=.46+.47*g(band+.6,.26)+.25*g(band-.31,.43)+.14*cos(8.*band);
      c+=gold*(.41*g(face+9.,4.)+.57*g(face+1.,1.3)+.27*g(y+98.,12.));
      c+=frost*(.64*g(key+.54,.07)+.35*g(key-.71,.115));
      c+=vec3(.34,.34,.27)*dispersion(band-.2,.023,.032);
      c+=ice*.31*g(band+.05,.14);
      c+=dispersion(face+3.,1.3,.85)*.64;
      c*=1.-.64*g(face+5.,1.32);
      c+=gold*.26*g(band-.84,.08);
      vec2 pin=vec2((x-212.)*side,y);
      float r=length(pin);
      c*=1.-.85*g(r-86.,10.);
      c+=gold*g(r-90.,2.)*.85;
      if(r<84.)c=bearing(pin,84.,-side*open);
      vec2 screw=vec2((x-115.)*side,abs(y+14.)-69.);
      if(length(screw)<15.)c=bearing(screw,15.,side*.4);
    }
  }
  // Recessed optical port on the centreline of the hand.
  vec2 port=vec2(ax,y+17.);
  float r=length(port);
  if(r<90.){
    float a=atan(port.y,port.x);
    c=chrome(sin(a*2.-.7))*(.68+.27*cos(r*1.84))+.04;
    c+=gold*g(r-87.,1.3)+ice*g(r-71.,1.);
    if(r<68.){
      vec2 uv=port/68.;
      c=sapphire(uv)+gloss(uv);
      c+=ice*(.12+.31*light)*g(r,21.);
    }
  }
  return c;
}
void main(){
  vec2 v=rot(tilt)*p+vec2(0.,277.);
  float side=sign(v.x);
  vec2 q=vec2(abs(v.x),v.y);
  float alpha=0.;
  vec3 c=finger(q,side,vec3(0.),alpha);
  c=drive(q,side,c,alpha);
  c+=(noise(floor(p))-.5)*.034;
  gl_FragColor=vec4(c,alpha);
}`;

export const shaft = opticalParts+`
uniform float tilt,light,finish,closure;
void main(){
  vec2 q=rot(tilt)*p+vec2(0.,277.);
  float x=q.x,y=q.y;
  float h=ramp(111.,119.,y)*cut(724.-281.*closure,738.-167.*closure,y);
  vec3 c=blue*.22*ball(q-vec2(0.,330.),vec2(110.,350.));
  c+=coral*.185*ball(q-vec2(0.,291.),vec2(397.,500.))*(1.-finish);
  c+=blue*.33*ball(q-vec2(0.,32.),vec2(310.,231.));
  c+=ice*.09*g(x,126.)*h;
  c+=(blue*(.59*g(x,10.)+.29*g(x,34.))+ice*.72*g(x,3.2)+vec3(.9)*g(x,1.22))*light*h;
  c+=ice*ball(q-vec2(0,113),vec2(49.,11.))*light;
  vec2 foot=p-vec2(sin(tilt)*458.,458.);
  float pool=light*(1.-closure);
  c+=pool*ball(foot,vec2(53.,5.))*vec3(.63);
  c+=pool*blue*.38*ball(foot,vec2(197.,23.));
  c+=ice*.31*dispersion(length(foot*vec2(.21,1.))-13.,2.,1.6)*g(foot.x,150.)*pool;
  gl_FragColor=vec4(c*cut(448.,596.,abs(p.x))*cut(422.,539.,abs(p.y)),1.);
}`;


// The missed block lives in bench coordinates, independent of the moving hand.
export const block=opticalParts+`
float face(vec2 q,vec2 u,vec2 v){
  vec2 t=inverse(mat2(u,v))*q;
  vec2 d=abs(t-.5)-.5;
  d*=vec2(length(u),length(v));
  return min(max(d.x,d.y),0.)+length(max(d,0.));
}
vec3 crystal(vec2 q,float d,float side){
  float s=q.x-.29*q.y;
  float b=q.y+.27*q.x;
  vec3 c=vec3(.018,.066,.21)+blue*(.5+.42*g(d+20.,24.));
  c+=ice*(.39*g(s+41.,35.)+.28*g(b-49.,29.)+.49*g(d+5.,5.));
  c+=vec3(.07,.58,.78)*(.63*g(s-42.,21.)+.48*g(b+71.,9.)+.52*g(d+13.,7.));
  c+=lilac*.43*g(s+76.,17.)+ice*.47*g(s+21.,4.);
  c+=dispersion(s-65.,4.2,5.)*.48+dispersion(d+2.8,1.55,1.35)*.77;
  c+=vec3(.72,.96,1.)*g(d+.76,1.16);
  c+=ice*.85*g(b-92.,4.)+ice*.51*g(d+9.,1.65);
  c=c*(1.+.53*side)+ice*.4*side;
  return c;
}
void main(){
  vec2 a=vec2(13.,-52.),u=vec2(-150.,-29.),v=vec2(119.,-39.),w=vec2(0.,157.);
  float f=face(p-a,u,w),r=face(p-a,v,w),t=face(p-a,u,v);
  float d=min(f,min(t,r));
  vec2 q=p-vec2(0.,87.);
  float foot=length(q*vec2(.15,1.))-20.;
  float glow=.31*ball(q,vec2(173.,32.))+.26*g(foot,5.)*g(q.x,112.);
  vec3 c=ice*.87+blue*.56;
  if(d<1.){
    c=crystal(p,f,0.);
    if(r<f)c=crystal(vec2(-p.x,p.y),r,-.32);
    if(t<min(f,r))c=crystal(p.yx,t,.75);
    c+=.029*(noise(floor(p))-.5);
  }
  gl_FragColor=vec4(c,max(mask(d),glow*cut(175.,247.,abs(q.x))));
}`;
