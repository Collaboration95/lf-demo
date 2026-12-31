import {eye,strip,track,disk,grad} from './hardware.js';

const logo=new Image();
logo.src=new URL('./langfuse-icon.svg',import.meta.url);
export const logoReady=logo.decode();

export function lab(g,story,short){
  const dark='#01172e',lemon='#fbff81',milk='#f6ffff',aqua='#93f6ff';
  const gold=['#fffeca','#fff867','#ffce19','#e1790d','#ffc939'];
  const red=['#ffd9a5','#ff7668','#ff4348','#be183e','#fb6662'];
  const metal=['#b6faff','#489bb1','#12547b','#042141','#176080'];
  const blue=['#affdff','#51d9d0','#0994b6','#145289','#052d53','#2896ae'];
  const V=(y,h,palette)=>grad(g,0,y,0,y+h,palette);
  const H=(x,w,palette)=>grad(g,x,0,x+w,0,palette);
  function path(d,paint,border=dark,w=6){
    const p=typeof d==='string'?new Path2D(d):d;
    if(paint){g.fillStyle=paint;g.fill(p)}
    if(border){g.lineWidth=w;g.strokeStyle=border;g.stroke(p)}
  }
  function box(x,y,w,h,r,paint,border=dark,line=6){
    const p=new Path2D();p.roundRect(x,y,w,h,r);path(p,paint,border,line);
  }
  function circle(x,y,r,c,border=dark,w=6){
    const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);path(p,c,border,w);
  }
  function label(t,x,y,size=32,fill=milk,heavy=false){
    g.save();g.textAlign='center';g.textBaseline='middle';
    g.font=(heavy?'700 ':'600 ')+size+'px '+(heavy?'Unbounded':'Figtree');
    g.fillStyle=fill;g.fillText(t,x,y);g.restore();
  }
  function bolts(x,y,n,spacing){
    for(let i=0;i<n;i++){
      const X=x+spacing*i;
      disk(g,X,y+2,6,aqua);disk(g,X,y,6,dark);disk(g,X-1,y-1,3,'#6cabb6');
    }
  }
  function tube(d,w=49,paint=blue){
    g.save();g.lineJoin='round';g.lineCap='round';path(d,null,dark,w+11);
    path(d,null,paint.at(-2),w);g.translate(0,-.08*w);
    path(d,null,paint[2],w*.75);g.translate(0,-.15*w);
    path(d,null,paint[1],w*.38);g.translate(0,-.04*w);
    path(d,null,paint[0],w*.09);g.restore();
  }
  function clamp(x,y,h=82){
    box(x-13,y-h/2,26,h,7,V(y-h/2,h,metal),dark,4);
    bolts(x,y,1,0);
  }
  function arrow(x,y,a=0,s=1){
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
    path('M-43 -14 H-5 V-32 L41 0 -5 32 V14 H-43 Z',lemon,dark,6);g.restore();
  }
  g.save();g.lineJoin='round';g.lineCap='round';
  // Main water line. The lower return and the paired sample branches
  // meet the filter on different ports.
  tube('M302 385 H1695',62);
  tube('M652 548 V638 Q652 681 603 681 H481',34);
  tube('M475 826 H667 Q732 826 732 772 V541',34);
  tube('M838 538 V760 Q838 786 868 786 H1480 Q1535 786 1535 735 V571 Q1535 528 1485 528 H1355 V455',36);
  tube('M962 786 V887 Q962 914 1000 914 H1345 Q1385 914 1385 871 V786',36);
  for(const x of [355,538,1000,1132,1494,1629])clamp(x,385,95);
  arrow(446,385);arrow(1065,385);arrow(1560,385);
  label('Replay at',446,270,30,lemon);label('original times',446,306,27);
  label('History',1062,270,30,lemon);label('so far',1062,306,27);
  // Reels of the day. Each ribbon contains the actual look/move pattern for a run.
  box(110,229,228,283,35,H(110,228,metal));
  box(126,245,196,248,17,'#03263f');
  story.runs.forEach(({beat},i)=>{
    const y=258+28*i;
    box(134,y,180,21,6,'#010e23',null);
    const width=174/beat.length;
    for(let j=0;j<beat.length;j++){
      g.fillStyle=beat[j]==='o'?lemon:beat[j]==='x'?'#9a4560':'#ff5d5f';
      g.fillRect(137+j*width,y+3,width*.89,15);
    }
  });
  for(const y of [207,500]){
    box(92,y,265,46,14,V(y,46,blue));bolts(117,y+22,6,43);
  }
  for(const x of [155,224,293])box(x-14,184,28,23,6,V(184,23,gold),dark,4);
  // Main pressure vessel, with a real, complete one-move sample.
  for(const x of [649,732,837])box(x-32,543,64,59,9,V(543,59,metal));
  box(566,184,402,387,83,H(566,402,blue));
  box(587,209,360,331,56,'#031b38');
  box(605,230,324,106,32,'#f6f6f3');
  g.drawImage(logo,616,241,85,85);
  label('Traces and',802,264,27,'#061d36',true);
  label('scores',802,301,27,'#061d36',true);
  const sample=track('M666 427 H868');
  strip(g,sample,short,(sample.L-2*66*143/119)/short.length,short.length,true,66,108);
  for(const y of [168,519]){
    box(547,y,440,53,16,V(y,53,blue));bolts(580,y+26,9,47);
  }
  box(656,140,220,27,8,V(140,27,metal));
  for(let i=0;i<12;i++)box(673+i*16,145,8,16,3,dark,null);
  // A little yellow sampling sub with a sealed, upward-facing intake.
  tube('M1330 294 V225 Q1330 202 1353 202 H1390',30,gold);
  clamp(1385,202,58);
  box(1264,253,118,72,28,V(253,72,metal));
  path('M1207 351 Q1178 301 1134 292 L1147 372 1134 453 Q1183 442 1207 394Z',V(292,161,red));
  box(1187,279,293,201,100,V(279,201,gold));
  box(1207,464,217,29,14,V(464,29,metal),dark,4);
  for(let i=0;i<3;i++)box(1214+i*15,352,8,53,4,dark,null);
  eye(g,1352,378,98);
  path('M1238 314 Q1260 295 1292 296',null,'#fffedd',6);
  // Receipt printer, no advice invented for the illustration.
  box(1641,259,183,244,34,V(259,244,metal));
  box(1632,275,201,54,17,V(275,54,red));
  box(1644,301,177,17,7,dark,null);
  path('M1658 312 H1809 Q1803 446 1840 498 L1822 488 1803 504 1783 493 1763 508 1744 496 1724 512 1704 501 1684 515 Q1657 451 1658 312Z',V(312,190,['#d4eeed','#fffdee','#f9f9df','#afe8f3']),dark,5);
  for(let i=0;i<4;i++)path('M'+(1684+i*2)+' '+(353+i*29)+' h'+[100,81,106,62][i],null,i===0?'#fc5853':'#13607a',9);
  // Scoring wheel, turned by the trace. Two pipes show its input and return.
  arrow(568,681,Math.PI,.65);arrow(601,826,0,.65);
  label('Traces',565,625,31,aqua);label('Scores',605,885,31,aqua);
  circle(384,755,118,V(635,240,metal));
  for(let j=0;j<8;j++){
    g.save();g.translate(384,755);g.rotate(j*Math.PI/4);
    box(-13,-130,26,53,7,V(-130,53,red),dark,4);
    g.restore();
  }
  circle(384,755,93,V(665,180,gold));
  circle(384,755,74,'#062441');
  for(let i=0;i<8;i++){
    g.save();g.translate(384,755);g.rotate(i*Math.PI/4);
    path('M-6 -11 Q-22 -37 4 -64 Q15 -71 26 -58 Q-5 -51 6 -11Z',V(-63,58,blue),dark,2);
    g.restore();
  }
  circle(384,755,22,V(733,44,gold),dark,5);
  circle(384,755,8,V(747,16,metal),dark,3);
  circle(962,786,36,V(750,72,metal));circle(962,786,20,lemon);
  circle(1385,786,36,V(750,72,metal));circle(1385,786,20,lemon);
  arrow(1168,786,0,.68);arrow(1168,914,0,.68);arrow(1535,637,-Math.PI/2,.76);
  label('Day logs',225,104,38,milk,true);
  label('Local Langfuse',766,104,38,milk,true);
  label('Watcher',1324,104,38,milk,true);
  label('Next step',1716,104,38,milk,true);
  label('Our code',383,935,36,lemon,true);
  label('Moves per look',383,988,36);
  label('Experiment',1168,621,39,lemon,true);
  label('Same checkpoint',1168,667,32);
  label('Trace',1168,730,32,aqua);
  label('Trace + definition',1168,858,32,aqua);
  g.restore();
}
