import {book,local,path,ellipse,rect,blade,dots,word,speak,mono,hit,pop,glide,red,black,white,acid} from './pen.js';

function bolt(c,x,y,r=9){
  ellipse(c,x,y,r,r,white,3);
  blade(c,x-r*.6,y+r*.63,x+r*.56,y-r*.72,5,black);
}
function vent(c,x,y,n,k){
  for(let i=0;i<n;i++)path(c,'M'+(x+i*k)+' '+y+'l2 -25 7 -5 -1 29Z',black);
}
function arrow(c,x,y,a,k=1,col=acid){
  local(c,x,y,a,()=>{
    path(c,'M-106 -14H-52L-63 -37 8 0 -63 37 -52 14H-106Z',col,black,7);
  },k);
}
function plateEdge(c,x,y,w,h){
  path(c,`M${x} ${y}h${w}v${h}h-${w}Z`,white,black,9);
  blade(c,x+6,y+h-7,x+w,y+h-16,6,black);
  for(const j of [x+14,x+w-14])bolt(c,j,y+h*.51,6);
}
// The five paper trails run under a single drum seen broadside.
function drum(c,text){
  local(c,429,475,-.103,()=>{
    path(c,'M-109 -159L-61 -201H70L110 -173 116 162 72 195 -58 198 -102 166Z',black,black,11);
    path(c,'M-90 -159Q-38 -184 74 -169L90 -147 94 139 62 172Q-23 192 -86 154Z',red,black,6);
    path(c,'M-71 -159L-47 -165 -40 163 -66 156Z',white);
    path(c,'M-38 -165L-28 -168 -28 161Z',black);
    path(c,'M47 -164Q65 -142 64 -106L66 129 42 173 92 158 108 102 100 -138Z',black);
    for(let j=0;j<14;j++)blade(c,63,153-j*22,16+8*Math.sin(j),169-j*22,6,black);
    for(const y of [-182,155]){
      path(c,`M-101 ${y}q64 -19 175 -7l22 27q-119 -9 -197 7Z`,red,black,8);
      blade(c,-93,y+10,-13,y+1,9,white);
      blade(c,15,y+6,86,y+13,10,black);
    }
    path(c,'M-123 -78H126L122 84 -119 86Z',black,black,9);
    path(c,'M-125 -91L115 -87 112 66 -128 74Z',white,black,8);
    speak(c,text.replay[0],-8,-24,198,37);
    speak(c,text.replay[1],-9,36,115,40);
    blade(c,-114,60,64,57,4,black);
  });
  path(c,'M321 295Q371 228 497 255Q388 217 321 295M355 644Q393 713 519 694Q395 728 355 644',black);
}
function hopper(c,text){
  text.inputs.forEach((name,i)=>{
    local(c,[83,39,24,39,87][i],[271,375,480,586,702][i],[.47,.21,-.02,-.245,-.49][i],()=>{
      path(c,'M0 -45L385 -34 388 52 0 43 9 30 0 16 8 3 -2 -15 9 -26Z',white,black,8);
      for(let j=0;j<17;j++)rect(c,26+15*j,-32,8,6,black);
      speak(c,name,125,15,174,30);
      blade(c,34,34,227,31,5,red);
    });
  });
  drum(c,text);
}
function body(c,logo,text){
  path(c,'M624 709L630 286 697 234H1169L1221 291 1227 676 1198 711Z',red,black,14);
  path(c,'M639 292L702 243H1165L1204 292Z',white,black,8);
  vent(c,753,283,18,20);
  for(const i of [643,1207])blade(c,i,316,i-4,674,10,white);
  plateEdge(c,664,302,523,112);
  c.drawImage(logo,688,313,86,86);
  speak(c,text.title,964,374,356,42);
  rect(c,662,420,530,197,black);
  text.crates.forEach((name,i)=>{
    const width=i%2?274:236;
    local(c,667+(i%2)*244,431+Math.floor(i/2)*61,0,()=>{
      path(c,`M0 8L10 0H${width}V52l-7 5H0Z`,i<2?acid:white,black,4);
      path(c,`M0 8H${width-9}l9 -8V52l-8 5 -1 -46Z`,red,black,3);
      speak(c,name,width/2-4,41,width-32,25);
    });
  });
  path(c,'M657 629L1195 621 1194 691 656 697Z',black);
  mono(c,text.url,924,674,48,acid,'center',485);
}
function watcher(c,text){
  local(c,1591,410,-.045,()=>{
    // The platen, the type bar and an actual sheet of advice.
    path(c,'M-208 -125L-177 -207 180 -208 218 -104 191 35 -204 24Z',black,black,12);
    path(c,'M-164 -81Q-132 -228 -218 -319L-184 -313 -165 -333 -137 -319 -119 -334 -84 -317 -59 -336 -26 -322 1 -339 21 -327 55 -343 92 -324 121 -346 139 -330 167 -343Q226 -261 160 -59Z',white,black,10);
    speak(c,text.output[0],-4,-216,278,58);
    speak(c,text.output[1],-3,-142,168,58);
    path(c,'M-226 -93H218L228 55H-236Z',red,black,12);
    path(c,'M-249 -66L251 -70 246 -37 -241 -26Z',white,black,8);
    path(c,'M-270 -75H-229V-20H-273ZM229 -89H277V-30H231Z',black,black,6);
    blade(c,-212,-47,192,-54,7,black);
    path(c,'M-234 28L-199 -7H199L251 113 257 180 -237 174Z',red,black,13);
    dots(c,-210,-11,414,98,8,black,(u,v)=>.32*v);
    path(c,'M-202 68L-180 27H178L204 66Z',black,black,6);
    blade(c,-191,16,181,11,8,white);
    path(c,'M-247 87L239 88 262 203 -256 201Z',black,black,10);
    plateEdge(c,-237,93,472,93);
    speak(c,text.watcher,1,157,343,49);
    path(c,'M183 -91L226 -182 258 -183 275 -143 236 -127 207 -79Z',white,black,9);
    blade(c,231,-160,196,-85,5,red);
  });
  path(c,'M1804 188L1821 86 1854 102ZM1824 218L1871 143 1897 172ZM1828 242L1909 229 1899 259Z',acid,black,6);
}
function counter(c,gap,text){
  path(c,'M27 1007L43 828 76 787 474 771 510 836 518 1012Z',red,black,10);
  path(c,'M49 828L87 796 455 784 475 820Z',white,black,8);
  vent(c,118,822,14,16);
  path(c,'M54 835L475 826 480 938 54 950Z',black,black,9);
  speak(c,text.count,195,898,247,42,white);
  for(const [j,ch] of Array.from(String(gap.moves)).entries()){
    const x=339+j*65;
    rect(c,x,837,61,94,white);word(c,ch,x+27,922,43,76);

  }
  path(c,'M30 969L524 955 532 1041 23 1046Z',black);
  speak(c,text.unit,267,1023,429,36,white);
  for(const x of [67,474])bolt(c,x,957);
}
function experiment(c,story,text){
  // Two proofs use identical cutoffs but their ink comes from separate calls.
  const labels=['trace','definition'];
  for(let i=0;i<2;i++){
    const calls=story.eval.calls.filter(m=>m.version===labels[i]&&m.at<story.human_call.at);
    local(c,1081+i*103,866,i?.14:-.143,()=>{
      path(c,'M-65 -79L68 -80V121L49 109 27 120 4 109 -14 119 -35 108 -64 119Z',white,black,8);
      for(let j=0;j<3;j++)rect(c,-44,-50+j*11,85,6,black);
      for(const [j,m] of calls.entries())rect(c,-48+(j%10)*10,-3+Math.floor(j/10)*14,7,11,m.right?red:black);
    });
  }
  speak(c,text.lab,1568,825,602,55,acid);
  speak(c,text.compare[0],1568,908,606,42,white);
  speak(c,text.compare[1],1568,978,548,42,white);
}
function pipes(c,text){
  path(c,'M425 457L1403 425 1400 526 419 548Z',white,black,11);
  arrow(c,611,498,-.046,.50);arrow(c,1329,477,-.035,.81);
  path(c,'M720 680Q714 850 460 845L461 918Q777 920 805 677Z',white,black,10);
  arrow(c,542,879,3.04,1.02,red);
  path(c,'M487 942Q878 962 866 800L799 812 914 726 1009 816 951 800Q994 1049 485 1032Z',acid,black,12);
  local(c,687,998,-.079,()=>speak(c,text.score,0,-3,262,37));
  path(c,'M1084 692L1084 745 1041 744 1124 792 1213 741 1166 741 1166 694Z',acid,black,7);
}
export function machine({story,gap,logo,text}){
  const b=book();
  b.cel(c=>{
    rect(c,0,0,1920,1080,red);
    dots(c,0,0,1930,1080,16,black,(u,v)=>Math.max(0,.26-.33*v-.11*u));
    path(c,'M-31 887L820 684 1122 700 1927 551 1938 1099H-29Z',black);
    for(let i=0;i<26;i++)blade(c,1920,491+i*5,1580+181*Math.sin(i*282),643+i*2,i%5+2,black);
    for(let i=0;i<20;i++)blade(c,0,787+i*7,190+109*Math.sin(i*5),749+i*2,i%6+3,black);
    pipes(c,text);
  },0,undefined,true);
  const intro=b.cel(c=>{
    path(c,'M-23 -9Q41 67 97 89C36 274 1218 261 1209 110C1207 -5 361 -12 197 43Q106 42 -23 -9Z',white,black,10);
    speak(c,text.intro[0],646,105,924,39);
    speak(c,text.intro[1],650,164,822,40);
  },81,[0,0,1253,240]);
  const feeds=b.cel(c=>hopper(c,text),17,[0,170,625,842]);
  const core=b.cel(c=>body(c,logo,text),21,[601,198,1244,760]);
  const tally=b.cel(c=>counter(c,gap,text),38,[0,739,559,1080]);
  const ai=b.cel(c=>watcher(c,text),41,[1220,0,1920,684]);
  const test=b.cel(c=>experiment(c,story,text),44,[973,675,1920,1080]);
  return {...b,duration:1470,
    draw(t){
      hit(intro,0,0,glide(t/.23));
      hit(feeds,450,489,1,-625*(1-glide(t/.29)));
      hit(core,912,713,1,0,-780*(1-glide((t-.076)/.31)));
      hit(tally,379,870,1,0,320*(1-glide((t-.32)/.24)));
      hit(ai,1440,498,pop((t-.47)/.29));
      hit(test,1134,707,glide((t-.67)/.3));
    }};
}
