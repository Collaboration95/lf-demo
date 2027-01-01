import {book,local,rect,path,line,blade,dots,clip,burst,word,speak,hit,pop,glide,red,black,white,acid} from './pen.js';

function brass(c){
  // Cast bell, cut into three values. The flared lip and the clapper are
  // separate so the shadow under the lip survives the projector.
  path(c,'M-44 -217L-46 -390 -21 -441 21 -450 54 -429 46 -249Z',black,black,14);
  path(c,'M-30 -317L-20 -410 9 -435 33 -421 29 -270Z',red);
  blade(c,-12,-408,-10,-275,14,white);
  path(c,'M-71 -262L-59 -314 -6 -328 62 -314 89 -265Z',red,black,14);
  const shell='M-249 54C-207 -53 -251 -308 -10 -286C235 -292 156 -81 246 52Q268 99 325 132L-340 154Z';
  path(c,shell,red,black,17);
  c.save();c.clip(new Path2D(shell));
  dots(c,-267,-302,612,471,14,black,(u,v)=>-.33+u*.76+.08*v);
  path(c,'M-242 93Q-177 19 -183 -145Q-181 -233 -64 -253Q-132 -198 -127 -72Q-120 33 -172 78Z',white);
  path(c,'M38 -269Q131 -233 114 -118Q98 -4 131 68L273 106 202 -134 97 -272Z',black);
  path(c,'M60 -237Q134 -191 81 -22Q106 -175 60 -237M-196 -30Q-202 63 -229 86L-179 79Z',black);
  for(let i=0;i<14;i++)blade(c,54+i*6,82,73+i*2,-6-i*6,6,black);
  c.restore();
  path(c,'M-352 104C-278 19 230 -4 333 86L352 137C376 222 -280 265 -353 179Z',red,black,17);
  path(c,'M-341 155C-264 52 319 35 352 135C329 221 -356 255 -341 155Z',black,black,9);
  path(c,'M-314 162Q-284 105 -65 110Q-273 135 -314 162M-307 95Q-221 42 -11 51L-128 67Z',white);
  path(c,'M-236 96L-176 84 -203 101 -268 115Z',white);
  path(c,'M-46 147L-40 189C-188 264 44 388 79 260Q87 213 31 187L24 139Z',red,black,13);
  path(c,'M-59 260Q-75 218 -24 221Q-51 237 -28 262Z',white);
  path(c,'M-166 180Q26 178 269 119Q142 176 -166 180',red);
  line(c,'M-171 -253Q-269 -184 -250 -69',black,9);
  blade(c,-259,-128,-247,42,8,black);
}
function ring(c,str){
  local(c,425,241,-.149,()=>{
    c.font='100px Bangers';
    const weights=Array.from(str,ch=>c.measureText(ch).width);
    const scale=792/weights.reduce((a,b)=>a+b);
    for(let pass=0;pass<2;pass++){
      let x=-379;
      Array.from(str).forEach((ch,i)=>{
        const w=weights[i]*scale,t=i/Math.max(1,weights.length-1)-.5;
        local(c,x+w/2-(pass?0:12),139*t*t+(pass?0:18),t*.36,()=>{
          word(c,ch,0,0,w*.97,(i?153:187)+39*Math.abs(t),pass?acid:black,pass?0:14);
        });x+=w;
      });
    }
  });
}
export function alarm({story,text}){
  const b=book();
  const {bell,human_call}=story;
  const first=bell.first.slice(0,5);
  b.cel(c=>{
    rect(c,0,0,1920,1080,black);
    clip(c,[[0,0],[908,0],[617,1080],[0,1080]],red,()=>{
      dots(c,0,0,944,1090,14,black,(u,v)=>.38*Math.hypot(u-.496,v-.55));
      burst(c,405,575,353,137,1052,black,25,96);
      burst(c,405,575,312,46,962,white,215,53);
    });
    path(c,'M42 455Q-21 695 150 808Q38 705 42 455M48 691Q84 799 194 860Q92 808 48 691M553 283Q726 337 714 490Q702 359 553 283',white,black,6);
  },0,undefined,true);
  const gong=b.cel(c=>local(c,425,644,.363,()=>brass(c),.938),12,[0,192,933,1080]);
  const shout=b.cel(c=>ring(c,text.ring),46,[0,0,1035,441]);
  const then=b.cel(c=>{
    speak(c,text.lead,1373,125,900,46,white);
    word(c,first,1357,411,811,232,acid);

  },33,[825,0,1897,617]);
  const voice=b.cel(c=>{
    path(c,'M792 821C799 614 1610 536 1792 754Q1854 826 1774 911Q1851 978 1964 988Q1856 1020 1688 963C1431 1095 753 1058 792 821Z',white,black,12);
    local(c,1301,839,-.046,()=>{
      speak(c,text.response,0,-63,629,54);
      word(c,human_call.at,0,118,463,149);
    });
  },77,[734,574,1920,1080]);
  const tally=Array.from({length:bell.limit+1},(_,n)=>b.cel(c=>{
    rect(c,811,457,1064,151,white);
    rect(c,822,468,1042,129,black);
    for(let j=0;j<bell.limit;j++)rect(c,844+j*99,475,89,12,j<n?acid:'#52434a');
    word(c,n,931,579,n<10?45:91,76,n===bell.limit?acid:white);
    speak(c,n===1?text.once:text.rule,1401,561,779,51,white);
  },35,[801,448,1884,614]));
  return {...b,duration:1980,
    draw(t){
      const n=Math.min(bell.limit,Math.floor(t*bell.limit/.57)),u=glide((t-.57)/.42);
      tally.forEach((m,i)=>{m.visible=i===n});
      gong.rotation.z=Math.sin(u*Math.PI*5)*.3*(1-u);
      hit(shout,527,235,pop((t-.57)/.14));
      hit(then,1192,362,glide((t-.57)/.16));
      hit(voice,1920,970,glide((t-.77)/.23));
    }};
}
