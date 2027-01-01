import * as T from 'three';
import {V,PI,box,pole,flat,lit,plane,paint,batch,between} from './model.js';
import {ink,frame,trim,cream,enamel,honey,aluminium,copper,light,glow,group,cast,bulb,sign} from './platform.js';
import {buildTrain} from './train.js';
import {palm} from './waterfront.js';


const bronze=lit(0xd37b2a,.291,.539),
  dark=lit(0x162432,.369,.52), tile=lit(0x63818b,.42,.21),
  warm=flat(new T.Color(2.26,1.12,.379)),sea=flat(new T.Color(.176,1.753,1.394));
function post(deck,x,y,z,w,h){
  box(deck,frame,x,y,z,w,h,w,.026);
  for(let s of [-1,1]){
    box(deck,trim,x+s*w*.409,y,z+w*.5,w*.145,h,.055);
    box(deck,ink,x+s*w*.227,y,z+w*.5,w*.062,h,.013);
  }
  for(let i of [-1,1]){
    box(deck,ink,x,y+i*h*.24,z,w*1.12,.201,w*1.15,.027);
    box(deck,bronze,x,y+i*h*.24,z,w*1.13,.057,w*1.16,.017);
  }
}
function trialTrain(g,y,row,version,material){
  const base=group(g,3.831,y,0),lights=group(base);
  const shell=group(base);
  base.scale.x=.951;
  const spacing=.296,carWidth=spacing*10+.162;
  for(let i=0;i<row.of/10;i++){
    const x=(i-2.5)*carWidth;
    box(shell,frame,x,.091,-.43,carWidth,.921,.62,.116);
    box(shell,enamel,x,-.188,0,carWidth-.03,.632,1.008,.123);
    box(shell,cream,x,.041,0,carWidth-.024,.163,1.022,.038);
    box(shell,honey,x,-.041,0,carWidth-.023,.031,1.03);
    box(shell,ink,x,.395,-.004,carWidth-.028,.565,1.018,.064);
    box(shell,cream,x,.694,0,carWidth-.032,.193,.995,.075);
    box(shell,trim,x,.817,0,1.123,.105,.71,.043);
    box(shell,frame,x,.881,0,.973,.053,.511,.022);
    for(let s of [-1,1]){
      box(shell,ink,x+s*.934,-.517,0,.852,.181,.866,.057);
      for(let k of [-1,1]){
        pole(shell,frame,V(x+s*.934+k*.263,-.615,.427),V(x+s*.934+k*.263,-.615,-.425),.156,16);
        pole(shell,trim,V(x+s*.934+k*.263,-.615,.435),V(x+s*.934+k*.263,-.615,.422),.084,12);
      }
      const door=x+s*1.039;
      box(shell,trim,door,.046,.506,.591,1.022,.024);
      for(let j of [-1,1]){
        box(shell,aluminium,door+j*.146,.051,.514,.274,.997,.037);
        box(shell,enamel,door+j*.146,-.21,.534,.273,.238,.011);
        box(shell,honey,door+j*.146,-.051,.534,.272,.031,.012);
      }
    }
    for(let j=0;j<10;j++){
      const n=i*10+j,dx=x+(j-4.5)*spacing;
      box(shell,ink,dx,.337,.538,.279,.468,.046,.023);
      box(shell,trim,dx,.335,.566,.227,.396,.015,.007);
      box(shell,dark,dx,.328,.58,.213,.341,.016);
      if(n<row.right)box(lights,material,dx,.335,.596,.218,.376,.021);
    }
  }
  for(let s of [-1,1]){
    const x=s*carWidth*3;
    box(shell,enamel,x,-.147,-.06,.394,.604,.923,.142);
    box(shell,ink,x-.042*s,.32,-.05,.363,.589,.924,.139).rotation.z=.238*s;
    box(shell,cream,x-.126*s,.673,-.057,.383,.214,.882,.099);
    box(shell,warm,x+.196*s,-.035,.002,.041,.082,.747);
  }
  cast(shell,false);batch(lights);
}
function placard(g,x,y,w,h,lines){
  const face=paint(Math.round(w*204),Math.round(h*204),(c,W,H)=>{
    c.fillStyle='#091929';c.fillRect(0,0,W,H);
    c.textAlign='left';c.textBaseline='middle';
    for(let [label,dx,dy,size,col,width] of lines){
      c.fillStyle=col;c.font='700 '+Math.round(size*204)+'px Overpass';
      c.fillText(label,dx*W,dy*H,width*W);
    }
  });
  sign(g,x,y,.871,w,h,face);
  box(g,trim,x,y,.624,w+.213,h+.198,.241,.092);
}
export function trials({root,story,camera}){
  const table=story.eval.table;
  const selection=['trace','scores','definition'].map(id=>table.find(row=>row.version===id));
  const street=group(root),deck=group(street,0,8,0);
  const lime=flat(new T.Color(.257,2.153,1.214)),flash=flat(new T.Color(2.5,1.26,.286));
  const litRows=selection.map((_,j)=>j===2?lime.clone():flash.clone());
  for(let j=0;j<3;j++){
    const y=1.737-2.691*j,row=selection[j];
    trialTrain(root,8+y,row,j,litRows[j]);
    box(deck,ink,0,y-1.055,0,45,.454,1.411);
    box(deck,trim,0,y-.814,0,45,.087,1.577);
    box(deck,tile,0,y-.966,0,45,.224,1.712);
    box(deck,trim,0,y-1.222,0,45,.086,1.599);
    for(let i=-44;i<45;i++)box(deck,frame,i*.346,y-.937,.864,.048,.139,.04);
    for(let i=-3;i<=4;i++){
      const n=i*4.492+.161;
      box(deck,frame,n,y-1.279,-.551,.911,.183,1.982);
      box(deck,tile,n,y-1.429,-.554,.751,.166,1.965);
      box(deck,warm,n,y-1.36,.444,.517,.054,.078);
    }
    const white='#fff2da',yellow=j===2?'#66f6c8':'#ffbc59';
    const lines=[
      [['Trace',.055,.503,.92, .61]],
      [['Trace +',.055,.292,.68,.61],['all scores',.055,.712,.68,.61]],
      [['Trace + three lines',.055,.292,.606,.608],['No scores',.055,.718,.599,.608]]
    ][j].map(([l,x,y,s,w])=>[l,x,y,s,white,w]);
    lines.push([String(row.right),.719,.518,1.33,yellow,.247]);
    placard(deck,-9.417,y,7.375,1.896,lines);
    glow(root,3.91-8.91+row.right*.1571,8+y+.366,.688,row.right*.427,1.286,j===2?0x18eeb2:0xff9015,.216);
  }
  for(let i=-3;i<=4;i++){
    const x=i*4.492+.161;
    box(deck,frame,x,-2.897,-1.437,.386,10.587,.631);
    box(deck,trim,x,-2.789,-1.093,.21,10.39,.054);
    for(let j=0;j<3;j++)for(let s of [-1,1]){
      box(deck,frame,x+s*.558,-.148-2.691*j,-1.516,.127,1.778,.178).rotation.z=-s*.905;
    }
    box(deck,ink,x,-7.162,-1.248,1.018,1.916,1.33,.092);
  }
  cast(street,false);
  const deckLight=group(root,0,8,0);
  for(let x=-12;x<=13;x+=3.117){
    box(deckLight,frame,x,2.943,-1.27,.057,.81,.055);
    box(deckLight,warm,x,3.334,-1.287,.201,.089,.086);
  }
  batch(deckLight);
  bulb(root,-8.483,11.469,4.743,0x67bcd4,31,13);

  return {hour:.64,water:true,skyline:34,power:1.47,focus:24.43,fov:36,duration:1520,
    title:'The watcher did best with <em>three lines.</em><small>I explained the count and what '+story.runs.at(-1).worst+' and '+story.bell.limit+' meant. I graded on almost the same rule.<br>Correct calls to let the model drive, out of '+selection[0].of+' ('+selection[0].of/story.eval.tries+' moments, '+story.eval.tries+' tries each).</small>',
    draw(p){
      const t=(1-p)**3;
      camera.position.set(2.113*t,8.133,25.01+1.717*t);camera.lookAt(0,8.492,0);
      litRows.forEach((m,i)=>{
        m.color.copy((i===2?lime:flash).color).multiplyScalar(.042+.958*T.MathUtils.smoothstep(p,.14+.211*i,.395+.221*i));
      });
    }};
}

function paving(){
  const texture=paint(1536,1536,(c,w,h)=>{
    c.fillStyle='#677985';c.fillRect(0,0,w,h);
    for(let i=0;i<200000;i++){
      c.fillStyle=i%2?'#09213327':'#aaaeb549';
      c.fillRect(between(0,w),between(0,h),between(1,5),between(1,7));
    }
    for(let k=0;k<6;k++)for(let j=0;j<6;j++){
      const x=k*256,y=j*256;
      c.fillStyle='rgba(11,20,25,'+between(0,.17)+')';c.fillRect(x,y,256,256);
      c.fillStyle='#30434d';c.fillRect(x,y,5,256);c.fillRect(x,y,256,5);
      c.fillStyle='#b3bfc2';c.fillRect(x+5,y+5,1.6,249);c.fillRect(x+5,y+5,249,1.6);
    }
  });
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(1.62,19);
  const mat=lit(0xd1e2ef,.242,.311,{map:texture});
  // Pools stretched along the viewer's reflected sight line, broken by the tile joints.
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 pDeck;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npDeck=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 pDeck;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    vec3 v = normalize(pDeck-cameraPosition);
    vec2 r = pDeck.xz + v.xz * 3.45 / max(.006,-v.y);
    float glow=exp(-1.28*abs(r.x-.88))+.58*exp(-2.*abs(r.x-3.68));
    float lobe=.29+.44*smoothstep(-.74,.85,cos(r.y*1.163));
    vec3 light=vec3(.59,.242,.039)*glow*lobe;
    light+=vec3(.023,.093,.116)*exp(-abs(r.x-2.2)*1.43);
    totalEmissiveRadiance+=light*diffuseColor.rgb*3.41;`);
  };
  return mat;
}
function bench(g,x,z){
  const seat=group(g,x,0,z);seat.rotation.y=-PI/2;
  for(let s of [-1,1]){
    box(seat,trim,s*1.479,.24,0,.12,.475,.487);
    box(seat,frame,s*1.479,.035,0,.283,.078,.597);
    box(seat,frame,s*1.479,.65,-.246,.102,.702,.096).rotation.x=-.116;
  }
  for(let k=-3;k<=3;k++)box(seat,copper,0,.495,k*.082,3.896,.076,.071,.022);
  for(let k=0;k<=4;k++)box(seat,copper,0,.656+k*.087,-.254-k*.011,3.896,.076,.073,.02);
  for(let k=-2;k<=2;k++){
    pole(seat,aluminium,V(k*.906,.521,.155),V(k*.906,.736,.155),.026);
    pole(seat,aluminium,V(k*.906,.737,.155),V(k*.906,.737,-.228),.026);
  }
}
function routeSign(roof,story){
  const route=paint(3072,164,(c,w,h)=>{
    c.fillStyle='#051427';c.fillRect(0,0,w,h);
    const full=story.runs.map(r=>r.beat).join(''),spacing=w/full.length;
    c.fillStyle='#c97921';c.fillRect(0,73,w,18);
    c.fillStyle='#71fbd6';
    for(let i=0;i<full.length;i++){
      if(full[i]==='o')c.fillRect(i*spacing,33,spacing*.947,98);
      if(full[i]==='x'){c.fillStyle='#ef693e';c.fillRect(i*spacing,64,spacing,36);c.fillStyle='#71fbd6'}
    }
  });
  sign(roof,0,1.508,.107,2.643,.154,route);
}
export function end({root,story,camera,code}){
  const g=group(root,0,8.32,0),station=group(g);
  plane(g,paving(),2.91,-.003,-49.25,11.52,118).rotation.x=-PI/2;
  box(station,frame,2.924,-.526,-49.25,11.51,1,118);
  box(station,honey,-2.446,.009,-49.25,.156,.027,118);
  box(station,trim,-2.76,.013,-49.25,.144,.044,118);
  for(let k=0;k<397;k++){
    const z=6.953-k*.265;
    box(station,ink,-2.114,.011,z,.209,.029,.127);
    if(k%4===0)box(station,aluminium,-2.498,.017,z,.556,.035,.017);
    box(station,frame,-5.264,-.864,z*1.732,3.441,.122,.161);
  }
  for(let side of [-1,1]){
    box(station,trim,-5.262+side*.933,-.724,-59,.143,.193,146);
    box(station,aluminium,-5.262+side*.933,-.616,-59,.131,.051,146);
    box(station,beltMat,-5.26+side*2.44,-.799,-59,.271,.709,146);
  }
  box(station,ink,-5.26,-1.498,-59,5.11,1.076,146);
  // Platforms lit along the empty concourse. The far guard rail follows the running line.
  for(let j=0;j<30;j++){
    const z=6.29-j*4.25;
    box(station,frame,-7.748,-.223,z,.126,2.319,.134);
    box(station,trim,-7.748,.854,z,.236,.225,.244,.038);
    box(station,j%3===0?sea:warm,-7.748,.821,z,.248,.108,.258);
    box(station,trim,-7.748,.564,z,.06,.079,4.26);
    box(station,trim,-7.748,.226,z,.053,.065,4.26);
    if(j<6)glow(g,-7.748,.823,z,2.627,1.241,0xffaf42,.42);
  }
  const skyroof=group(station);
  box(skyroof,frame,2.866,4.382,-51.275,10.187,.229,121);
  box(skyroof,trim,-2.243,4.289,-51.275,.204,.27,121);
  box(skyroof,honey,-2.349,4.234,-51.275,.04,.047,121);
  for(let j=0;j<42;j++)box(skyroof,j%3?dark:trim,-2.085+j*.237,4.219,-51,.213,.144,121);
  const glass=lit(0x22526a,.18,.39);
  for(let i=0;i<19;i++){
    const z=3.62-i*5.408;
    post(station,4.169,2.074,z,.408,4.31);
    post(station,5.65,2.065,z,.264,4.21);
    box(station,frame,2.867,3.874,z,10.123,.404,.338,.062);
    pole(station,trim,V(4.163,2.742,z),V(2.152,3.839,z),.082);
    box(station,glass,6.201,2,z,.138,4.16,5.284);
    for(let k=0;k<4;k++){
      box(station,trim,6.117,k*1.066+.23,z,.156,.058,5.383);
      box(station,k%2?warm:enamel,6.112,3.287,z+k*1.315-1.948,.058,.099,1.27);
    }
    for(let x of [.88,3.708]){
      box(station,frame,x,3.694,z-2.64,.645,.216,4.111,.05);
      box(station,trim,x,3.586,z-2.64,.591,.061,4.052);
      for(let s of [-1,1])box(station,light,x+s*.111,3.546,z-2.64,.128,.063,3.948,.024);
    }
    if(i%2===0)bench(station,4.498,z-2.706);
  }
  const kiosk=group(station,2.396,1.818,0);
  for(let i of [-1,1]){
    post(kiosk,i*1.335,.072,-.287,.164,3.829);
    box(kiosk,trim,i*1.335,-1.701,-.287,.242,.237,.234,.034);
  }
  box(kiosk,frame,0,.044,-.221,2.989,3.448,.364,.133);
  box(kiosk,enamel,0,.044,-.037,2.924,3.364,.074,.031);
  box(kiosk,ink,0,.044,.008,2.869,3.341,.066,.03);
  box(kiosk,warm,0,-1.523,.055,2.674,.034,.035);
  routeSign(kiosk,story);
  const qr=paint(1230,1230,(c,w,h)=>{c.fillStyle='white';c.fillRect(0,0,w,h);c.drawImage(code,0,0,w,h)});
  const face=flat(0xffffff,{map:qr});
  plane(kiosk,face,0,0,.068,2.669,2.669);
  cast(station,false);
  station.traverse(o=>{if(o.material===face)o.layers.enable(1)});
  const train=buildTrain(g,'');
  const shadow=group(g);palm(shadow,-10.52,2.28,-12,2.942,2.84);palm(shadow,-13.648,1.689,-17.38,2.49,-2.78);cast(shadow,false);
  for(let i=0;i<3;i++)bulb(g,.28,3.322,.81-i*5.426,0xffb35b,11.17,9.16);
  bulb(g,4.423,2.564,.934,0x5eefee,4.316,6.924);
  return {print:true,water:true,hour:.74,focus:7.286,fov:45,shift:.112,skyline:-168,power:.92,sun:[-9,21,19],target:[1,9,-5],
    title:'<em>From the first hour,</em><br>log every move and<br>what the agent saw.',
    duration:1940,
    draw(p){
      const t=(1-p)**2;
      camera.position.set(-.041-.721*t,1.756+8.32,6.776+2.179*t);
      camera.rotation.set(.018,.034*t,0,'YXZ');
      train(d=>V(-5.246,-.62,-37-d+26*t),0);
    }};
}
const beltMat=lit(0x345365,.47);
