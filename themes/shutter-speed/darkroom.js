import {exposeEye,stroke,room,glow,spill,stops,random} from './light.js'

// The same photographic negative in the enlarger and both developing trays.
export function darkroom({bg:g,story,long}){
  const tau=2*Math.PI,r=random(485),amber='#fbff81',paper='#f3f0f8',ink='#101016'
  const steel=['#343039','#a7a3af','#545361','#181722','#46434c','#bfc8de','#191924','#625962','#ecdbcb','#343039']
  const black=['#0b0910','#524348','#27242c','#15151a','#101115','#1d1e23','#5a647c','#0c0b0e']
  const copper=['#441618','#ff7065','#ffae94','#fb583e','#992124','#570c11','#e94a3f','#50181c']
  const ramp=(gradient,colors)=>stops(gradient,colors.map((c,i)=>[i/(colors.length-1),c]))
  const sweep=(x,y,colors,angle=0)=>ramp(g.createConicGradient(angle,x,y),colors)
  const H=(x,w,colors)=>ramp(g.createLinearGradient(x,0,x+w,0),colors)
  const V=(y,h,colors)=>ramp(g.createLinearGradient(0,y,0,y+h),colors)
  function rect(x,y,w,h,c,rad=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,rad);g.fill()}
  function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  function poly(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
  function line(path,c,w){
    g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(path))
  }
  function text(txt,x,y,size,c=paper,mono=false){
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
    g.font=mono?'600 '+size+'px GeistMono':'810 '+size+'px Anybody'
    g.fillText(txt,x,y)
  }
  function arrow(x,y,w,angle=0,c=amber){
    g.save();g.translate(x,y);g.rotate(angle)
    g.shadowBlur=17;g.shadowColor=c+'60'
    rect(0,-5,w-15,10,c,3)
    poly('M'+w+' 0l-36 -23v46Z',c)
    g.restore()
  }
  function axle(x,y,size=1){
    g.save();g.translate(x,y);g.scale(size,size)
    disk(0,0,23,'#0a080c')
    disk(0,0,21,sweep(0,0,steel))
    disk(0,0,16,sweep(0,0,black,-.5))
    disk(0,0,13,sweep(0,0,steel,.5))
    g.rotate(-.48);rect(-10,-2,20,4,'#111',1)
    g.restore()
  }
  function reel(){
    g.save();g.translate(234,326)
    glow(g,18,53,290,280,'0,0,0',1)
    disk(-5,9,147,'#09070e')
    disk(0,0,148,sweep(0,0,steel,-1.2))
    disk(0,0,145,sweep(0,0,black,.68))
    disk(0,0,137,sweep(0,0,steel))
    disk(0,0,134,sweep(0,0,['#24232f','#8c8187','#38354a','#413846','#b7bcd3','#353650','#181723','#24232f'],.45))
    for(let j=0;j<6;j++){
      g.rotate(tau/6)
      disk(-2,88,37,'#c2b2a0')
      disk(0,86,37,'#0c090e')
      g.save();g.beginPath();g.arc(0,86,33,0,tau);g.clip()
      for(let rad=125;rad>50;rad-=2){
        disk(0,0,rad,rad%4===1?'#502022':'#290f12')
      }
      g.fillStyle=H(-34,68,['#110910f7','#fb4e2918','#ff795373','#18080aaf'])
      g.fillRect(-36,50,72,72)
      g.restore()
      axle(0,39,.29)
    }
    disk(0,0,33,sweep(0,0,copper))
    axle(0,0);g.restore()
  }
  function cylinder(x,y,w,h,colors){
    rect(x-w/2,y,w,h,H(x-w/2,w,colors),Math.min(h/3,11))
    rect(x-w/2+4,y+1,w-8,1,'#ffffff66')
    rect(x-w/2+4,y+h-3,w-8,3,'#0504068c')
  }
  function negative(x,y,w){
    g.save();g.translate(x,y);g.scale(w/400,w/400)
    rect(-200,-42,400,84,'#100b10',4)
    exposeEye(g,-153,0,.29);exposeEye(g,153,0,.29)
    const step=218/long.length
    long.forEach((e,i)=>stroke(g,{x:-109+step*(i+.5),y:0},i,step,48))
    g.restore()
  }
  function feed(){
    // Source runs leave separate bands of tiny optical marks on the feed.
    g.save()
    g.translate(252,442)
    const d='M0 0 C174 65 168 -113 352 -113'
    line(d,'#07060c',61);line(d,'#8b4038',56);line(d,'#2f1416',51)
    const runs=story.runs
    for(let i=0;i<runs.length;i++){
      const beat=runs[i].beat
      for(let j=0;j<beat.length;j++){
        const u=j/beat.length,v=1-u
        const x=522*u*v*v+504*u*u*v+352*u**3
        const y=195*u*v*v-339*u*u*v-113*u**3
        rect(x,y-15+i*4,1.45,2.8,beat[j]==='o'?'#ffeda3':'#ff5d5f')
      }
    }
    for(let i=0;i<28;i++){
      const u=i/28,v=1-u
      const x=522*u*v*v+504*u*u*v+352*u**3,y=195*u*v*v-339*u*u*v-113*u**3
      for(const sign of [-1,1])rect(x,y+sign*22-2,7,5,'#100e14',1)
    }
    g.restore()
  }
  function enlarger(){
    g.save();g.translate(769,0)
    glow(g,0,355,440,411,'245,61,38',.27)
    // Rounded lamp housing, enamel reflector and serrated adjustment wheels.
    poly('M-169 295Q-175 166 0 164Q175 166 169 295Z',H(-170,340,copper))
    for(let i=-6;i<=6;i++)rect(17*i-5,210,10,48,'#311014',5)
    cylinder(0,262,365,27,black);cylinder(0,277,389,14,steel)
    for(let sign of [-1,1]){
      cylinder(sign*201,301,52,59,steel)
      cylinder(sign*224,286,24,92,black)
      for(let j=0;j<16;j++)rect(sign*224-10,290+j*5.3,20,1.4,'#ffffff47')
    }
    cylinder(0,287,394,103,black)
    negative(0,336,358)
    cylinder(0,382,375,16,steel)
    for(let j=0;j<7;j++){
      const w=314-j*13
      cylinder(0,398+12*j,w,16,black)
      rect(-w/2+3,398+12*j,w-6,12,V(398+12*j,12,['#ffffff52','#0000001c','#000000c9']),5)
    }
    cylinder(0,479,225,17,steel)
    cylinder(0,495,168,55,black)
    for(let x=-79;x<=79;x+=4)rect(x,500,2,32,'#0008')
    cylinder(0,537,177,8,copper)
    cylinder(0,545,156,14,steel)
    glow(g,0,559,236,31,'255,128,67',.74)
    rect(-70,555,140,5,'#fff9d1',4)
    g.restore()
  }
  function loupe(){
    g.save();g.translate(1282,327)
    g.save();g.rotate(-.74)
    cylinder(0,120,37,64,steel)
    cylinder(0,165,65,207,black)
    for(let i=0;i<22;i++)rect(-32,181+i*8,64,3,'#06061090',1)
    cylinder(0,167,69,13,steel)
    cylinder(0,352,67,20,copper)
    g.restore()
    for(const [radius,colors,angle] of [[161,steel,2],[155,black,0],[144,steel,.2],[141,black,-1],[133,steel,.78]])disk(0,0,radius,sweep(0,0,colors,angle))
    disk(0,0,128,V(-126,252,['#244593','#06081c','#152760']))
    for(let i=0;i<120;i++){
      g.rotate(tau/120)
      rect(-.8,144,1.6,i%5?5:9,'#fff4d788')
    }
    g.beginPath();g.arc(0,0,127,0,tau);g.clip()
    exposeEye(g,0,0,.86)
    glow(g,-63,-98,113,55,'99,169,255',.65)
    line('M-91 -66Q-42 -132 39 -105','#eef9ffbc',6)
    line('M30 116Q89 101 114 37','#719fff',3)
    g.restore()
  }
  function print(){
    g.save();g.translate(1703,326);g.rotate(.088)
    glow(g,-20,50,215,270,'0,0,0',.9)
    rect(-118,-133,236,284,'#0c0a0e',6)
    rect(-118,-137,236,281,V(-137,281,['#af9d8d','#f1e8d4','#fffdee','#ffeed2','#c8aea6']),4)
    rect(-98,-117,196,180,'#171623',1)
    g.save();g.beginPath();g.rect(-98,-117,196,180);g.clip()
    glow(g,15,-27,164,124,'255,70,34',.53)
    g.translate(0,-26);g.scale(.67,.67)
    line('M-89 60Q-53 -36 76 -50','#ff493b',32)
    line('M-89 60Q-53 -36 76 -50','#ffd9b7',12)
    poly('M108 -53L27 -107L31 3Z','#fff6b0')
    g.restore()
    text('Next step',0,105,36,ink)
    cylinder(0,-156,72,36,black)
    rect(-23,-190,46,46,'#201c21',8)
    rect(-13,-181,26,22,'#09090b',3)
    g.restore()
  }
  function tray(x,y,title,c){
    g.save();g.translate(x,y)
    glow(g,0,58,357,127,'0,0,0',.94)
    poly('M-206 -57L-223 27Q-224 94 -204 98H204Q224 94 223 27L206 -57Z',H(-223,446,black))
    const path='M-189 -84H189Q200 -84 205 -69L223 29Q226 50 204 52H-204Q-226 50 -223 29L-205 -69Q-200 -84 -189 -84Z'
    poly(path,V(-84,137,['#11111b',c+'4c','#262328']))
    line(path,'#0a090c',16);line(path,c,6)
    g.save();g.transform(1,0,0,.76,0,-18)
    negative(0,0,371)
    g.restore()
    for(let j=0;j<36;j++){
      const x=r()*318-160
      rect(x,r()>.5?-73+r()*14:13+r()*23,r()*39,1.8,c+'80')
    }
    text(title,0,78,34)
    g.restore()
  }
  function beam(x,c){
    g.save();g.globalCompositeOperation='lighter'
    poly('M704 558H834L'+(x+182)+' 806H'+(x-182)+'Z',V(558,248,[c+'93',c+'28',c+'44']))
    for(let j=0;j<55;j++){
      const f=r()-.5
      line('M'+(769+f*130)+' 558L'+(x+f*364)+' 810',c+'0c',r()*7)
    }
    glow(g,x,810,350,132,c==='#ff4230'?'255,30,22':'64,118,254',.3)
    g.restore()
  }
  function scorer(){
    g.save();g.translate(254,766)
    for(let j=0;j<26;j++){
      g.rotate(tau/26)
      rect(-9,87,18,24,V(87,24,['#998075','#473b3f','#cabfc1']),3)
    }
    disk(0,0,95,sweep(0,0,steel))
    disk(0,0,85,sweep(0,0,black))
    for(let j=0;j<30;j++){
      g.rotate(tau/30);rect(-1.5,64,3,14,'#e6d8d9')
    }
    disk(0,0,58,sweep(0,0,copper));axle(0,0,1.2)
    g.restore()
  }

  room(g,false,796)
  spill(g,716,798,1270,368,.87)
  spill(g,1168,816,1260,360,.92,'blue')
  feed();reel();beam(706,'#ff4230');beam(1196,'#407bff');enlarger();loupe();print()
  arrow(410,287,88);arrow(1019,329,77);arrow(1479,329,69)
  text('Day logs',234,96,58);text('Local Langfuse',769,96,58);text('Watcher',1282,96,58)
  text('Replay',451,242,27,amber,true)
  rect(609,414,320,46,H(609,320,steel),5)
  rect(612,417,314,40,'#15131a',4)
  text('Traces and scores',769,437,26,paper,true)
  scorer()
  text('Our code',254,593,40)
  text('Moves per look',254,944,36,amber)
  line('M371 767 Q446 767 446 696V556Q446 514 495 514H572','#fbff81',5)
  arrow(550,514,60)
  tray(706,823,'Trace only','#ff7860');tray(1196,823,'Trace + scores','#79baff')
  text('Experiment',950,990,49)
  line('M1440 828H1644Q1696 828 1696 776V744M1696 642V617Q1696 571 1650 571H1627',amber,5)
  arrow(1631,571,61,Math.PI)
  text('Compare',1696,680,35)
  text('advice',1696,719,35)
}
