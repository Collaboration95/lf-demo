import {book,local,path,line,rect,dots,blade,polygon,burst,word,speak,hit,glide,pop,red,black,white,acid} from './pen.js';

export function proofs(c,story,version,mini=false){
  const {table,calls,tries}=story.eval;
  const entry=table.find(m=>m.version===version);
  // Each column is the same moment in both runs. Five tries, in log order.
  const samples=calls.filter(m=>m.version===version&&m.at<story.human_call.at);
  if(samples.length!==entry.of||samples.filter(m=>m.right).length!==entry.right)throw Error('Experiment cohort changed');
  const full=version==='definition',ink=full?acid:white;
  const center=mini?(full?1406:510):(full?1500:420);
  if(!mini)word(c,full?'Trace + my three-line hint':'Trace alone',center,365,full?614:343,61,white);
  const x=center-326;
  for(let i=0;i<samples.length;i++){
    const col=Math.floor(i/tries),row=i%tries;
    local(c,x+col*59,438+row*51,Math.sin(i*531)*.078,()=>{
      const d='M-23 0Q-24 -19 0 -18Q26 -18 22 1Q20 13 5 15L16 23 -6 16Q-24 14 -23 0Z';
      if(samples[i].right)path(c,d,ink);
      else line(c,d,'#e6ddd0',4.2);
    });
  }
  const w=entry.right<10?87:187;
  word(c,entry.right,center-(full?129:110),847,w,162,ink);
  word(c,'of '+entry.of,center+(full?84:68),839,205,97,white);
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
function paper(c){
  rect(c,0,0,1920,1080,red);
  dots(c,0,0,1930,1090,17,black,(u,v)=>.38*Math.abs(2*u-1)+.03);
  burst(c,972,718,212,112,1445,black,231,63);
  burst(c,972,718,345,29,1400,white,94,32);
  path(c,'M84 26L477 12 1863 9 1710 40 1814 53 1642 98 202 107 289 88 92 73 278 64Z',black);
  blade(c,161,101,642,115,10,black);
  blade(c,1781,77,1403,105,14,black);
  polygon(c,[[0,237],[975,249],[845,932],[0,887]],black);
  polygon(c,[[1092,249],[1920,230],[1920,901],[953,928]],black);
  blade(c,0,246,851,268,15,white);
  blade(c,1920,239,1200,267,12,white);
  blade(c,0,877,782,902,12,white);
  blade(c,1920,887,1070,904,12,white);
}
export function experiment({story}){
  const b=book();
  const entry=v=>story.eval.table.find(m=>m.version===v);
  b.cel(paper,0,undefined,true);
  const ask=b.cel(c=>{
    speak(c,'How often did the watcher give the right advice?',957,81,1260,44,white);
    word(c,'Let the model pick each move.',949,211,1321,87,acid,13);
  },11,[0,0,1920,237]);
  const a=b.cel(c=>proofs(c,story,'trace'),22,[0,267,804,893]);
  const d=b.cel(c=>proofs(c,story,'definition'),26,[1118,267,1920,893]);
  const tick=b.cel(c=>{
    path(c,'M766 714L807 677Q851 713 887 765Q926 691 1032 607Q943 719 904 861L872 866Q831 772 766 714Z',white,black,14);
    path(c,'M777 715L806 688Q861 737 885 787Q927 711 1008 635Q943 717 896 855L880 856Q830 759 777 715Z',red);
    blade(c,788,701,859,790,9,white);
    blade(c,879,819,941,720,6,black);
  },36,[745,581,1077,885]);
  // Reveal the ink up to the point, including on a skipped or still frame.
  const edge={value:0};
  tick.material.uniforms.edge=edge;
  tick.material.fragmentShader=`
    varying vec2 pos;
    uniform sampler2D plate;
    uniform float edge;
    void main(){gl_FragColor=texture2D(plate,pos)*step(pos.x,edge);}`;
  const pen=b.cel(c=>local(c,1023,615,.281,()=>pencil(c),.736),43,[942,146,1263,663]);
  const note=b.cel(c=>{
    path(c,'M-72 894Q80 918 190 926C434 857 1728 847 1807 946C1928 1098 164 1090 116 990Q108 966 133 953Q36 941 -72 894Z',white,black,10);
    speak(c,'My hint described what good looks like.',962,965,1118,41);
    speak(c,'I graded the answers by almost the same rule.',962,1020,1217,41);
  },52,[0,863,1920,1080]);
  return {...b,duration:1640,alt:'How often did the watcher give the right advice? Let the model pick each move. Trace alone, '+entry('trace').right+' of '+entry('trace').of+'. Trace with my three-line hint, '+entry('definition').right+' of '+entry('definition').of+'. My hint described what good looks like. I graded the answers by almost the same rule.',
    draw(t){
      hit(ask,932,104,pop(t/.19));
      hit(a,420,532,1,-825*(1-glide(t/.239)));
      hit(d,1500,532,1,825*(1-glide((t-.15)/.234)));
      const down=glide((t-.45)/.09),up=glide((t-.54)/.117);
      const x=784+102*down+137*up, y=697+143*down-225*up;
      hit(pen,1023,615,glide((t-.296)/.154),x-1023,y-615);
      edge.value=(x-745+18*up)/332;
      tick.visible=down>0;
      hit(note,0,946,glide((t-.67)/.283));
    }};
}
