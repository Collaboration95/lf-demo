import * as T from 'three';
import {V,PI,box,pole,flat,lit,plane,paint} from './model.js';
import {ink,frame,trim,enamel,honey,aluminium,light,apricot,mint,glow,group,cast,bulb,pose,shade,table} from './platform.js';
import {buildTrain} from './train.js';
import {palm} from './waterfront.js';
const edge=lit(0x909fb1,.74), pier=lit(0x526574,.63),
  belt=lit(0x314457,.68), signal=flat(new T.Color(.42,2.279,1.63));
const pitch=10.5;
export function viaduct(g){
  const concrete=group(g);
  box(concrete,belt,0,-1.26,0,160,.785,4.149);
  box(concrete,pier,0,-.822,0,160,.553,5.073);
  box(concrete,edge,0,-.468,0,160,.177,5.874);
  box(concrete,frame,0,-.899,2.598,160,.117,.149);
  for(const side of [-1,1]){
    box(concrete,trim,0,-.127,side*1.04,160,.238,.144);
    box(concrete,ink,0,-.221,side*2.587,160,.333,.327);
  }
  for(let x=-77;x<78;x+=.58){
    box(concrete,frame,x,-.311,0,.277,.171,3.56);
    box(concrete,ink,x,-.319,2.879,.061,.128,.053);
  }
  for(let i=-7;i<=7;i++){
    const x=(i+.5)*pitch;
    box(concrete,belt,x,-6.886,0,3.72,1.181,4.85,.208);
    box(concrete,pier,x,-4.549,0,1.99,5.215,2.781,.161);
    box(concrete,belt,x,-2.413,0,2.249,.711,3.161);
    box(concrete,pier,x,-1.964,0,3.223,.376,4.61,.049);
    for(let side of [-1,1]){
      box(concrete,pier,x+.931*side,-2.973,0,1.267,2.422,2.516).rotation.z=-side*.746;
      box(concrete,trim,x+.634*side,-4.601,1.391,.154,4.138,.128);
      box(concrete,belt,x+1.126*side,-1.678,0,.816,.286,3.12);
    }
    for(let k=-4;k<5;k++)box(concrete,ink,x+k*.303,-1.37,2.077,.18,.274,.12);
  }
  cast(concrete);
}
function halt(g,i,photo){
  const assembly=group(g,i*pitch,0,0),s=group(assembly);
  box(s,frame,0,-.612,3.101,9.83,.951,2.553,.06);
  box(s,trim,0,-.055,3.067,9.871,.263,2.712);
  box(s,edge,0,.149,3.209,9.91,.157,2.638);
  box(s,honey,0,.243,2.19,9.891,.046,.173);
  box(s,ink,0,-.509,4.373,9.804,.884,.253);
  box(s,enamel,0,-1.016,4.186,9.76,.067,.23);
  for(let j=-8;j<=8;j++){
    box(s,trim,j*.546,-.595,4.483,.268,.616,.151);
    box(s,belt,j*.546,.229,3.365,.021,.019,2.026);
  }
  for(let side of [-1,1]){
    box(s,frame,4.33*side,2.41,4.018,.205,4.381,.214);
    pole(s,trim,V(4.33*side,3.087,4.018),V(4.33*side,4.39,2.263),.1);
    pole(s,trim,V(4.33*side,3.631,4.018),V(3.217*side,4.389,4.018),.082);
    box(s,aluminium,4.33*side,1.477,4.018,.254,.332,.266);
    box(s,frame,3.141*side,.474,3.382,1.457,.472,.438);
    box(s,honey,3.141*side,.738,3.382,1.56,.105,.47,.047);
  }
  for(let k=-6;k<=6;k++)box(s,frame,k*.766,.576,4.318,.064,.719,.067);
  box(s,trim,0,.921,4.325,9.616,.072,.069);
  box(s,frame,0,4.527,3.386,9.661,.256,3.411);
  box(s,trim,0,4.705,3.386,9.795,.111,3.452);
  for(let k=-12;k<=12;k++)box(s,enamel,k*.389,4.804,3.386,.056,.071,3.36);
  box(s,frame,0,4.284,5.04,9.809,.386,.289);
  cast(s);
  const strip=flat(0x234152);
  for(let [y,z,w,h] of [[4.268,5.19,9.644,.155],[.051,4.56,9.787,.131],[-.987,4.534,9.787,.089],[4.377,2.236,8.161,.107]]){
    box(assembly,strip,0,y,z,w,h,.058);
  }
  // Each lightbox belongs to a platform. It stays dark until the train has stopped.
  const display=photo && lightbox(assembly,0,-4.175,4.79,7.58,photo,['Grip','Lift','Align'][i+1]);
  const spill=glow(assembly,0,.346,4.589,14.62,2.81,0x35ffd0,.53);
  const eave=glow(assembly,0,4.186,5.226,13.391,2.721,0x81ffe7,.54);
  return (lit,received)=>{
    if(display)display.visible=received;
    spill.visible=eave.visible=lit;
    if(lit)strip.color.copy(signal.color);else strip.color.set(0x234152);
  };
}

function lightbox(parent,x,y,z,w,{time,image},label){
  const board=group(parent,x,y,z);
  const h=w*.903;
  const shell=group(board);
  box(shell,frame,0,0,-.247,w+.432,h+.432,.452,.146);
  box(shell,trim,0,0,-.066,w+.259,h+.253,.122,.051);
  box(shell,ink,0,0,.003,w+.18,h+.178,.063,.03);

  for(const s of [-1,1]){
    box(shell,aluminium,s*(w/2+.18),0,-.13,.062,h-.301,.223);
    box(shell,frame,s*w*.39,.3,-.529,.211,h+.61,.266);
  }
  cast(shell);
  const display=group(board);
  box(display,mint,0,-h/2-.149,.009,w-.33,.047,.045);
  const map=paint(1200,1084,(c,W,H)=>{
    c.fillStyle='#082535';c.fillRect(0,0,W,H);
    c.font='700 113px Overpass';c.fillStyle='#fff1d2';c.fillText(label,43,138,590);
    c.textAlign='right';c.fillStyle='#77f6cf';c.fillText(time,W-42,138,498);
    c.drawImage(image,0,H-900,W,900);
  });
  const m=plane(display,flat(0xffffff,{map}),0,0,.045,w,h);
  m.layers.enable(1);
  return display;
}

export function crossing({root,story,camera,pictures}){
  const g=group(root,0,8.75,0);
  viaduct(g);
  const train=buildTrain(g,story.gap.items[0].state);
  const stops=[-2,-1,0,1,2].map(i=>halt(g,i,i>=-1&&i<=1?pictures[i+1]:null));
  const track=d=>V(-d,0,0);
  const shore=group(root);
  palm(shore,16.93,6.8,9.13,3.17,1.6);
  palm(shore,-17.55,6.74,10.12,3.37,-1.03);
  cast(shore,false);
  return {print:true,water:true,hour:.32,shift:-.155,skyline:18,focus:33,fov:34,
    duration:1990,target:[0,6,0],sun:[-18,28,-22],reach:35,power:2.28,
    title:'I let the model pick each move.<br>In the last run, it got <em>a photo after every move.</em>',
    draw(p){
      const clock=p*3,section=Math.min(2,Math.floor(clock));
      const f=section+T.MathUtils.smoothstep(clock-section,0,.52);
      train(track,(2-f)*pitch);
      stops.forEach((stop,i)=>stop(clock>=i-1+.58,clock>=i-1+.71));
      camera.position.set(0,5.94,36.97+1.36*(1-p)**2);
      camera.rotation.x=.076;
    }};
}
export function tower({root,story,camera,arm,pictures}){
  const run=story.runs.find(r=>r.id===story.final.run);
  const groupSide=group(root,-8,4.36,-42.32);groupSide.rotation.y=.368;groupSide.scale.setScalar(.84);
  viaduct(groupSide);
  const train=buildTrain(groupSide,story.gap.items.at(-1).state);
  const kiosk=group(root,2.76,11.44,.187);
  kiosk.rotation.y=-.141;
  lightbox(kiosk,0,0,0,4.94,pictures.at(-1),'Last run');
  const jig=group(root,-2.37,9.5,.2);
  table(jig,0,0,0,5.03,2.98);
  box(jig,enamel,0,-.57,0,4.976,.492,2.91,.082);
  box(jig,apricot,0,-.352,0,4.987,.044,2.97);
  box(jig,frame,0,-1.47,0,4.82,1.385,2.8,.081);
  for(let k=-10;k<=10;k++)box(jig,trim,k*.217,-1.412,1.409,.052,1.041,.062);
  shade(jig,.915,.012,0,2.31,1.65,.83);
  const stack=group(jig,-1.116,0,.38);stack.rotation.y=-.38;
  const red=0xfc4244,blue=0x28aff4,yellow=0xffce2b,green=0x22b77d,orange=0xfe7323;
  const course=[[yellow,red],[blue,red],[green,blue],[yellow,orange],[blue,yellow],[green]];
  const size=.28;
  course.forEach((row,level)=>row.forEach((col,i)=>{
    const position=row.length===1?0:(2*i-1)*size;
    const block=box(stack,lit(col,.49,.025),level%2?0:position,(level+.5)*size*.73,level%2?position:0,
      size*3,size*.73,size*.98,.011);
    block.rotation.y=level%2?0:PI/2;
  }));
  shade(stack,0,.01,0,1.52,1.52);
  cast(jig);
  for(const s of [-1,1])box(kiosk,frame,s*1.92,-2.855,-.529,.211,1.92,.266);
  const bench=group(root,0,7.932,0);
  box(bench,belt,0,-.545,1,35,1.033,11.622);
  for(let i=-14;i<14;i++)box(bench,pier,i,.004,.417,.976,.069,10.105);
  box(bench,honey,0,.046,-4.193,32,.019,.176);
  for(let i=-12;i<=12;i++){
    box(bench,frame,i*1.14,.633,-4.703,.056,1.39,.077);
    box(bench,light,i*1.14,1.341,-4.703,.076,.07,.083);
  }
  box(bench,trim,0,1.212,-4.717,32,.064,.067);
  box(bench,trim,0,.756,-4.717,32,.061,.052);
  for(let i=-13;i<14;i++){
    box(bench,frame,i,.044,-3.786,.025,.022,.241);
    for(let j=-2;j<=2;j++)box(bench,ink,i+.151*j,.044,-3.407,.069,.026,.236);
  }
  cast(bench);
  bulb(root,-3.63,12.11,2.78,0xffddb1,29.8,7.17);
  bulb(root,-1.361,11.416,-1.54,0x77dfff,7.56,5.867);
  const park=story.final.items.findLast(row=>row.joints);
  return {print:true,hour:.45,water:true,skyline:-164,shift:.282,focus:10.36,target:[-2.4,10.25,0],sun:[-6,16,4],reach:7,power:2.4,
    title:'<em>'+run.blocks_placed+' blocks</em> stood<br>on '+run.outcome.split(' on ')[1]+'<small>I’d also recalibrated the arm<br>and given the model a new brief.</small>',
    setup(){root.add(arm.group);pose(arm,park,-1.203,9.505,.022,7.95,-.93)},
    draw(p){
      const t=(1-p)**3;
      train(d=>V(-d,0,0),10.61+26.3*t);
      camera.position.set(-1.23*t,12.86+3.452*t,11.184+2.62*t);camera.lookAt(0,11.39,0);
    }};
}
