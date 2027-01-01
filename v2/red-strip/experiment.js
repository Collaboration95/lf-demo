import {book,local,path,line,rect,dots,blade,burst,word,speak,hit,glide,pop,red,black,white,acid} from './pen.js';

function proofs(c,story,version,text){
  const {table,calls,tries}=story.eval;
  const entry=table.find(m=>m.version===version);
  // The projection covers the moments before the human call. Keep each
  // moment in a column and its five attempts in their recorded order.
  const samples=calls.filter(m=>m.version===version&&m.at<story.human_call.at);
  if(samples.length!==entry.of||samples.filter(m=>m.right).length!==entry.right)throw Error('Experiment cohort changed');
  const full=version==='definition',ink=full?acid:white;
  const center=0;
  const x=center-326;
  for(let i=0;i<samples.length;i++){
    const col=Math.floor(i/tries),row=i%tries;
    local(c,x+col*59,451+row*54,Math.sin(i*531)*.078,()=>{
      const d='M-23 0Q-24 -19 0 -18Q26 -18 22 1Q20 13 5 15L16 23 -6 16Q-24 14 -23 0Z';
      if(samples[i].right)path(c,d,ink);
      else line(c,d,'#e6ddd0',4.2);
    });
  }
  const w=entry.right<10?87:187;
  word(c,entry.right,center-(full?129:110),914,w+28,162,ink);
  speak(c,text.of+' '+entry.of,center+(full?110:76),908,205,68,white);
}

// The same pencil that supplied the hint comes back to mark the answers.
function pencil(c){
  path(c,'M0 0L-55 -131 -51 -475Q-57 -521 8 -517Q63 -515 55 -471L50 -139Z',black,black,14);
  path(c,'M-46 -472Q-47 -511 0 -508Q49 -509 48 -480L49 -437 -46 -439Z',red,black,7);
  path(c,'M-38 -471Q-38 -498 10 -499Q-20 -494 -22 -468Z',white);
  path(c,'M-49 -410L48 -418 43 -137 0 -5 -49 -136Z',white,black,6);
  path(c,'M-14 -407L48 -406 43 -135 2 -16 17 -134 -3 -168Z',red);
  path(c,'M-49 -428L47 -429 45 -128Q28 -167 13 -126Q-5 -177 -27 -127Q-43 -161 -48 -129Z',acid,black,7);
  path(c,'M15 -426L47 -429 43 -141Q27 -168 16 -137Z',red);
  path(c,'M-48 -412L-29 -403 -30 -139Q-42 -155 -46 -145Z',white);
  blade(c,-27,-407,-27,-134,6,black);
  blade(c,15,-406,13,-134,8,black);
  for(let i=0;i<13;i++)blade(c,48,-325+i*13,17,-281+i*11,4,black);
  path(c,'M-55 -465Q-4 -474 53 -465L54 -403Q-5 -413 -55 -402Z',white,black,8);
  path(c,'M8 -465L49 -462 50 -406 16 -411Z',black);
  for(const y of [-453,-440,-419])blade(c,-52,y,47,y-1,6,black);
  blade(c,-32,-111,-6,-42,6,black);
  blade(c,-17,-136,-5,-86,3,black);
  path(c,'M-17 -45Q-2 -58 17 -46L0 0Z',red,black,6);
}
export function experiment({story,text}){
  const b=book();
  b.cel(c=>{
    rect(c,0,0,1920,1080,red);
    dots(c,0,0,1930,1090,17,black,(u,v)=>.38*Math.abs(2*u-1)+.03);
    burst(c,1274,784,318,110,1550,black,271,59);
    path(c,'M68 35L630 17 1844 12 1751 48 1843 64 1711 112 108 110 248 95 88 80 225 59Z',black);
    path(c,'M-1 264L1224 253 1148 888 -2 858Z M1325 248L1923 218V867L1237 893Z',black);
    blade(c,0,269,938,267,12,white);blade(c,1920,231,1390,266,13,white);
    blade(c,0,847,1018,880,11,white);blade(c,1920,855,1467,863,9,white);
  },0,undefined,true);
  const ask=b.cel(c=>{
    speak(c,text.ask,957,85,1260,50,white);
    word(c,text.answer,950,199,1494,81,acid,13);
    path(c,'M604 213L1310 209 1294 274 614 278Z',black);
    speak(c,text.cohort,956,258,611,35,white);
  },11,[0,0,1920,281]);
  const groups=['trace','scores','definition'].map((version,i)=>{
    const x=[309,875,1584][i];
    return b.cel(c=>{
      speak(c,text.labels[i],x,351,i===0?279:490,45,white);
      if(i===2)speak(c,text.sub,x,405,193,31,acid);
      local(c,x,146,0,()=>proofs(c,story,version,text),.72);
    },22,[x-282,275,x+282,846]);
  });
  const tick=b.cel(c=>{
    path(c,'M1068 716L1110 673Q1160 713 1194 765Q1220 690 1310 589Q1256 718 1213 850L1175 856Q1135 779 1068 716Z',white,black,12);
    path(c,'M1079 716L1108 687Q1164 735 1192 787Q1220 708 1296 620Q1240 711 1204 842L1184 844Q1131 753 1079 716Z',red);
    blade(c,1095,701,1163,790,9,white);
  },36,[1043,573,1381,867]);
  const edge={value:0};
  tick.material.uniforms.edge=edge;
  tick.material.fragmentShader=`
    varying vec2 pos; uniform sampler2D plate; uniform float edge;
    void main(){gl_FragColor=texture2D(plate,pos)*step(pos.x,edge);}`;
  const pen=b.cel(c=>local(c,1292,617,-.065,()=>pencil(c),.649),43,[1205,237,1463,653]);
  const note=b.cel(c=>{
    path(c,'M-72 894Q80 918 190 926C434 857 1728 847 1807 946C1928 1098 164 1090 116 990Q108 966 133 953Q36 941 -72 894Z',white,black,10);
    speak(c,text.note[0],962,962,1124,37);
    speak(c,text.note[1],962,1016,1121,37);
  },52,[0,863,1920,1080]);
  return {...b,duration:1720,
    draw(t){
      hit(ask,932,104,pop(t/.19));
      groups.forEach((m,i)=>hit(m,[309,875,1584][i],560,glide((t-.115*i)/.21)));
      const down=glide((t-.49)/.09),up=glide((t-.58)/.117);
      const x=1091+102*down+99*up, y=697+143*down-223*up;
      hit(pen,1292,617,glide((t-.36)/.13),x-1292,y-617);
      edge.value=(x-1043+90*up)/338;tick.visible=down>0;
      hit(note,0,946,glide((t-.71)/.27));
    }};
}
