import {book,plate,panel,local,clip,ellipse,line,blade,dots,path,burst,word,speak,mono,hit,pop,glide,red,black,white,acid} from './pen.js';
import {sound} from './strip.js';

// The earlier check described a keychain on the paper. Draw that moment by
// hand, without passing off a later servo position as the earlier grasp.
function fob(c){
  local(c,557,940,-.09,()=>{
    path(c,'M-360 29 L-204 0 12 -14 210 12 301 47 132 40 210 58 -278 50 -161 38Z',black);
    ellipse(c,-112,7,92,30,black);
    ellipse(c,-112,-2,87,28,white,6);
    ellipse(c,-112,-3,72,19,black,3);
    path(c,'M-181 -6Q-118 -32 -44 -7Q-93 -23 -181 -6',black);
    path(c,'M-2 -26L105 -30 202 0 200 22 87 39 -15 14 -24 -8Z',black,black,7);
    path(c,'M-4 -22L101 -33 204 -7 90 16 -22 -9Z',acid,black,7);
    path(c,'M98 20L198 1 195 12 98 30Z',red);
    ellipse(c,15,-11,12,5,black);
    line(c,'M-48 -8Q-25 -25 14 -12',black,14);
    line(c,'M-48 -8Q-25 -25 14 -12',white,5);
    blade(c,161,-7,49,-19,6,white);
  });
}
function silence(c){
  clip(c,[[20,440],[1165,410],[1042,1060],[20,1060]],red,()=>{
    dots(c,16,410,1160,685,15,black,(u,v)=>.33-.42*v+.12*u);
    path(c,'M-30 938L1240 798 1200 1140H-60Z',white,black,8);
    path(c,'M-20 907 L290 894 -20 949 M772 851L1171 822 1170 778Z',black);
    dots(c,0,916,1150,170,11,red,(u,v)=>v*.31-.05);
    fob(c);
    local(c,557,577,-.082,()=>{
      // Open jaws. One long stroke from the heel of each finger to its toe.
      path(c,'M-324 -234L-330 -6 -290 18 -320 57 -294 106 -258 122 -210 115 -176 54 163 40 229 95 296 71 302 -200Z',black,black,20);
      path(c,'M-307 -234L-309 -21 -233 30 -156 -56 -95 -246Z',red,black,11);
      path(c,'M-151 -234L-207 -49 -140 -14 175 -30 250 -145 222 -257Z',white,black,9);
      path(c,'M-202 -48L-136 -11 192 -32 267 -179 304 -212 293 -23 218 62 -191 80Z',red,black,11);
      path(c,'M-169 -181L-205 -60 -121 -24 175 -36 136 -48 -111 -46 -142 -62Z',black);
      path(c,'M-284 -210L-286 -48 -247 -4 -216 -83 -209 -191Z',black);
      path(c,'M-149 -99L-78 -79 188 -94 159 -151Z',black);
      blade(c,-84,-90,79,-97,10,red);
      path(c,'M-315 11L-252 -26 -198 1 -178 74 -342 248 -432 216 -446 179Z',black,black,16);
      path(c,'M-320 18L-250 -15 -219 8 -243 53 -383 212 -437 181Z',white,black,8);
      path(c,'M-314 31L-256 0 -222 10 -269 25 -395 181 -426 177Z',red);
      path(c,'M-244 43L-204 28 -198 68 -344 235 -377 218Z',red,black,7);
      for(let i=0;i<12;i++)blade(c,-196-i*12,56+i*13,-242-i*12,65+i*13,9,black);
      path(c,'M-412 148L-323 47 -365 109 -403 147Z M-335 210L-303 151 -348 203Z',black);
      path(c,'M158 20L215 -109 311 -125 338 -7 350 254 252 282 186 245Z',black,black,15);
      path(c,'M178 17L232 -93 284 -100 263 4 269 262 196 233Z',red,black,8);
      path(c,'M255 -27L299 -97 325 -15 334 237 264 260Z',white,black,10);
      path(c,'M277 -12L301 -56 315 -18 319 190 299 43Z',red);
      for(let i=0;i<13;i++)blade(c,184+i*1.4,25+i*16,256+i*.6,38+i*16,10,black);
      path(c,'M-209 -65L-113 -24 190 -36 181 24 -125 47 -212 12Z',black,black,10);
      path(c,'M-198 -48L-129 -15 175 -29 157 13 -115 32 -202 7Z',white);
      path(c,'M-191 -36L-140 -10 -130 24 -180 6Z',red);
      blade(c,-103,23,106,-2,11,black);
      for(let i=0;i<15;i++)blade(c,-89+i*9,25-i*.7,-57+i*9,-6-i*.8,4,black);
      ellipse(c,-261,29,30,30,black);
      ellipse(c,-261,29,20,21,white);
      path(c,'M-275 31L-248 15 -252 26 -276 42Z',black);
    });
  });
}
export function opening({arm,gap}){
  const b=book(),bg=plate(0,0,1920,1080);
  const a=panel(gap.items[0],[[20,20],[875,20],[793,400],[20,420]],{az:.14,el:.17,bank:-.12,zoom:1.27,cx:.715,cy:.64});
  const d=panel(gap.items[15],[[899,20],[1900,20],[1900,378],[817,400]],{az:-.56,el:-.17,bank:.27,zoom:1.05,cx:.786,cy:.56});
  // The two strips rake in opposite directions. Pack the plates clear of the diagonal.
  a.aw=786;d.ax=798;d.aw=1116;
  clip(bg.ctx,a.pts,white,c=>{
    dots(c,0,0,910,440,12,red,(u,v)=>.32-.31*v);
    burst(c,617,272,220,85,790,black,433);
    path(c,'M0 418L820 341V434H0Z',black);
  });
  clip(bg.ctx,d.pts,red,c=>{
    dots(c,800,0,1140,420,14,black,(u,v)=>.34-.38*v);
    burst(c,1546,249,260,132,947,black,56,92);
    burst(c,1546,249,319,39,948,white,101,38);
  });
  const {drift,art}=b.pose(arm,[a,d],bg);
  const shout=(p,x,y,k,angle)=>b.cel(c=>local(c,x,y,angle,()=>{c.translate(-921,-305);sound(c,p.record.state+'!')},k),46,[p.x-10,0,p.x+p.w,447]);
  const first=shout(a,63,292,.572,-.137),second=shout(d,891,327,.799,-.072);
  const grip=b.cel(silence,12,[0,400,1175,1080]);
  const ask=b.cel(c=>{
    path(c,'M1132 526C1151 383 1716 368 1780 474Q1869 466 1955 418Q1897 501 1808 529C1815 674 1121 717 1132 526Z',white,black,12);
    local(c,1476,534,-.044,()=>{
      speak(c,'So what did',0,-4,354,46);
      speak(c,'we pick up?',0,59,383,50);
    });
  },74,[1102,378,1920,696]);
  const punch=b.cel(c=>{
    word(c,'Nothing.',1473,889,654,192,white);
    mono(c,gap.check.time+'  held: '+gap.check.held+'  '+Math.round(gap.check.confidence*100)+'%',1478,991,40,white,'center');
  },82,[1074,679,1920,1040]);
  return {...b,art,duration:1720,alt:'The motors reported completed. What did we pick up? Nothing. The terminal reported an empty gripper at '+gap.check.time,
    draw(t){
      hit(first,441,230,pop(t/.16)); hit(second,1388,235,pop((t-.15)/.16));
      drift.set(0,(1-glide(t/.36))*36);
      hit(grip,500,650,1,0,(1-glide((t-.32)/.16))*698);
      hit(ask,1920,448,glide((t-.53)/.15));
      punch.visible=t>=.892;
    }};
}
export {silence};
