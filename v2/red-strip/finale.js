import * as T from 'three';
import {book,local,clip,plate,panel,rect,path,dots,burst,word,speak,hit,glide,pop,red,black,white,acid,impact} from './pen.js';
import {panelsFor,sound,backdrop} from './strip.js';
import {silence} from './opening.js';
import {drawStack} from './turn.js';
import {watcher} from './machine.js';
import {brass,ring} from './bell.js';
import {proofs} from './experiment.js';

// The center gutter is the whole day: one column per event. Whitespace is
// a picture reaching the model. The longest stretch of ink is the story.
function gutter(c,story){
  const beats=story.runs.map(r=>r.beat).join('');
  const k=1066/beats.length;
  rect(c,82,626,1066,39,white);
  local(c,82,626,0,()=>{
    for(let i=0;i<beats.length;i++){
      if(beats[i]==='o')continue;
      rect(c,i*k,0,k+.09,39,beats[i]==='x'?red:black);
    }
  });
}
function day(c,story,photo){
  rect(c,50,85,1123,913,white);
  rect(c,63,100,1098,883,black);
  // The opening check, the run and the capstone.
  local(c,71,21,0,()=>silence(c),.293,.223);
  path(c,'M78 261L379 256 375 313 78 316Z',black);
  local(c,220,305,-.027,()=>word(c,'Nothing.',0,0,176,40,white));
  clip(c,[[900,113],[1147,113],[1147,612],[830,612]],white,()=>{
    dots(c,803,103,375,520,10,red,(u,v)=>.37-.27*v);
    path(c,'M821 514L1177 421 1160 630H788Z',red,black,6);
    burst(c,997,345,190,58,381,black,941,19);
    local(c,526,193,0,()=>drawStack(c,story.runs.at(-1).blocks_placed),.346,.386);
    local(c,981,586,-.059,()=>word(c,story.runs.at(-1).blocks_placed+' standing.',0,0,251,58,acid,10));
  });
  gutter(c,story);
  // The replay runs back across the bottom of the same sheet.
  clip(c,[[917,678],[1148,678],[1148,967],[888,967]],red,()=>{
    dots(c,879,667,292,325,11,black,(u,v)=>.33*v);
    local(c,1017,809,.093,()=>{
      rect(c,-95,-108,191,239,black);rect(c,-102,-118,191,239,white);
      c.drawImage(photo,-89,-104,165,124);
      word(c,'Next photo',-6,65,154,32);
      word(c,story.gap.close.time,-6,104,149,32);
    });
  });
  clip(c,[[655,678],[906,678],[876,967],[628,967]],acid,()=>{
    dots(c,595,659,335,337,12,red,(u,v)=>.47-.21*v);
    local(c,207,674,0,()=>watcher(c),.358,.435);
  });
  clip(c,[[411,678],[641,678],[617,967],[350,967]],red,()=>{
    burst(c,489,830,122,88,295,black,117,16);
    local(c,493,853,.28,()=>brass(c),.32);
    local(c,392,691,0,()=>ring(c),.255);
  });
  local(c,211,815,-.046,()=>{
    local(c,-141,-258,0,()=>proofs(c,story,'trace',true),.279,.315);
    local(c,-406,-112,0,()=>proofs(c,story,'definition',true),.279,.315);
  });
}
function endpaper(c){
  rect(c,0,0,1920,1080,black);
  clip(c,[[0,0],[1301,0],[1240,82],[1252,101],[1237,210],[1256,230],[1222,376],[1248,412],[1222,481],[1251,563],[1226,639],[1232,677],[1235,789],[1251,820],[1248,912],[1302,1030],[1290,1080],[0,1080]],red,()=>{
    dots(c,0,0,1323,1111,19,black,(u,v)=>.32*Math.hypot(u-.55,v-.5)+.1);
    burst(c,610,523,529,83,1186,black,1144,66);
  });
}
export function finale({arm,story,gap,photo,qr}){
  const b=book();
  const field=b.cel(endpaper,-30,undefined,true);
  b.group.remove(field);
  b.cel(c=>day(c,story,photo),0,[32,49,1203,1032]);
  const bg=plate(),ctx=bg.ctx;
  const panels=panelsFor(gap).slice(0,-1).map(p=>{
    const pts=p.pts.map(([x,y])=>[75+.347*x,311+.284*y]);
    const m=panel(p.record,pts,p.view,0);
    Object.assign(m,{ax:p.ax,ay:p.ay,aw:p.aw,ah:p.ah,i:p.i,z:2});
    backdrop(ctx,m);return m;
  });
  const main=panel(gap.items.at(-1),[[408,113],[887,113],[818,612],[326,612]],
    {az:-.68,el:-.51,bank:.047,zoom:.74,cx:.574,cy:.642,lens:.61},.29);
  Object.assign(main,{ax:791,ay:0,aw:1129,ah:1080,z:3});
  panels.push(main);
  clip(ctx,main.pts,red,()=>{
    dots(ctx,292,94,628,536,9,black,(u,v)=>.55*Math.hypot(u-.45,v-.5)-.075);
    burst(ctx,518,371,207,189,758,black,27,45);
    burst(ctx,522,368,256,72,715,white,199,27);
    path(ctx,'M589 612L869 588 864 637H539Z',black);
    impact(ctx,486,406,.57,.013);
  });
  const {art}=b.pose(arm,panels,bg);
  b.cel(c=>{
    local(c,404,236,.025,()=>{c.translate(-921,-305);sound(c,main.record.state+'!')},.493);
    local(c,478,555,-.08,()=>{
      ellipseBalloon(c);
      word(c,gap.moves+' moves',0,-1,193,44);
      speak(c,'Same photo.',0,41,205,31);
    });
  },10,[282,21,986,655]);
  const sheet=b.group;
  // Tilt the entire physical sheet, leaving the QR parallel to the screen.
  const pivot=new T.Group();
  const dx=612-960,dy=0;
  sheet.position.set(-dx,-dy,0);
  pivot.position.set(dx,dy,0);pivot.rotation.z=.067;pivot.add(sheet);
  const front=book();
  front.group.add(field,pivot);
  front.cel(c=>{
    local(c,648,560,-.067,()=>rect(c,-562,-457,1124,914,black));
  },-6,[0,0,1293,1080]);
  const moral=front.cel(c=>{
    speak(c,'I gave the motors',1574,86,491,44,white);
    local(c,1577,206,-.035,()=>word(c,gap.moves+' panels.',0,0,493,96,acid));
    speak(c,'Next time I’ll trace',1573,290,507,41,white);
    word(c,'what the agent did',1573,370,584,62,white);
    word(c,'and what it saw.',1570,444,516,61,white);
    speak(c,'From panel one.',1571,518,413,46,acid);
  },42,[1232,0,1920,544]);
  const mark=front.cel(c=>{
    rect(c,1349,561,451,451,'white');
    c.imageSmoothingEnabled=false;
    c.drawImage(qr,1349,561,451,451);
  },60,[1311,540,1864,1075]);
  return {...front,art,duration:1780,alt:'I gave the motors '+gap.moves+' panels. Next time I’ll trace what the agent did and what it saw. From panel one. The next photo arrived at '+gap.close.time+'.',
    draw(t,cam){
      const u=glide(t/.79);
      cam.position.set(-731*(1-u),-298*(1-u),1750*(.169+.831*u));
      cam.rotation.z=.067*(1-u)-Math.sin(u*Math.PI)*.078;
      hit(moral,1677,220,1,687*(1-glide((t-.49)/.309)));
      hit(mark,1568,777,pop((t-.73)/.231));
    }};
}
function ellipseBalloon(c){
  path(c,'M-142 -12C-139 -91 150 -90 146 2Q148 45 100 59L143 86 64 66Q-158 81 -142 -12Z',white,black,8);
}
