import {book,local,path,ellipse,rect,blade,dots,word,speak,hit,pop,glide,red,black,white,acid} from './pen.js';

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
function paper(c,x,y,l,i,beat){
  const a=Math.atan2(480-y,434-x);
  local(c,x,y,a,()=>{
    path(c,`M0 -44Q61 -65 ${l} -31L${l} 34Q91 19 14 61L16 37 -1 22 8 8 -1 -8 11 -24Z`,white,black,8);
    for(let j=0;j<14;j++)rect(c,33+j*13,-25,7,7,black);
    for(let j=0;j<Math.floor((l-46)/5);j++){
      const m=beat[(j+i*80)%beat.length];
      rect(c,35+j*5,m==='o'?-10:0,3,m==='o'?16:24,m==='o'?red:black);
    }
    blade(c,32,34,l*.6,23,5,black);
  });
}
// The five paper trails run under a single drum seen broadside.
function drum(c){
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
    word(c,'My replay',-8,-17,198,49);
    word(c,'code',-9,46,137,49);
    blade(c,-114,60,64,57,4,black);
  });
  path(c,'M321 295Q371 228 497 255Q388 217 321 295M355 644Q393 713 519 694Q395 728 355 644',black);
}
function hopper(c,beat){
  local(c,164,291,-.092,()=>word(c,'Five logs',0,0,253,70,white,12));
  for(let i=0;i<5;i++){
    const y=[351,419,524,637,738][i],x=[191,82,40,109,205][i];
    paper(c,x,y,Math.hypot(434-x,480-y),i,beat);
  }
  drum(c);
  for(let j=0;j<7;j++)blade(c,31,686+j*10,127+j*5,650+j*4,5,black);
}
function body(c,logo){
  // Heavy cast frame, a porcelain nameplate and a feed slot along each edge.
  path(c,'M677 337 L733 244 787 220H1113L1183 297 1207 639 1164 701H658Z',black,black,15);
  path(c,'M694 319L750 247H1112L1169 308 1178 654 1119 684 684 661Z',red,black,10);
  path(c,'M725 307L756 260H1109L1141 301Z',white,black,9);
  vent(c,809,295,13,17);
  path(c,'M716 323L1121 309 1129 645 704 657Z',red,black,9);
  dots(c,733,332,385,256,7,black,(u,v)=>.183*v);
  for(let j=0;j<17;j++)blade(c,1107-j*9,644,1140-j*9,588,3.8,black);
  blade(c,729,335,718,633,10,white);
  path(c,'M1135 318L1156 329 1162 622 1146 636Z',black);
  for(const x of [653,1152]){
    path(c,`M${x} 376l38 -14 19 18 4 185 -51 10Z`,black,black,10);
    rect(c,x+9,384,21,167,red);blade(c,x+14,385,x+27,552,8,white);
  }
  plateEdge(c,749,346,350,239);
  c.drawImage(logo,846,339,166,166);
  word(c,'Local Langfuse',924,554,284,56);
  for(let i=0;i<3;i++)rect(c,764,603+i*10,325,6,black);
  for(const x of [702,1136])bolt(c,x,638);
  path(c,'M682 684L1150 666 1198 706 652 721Z',black,black,11);
  blade(c,685,684,1125,674,8,white);
}
function watcher(c){
  local(c,1591,410,-.045,()=>{
    // The platen, the type bar and an actual sheet of advice.
    path(c,'M-208 -125L-177 -207 180 -208 218 -104 191 35 -204 24Z',black,black,12);
    path(c,'M-164 -81Q-132 -228 -218 -319L-184 -313 -165 -333 -137 -319 -119 -334 -84 -317 -59 -336 -26 -322 1 -339 21 -327 55 -343 92 -324 121 -346 139 -330 167 -343Q226 -261 160 -59Z',white,black,10);
    word(c,'One next',-4,-210,278,65);
    word(c,'step.',-3,-127,188,66);
    path(c,'M-226 -93H218L228 55H-236Z',red,black,12);
    path(c,'M-249 -66L251 -70 246 -37 -241 -26Z',white,black,8);
    path(c,'M-270 -75H-229V-20H-273ZM229 -89H277V-30H231Z',black,black,6);
    blade(c,-212,-47,192,-54,7,black);
    path(c,'M-234 28L-199 -7H199L251 113 257 180 -237 174Z',red,black,13);
    dots(c,-210,-11,414,98,8,black,(u,v)=>.32*v);
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const x=-176+i*36+(j%2)*10;
      path(c,`M${x} ${j*26+9}h26l7 19h-32Z`,j%2?white:acid,black,4);
    }
    path(c,'M-247 87L239 88 262 203 -256 201Z',black,black,10);
    plateEdge(c,-237,93,472,93);
    word(c,'My AI watcher',1,163,379,57);
    path(c,'M183 -91L226 -182 258 -183 275 -143 236 -127 207 -79Z',white,black,9);
    blade(c,231,-160,196,-85,5,red);
  });
  path(c,'M1804 188L1821 86 1854 102ZM1824 218L1871 143 1897 172ZM1828 242L1909 229 1899 259Z',acid,black,6);
}
function counter(c,gap){
  path(c,'M27 1007L43 828 76 787 474 771 510 836 518 1012Z',red,black,10);
  path(c,'M49 828L87 796 455 784 475 820Z',white,black,8);
  vent(c,118,822,14,16);
  path(c,'M54 835L475 826 480 938 54 950Z',black,black,9);
  word(c,'My counter',195,916,247,57,white);
  for(const [j,ch] of Array.from(String(gap.moves)).entries()){
    const x=339+j*65;
    rect(c,x,837,61,94,white);word(c,ch,x+27,922,43,76);

  }
  path(c,'M30 969L524 955 532 1041 23 1046Z',black);
  speak(c,'Moves between photos',267,1023,429,36,white);
  for(const x of [67,474])bolt(c,x,957);
}
function experiment(c,story){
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
  word(c,'Langfuse Experiments',1580,840,548,61,acid);
  speak(c,'Same watcher, same moments.',1582,918,576,37,white);
  speak(c,'Different inputs.',1581,980,352,37,white);
}
function pipes(c){
  path(c,'M425 457L1403 425 1400 526 419 548Z',white,black,11);
  arrow(c,635,498,-.046,.81);arrow(c,1319,477,-.035,.99);
  path(c,'M720 680Q714 850 460 845L461 918Q777 920 805 677Z',white,black,10);
  arrow(c,542,879,3.04,1.02,red);
  path(c,'M487 942Q878 962 866 800L799 812 914 726 1009 816 951 800Q994 1049 485 1032Z',acid,black,12);
  local(c,687,998,-.079,()=>word(c,'Writes score',0,0,262,40));
  path(c,'M1034 687L1048 787 1216 794Q1271 792 1322 754L1486 627 1403 592 1193 707 1097 700 1108 658Z',white,black,11);
  arrow(c,1267,710,2.66,.94,red);
}
export function machine({story,gap,logo}){
  const b=book();
  b.cel(c=>{
    rect(c,0,0,1920,1080,red);
    dots(c,0,0,1930,1080,16,black,(u,v)=>Math.max(0,.26-.33*v-.11*u));
    path(c,'M-31 887L820 684 1122 700 1927 551 1938 1099H-29Z',black);
    for(let i=0;i<26;i++)blade(c,1920,491+i*5,1580+181*Math.sin(i*282),643+i*2,i%5+2,black);
    for(let i=0;i<20;i++)blade(c,0,787+i*7,190+109*Math.sin(i*5),749+i*2,i%6+3,black);
    pipes(c);
  },0,undefined,true);
  const intro=b.cel(c=>{
    path(c,'M-23 -9Q41 67 97 89C36 274 1218 261 1209 110C1207 -5 361 -12 197 43Q106 42 -23 -9Z',white,black,10);
    speak(c,'After the hackathon, I replayed the logs',646,105,924,39);
    speak(c,'as traces with the original times.',650,164,822,40);
  },81,[0,0,1253,240]);
  const feeds=b.cel(c=>hopper(c,story.runs.map(r=>r.beat).join('')),17,[0,170,625,842]);
  const core=b.cel(c=>body(c,logo),21,[619,198,1220,760]);
  const tally=b.cel(c=>counter(c,gap),38,[0,739,559,1080]);
  const ai=b.cel(watcher,41,[1220,0,1920,684]);
  const test=b.cel(c=>experiment(c,story),44,[973,675,1920,1080]);
  return {...b,duration:1470,alt:"After the hackathon, my code replayed five logs at their original times into local Langfuse. My counter reads the traces, counts moves between photos and writes the score back to Langfuse. My AI watcher reads the traces from Langfuse and suggests one next step. In Langfuse Experiments I gave the same watcher different inputs at the same moments.",
    draw(t){
      hit(intro,0,0,glide(t/.23));
      hit(feeds,450,489,1,-625*(1-glide(t/.29)));
      hit(core,912,713,1,0,-780*(1-glide((t-.076)/.31)));
      hit(tally,379,870,1,0,320*(1-glide((t-.32)/.24)));
      hit(ai,1440,498,pop((t-.47)/.29));
      hit(test,1134,707,glide((t-.67)/.3));
    }};
}
export {watcher};
