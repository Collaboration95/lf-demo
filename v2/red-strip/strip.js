import * as T from 'three';
import {W,H,plate,cut,printPoses,engrave,panelMaterial,pageVS} from './press.js';

const black='#0e0b0e', red='#ff291c', white='#fffbed', acid='#ffed32';
let rng=999;
const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
const jitter=(n=1)=>(rand()-.5)*2*n;
const lerp=(a,b,t)=>a+(b-a)*t;
const split=y=>944-y*.222;
function panelsFor(gap){
  rng=999;
  const panels=[];
  const rows=[
    [1.26,1.05,1,.84,.86,.83,1,1.29],
    [1.18,1,.98,.89,1.35],
    [1.44,1.02,.91,.83,.95],
    [.94,1.13,.96,.99,.81,1.42],
    [1.1,1,1,1,1.12],
    [1.18,1,1,.97,.86,.79,.82],
    [.92,.94,.98,.94,1,1.65]
  ];
  const ys=[[20,20],[141,152],[315,298],[477,454],[627,595],[780,750],[898,873],[1060,1060]];
  const bind=(pts,view,ax,ay,aw,ah,row,col)=>{
    const xx=pts.map(v=>v[0]),yy=pts.map(v=>v[1]);
    const x=Math.floor(Math.min(...xx)), y=Math.floor(Math.min(...yy));
    const w=Math.ceil(Math.max(...xx))-x,h=Math.ceil(Math.max(...yy))-y;
    const i=panels.length;
    panels.push({i,pts,x,y,w,h,ax,ay,aw,ah,row,col,view,record:gap.items[i]});
  };
  for(let row=0;row<rows.length;row++){
    const weights=rows[row];
    const total=weights.reduce((a,b)=>a+b,0);
    const rake=([0,1,-1,1,-1,1,-1][row])*.025;
    let t=0;
    weights.forEach((w,col)=>{
      const a=t,b=t+=w/total;
      function point(u,lower,d){
        const [y1,y2]=ys[row+lower];
        const off=(u<=.001||u>=.999)?0:(.97-.23*Math.cos(u*12))*rake*(lower?1:-1);
        const pad=(row===0&&!lower||row===rows.length-1&&lower)?0:5;
        const y=lerp(y1,y2,u+off)+(lower?-pad:pad)+jitter(1.3);
        return [lerp(18,split(y)-8,u+off)+d*4.8+jitter(1),y];
      }
      const pts=[point(a,0,1),point(b,0,-1),point(b,1,-1),point(a,1,1)];
      const i=panels.length;
      const view={
        az:[.34,.14,.18,.62,.45,.34,.22][row]+jitter(.045),
        el:[.23,.15,.07,.37,.26,.17,.2][row],
        bank:jitter(.055),zoom:.95, cx:.51,cy:.53,tip:0
      };
      if([7,12,13,23,28,41].includes(i)) Object.assign(view,{az:-.73,el:-.16,tip:.85,zoom:1.73,cy:.74,cx:.49,bank:-.21});
      // Shoot under the wrist flange so its paired slots never face the reader.
      if(i && gap.items[i].why===gap.items[0].why)Object.assign(view,{az:.12,el:.13,zoom:.875,cy:.603,bank:-.076});
      if([2,10,16,17,20,21,26,34,39].includes(i))Object.assign(view,{az:-.29,el:-.14,zoom:1.01,cy:.52,bank:.07});
      if([5,6,14,19,31,32,36,37].includes(i))Object.assign(view,{az:-.42,el:-.47,zoom:2.17,tip:.93,cx:.46,cy:.686,bank:-.12});
      const x1=Math.round(788*a),x2=Math.round(788*b);
      bind(pts,view,x1,ys[row][0],x2-x1-1,ys[row+1][0]-ys[row][0]-2,row,col);
    });
  }
  bind([[split(20)+5,20],[1900,20],[1900,1060],[split(1060)+5,1060]],
    {az:-.68,el:-.51,bank:.047,zoom:.718,cx:.626,cy:.645,lens:.61,tip:0},790,0,1130,1080,7,0);
  if(panels.length!==gap.moves || gap.items.length!==gap.moves || gap.completed!==gap.moves)throw Error('The recorded strip has changed');
  return panels;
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
function backdrop(ctx,p){
  const {x,y,w,h,pts,i}=p;
  ctx.save();
  const emph=[7,12,13,23,28,41].includes(i);
  const dark=(i && p.record.why==='servo start')||[5,6,14,19,31,32,36,37].includes(i);
  const bg=dark?black:emph?red:white;
  polygon(ctx,pts,bg);ctx.clip();
  if(dark){
    dots(ctx,x,y,w,h,9,red,(u,v)=>.24-.18*v);
  }else if(!emph){
    dots(ctx,x,y,w,h,7,red,(u,v)=>.20-.23*v-.05*u);
  }
  const horizon=y+h*(.82+jitter(.04));
  polygon(ctx,[[x,horizon],[x+w,horizon-h*.07],[x+w,y+h],[x,y+h]],dark?red:emph?black:red);
  if(!emph){
    blade(ctx,x+w,horizon-h*.087,x,horizon,3,black);
    blade(ctx,x+w,y+h*.93,x+w*.23,y+h*.92,8,black);
    for(let k=0;k<9;k++){
      const ty=y+h*(.83+rand()*.17);
      blade(ctx,x+w,ty,x+w*rand(),ty+jitter(3),rand()*3,black);
    }
  }
  if(emph||dark){
    for(let k=0;k<28;k++){
      const t=rand()*Math.PI*2, dx=Math.cos(t)*w, dy=Math.sin(t)*h, f=.18+rand()*.3;
      blade(ctx,x+w*.46+dx,y+h*.55+dy,x+w*.46+dx*f,y+h*.55+dy*f,rand()*15+2,dark?white:black);
    }
  }else{
    for(let k=0;k<6;k++){
      const ty=y+h*(.21+rand()*.54);
      blade(ctx,x,ty,x+w*(.12+rand()*.27),ty-h*.1,rand()*2.7+.9,black);
    }
  }
  ctx.restore();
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
  path(ctx,'M 1128 623 Q 1078 612 993 608 L 1000 567 Q 1042 578 1128 623 Z',acid,black,6);
  path(ctx,'M 1112 649 L 990 683 L 998 646 Q 1037 640 1112 649 Z',acid,black,6);
  path(ctx,'M 1137 675 L 1076 750 L 1043 733 Q 1082 702 1137 675 Z',acid,black,6);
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
  ctx.translate(x,y);
  ctx.scale(w/m.width,h/m.actualBoundingBoxAscent);
  if(stroke){ctx.strokeStyle=edge;ctx.lineJoin='round';ctx.lineWidth=stroke;ctx.strokeText(str,0,0);}
  ctx.fillStyle=ink;ctx.fillText(str,0,0);
  ctx.restore();
}
function chorus(ctx,p){
  const {i,record,x,y,w,h}=p;
  const bold=[7,12,18,23,28,41].includes(i);
  if(!bold && ![0,3,8,15,25,29,38].includes(i))return;
  ctx.save();
  ctx.translate(x+w*.5,y+h*(i===7?.37:bold?.31:.32));ctx.rotate(-.13+jitter(.052));
  const width=Math.min(w*.81,153),height=Math.max(25,width*.227);
  setWord(ctx,record.state,-width/2,0,width,height,bold?white:black,12,bold?black:white);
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
    const t=i/(word.length-1),w=advance[i]*k;
    const y=-24*Math.sin(t*Math.PI)+jitter(11);
    letters.push({c,x:x+[0,0,3,4,9,11,6,9,9,6][i],y,w:w*.914,h:158+Math.abs(t-.5)*97+jitter(14),tilt:jitter(.063)+.11*(t-.5)});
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
function reply(ctx,gap){
  ctx.save();
  ctx.translate(753,799);ctx.rotate(-.055);ctx.scale(.958,.898);
  ctx.lineJoin='round';
  const d='M 22 113 C 19 38 171 -6 372 9 C 602 17 733 98 689 189 Q 664 254 502 267 Q 542 295 620 317 Q 522 308 418 271 C 207 280 -9 228 22 113Z';
  path(ctx,d,white,black,12);
  setWord(ctx,gap.moves+' moves later…',129,110,453,68,black);
  setWord(ctx,'THE MODEL STILL HAD',106,174,493,40,black,1,black,'Letter');
  setWord(ctx,'THE SAME PHOTO.',159,226,391,40,black,1,black,'Letter');
  ctx.restore();
}
export function makeStrip(arm,gap){
  const panels=panelsFor(gap);
  const raw=printPoses(arm,panels);
  const bg=plate(),text=plate(0,0,955,H);
  const front=plate(706,744,1490,H),title=plate(850,0,W,380);
  const drift=new T.Vector2();
  const group=new T.Group();
  group.name=gap.from+' to '+gap.to;
  for(const p of panels){
    if(p.i===panels.length-1) splash(bg.ctx,p);
    else {backdrop(bg.ctx,p);chorus(text.ctx,p);}
    p.registration=1.5+jitter(.7);
    p.z=p.i===panels.length-1?5:-22+jitter(16);
  }
  const art=engrave(raw,panels);
  for(const p of panels){
    const mesh=cut(p.pts,p.z,panelMaterial(p,art,bg.map,drift));
    mesh.name=p.record.id;
    mesh.userData.move=p.record;
    group.add(mesh);
  }
  const addPass=({map,x,y,right:r,bottom:b},z)=>{
    const mesh=cut([[x,y],[r,y],[r,b],[x,b]],z,new T.ShaderMaterial({transparent:true,
      depthWrite:false,vertexShader:pageVS,fragmentShader:`
      varying vec2 pos; uniform sampler2D plate;
      void main(){gl_FragColor=texture2D(plate,pos);}`,uniforms:{plate:{value:map}}}));
    mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
    group.add(mesh);return mesh;
  };
  rng=12;
  sound(title.ctx,gap.items.at(-1).state+'!');
  reply(front.ctx,gap);
  addPass(text,23);
  const chant=addPass(title,82);
  const bubble=addPass(front,119);
  return {group,art,chant,bubble,panels,drift};
}

export {path,blade,polygon,dots,setWord,sound,black,red,white,acid};
export {panelsFor,backdrop};
