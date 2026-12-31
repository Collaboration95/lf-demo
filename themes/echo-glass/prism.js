// Shared by the optical experiment and the five-source replay.
export const prism=`
float tri(vec2 v, vec2 a, vec2 b, vec2 c){
  vec2 x=normalize(b-a),y=normalize(c-b),z=normalize(a-c);
  return max(max(dot(v-a,vec2(x.y,-x.x)),dot(v-b,vec2(y.y,-y.x))),dot(v-c,vec2(z.y,-z.x)));
}
vec3 facet(vec3 back,float d,vec3 coat,float fres){
  vec3 c=coat+ice*.16*g(d,17.);
  c+=dispersion(d+5.,2.8,2.2)*fres+dispersion(d+1.,1.,.44)*.7;
  return mix(back,c,mask(d));
}
vec3 glass(vec3 c,vec2 v){
  // Two faces of a crown-glass triangular prism seen from slightly above.
  vec2 A=vec2(-25,-174),B=vec2(150,124),C=vec2(-200,124);
  vec2 D=vec2(62,-204);
  float d=tri(v,A,B,C);
  float narrow=max(max(dot(normalize(vec2(298,-175)),v-D),dot(normalize(vec2(-298,175)),v-A)),
                  max(dot(normalize(vec2(-30,-87)),v-A),dot(normalize(vec2(30,87)),v-B)));
  float s=v.x-v.y*.585;
  float k=v.x+v.y*.585;
  vec3 right=vec3(.14,.26,.66)+.57*ice*g(s-122.,15.)+.26*lilac*g(k-24.,44.);
  right+=spectrum(v.y*.017)*.37*g(s-101.,29.);
  right+=dispersion(s-151.,6.,5.)*.62;
  c=facet(c,narrow,right,.41);
  vec3 front=vec3(.017,.049,.21)+blue*.3*g(k+47.,102.)+lilac*.24*g(v.y-53.,71.);
  front+=spectrum(.036*s+2.)*g(k+123.,21.)*.59;
  front+=dispersion(v.y-98.+v.x*.049,6.,5.7)*.41;
  front+=ice*.24*g(s-12.,17.)+blue*.27*g(k+76.,14.);
  front+=ice*.55*g(k+116.,3.)+blue*.51*g(d+18.,5.);
  front+=vec3(.084,.15,.24)*ramp(12.,32.,s);
  front+=vec3(.53,.69,.91)*g(v.y-122.,4.);
  front+=dispersion(d+13.,2.,1.2)*.29;
  c=facet(c,d,front,.65);
  return c;
}
`;
