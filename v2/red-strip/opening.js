import {book,plate,panel,local,clip,blade,dots,path,burst,speak,impact,hit,pop,glide,red,black,white} from './pen.js';
import {sound} from './strip.js';

function silence(c){
  clip(c,[[20,440],[1165,410],[1042,1060],[20,1060]],red,()=>{
    dots(c,16,410,1160,685,15,black,(u,v)=>.33-.42*v+.12*u);
    path(c,'M-30 938L1240 798 1200 1140H-60Z',white,black,8);
    path(c,'M-20 907 L290 894 -20 949 M772 851L1171 822 1170 778Z',black);
    dots(c,0,916,1150,170,11,red,(u,v)=>v*.31-.05);
    path(c,'M55 1006L453 938 749 936 996 953 528 961 399 989Z',black);
    for(let i=0;i<15;i++)blade(c,853+i*8,950+i*2,604+i*15,971+i*3,3,black);
    local(c,530,547,.14,()=>{
      // Side view. One hinge, two bent fingers and a single contact seam.
      path(c,'M-189 -231L-85 -247 25 -107 160 -96 189 -5 130 56 -115 57 -191 -4Z',black,black,15);
      path(c,'M-175 -231L-106 -238 15 -79 -98 -42Z',red,black,10);
      path(c,'M-183 -74L78 -103 149 -79 109 20 -148 35 -192 -7Z',white,black,10);
      path(c,'M-182 -67L-148 -41 107 -68 141 -76 73 -90Z',red);
      path(c,'M104 -44L149 -73 175 -8 125 43 97 33Z',red,black,9);
      for(let i=0;i<12;i++)blade(c,-89+i*14,25-i,-67+i*14,-15-i,5,black);
      path(c,'M-139 -23L-210 56 -200 128 -58 225 -53 288 0 288 0 185 -121 88 -69 18Z',white,black,14);
      path(c,'M-199 76L-187 119 -43 215 -42 276 -26 276 -28 204 -173 95 -118 11Z',red);
      path(c,'M111 -29L206 39 214 110 57 224 55 288 0 288 0 185 119 86 64 23Z',red,black,14);
      path(c,'M116 -18L189 40 192 91 35 204 32 274 12 274 12 190 136 88 81 19Z',white);
      path(c,'M194 105L222 74 217 128 73 236 67 277 53 288 56 221Z',black,black,6);
      for(let i=0;i<9;i++)blade(c,191-i*13,113+i*9,185-i*13,84+i*11,5,black);
      path(c,'M-169 -21L-120 -45 -78 -9 -95 35 -142 44Z',black);
      path(c,'M-150 -15L-120 -30 -96 -6 -108 18 -135 25Z',red);
      blade(c,-135,13,-111,-10,9,black);
      path(c,'M-17 197H17V292H-17Z',black);
      blade(c,0,285,0,206,5,white);
      impact(c,-101,261,.82,-.06);
      impact(c,116,253,.84,Math.PI-.15);
    });
  });
}
export function opening({arm,gap,text}){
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
  const shout=(p,x,y,k,angle)=>b.cel(c=>local(c,x,y,angle,()=>{c.translate(-921,-305);sound(c,text.shout)},k),46,[p.x-10,0,p.x+p.w,447]);
  const first=shout(a,63,292,.572,-.137),second=shout(d,891,327,.799,-.072);
  const grip=b.cel(silence,12,[0,400,1175,1080]);
  const ask=b.cel(c=>{
    path(c,'M1132 526C1151 383 1716 368 1780 474Q1869 466 1955 418Q1897 501 1808 529C1815 674 1121 717 1132 526Z',white,black,12);
    local(c,1476,534,-.044,()=>{
      speak(c,text.ask[0],0,-9,407,42);
      speak(c,text.ask[1],0,57,442,45);
    });
  },74,[1102,378,1920,696]);
  const punch=b.cel(c=>{
    speak(c,text.answer,1473,861,630,146,white);
    speak(c,text.repeat,1478,991,745,42,white);
  },82,[1074,679,1920,1040]);
  return {...b,art,duration:1720,
    draw(t){
      hit(first,441,230,pop(t/.16)); hit(second,1388,235,pop((t-.15)/.16));
      drift.set(0,(1-glide(t/.36))*36);
      hit(grip,500,650,1,0,(1-glide((t-.32)/.16))*698);
      hit(ask,1920,448,glide((t-.53)/.15));
      punch.visible=t>=.892;
    }};
}
export {silence};
