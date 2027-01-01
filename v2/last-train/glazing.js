import * as T from 'three';
import {paint,gradient,between,random,flat,plane} from './model.js';

// Glancing skyline reflection in the laminated cab glass. The view vector shifts the
// reflected image as the train rounds the bend, independent of the fixed wiper.
export function cabGlass(g){
  const reflected=paint(1536,512,(c,w,h)=>{
    c.fillStyle=gradient(c,0,h,[[0,'#0c2332'],[.35,'#256283'],[.56,'#90bac4'],[.75,'#f6bf84'],[1,'#df8671']]);c.fillRect(0,0,w,h);
    for(let i=0;i<55;i++){
      let x=between(0,w),y=between(148,355),a=between(72,125);
      c.fillStyle='#244458';c.fillRect(x,y,a,520-y);
      c.fillStyle='#0e263b';c.fillRect(x,y,a*.72,520-y);
      c.fillStyle='#f9aa6b';c.fillRect(x+a-2,y,2,520-y);
      for(let u=8;u<a-4;u+=12){
        c.fillStyle='#09182a';c.fillRect(x+u,y,2,520-y);
        for(let v=y+6;v<512;v+=16)if(random()<.26){
          c.fillStyle=random()>.3?'#ffc684':'#77aab2';c.fillRect(x+u+1,v,6,4);
        }
      }
    }
  });
  reflected.wrapS=T.RepeatWrapping;
  const shader=new T.ShaderMaterial({
    uniforms:{city:{value:reflected}},
    vertexShader:`
    varying vec2 local;
    varying vec3 world;
    void main(){
      local=uv;world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:`
    uniform sampler2D city;
    varying vec2 local;
    varying vec3 world;
    void main(){
      vec3 v=normalize(cameraPosition-world);
      vec2 part=local-vec2(.5);
      vec2 uv=vec2(.4+v.x*1.48-.34*part.x,.48-v.y*1.7+.41*local.y-.15*part.x);
      vec3 reflection=texture2D(city,uv,1.).rgb;
      vec3 c=mix(vec3(.002,.006,.014),vec3(.004,.028,.051),local.y);
      c+=reflection*.115;
      float streak=local.x-local.y*.352-v.x*.472;
      c+=vec3(.006,.019,.031)*smoothstep(-.21,.18,streak)*(1.-smoothstep(.18,.2,streak));
      c+=vec3(.004,.013,.023)*smoothstep(.207,.218,streak)*(1.-smoothstep(.24,.245,streak));
      c*=.63+.37*smoothstep(.0,.15,1.-abs(part.x)*2.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  });
  plane(g,shader,0,2.548,-.069,2.664,1.075).rotation.x=-.196;
}
export function windows(){
  // Glazing partially masks the warm far doors and hanging straps.
  const image=paint(768,512,(c,w,h)=>{
    c.fillStyle=gradient(c,0,h,[[0,'#402528'],[.06,'#ffc16b'],[.1,'#ffdf91'],[.21,'#ffa64e'],[.55,'#fda351'],[.74,'#af5745'],[1,'#52283a']]);c.fillRect(0,0,w,h);
    c.fillStyle='#ffe7b3';c.fillRect(0,32,w,21);
    for(let x=-68;x<w;x+=378){
      c.fillStyle='#8d482c';c.fillRect(x,92,370,412);
      c.fillStyle='#f28d42';c.fillRect(x+5,96,359,398);
      c.fillStyle='#8c472c';c.beginPath();c.roundRect(x+31,128,291,248,21);c.fill();
      c.fillStyle=gradient(c,144,351,[[0,'#ff9e48'],[.7,'#d06735'],[1,'#783b32']]);c.beginPath();c.roundRect(x+41,139,271,224,12);c.fill();
      c.fillStyle='#ffe198';c.fillRect(x+303,128,11,242);
    }
    for(let x=23;x<w;x+=191){
      c.strokeStyle='#69382f';c.lineWidth=8;c.beginPath();c.moveTo(x,35);c.lineTo(x,94);c.stroke();
      c.beginPath();c.roundRect(x-21,93,42,45,13);c.stroke();
    }
    c.fillStyle='#492536';c.fillRect(49,0,19,h);
    c.fillStyle='#ffbc67';c.fillRect(63,0,5,h);
    for(let x=-47;x<w;x+=213){
      c.fillStyle='#63323a';c.beginPath();c.roundRect(x,402,209,171,30);c.fill();
      c.fillStyle='#422337';c.beginPath();c.roundRect(x,412,211,171,30);c.fill();
    }
    c.fillStyle=gradient(c,0,h,[[0,'#fff9cb10'],[.27,'#ffd97455'],[.64,'#d7814914'],[1,'#120f27c4']]);c.fillRect(0,0,w,h);
    c.fillStyle='#ffe0bc33';c.transform(1,0,-.47,1,0,0);c.fillRect(316,0,96,h);c.fillRect(436,0,17,h);
    c.fillStyle='#27183589';c.fillRect(0,0,w,16);
  });
  return flat(new T.Color(1.42,1.24,1.21),{map:image});
}
