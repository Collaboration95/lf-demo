const black='#0e0b0e', red='#ff291c', white='#fffbed', acid='#ffed32';
let rng=999;
const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
const jitter=(n=1)=>(rand()-.5)*2*n;
function panelsFor(gap){
  if(gap.items.length!==gap.moves||gap.completed!==gap.moves)throw Error('The recorded strip has changed');
  rng=999;
  // The final pose gets the large panel. All earlier poses share a camera
  // angle, scale policy and gutter so the motion reads across each row.
  return gap.items.map((record,i)=>{
    const last=i===gap.moves-1;
    const x=last?940:22+(i%6)*151,y=last?20:115+Math.floor(i/6)*84;
    const w=last?960:141,h=last?759:74;
    const pts=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    const view=last
      ?{az:-.68,el:-.51,bank:.047,zoom:.62,cx:.56,cy:.69,lens:.61,tip:0}
      :{az:-.42,el:-.24,bank:0,zoom:.89,cx:.5,cy:.5,tip:0};
    return {i,record,pts,x,y,w,h,ax:x,ay:y,aw:w,ah:h,view,registration:last?1.4:0};
  });
}
function polygon(ctx,pts,color){
  ctx.fillStyle=color;
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
}
function path(ctx,str,color,stroke,weight){
  const d=new Path2D(str);
  ctx.fillStyle=color; ctx.fill(d);
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke(d);}
}
function dots(ctx,x,y,w,h,space,ink,falloff){
  ctx.fillStyle=ink;
  ctx.beginPath();
  for(let i=0;i<Math.ceil(h/space)*2;i++){
    for(let j=0;j<Math.ceil(w/space);j++){
      const u=(j+.5*(i%2))*space,v=i*space/2;
      const r=space*falloff(u/w,v/h);
      if(r>.32){ctx.moveTo(x+u+r,y+v); ctx.arc(x+u,y+v,r,0,Math.PI*2);}
    }
  }
  ctx.fill();
}
// Dry-brush speed line. Only the heel carries the full weight of the brush.
function blade(ctx,x,y,X,Y,width,ink){
  const dx=X-x,dy=Y-y,inv=width/Math.hypot(dx,dy);
  const ox=dy*inv,oy=-dx*inv;
  ctx.fillStyle=ink; ctx.beginPath();
  ctx.moveTo(x+ox*.4,y+oy*.4);
  ctx.quadraticCurveTo(x+dx*.5+ox*.23,y+dy*.5+oy*.23,X,Y);
  ctx.lineTo(x-ox*.6,y-oy*.6);
  ctx.fill();
}
function splash(ctx,p){
  ctx.save();
  polygon(ctx,p.pts,red);ctx.clip();
  const X=1168,Y=608;
  dots(ctx,700,0,1220,1080,13,black,(u,v)=>.31*Math.max(0,Math.hypot(u-.412,v-.52)*1.82-.30));
  for(let i=0;i<175;i++){
    const a=rand()*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);
    const start=168+rand()*457;
    const width=rand()**4*86+3, ink=rand()>.17?black:white;
    if(dx>.6 && dy>0)continue;
    blade(ctx,X+dx*1120,Y+dy*1120,X+dx*start,Y+dy*start,width,ink);
  }
  // Three flicks stop just shy of the fingers. The dry brush curls under
  // the elbow where "park high" reverses the long run of descents.
  ctx.save();ctx.translate(139,-74);
  path(ctx,'M 1128 623 Q 1078 612 993 608 L 1000 567 Q 1042 578 1128 623 Z',acid,black,6);
  path(ctx,'M 1112 649 L 990 683 L 998 646 Q 1037 640 1112 649 Z',acid,black,6);
  path(ctx,'M 1137 675 L 1076 750 L 1043 733 Q 1082 702 1137 675 Z',acid,black,6);
  ctx.restore();
  path(ctx,'M 1665 617 Q 1769 477 1656 367 Q 1784 453 1665 617',black);
  path(ctx,'M 1701 408 Q 1745 448 1714 544 Q 1760 472 1701 408',black);
  path(ctx,'M 1695 573 Q 1715 547 1726 520 Q 1717 560 1695 573',black);
  path(ctx,'M 1426 1011 L 1596 982 L 1812 1004 L 1750 1022 L 1900 1027 L 1560 1054 L 1472 1056 L 1556 1030 Z',black);
  path(ctx,'M 1246 1085 Q 1528 1016 1800 1030 L 1740 1023 L 1982 1008 L 1902 1078Z',black);
  for(let i=0;i<22;i++){
    let y=976+rand()*92;
    blade(ctx,1930,y,1410+rand()*400,y+9+rand()*28,rand()*9,black);
  }
  ctx.restore();
}

function setWord(ctx,str,x,y,w,h,ink,stroke=0,edge=black,font='Bangers'){
  ctx.save();
  ctx.font='100px '+font;
  const m=ctx.measureText(str);
  // Preserve the face's natural proportions, including after copy edits.
  const k=Math.min(w/Math.max(1,m.width),h/70);
  ctx.translate(x+(w-m.width*k)/2,y);
  ctx.scale(k,k);
  if(stroke){ctx.strokeStyle=edge;ctx.lineJoin='round';ctx.lineWidth=stroke;ctx.strokeText(str,0,0);}
  ctx.fillStyle=ink;ctx.fillText(str,0,0);
  ctx.restore();
}
function sound(ctx,word){
  rng=12;
  ctx.save();
  ctx.translate(921,305);ctx.rotate(-.053);
  ctx.font='100px Bangers';
  const advance=[...word].map(c=>ctx.measureText(c).width);
  const k=908/advance.reduce((a,b)=>a+b,0);
  const letters=[];
  let x=0;
  for(const [i,c] of [...word].entries()){
    const t=i/Math.max(1,word.length-1),w=advance[i]*k;
    const y=-24*Math.sin(t*Math.PI)+jitter(11);
    letters.push({c,x:x+([0,0,3,4,9,11,6,9,9,6][i]??0),y,w:w*.914,h:158+Math.abs(t-.5)*97+jitter(14),tilt:jitter(.063)+.11*(t-.5)});
    x+=w;
  }
  for(let j=0;j<3;j++){
    for(const {c,x,y,w,h,tilt} of letters){
      ctx.save();
      ctx.translate(x-(j?0:12),y+(j?0:22));ctx.rotate(tilt);
      setWord(ctx,c,0,0,w,h,j===2?acid:black,j===2?0:11);
      ctx.restore();
    }
  }
  ctx.restore();
}
export {path,blade,polygon,dots,setWord,sound,black,red,white,acid};
export {panelsFor,splash};
