import {opticalParts} from './optics.js';

// Cross-section of a spun bell. Take the wall's derivative to turn the
// bench light around its shoulder and the flared lip.
export const chime=opticalParts+`
uniform float swing,shock;
float widthAt(float y){
  float h=clamp((-y-4.)/125.,0.,1.);
  return 126.*sqrt(max(.0,1.-h*h))+62.*pow(ramp(-31.,146.,y),3.);
}
vec3 amber(vec3 n,float d,float z){
  vec3 ray=vec3(0.,0.,-1.);
  vec3 R=reflect(ray,n),T=refract(ray,n,.653);
  float u=R.x-.22*R.y,k=n.x+.57*T.x-.12*T.y;
  vec3 c=mix(vec3(.46,.15,.006),vec3(.99,.91,.37),cut(-.42,.63,n.y));
  c*=.54+.31*g(k+.37,.21)+.32*g(k-.54,.14)+.21*g(k+.13,.11);
  c+=gold*(.6*g(d,7.)+.3*g(k+.33,.34)+.27*g(k-.25,.26));
  c+=ice*.35*g(k-.08,.09);
  c+=dispersion(k-.46,.019,.023)*vec3(.31,.41,.55);
  c+=vec3(.93,.89,.76)*(.94*g(u+.76,.06)+.64*g(u-.85,.11))*ramp(-.08,.24,R.z);
  c+=pow(1.-clamp(n.z,0.,1.),4.)*vec3(.25,.53,.88);
  c+=ice*.67*g(d+2.,1.47)+gold*.57*g(d+8.,3.);
  c+=coral*.36*g(z-85.,13.);
  return c;
}
void main(){
  vec2 pivot=vec2(0.,-172.);
  vec2 v=rot(swing)*(p-pivot)+pivot;
  float x=v.x,y=v.y;
  vec3 c=vec3(0.);
  float a=0.;
  float hoop=length(v-vec2(0.,-150.));
  float wire=hoop-33.;
  if(abs(wire)<12.){
    c=chrome(sin(atan(y+150.,x)*2.+.61))+.62*gold*g(wire,6.)+ice*.59*g(wire+7.,1.3);
    a=mask(abs(wire)-11.);
  }
  float w=widthAt(y);
  float slope=(widthAt(y+.25)-widthAt(y-.25))*2.;
  float d=(abs(x)-w)/sqrt(1.+slope*slope);
  if(y> -129. && y<=139. && d<1.){
    float u=x/max(1.,w);
    float z=sqrt(max(0.,1.-u*u));
    vec3 n=normalize(vec3(u,-slope,z));
    float rim=y-23.*(1.-z);
    vec3 body=amber(n,d,y);
    body*=1.-.36*g(rim-67.,3.);
    body+=gold*g(rim-62.,2.)+.62*ice*g(rim-70.,1.7);
    body+=ice*.81*g(y+106.-.0027*x*x,2.8)*g(x+43.,41.);
    body+=gold*.38*g(y+121.,7.);
    c=mix(c,body,mask(d));
    a=max(a,mask(d));
  }
  // Rolled edge, against the dark, reflected underside.
  vec2 ring=vec2(x,(y-139.)*5.55);
  float r=length(ring);
  float t=atan(ring.y,ring.x);
  if(r<189.){
    vec3 metal=chrome(sin(2.*t+.59));
    vec3 c1=metal+gold*(.32+.62*g(r-176.,9.));
    c1+=ice*.6*g(r-184.,3.)+gold*g(r-160.,4.);
    c1*=1.-.76*g(r-168.,4.);
    if(r<158.){
      c1=.22*metal+.027+blue*.21*g(r-120.,24.);
      c1+=gold*.51*g(r-147.,3.);
      c1+=coral*.22*g(r-141.,17.);
      c1*=.55+.45*sin(t);
    }
    c=mix(c,c1,cut(184.,189.,r));
    a=max(a,cut(184.,189.,r));
  }
  vec2 tongue=rot(-swing*1.5)*(v-vec2(0.,50.))-vec2(0.,114.);
  float radius=length(tongue);
  if(radius<44.){
    vec2 st=tongue/43.;
    float z=sqrt(max(.0001,1.-dot(st,st)));
    vec3 jewel=amber(vec3(st,z),radius-43.,0.)+gloss(st);
    jewel*=.4+.6*ramp(-32.,3.,tongue.y);
    c=mix(c,jewel,mask(radius-43.));
    a=max(a,mask(radius-43.));
  }
  // Two narrow dispersed wavefronts on each side.
  if(abs(p.x)>126.){
    vec2 wave=vec2(abs(p.x)-10.,p.y+3.);
    float s=length(wave);
    float r1=s-176.-11.*shock;
    float r2=s-213.-23.*shock;
    float f=min(abs(r1),abs(r2));
    float k=cut(.39,.57,abs(atan(wave.y,wave.x)));
    vec3 pulse=gold*(.87+shock*.12)+ice*dispersion(f,2.,1.5);
    float b=(g(f,5.8)+.39*g(f,13.)+.19*g(f,26.))*k;
    b=clamp(b,0.,1.)*(1.-a);
    c=mix(c,pulse,b/(a+b+.00001));
    a+=b;
  }
  c+=.033*(noise(floor(p))-.5);
  gl_FragColor=vec4(c,a);
}`;

