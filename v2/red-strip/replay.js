import * as T from 'three';
import {silence} from './opening.js';
import {printPoses,engrave,panelMaterial} from './press.js';
import {book,rect,plate,panel,cut,local,blade,path,polygon,word,speak,mono,hit,glide,red,black,white,acid} from './pen.js';
import {panelsFor,splash} from './strip.js';

function receipt(c,time,img,text){
  local(c,984,887,-.037,()=>{
    path(c,'M-188 -177H188V167L-181 173Z',white,black,10);
    rect(c,-166,-122,332,235,black);
    if(img)c.drawImage(img,-158,-122,316,237);
    else{
      c.save();c.beginPath();c.rect(-166,-122,332,235);c.clip();
      for(let i=-414;i<172;i+=21)blade(c,i,114,i+240,-127,4,red);
      rect(c,-166,-41,332,78,black);
      speak(c,text.hidden,0,9,288,29,white);
      c.restore();
    }
    speak(c,img?text.after:text.before,0,-137,300,27);
    mono(c,time,0,154,38,black,'center',312);
  });
}
function movingArm(arm,b,bg,view){
  const p=panel(view.record,view.pts,{
    anchor:[-.155,.143,0],scale:1320,cx:.55,cy:.67,az:.244,el:.235,bank:.046
  });
  p.ax=0;
  const density=1.35;
  const scan=new T.WebGLRenderTarget(Math.round(p.w*density),Math.round(p.h*density),{
    type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  scan.density=density;
  const art=engrave(printPoses(arm,[p],scan),[p],true);
  const motor=cut(p.pts,2,panelMaterial(p,art,bg.map,new T.Vector2()));
  b.group.add(motor);
  return {art,motor,pose(record){
    p.record=record;printPoses(arm,[p],scan);art.reprint();
  }};
}
export function replay({arm,gap,photo,text}){
  const b=book(),bg=plate();
  const panels=panelsFor(gap);
  const hero=panels.at(-1);
  for(const p of panels.slice(0,-1))polygon(bg.ctx,p.pts,white);
  splash(bg.ctx,hero);
  b.cel(c=>{
    for(const p of panels.slice(0,-1))polygon(c,p.pts,'#44181a');
    // Show the earlier empty close only until the first move begins.
    c.save();c.beginPath();c.rect(hero.x,hero.y,hero.w,hero.h);c.clip();
    local(c,880,-161,0,()=>silence(c),.907);
    c.restore();
  },-1);
  const {art}=b.pose(arm,panels,bg);
  const panels3D=b.group.children.slice(-panels.length);
  panels3D.forEach((o,i)=>{o.name=panels[i].record.id});
  const live=movingArm(arm,b,bg,hero);
  art.addEventListener('dispose',()=>live.art.dispose());
  b.cel(c=>{
    path(c,'M23 25L923 17 911 94 21 99Z',white);
    mono(c,text.check,462,71,37,black,'center',855);
    path(c,'M940 20H1900V253L940 289Z',black);
    speak(c,text.source,1540,944,635,55,white);
  },9);
  const before=b.cel(c=>receipt(c,text.openTime,null,text),38,[753,684,1215,1080]);
  const after=b.cel(c=>receipt(c,text.closeTime,photo,text),39,[753,684,1215,1080]);
  const ledger=plate(11,765,784,1077),tally=plate(934,0,1919,309);
  for(const layer of [ledger,tally]){
    layer.map.generateMipmaps=false;layer.map.minFilter=T.LinearFilter;
    b.paste(layer,25);
  }
  function stamp(count,done){
    const c=ledger.ctx;
    c.clearRect(11,765,773,312);
    const start=Math.max(0,count-5);
    for(let i=start;i<count;i++){
      const [time,action,state]=text.rows[i],last=i===count-1;
      const y=824+(i-start)*56;
      if(last)path(c,'M21 '+(y-38)+'l744 -5 -8 53 -734 3Z',acid);
      mono(c,time,44,y,32,last?black:white,'left',175);
      mono(c,action,239,y,32,last?black:white,'left',291);
      mono(c,state,551,y,32,last?black:acid,'left',197);
    }
    ledger.map.needsUpdate=true;
    const t=tally.ctx;
    t.clearRect(934,0,985,309);
    local(t,1416,161,-.029,()=>{
      word(t,count+' '+(count===1?text.single:text.plural),0,0,870,123,acid);
      speak(t,done?text.end:text.waiting,0,80,838,57,white);
    });
    tally.map.needsUpdate=true;
  }
  const intro=1460,period=260,closeAt=intro+period*gap.moves;
  let previous=-1;
  return {...b,art,duration:closeAt+405,draw(t,cam,ms){
    const done=ms>=closeAt;
    const count=Math.max(0,Math.min(gap.moves,Math.floor((ms-intro)/period)+1));
    const code=count+Number(done);
    if(code!==previous){
      previous=code;
      panels3D.forEach((o,i)=>{o.visible=i<count;o.position.y=0});
      live.motor.visible=count>0&&count<gap.moves;
      if(live.motor.visible)live.pose(gap.items[count-1]);
      stamp(count,done);
    }
    before.visible=!done;
    hit(after,984,887,done?1+.089*(1-glide((ms-closeAt)/302)):0);
    // While the left page fills, each real pose receives its own ink strike.
    if(count&&count<gap.moves)hit(panels3D[count-1],panels[count-1].x,panels[count-1].y,1,0,-15*(1-glide((ms-intro)%period/102)));
  }};
}
