import * as T from 'three';
import {silence} from './opening.js';
import {printPoses,engrave,panelMaterial} from './press.js';
import {book,rect,plate,panel,cut,local,clip,blade,dots,path,burst,word,speak,mono,hit,glide,red,black,white,acid} from './pen.js';

function docket(c,look,img){
  path(c,'M-276 -279L290 -268 276 255 258 242 239 257 219 241 193 259 162 246 138 262 105 246 86 263 61 247 36 266 13 251 -16 266 -41 252 -63 270 -86 254 -110 271 -134 256 -151 271 -175 254 -198 272 -228 259 -255 274 -271 260Z',black);
  path(c,'M-283 -290L276 -290 276 235 258 222 239 238 219 222 193 238 162 221 138 238 105 222 86 240 61 223 36 239 13 224 -16 239 -41 222 -63 237 -86 223 -110 238 -134 221 -151 237 -175 221 -198 239 -228 222 -255 238 -282 222Z',white,black,8);
  rect(c,-244,-251,480,360,black);
  if(img)c.drawImage(img,-244,-251,480,360);
  else{
    c.save();c.beginPath();c.rect(-244,-251,480,360);c.clip();
    for(let i=-573;i<260;i+=21)blade(c,i,114,i+371,-266,4,red);
    rect(c,-244,-123,480,101,black);
    speak(c,'Picture not shown',-4,-53,369,35,white);
    c.restore();
  }
  mono(c,look.time,-4,187,64,black,'center');
}
function backdrop(c){
  rect(c,0,0,1920,1080,black);
  clip(c,[[1186,20],[1900,20],[1900,1060],[1108,1060]],red,()=>{
    dots(c,1110,0,820,1080,17,black,(u,v)=>.35*Math.abs(2*v-1));
    burst(c,1525,527,511,141,970,black,318,62);
    path(c,'M1100 847L1932 879 1924 1080H1078Z',black);
  });
}
function bench(c){
  rect(c,0,0,1920,1080,black);
  rect(c,0,0,1190,718,white);
  dots(c,0,0,1190,700,13,red,(u,v)=>.359-.391*v-.161*u);
  path(c,'M-5 557 L1190 490 1191 721H-4Z',red,black,8);
  path(c,'M-2 601L390 552 2 614M10 652L592 590 -2 676M701 643L1008 575 1236 565 1146 602 940 608 1034 624Z',black);
  for(let i=0;i<18;i++)blade(c,1200,502+i*8,1014-197*Math.sin(i*93),510+i*9,i%4+1,black);
}
export function replay({arm,gap,photo}){
  const b=book();
  b.cel(backdrop,-12,undefined,true);
  const check=b.cel(c=>{
    local(c,0,-404,0,()=>silence(c));
    mono(c,gap.check.time+'  held: '+gap.check.held+'  '+Math.round(gap.check.confidence*100)+'%',540,863,49,white,'center');
  },3,[0,0,1171,965]);
  const bg=plate();
  bench(bg.ctx);
  const p=panel(gap.items[0],[[20,20],[1167,20],[1118,666],[20,707]],{
    anchor:[-.155,.143,0],scale:1660,cx:.535,cy:.49,az:.244,el:.235,bank:.046
  });
  p.ax=0;
  const density=1.5;
  const scan=new T.WebGLRenderTarget(Math.round(p.w*density),Math.round(p.h*density),{
    type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  scan.density=density;
  const art=engrave(printPoses(arm,[p],scan),[p],true);
  const motor=cut(p.pts,1,panelMaterial(p,art,bg.map,new T.Vector2()));
  b.group.add(motor);
  const ledger=plate(20,721,1112,1060);
  ledger.map.generateMipmaps=false;ledger.map.minFilter=T.LinearFilter;
  b.paste(ledger,25);
  const tally=plate(1131,852,1919,1080);
  tally.map.generateMipmaps=false;tally.map.minFilter=T.LinearFilter;
  b.paste(tally,26);
  const receipt=(look,img)=>b.cel(c=>{
    local(c,1544,144,.037,()=>word(c,img?'The next photo':'The model’s photo',0,0,img?510:564,83,white,12));
    local(c,1530,535,.047,()=>docket(c,look,img));
  },54,[1190,0,1889,859]);
  const before=receipt(gap.open),after=receipt(gap.close,photo);
  // The elapsed clock is compressed. The cut to each new pose, the tally
  // and the arrival of its row share one frame. No invented joint samples.
  const intro=1040,perMove=246,closeAt=intro+perMove*gap.items.length;
  let previous=-1;
  function stamp(count,done){
    const c=ledger.ctx;
    c.clearRect(20,721,1092,339);
    const start=Math.max(0,count-5);
    for(let i=start;i<count;i++){
      const m=gap.items[i],last=i===count-1;
      const y=781+(i-start)*65;
      if(last)path(c,'M22 '+(y-47)+'l1073 -5 -9 59 -1061 4Z',acid);
      mono(c,m.time,52,y,40,last?black:white);
      mono(c,m.why,329,y,40,last?black:white);
      mono(c,m.state,807,y,40,last?black:acid);
    }
    ledger.map.needsUpdate=true;
    const t=tally.ctx;t.clearRect(1131,852,788,228);
    word(t,count,1245,1035,Math.max(91,String(count).length*89),144,acid);
    word(t,count===1?'move':'moves',1613,964,336,79,white);
    speak(t,done?gap.seconds+' seconds between photos':'since that photo',1617,1023,done?482:439,done?34:40,white);
    tally.map.needsUpdate=true;
  }
  return {...b,art,duration:closeAt+385,alt:'Replay. The model went '+gap.seconds+' seconds without a new photo. The arm made '+gap.moves+' moves. Next photo at '+gap.close.time+'.',
    draw(t,cam,ms){
      const done=ms>=closeAt;
      const count=Math.max(0,Math.min(gap.moves,Math.floor((ms-intro)/perMove)+1));
      const code=count+Number(done);
      if(previous!==code){
        previous=code;
        if(count>0&&(!done||p.record!==gap.items.at(-1))){
          p.record=gap.items[count-1];
          printPoses(arm,[p],scan);art.reprint();
        }
        check.visible=count===0;
        motor.visible=count>0;
        stamp(count,done);
        motor.name=count?p.record.id:gap.open.id;
      }
      before.visible=!done;
      hit(after,1530,512,done?1+.056*(1-glide((ms-closeAt)/280)):0);

    }};
}
