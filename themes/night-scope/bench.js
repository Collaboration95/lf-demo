import {eye,sweep} from './signal.js';

// Draw the instrument once, separately from the luminous sweeps.
export function bench(labels,tube,runs,gap,pilot,animate) {
  const face=document.createElement('canvas');face.width=1920;face.height=1080;
  const c=face.getContext('2d'),pi=Math.PI;
  const dark='#06171d',rim='#7df1f5',steel='#34879b',blue='#123f52',
        bright='#c5ffff',gold='#f8ff70',red='#ff5755';
  c.lineJoin=c.lineCap='round';
  function label(x,y,size,txt,color='',mono=false){
    const el=document.createElement('div');
    el.textContent=txt;
    Object.assign(el.style,{left:x+'px',top:y+'px',fontSize:size+'px',color});
    if(mono)el.className='mono';
    labels.append(el);
    return el;
  }
  function paint(path,fill,line,w=3){
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(path)}
  }
  function rect(x,y,w,h,r,fill,line,lw){
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,fill,line,lw);
  }
  function disc(x,y,r,fill,line,w){
    const p=new Path2D();p.arc(x,y,r,0,2*pi);paint(p,fill,line,w);
  }
  function line(d,color,w=3,fill){paint(new Path2D(d),fill,color,w)}
  function metal(y,h,...stops){
    const gradient=c.createLinearGradient(0,y,0,y+h);
    stops.forEach((v,i)=>gradient.addColorStop(i/(stops.length-1),v));
    return gradient;
  }
  function screw(x,y){
    disc(x,y,6,dark,steel,2);line('M'+(x-3)+' '+(y+3)+'l6 -6',rim,1.6);
  }
  function chassis(x,y,w,h){
    for(const X of [x+35,x+w-92])rect(X,y+h-8,57,36,6,dark,steel,3);
    rect(x+8,y+10,w,h,31,dark,steel,4);
    rect(x,y,w,h,30,metal(y,h,'#2d7a8d','#164153','#0e3041'),rim,5);
    rect(x+12,y+12,w-24,h-24,21,null,blue,4);
    for(const X of [x+23,x+w-23])for(const Y of [y+23,y+h-23])screw(X,Y);
  }
  function dial(x,y,r,phase,color){
    c.save();c.translate(x,y);
    disc(2,8,r,dark,steel);
    disc(0,0,r,metal(-r,r*2,steel,dark),rim,3);
    for(let i=-12;i<=12;i++){
      c.save();c.rotate(i*.19);rect(-1.4,-r+5,2.8,i%3?6:12,1,i%3?rim:bright);c.restore();
    }
    disc(0,0,r*.67,dark,steel);disc(0,-2,r*.51,metal(-r*.51,r,steel,blue),rim,2);
    c.rotate(phase);rect(-3,-r*.65,6,r*.52,3,color);
    c.restore();
  }
  function spool(x,y){
    c.save();c.translate(x,y);
    disc(0,5,61,dark);disc(0,0,58,blue,rim,4);
    disc(0,0,49,dark,steel);
    for(let i=0;i<6;i++){
      c.rotate(pi/3);disc(0,33,11,steel,rim,2);
    }
    disc(0,0,14,blue,bright);disc(0,0,6,gold);
    c.restore();
  }
  function lead(d,color) {
    line(d,dark,19);line(d,color,11);line(d,'#ffffff65',3);
  }
  function jack(x,y,color){
    disc(x,y,15,dark,rim);disc(x,y,10,dark,color,4);disc(x,y,4,bright);
  }
  function arrow(x,y,color) {
    line('M'+(x-26)+' '+(y-16)+'l26 16 -26 16',color,8);
  }

  label(264,136,63,'Day logs');
  label(927,136,68,'Local Langfuse');
  label(1630,136,63,'Watcher');
  // Five sources feed the five input sockets of the scope.
  chassis(103,255,308,340);
  line('M143 326L196 412H320L372 326',gold,5);
  spool(181,335);spool(331,335);
  rect(141,442,231,112,9,dark,steel);
  // A miniature event printout. Each line starts a new run.
  const length=Math.max(...runs.map(r=>r.beat.length));
  runs.forEach((r,j)=>{
    for(let i=0;i<r.beat.length;i++){
      c.fillStyle=r.beat[i]==='o'?gold:r.beat[i]==='x'?rim:red;
      c.fillRect(156+i*199/length,453+j*11,199/length,7);
    }
  });
  chassis(567,219,716,454);
  const wires=[gold,red,rim,'#4e9cff','#ff9163'];
  for(let i=0;i<wires.length;i++){
    const a=309+i*55,b=298+i*64;
    lead('M407 '+a+' C495 '+(a+105)+' 487 '+(b-86)+' 575 '+b,wires[i]);
    jack(407,a,wires[i]);jack(575,b,wires[i]);
  }
  line('M420 232H540',gold,7);arrow(540,232,gold);

  rect(610,259,536,294,33,blue,steel,6);
  rect(618,269,520,274,28,dark,rim,3);
  for(let i=0;i<9;i++)rect(670+i*53,281,1.4,249,0,'#24515a');
  for(let i=0;i<5;i++)rect(631,306+i*50,494,1.4,0,'#24515a');
  dial(1209,327,49,.55,gold);dial(1209,460,49,-1.15,red);
  for(let i=0;i<6;i++)rect(1177,539+i*11,64,5,2,dark);
  rect(646,578,476,65,9,dark,steel,3);
  label(883,610,42,'Traces and scores',bright);
  // The external scorer plugs back into the evidence store.
  lead('M231 774V691Q231 667 255 667H480Q505 667 505 642V632Q505 610 528 610H575',rim);
  jack(575,610,rim);
  arrow(553,610,rim);
  dial(230,800,74,.78,gold);
  label(234,911,37,'Our code counts',bright);
  label(234,961,35,'moves per look',gold);

  // The shutter admits only the history preceding each checkpoint.
  line('M1312 393H1447',gold,8);arrow(1447,393,gold);
  label(1377,310,28,'History\nso far',gold,true);
  chassis(1478,221,305,444);
  rect(1503,252,255,280,105,dark,steel,4);
  for(let i=0;i<7;i++)rect(1582+i*15,539,7,22,3,dark);
  rect(1504,571,253,37,10,dark,rim,3);
  const paper=new Path2D('M1524 591H1738Q1738 641 1778 668L1813 696V813H1558V707Q1524 669 1524 591Z');
  paint(paper,metal(591,222,'#768752','#d5d968','#ffff88','#fafda8'),gold,3);
  line('M1558 707H1813',dark,3);
  for(let i=0;i<11;i++)rect(1571+i*21,792,10,5,1,blue);
  label(1684,753,43,'Next step',dark);

  // Paired branches keep the same history. No fabricated grades or totals.
  label(641,875,52,'Experiment');
  line('M831 875H869Q887 875 887 857V830Q887 811 905 811H962',rim,5);
  line('M831 875H869Q887 875 887 893V920Q887 939 905 939H962',rim,5);
  disc(866,875,8,bright);
  arrow(970,811,rim);arrow(970,939,rim);
  label(1155,811,37,'Trace',bright,true);
  label(1155,939,34,'Trace + scores',gold,true);
  line('M1328 811H1367Q1387 811 1387 831V919Q1387 939 1367 939H1328',rim,5);
  line('M1387 875H1460',rim,5);arrow(1460,875,rim);
  label(1640,884,41,'Compare\nadvice',bright);

  animate(1300,t=>{
    const {g}=tube;
    g.drawImage(face,0,0);
    sweep(g,gap,{x:677,y:330,drop:20,scale:.28,elapsed:t});
    sweep(g,pilot,{x:677,y:471,scale:.28,elapsed:t-260});
    eye(g,1630,392,t-700,.81);
    tube.show(.06);
  });
}
