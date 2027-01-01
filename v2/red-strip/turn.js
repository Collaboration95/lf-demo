import {book,local,clip,rect,path,ellipse,blade,dots,polygon,word,speak,mono,hit,pop,glide,red,black,white,acid} from './pen.js';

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
function drawStack(c,n){
  const list=[];
  for(let i=0;i<n;i++){
    const h=Math.floor(i/2),along=!(h%2),p=(i===n-1?0:i%2?-1.16:1.16)-.46;
    const cross=i===n-1||!along;
    list.push({x:cross?-1.72:p,z:cross?p:-1.72,w:cross?3.44:.92,d:cross?.92:3.44,h,i,cap:i===n-1,belowCap:i>=n-3});
  }
  // The top is across the two rails.
  for(let i=0;i<n;i++)timber(c,list[i]);
}
export function victory({story,tower,text}){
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
  const choice=b.cel(c=>{
    local(c,465,116,-.026,()=>{
      text.method.forEach((line,i)=>speak(c,line,0,109*i,829,76,i===1?acid:white));
    });
  },38,[0,0,964,390]);
  const prints=b.cel(c=>{
    local(c,458,635,-.032,()=>{
      rect(c,-324,-248,648,552,black);
      rect(c,-320,-260,640,532,white);
      // Exclude the bottom-right corner of the original 420 x 315 frame.
      c.drawImage(tower,0,0,396,297,-304,-244,608,456);
      mono(c,text.time,0,257,39,black,'center',550);
    });
  },62,[75,347,842,958]);
  const result=b.cel(c=>{
    local(c,1461,969,-.095,()=>word(c,text.result,0,0,834,59,white,11,black));
  },91,[888,742,1920,1080]);
  const speech=b.cel(c=>{
    path(c,'M-27 866Q57 923 166 926C377 886 870 895 892 969C940 1091 65 1091 59 983Q59 962 82 951Q8 921 -27 866Z',white,black,10);
    speak(c,text.change[0],469,973,675,35);
    speak(c,text.change[1],469,1024,640,35);
  },98,[0,853,941,1080]);
  return {...b,duration:1780,
    draw(t,cam){
      const u=glide((t-.218)/.41);
      cam.position.set(420*(1-u),121*(1-u),1750*(.448+.552*u));
      hit(choice,500,190,1,-970*(1-glide((t-.29)/.28)));
      hit(prints,458,635,1,0,734*(1-glide((t-.49)/.24)));
      hit(result,1447,917,pop((t-.64)/.22));
      hit(speech,0,873,glide((t-.77)/.23));
    }};
}
