import {book,plate,panel,local,clip,rect,path,ellipse,blade,dots,polygon,word,speak,mono,hit,pop,glide,red,black,white,acid} from './pen.js';

export function turn({arm,story,gap}){
  const b=book(),bg=plate();
  const starts=gap.items.filter((m,i,all)=>!i||m.script!==all[i-1].script).slice(0,-1);
  const poses=starts.map((m,i)=>{
    const x=i*625+34;
    const p=panel(m,[[x+38,292],[x+618,292],[x+577,574],[x,574]],
      {az:-.49,el:-.21,bank:-.092,tip:.96,zoom:2.22,cx:.64,cy:.71},.63);
    clip(bg.ctx,p.pts,red,c=>{
      dots(c,x,287,641,299,12,black,(u,v)=>.49-.56*u+.09*v);
      for(let j=0;j<12;j++)blade(c,x+628,361+j*17,x+350+j*14,364+j*17,j%4+1,black);
      path(c,`M${x} 498l255 -9 -36 86H${x}Z`,black);
    });
    return p;
  });
  const {art}=b.pose(arm,poses,bg);
  const stamps=poses.map(({x,record})=>b.cel(c=>mono(c,record.time,x+29,552,36,white),38,[x,472,x+258,582]));
  const copy=b.cel(c=>{
    word(c,'A script chose the moves.',948,153,1244,103,white);
    speak(c,'The model restarted it twice without asking for a photo.',959,240,1469,42,white);
  },36,[0,0,1920,278]);
  const quote=b.cel(c=>{
    word(c,story.human_call.at,412,905,565,230,red);
    path(c,'M741 824C755 573 1806 546 1825 785C1833 859 1786 915 1703 940Q1792 1024 1950 1086Q1696 1035 1574 972C1333 1031 722 1029 741 824Z',white,black,10);
    local(c,1280,812,-.036,()=>{
      const [first,second]=story.human_call.text.split('. ');
      speak(c,first+'.',0,-49,827,46);
      const split=second.indexOf(' is ');
      speak(c,second.slice(0,split),0,25,657,49);
      word(c,second.slice(split),-3,121,619,79);
    });
  },56,[0,590,1920,1080]);
  const motors=b.group.children.slice(0,3);
  return {...b,art,duration:1380,alt:'A script chose the moves. The model restarted it twice without asking for a photo. '+story.human_call.at+'. '+story.human_call.text,
    draw(t){
      hit(copy,900,240,1,0,-292*(1-glide(t/.226)));
      motors.forEach((m,i)=>{m.visible=stamps[i].visible=t>=i*.207;});
      hit(quote,1755,1060,glide((t-.612)/.31));
    }};
}

// Eleven strokes of wood, in five crossed pairs with one cap. Project every
// corner through the same oblique view so the joints stay seated as it rises.
const project=(x,z,h)=>[1381+129*x-72*z-6*h,673-45*x-81*z-92*h];
const front=(q,s,y)=>q.map(([x,z])=>project(x,z,y+s));
function timber(c,t){
  const {x,z,w,d,h,i}=t;
  const corners=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
  const a=front(corners,0,h),b=front(corners,1,h);
  function side(p,fill,shade,wide){
    clip(c,p,fill,()=>{
      if(shade){
        const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);
        const l=Math.floor(Math.min(...xs)/10)*10,t=Math.floor(Math.min(...ys)/10)*10;
        dots(c,l,t,Math.max(...xs)-l+12,Math.max(...ys)-t+12,10,shade,(u,v)=>.21+.13*((t+v*(Math.max(...ys)-t))/1090));
      }
      for(let j=0;j<(wide?6:3);j++){
        const u=.14+.106*j;
        const [m,n]=p[0],dx=p[1][0]-m,dy=p[1][1]-n;
        const col=fill===black?red:black;
        const s=.04+.14*Math.cos(i*171+j*.2);
        blade(c,m+dx*s,n+u*92+dy*s,m+dx*(s+.28+.19*Math.sin(i*j)),n+u*92+dy*(s+.28+.19*Math.sin(i*j)),3+j%3,col);
      }
      if(wide){
        const q=p[1],dx=q[0]-p[0][0];
        for(let j=0;j<10;j++)blade(c,q[0]+(dx<0?1:-1)*j*5,q[1]+(dx<0?1:0)*j*5,q[0]-dx*.13,q[1]+32+j*4,4,black);
      }
    });
    polygon(c,p,'transparent');c.lineWidth=10;c.strokeStyle=black;c.stroke();
  }
  const left=i%4<2,cap=t.cap;
  side([b[0],b[3],a[3],a[0]],left?red:black,left?black:null,!left);
  side([b[0],b[1],a[1],a[0]],cap?acid:left?white:red,left?red:black,left);
  polygon(c,b,cap?acid:(!left?white:red));c.lineWidth=10;c.strokeStyle=black;c.stroke();
  const [x0,y0]=b[0],[x1,y1]=b[1];
  blade(c,x0+6,y0-7,x1-4,y1-7,5,white);
  if(!cap){
    const w1=x1-x0,h1=y1-y0;
    const dx=b[3][0]-x0,dy=b[3][1]-y0;
    const cast=(u,v)=>[x0+u*w1+v*dx,y0+u*h1+v*dy];
    const centers=t.belowCap?[.5]:[.15,.85];
    for(const m of centers)polygon(c,[[m-.13,0],[m+.14,0],[m+.2,.66],[m-.14,1]].map(([u,v])=>left?cast(u,v):cast(v,u)),black);
  }else{
    const [u,v]=project(.74,-.13,h+1);
    local(c,u,v,-.34,()=>{
      ellipse(c,0,0,18,10,black);blade(c,-46,7,16,7,5,white);
    });
  }
}
export function drawStack(c,n){
  const list=[];
  for(let i=0;i<n;i++){
    const h=Math.floor(i/2),along=!(h%2),p=(i===n-1?0:i%2?-1.16:1.16)-.46;
    const cross=i===n-1||!along;
    list.push({x:cross?-1.72:p,z:cross?p:-1.72,w:cross?3.44:.92,d:cross?.92:3.44,h,i,cap:i===n-1,belowCap:i>=n-3});
  }
  // The top is across the two rails.
  for(let i=0;i<n;i++)timber(c,list[i]);
}
function proof(c,img,x,y,a,time){
  local(c,x,y,a,()=>{
    rect(c,-138,-119,276,259,black);
    rect(c,-151,-136,278,260,white);
    c.drawImage(img,-138,-122,252,189);
    mono(c,time,-12,108,32,black,'center');
  });
}
export function victory({story,tower,photos}){
  const b=book(),run=story.runs.at(-1),n=run.blocks_placed;
  b.cel(c=>{
    rect(c,0,0,1920,1080,black);
    path(c,'M770 1080L991 0H1920V1080Z',red);
    clip(c,[[970,0],[1920,0],[1920,1080],[764,1080]],red,()=>{
      dots(c,746,0,1190,1110,19,black,(u,v)=>.33-.46*u-.22*v);
      path(c,'M717 984L2010 486V1077L699 1089Z',acid);
      dots(c,774,970,1165,132,13,red,(u,v)=>v*.33);
      path(c,'M921 770L1230 582 2026 372 1949 646 1285 905 1125 898 1238 842Z',black);
      for(let i=0;i<29;i++)blade(c,1940,357+i*13,1551+121*Math.cos(i*57),548+i*11,i%9+1,black);
    });
  },0,undefined,true);
  b.cel(c=>local(c,82,53,0,()=>drawStack(c,n),.955,.916),26,[872,0,1920,1080]);
  const speech=b.cel(c=>{
    path(c,'M-41 6Q58 75 157 91C505 -41 1035 68 917 268C812 436 70 407 52 221Q42 174 85 136Q4 88 -41 6Z',white,black,12);
    local(c,492,203,-.024,()=>{
      speak(c,'I recalibrated the arm',0,-19,594,44);
      speak(c,'and rewrote the brief.',0,54,599,44);
    });
  },58,[0,0,1000,408]);
  const choice=b.cel(c=>{
    word(c,'The model picked a move,',462,507,765,75,white);
    word(c,'got a photo,',326,614,485,80,acid);
    word(c,'then picked again.',385,715,611,74,white);
  },38,[27,411,917,767]);
  const prints=b.cel(c=>{
    proof(c,photos[0].img,201,901,-.071,photos[0].time);
    proof(c,photos[1].img,471,886,.051,photos[1].time);
    proof(c,tower,741,905,-.039,story.final.items.at(-1).time);
  },62,[0,729,940,1080]);
  const result=b.cel(c=>{
    local(c,1461,971,-.095,()=>word(c,n+' blocks standing.',0,0,834,110,white,11,black));
  },91,[888,742,1920,1080]);
  return {...b,duration:1780,alt:'I recalibrated the arm and rewrote the brief. The model picked a move, got a photo, then picked again. '+n+' blocks standing.',
    draw(t,cam){
      const u=glide((t-.218)/.41);
      cam.position.set(420*(1-u),121*(1-u),1750*(.448+.552*u));
      hit(speech,0,26,glide((t-.29)/.32));
      hit(choice,500,540,1,-898*(1-glide((t-.41)/.24)));
      hit(prints,352,885,1,0,411*(1-glide((t-.52)/.25)));
      hit(result,1447,917,pop((t-.767)/.23));
    }};
}
