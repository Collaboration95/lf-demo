import * as T from 'three';
import {V,PI,box,pole,flat,lit,paint,mesh,random,between,choose} from './model.js';
import {ink,frame,trim,cream,enamel,honey,aluminium,light,apricot,mint,glow,group,cast,bulb,sign} from './platform.js';
import {rollingStock} from './train.js';

const teal=flat(new T.Color(.055,1.57,1.34)),gold=flat(new T.Color(2.9,.99,.143)),
  white=flat(new T.Color(1.19,1.64,1.56)),stone=lit(0x708690,.64,.28),
  wall=lit(0x375566,.61),ridge=lit(0x213744,.63),asphalt=lit(0x152939,.68),
  leaves=[0x0b5754,0x226254,0x10453e,0x1a5054,0x367d60].map(col=>lit(col,.75));
const roof=lit(0x44b9b6,.37,.39),ground=lit(0x112b40,.79);
function curve(points){
  return new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
}
function switchway(g,route,painted,high=.92,w=.85){
  const len=route.getLength(),num=Math.ceil(len/.39);
  const at=t=>route.getPointAt(t),axis=t=>route.getTangentAt(t);
  function beam(x,y,width,height,mat){
    const p=[],ids=[];
    for(let i=0;i<=num;i++){
      const t=i/num,a=at(t),dir=axis(t),b=V(-dir.z,0,dir.x);
      for(let [dx,dy] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
        const q=a.clone().addScaledVector(b,x+dx*width*.5);
        p.push(q.x,y+high+dy*height*.5,q.z);
      }
      if(i)for(let k=0;k<4;k++){
        const a=(i-1)*4+k,b=(i-1)*4+(k+1)%4;
        ids.push(a,a+4,b,b,a+4,b+4);
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ids);
    const buf=geo.toNonIndexed();buf.computeVertexNormals();mesh(g,buf,mat);
  }
  beam(0,-.406,1.53*w,.535,ridge);beam(0,-.163,1.513*w,.121,asphalt);
  for(let side of [-1,1]){
    beam(side*.373*w,.014,.072,.131,aluminium);
    beam(side*.734*w,-.131,.102,.16,wall);
  }
  beam(0,.117,.136,.052,painted);
  for(let i=0;i<num;i++){
    const t=i/num,q=at(t),u=axis(t);
    box(g,trim,q.x,high-.049,q.z,.133,.098,w*1.116).rotation.y=-Math.atan2(u.z,u.x);
    if(i%10===0){
      box(g,ridge,q.x,high*.43-.52,q.z,.475,high+.65,.851);
      box(g,wall,q.x,high-.639,q.z,.831,.153,1.058);
    }
  }
}
function arrow(g,x,z,mat=gold,a=0,y=1.15){
  const node=group(g,x,y,z);node.rotation.y=a;
  for(let s of [-1,1])box(node,mat,0,0,s*.202,.68,.107,.167).rotation.y=s*.72;
}
function station(g,x,z,w,d,h,cap=true){
  const base=group(g,x,h,z);
  box(base,ridge,0,-h*.5-.216,0,w-.27,h+.352,d-.36);
  box(base,trim,0,-.363,0,w,.362,d,.099);
  box(base,stone,0,-.11,0,w,.224,d,.092);
  for(let k=-w/2+.51;k<w/2;k+=.548)box(base,wall,k,.004,0,.019,.011,d-.06);
  for(let side of [-1,1]){
    box(base,honey,0,.019,side*(d*.5-.193),w-.22,.022,.103);
    box(base,apricot,0,-.258,side*d*.5,w-.335,.051,.023);
    for(let i=-w/2+.26;i<w/2-.18;i+=.49){
      box(base,frame,i,-h*.52,side*(d*.5-.156),.067,h-.522,.139);
      box(base,apricot,i+.204,-h*.52,side*(d*.5-.161),.317,Math.max(.081,h-.833),.063);
    }
  }
  if(!cap)return;
  for(let s of [-1,1]){
    const frameX=s*(w/2-.431);
    for(let end of [-1,1]){
      box(base,frame,frameX,.487,end*(d/2-.411),.106,1.12,.121);
      box(base,trim,frameX,.967,end*(d/2-.411),.153,.164,.178);
    }
    box(base,trim,frameX,.824,0,.087,.066,d-.719);
  }
}
function stairs(g,x,z,w,d,height){
  const b=group(g,x,0,z);
  for(let j=0;j<13;j++){
    const a=(j+.5)*d/13,h=(j+1)/13*height;
    box(b,stone,0,h*.5,a,w,h,d/13);
    box(b,cream,0,h,a-d/26,w,.029,.049);
    if(j%4===0)for(let s of [-1,1])box(b,trim,s*w/2,h+.212,a,.05,.521,.051);
  }
  for(let s of [-1,1])pole(b,mint,V(s*w/2,.52,0),V(s*w/2,height+.52,d),.048);
  return b;
}

function canopy(g,x,z,w,d){
  const n=group(g,x,0,z);
  for(let side of [-1,1]){
    const slat=group(n,0,2.001,side*d*.25);slat.rotation.x=.165*side;
    box(slat,roof,0,0,0,w,.135,d*.52);
    box(slat,light,0,-.088,side*d*.251,w,.061,.063);
    for(let dx=-w/2+.133;dx<w/2;dx+=.248)box(slat,enamel,dx,.079,0,.035,.067,d*.52);
    for(let dx=-w/2+.233;dx<w/2;dx+=1.535)box(n,trim,dx,.91,side*d*.37,.085,1.871,.092);
  }
}
function park(g,x,z,w,d){
  const geo=new T.IcosahedronGeometry(1,0);
  box(g,wall,x,-.185,z,w,.415,d,.21);
  box(g,leaves[0],x,.046,z,w-.19,.118,d-.19);
  for(let i=0;i<w*d*1.3;i++){
    const q=between(-.44,.44)*w,r=between(-.43,.43)*d,h=between(.3,.94);
    mesh(g,geo,choose(leaves),x+q,h*.64,z+r).scale.set(h*.676,h*.953,h*.838);
  }
}
function estate(g){
  box(g,ground,0,-.79,0,80,1,55);
  // Low-rise blocks, back streets and lamp pools around the cutaway.
  for(let side of [-1,1]){
    const n=group(g);if(side===-1)n.rotation.y=PI;
    for(let j=-31;j<34;j+=.9)box(n,stone,j,-.269,12.68,.463,.025,.052);
    for(let j=-28;j<30;j+=3.48){
      const h=between(.25,3.76);
      box(n,wall,j,h/2,15.768,3.231,h,3.899);
      box(n,trim,j,h,15.768,3.38,.116,4.016);
      box(n,asphalt,j,h+.058,15.768,3.04,.04,3.7);
      box(n,wall,j+.277,h+.224,15.2,1.558,.369,1.498);
      for(let k=-1;k<=1;k+=.36)for(let y=.41;y<h-.063;y+=.485){
        box(n,random()>.58?apricot:ink,j+k,y,13.799,.214,.218,.071);
      }
    }
    for(let k=-30;k<30;k+=2.9){
      box(n,trim,k,.391,11.838,.071,1.539,.072);
      box(n,light,k,1.198,11.838,.172,.14,.212);
      if(random()<.39){
        box(n,random()>.6?aluminium:roof,k,-.133,12.206,.939,.329,.385,.109);
        box(n,ink,k,.058,12.206,.48,.12,.338,.059);
        box(n,light,k-.475,-.082,12.206,.037,.081,.269);
      }
    }
  }
  for(let [x,z,w,d] of [[-20,7.6,8,3],[-13,-7.8,6.7,2],[-7,10,11,2.13],[15,-7.1,12,3.9],[21.8,5.6,3.5,6],[-23,-8.4,9,3.1]])park(g,x,z,w,d);
}
function board(g,x,z,y,w,h,lines,logo){
  const tex=paint(Math.round(w*164),Math.round(h*164),(c,W,H)=>{
    c.fillStyle=logo?'#fffbea':'#071827';c.fillRect(0,0,W,H);
    c.textAlign='center';c.textBaseline='middle';
    const inset=logo?H*.86:0;
    if(logo)c.drawImage(logo,0,H*.08,H*.84,H*.84);
    for(const [text,pos,size,col] of lines){
      c.fillStyle=col??(logo?'#0b2231':'#ffefd6');
      c.font='700 '+Math.round(size*149)+'px Overpass';
      c.fillText(text,(W+inset)*.5,pos*H+7,W-inset-81);
    }
  });
  const board=group(g,x,y,z);board.rotation.x=-.99;
  sign(board,0,0,0,w,h,tex,logo?cream:trim);
  board.children[2].position.z=.055;
  board.children[2].material.userData.printed=true;
  for(let side of [-1,1])box(g,frame,x+side*(w*.5-.31),y*.5,z-.193,.127,y,.116);
}
export function interchange({root,camera,story,logo}){
  root.position.y=3;
  const g=group(root);

  estate(g);
  for(let j=-2;j<=2;j++){
    const z=j*1.948+2.25;
    switchway(g,curve([[-29,z],[-18,z],[-15.4,z],[-12.8,2.25],[-10.6,2.25]]),gold,.92+j*.001,.79);
    canopy(g,-22.63,z,3.762,1.334);
  }
  switchway(g,curve([[-11.6,2.25],[0,2.25],[28,2.25]]),gold);
  // A separate line from the trace to the counter, returning as a score.
  const loop=curve([[-3.43,1.98],[-5.23,-.56],[-6.7,-3.62],[-5.8,-5.67],[-2.63,-6.22],[2.69,-6.22],[5.57,-5.612],[6.98,-3.32],[6.39,-1.327],[3.14,2.25]]);
  switchway(g,loop,teal,.95);
  for(let i=0;i<3;i++){
    const z=7.62+i*1.38;
    const way=curve([[1,2.25],[3.869,2.71],[6.188,4.626],[7.76,z-.371],[11,z],[15.656,z],[18.46,z]]);
    switchway(g,way,white,.93+i*.002,.77);
    // Independent buffer stops. No route from Experiments to the watcher's advice.
    for(const side of [-1,1]){
      pole(g,trim,V(17.73,1,z+.285*side),V(18.222,1.53,z+.285*side),.08);
    }
    box(g,frame,18.23,1.246,z,.286,.816,1.047);
    box(g,apricot,18.18,1.662,z,.29,.087,1.041);
    box(g,cream,18.19,1.671,z,.31,.097,.373);
  }
  station(g,19.55,9,1.92,4.33,1.34,false);
  for(let [x,z,w,d,h] of [[-17.31,-3.673,7.28,2.51,1.41],[-9.84,.356,6.56,2.213,1.61],
    [0,-.104,8.87,3.316,2.32],[10.57,.147,6.342,2.741,1.75],[18.635,.398,6.66,2.278,1.65],
    [0,-7.882,10.946,2.02,1.395],[12.16,5.683,10.549,2.61,1.36],
    [0,4.378,10.31,2.134,1.15],[-10.977,4.361,6.53,1.988,1.075]]){
    station(g,x,z,w,d,h);
  }
  for(let x of [-3.7,3.7])stairs(g,x,-4.72,1.178,3.01,2.32);
  for(let x of [-1.51,0,1.51]){stairs(g,x,8.33,1.237,2.83,1.29).rotation.y=PI}
  for(let x of [-3.548,3.548,-11.663])canopy(g,x,4.332,2.934,1.657);
  canopy(g,11.675,-3.197,7.982,2.097);
  canopy(g,19.417,-3.197,5.968,2.097);
  for(let k=0;k<7;k++){
    box(g,trim,-2.298+k*.773,1.596,4.257,.265,.767,.798,.089);
    box(g,mint,-2.298+k*.773,1.986,4.423,.189,.056,.134);
  }
  // Concourse edge and skylights cut away along the main track.
  for(let j of [-1,1]){
    for(let k=0;k<5;k++){
      const x=j*(2.332+k*.48);
      pole(g,trim,V(x,1.169,3.618),V(x,3.311,2.353),.055);
      pole(g,trim,V(x,3.311,2.353),V(x,2.528,1.14),.055);
      box(g,teal,x,3.308,2.353,.488,.068,.098);
    }
  }
  arrow(g,-6.251,2.25);arrow(g,6.55,2.25);arrow(g,14.602,2.25);
  arrow(g,-6.56,-3.863,teal,1.41);arrow(g,6.459,-1.275,teal,-2.216);
  for(let j=0;j<3;j++)arrow(g,16.265,7.62+1.38*j,white);
  const label='#ffb958',aqua='#72efce';
  board(g,-17.26,-3.587,3.179,8.06,3.51,[['Five logs',.224,1.452],
    ['Two chats, robot jobs,',.568,.765,label],['photos, terminal',.823,.765,label]]);
  board(g,-9.704,.423,3.411,6.739,2.474,[['My replay',.281,1.39],['Original times',.742,.926,label]]);
  board(g,0,.319,4.083,9.067,2.945,[['Local Langfuse',.309,1.299],['Traces and scores',.717,.86]],logo);
  board(g,10.456,.356,3.393,6.801,2.554,[['My AI watcher',.285,1.092],['Reads Langfuse',.743,.854,label]]);
  board(g,18.834,.446,3.203,6.789,2.244,[['One next step',.479,1.264]]);
  board(g,-.569,-6.892,3.228,10.55,2.47,[['My counter',.275,1.285],['Moves between photos',.728,.858,aqua]]);
  board(g,8.555,-3.393,2.771,7.284,1.737,[['Writes score back',.464,1.073,aqua]]);
  board(g,12.86,5.669,3.279,12.94,2.48,[['Langfuse Experiments',.26,1.195],['Same watcher, same moments, different inputs',.721,.735,aqua]]);
  for(let i=-2;i<3;i++){
    const n=group(g,-13.22+i*1.24,0,7.812);
    box(n,wall,0,.46,0,.932,1.42,2.274);
    box(n,frame,0,1.17,0,1.124,.15,2.47);
    for(let k=-2;k<=2;k++)box(n,trim,0,1.26,k*.395,.825,.087,.107);
    box(n,i%2?apricot:mint,0,.659,1.155,.427,.141,.036);
  }
  for(let z of [-8.55,8.55])for(let x of [-20,-16,-7.56,4.235,20]){
    box(g,trim,x,1.09,z,.078,2.741,.077);
    box(g,light,x,2.46,z,.11,.118,.275);
    glow(root,x,2.49,z,.943,.829,0xffb651,.67);
  }
  cast(g);
  g.traverse(o=>{if(o.material?.userData.printed)o.layers.enable(1)});
  for(const [x,y,z,col,power] of [[-13,4.2,4,0xffaf61,19],[.8,5.39,3.74,0xffbc66,47],[12,4.3,6.15,0x5dfff3,19],[1,4,-5.648,0x39fff2,37]])bulb(root,x,y,z,col,power,12.38);
  const car=rollingStock(true,story.gap.items[0].state);root.add(car);
  car.rotation.y=PI/2;car.scale.setScalar(.339);
  const packet=group(root);
  for(let k=0;k<4;k++)box(packet,teal,0,.16,-k*.24,.224,.19,.151);
  const sliding=[];
  for(let j=0;j<3;j++){
    const c=car.clone();root.add(c);c.scale.setScalar(.268);
    sliding.push(c);
  }
  return {print:true,noCity:true,hour:.62,reach:28,fov:20,power:2.36,sun:[-25,36,9],target:[0,3,0],focus:54,duration:1870,
    title:'I put the day back in order after the hackathon.',
    draw(p){
      const t=(1-p)**3;
      camera.position.set(-3*t,3+68.5-5*t,38+8*t);
      camera.lookAt(0,4.351,0);
      car.position.set(-6.9-14*t,.986,2.25);
      const u=.04+.88*T.MathUtils.smoothstep(p,.19,.88);
      packet.position.copy(loop.getPointAt(u));packet.position.y=1.13;
      const tangent=loop.getTangentAt(u);packet.rotation.y=Math.atan2(tangent.x,tangent.z);
      sliding.forEach((c,i)=>c.position.set(12.24+i*1.397-T.MathUtils.smoothstep(1-p,0,.38)*2.637,.997,7.62+i*1.38));
    }};
}
