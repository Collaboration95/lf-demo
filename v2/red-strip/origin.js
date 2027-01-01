import {book,plate,panel,local,rect,path,blade,dots,burst,line,word,speak,mono,hit,glide,red,black,white,acid} from './pen.js';

// An illustration of nested spans, without made-up timings or service names.
// The camera follows a request down the tree and out to the last return.
function waterfall(c){
  local(c,956,514,-.112,()=>{
    rect(c,-1003,-365,2015,758,black);
    for(let j=-15;j<=15;j++){
      const x=j*66;
      rect(c,x,-356,2,734,'#512024');
      rect(c,x,-354,5,23,white);
      for(let k=1;k<5;k++)rect(c,x+13*k,-354,2,10,red);
    }
    const span=(depth,a,b,ink,parent)=>{
      const x=a-925,y=-305+depth*48;
      if(parent!==undefined)line(c,`M${parent-916} ${y-25}v44H${x}`,white,3);
      rect(c,x,y,b-a,37,ink);
      blade(c,x+3,y+5,b-930,y+3,5,ink===white?red:white);
      if(b-a>135)for(let k=0;k<10;k++)blade(c,b-930-k*5,y+36,b-925-k*5,y+12,4,black);
    };
    span(0,0,1852,white);
    span(1,25,298,red,0);span(2,42,235,white,25);span(3,66,103,red,42);
    span(3,121,215,red,42);span(4,148,205,white,121);
    span(1,314,1628,acid);
    span(2,340,546,white,314);span(3,378,419,red,340);span(3,449,528,red,340);
    span(2,557,1580,red);span(3,580,1552,white,557);
    span(4,608,1369,acid,580);span(5,635,705,white,608);span(6,656,698,red,635);
    span(5,724,1337,red);span(6,766,1258,white,724);
    span(7,784,895,red,766);span(8,811,864,white,784);
    span(7,914,1194,acid);span(8,932,1154,red,914);
    span(9,953,1132,white,932);span(10,983,1013,red,953);
    span(10,1038,1118,red);span(11,1059,1110,acid,1038);
    span(4,1385,1540,red);span(5,1407,1523,white,1385);
    span(6,1427,1461,red,1407);span(6,1469,1514,red);
    span(1,1646,1829,red);span(2,1661,1812,white,1646);span(3,1679,1742,red,1661);
    span(3,1750,1806,acid);span(4,1767,1791,white,1750);
    for(let j=0;j<89;j++)rect(c,-1010,-334+j*8,2020,1,'#0e0b0e45');
    line(c,'M-1030 -367H1033M-1030 392H1024',black,22);
    blade(c,-1011,377,1016,379,11,white);
  });
}
export function origin({text}){
  const b=book();
  b.cel(c=>{
    rect(c,0,0,1920,1080,red);
    dots(c,0,0,1920,1080,17,black,(u,v)=>.38-.46*Math.abs(u-v));
    burst(c,946,453,679,124,1370,black,183);
    waterfall(c);
  },0,undefined,true);
  const start=b.cel(c=>{
    local(c,75,169,-.029,()=>{
      path(c,'M-42 -109L1372 -82 1330 135 -28 121Z',black,black,16);
      path(c,'M-42 -126L1358 -109 1312 104 -45 94Z',acid,black,12);
      speak(c,text.lead,637,-1,1247,91);
      speak(c,text.then,634,66,1242,36);
    });
  },36,[0,0,1510,334]);
  const now=b.cel(c=>{
    path(c,'M1950 584Q1892 725 1785 783C1690 677 427 769 431 934C437 1101 1784 1069 1828 839Q1934 742 1950 584Z',white,black,13);
    local(c,1143,899,-.069,()=>speak(c,text.now,0,11,1146,50));
  },67,[380,571,1920,1080]);
  return {...b,duration:1370,draw(t,cam){
    const k=1-glide(t/.76);
    cam.position.set(-623*k,185*k,1750-1257*k);cam.rotation.z=.112*k;
    hit(start,300,107,1,-1580*(1-glide((t-.14)/.42)));
    hit(now,1914,652,glide((t-.61)/.35));
  }};
}
function block(c,x,y,k,a,ink){
  local(c,x,y,a,()=>{
    path(c,'M-12 13L324 -6 433 46 150 103 26 105Z',black);
    path(c,'M0 0L205 -46 298 -21 94 33Z',ink,black,9);
    path(c,'M0 0L94 33 93 94 -2 60Z',red,black,9);
    path(c,'M94 33L298 -21 293 37 93 94Z',white,black,9);
    for(let i=0;i<10;i++)blade(c,5+i*8,55+i*3,29+i*6,25+i*2,5,black);
    for(let i=0;i<5;i++)blade(c,286-i*6,-9+i*10,130+i*23,33+i*4,3,red);
    blade(c,37,-1,222,-33,5,white);
  },k);
}
export function december({arm,gap,text}){
  const b=book(),bg=plate(),c=bg.ctx;
  const p=panel(gap.items[0],[[16,16],[1904,16],[1904,1064],[16,1064]],{az:-.42,el:-.24,bank:-.044,zoom:.799,cx:.718,cy:.485});
  rect(c,0,0,1920,1080,red);
  dots(c,0,0,1920,1080,17,black,(u,v)=>.39-.42*v-.2*u);
  burst(c,1105,542,437,120,1250,black,62,67);
  burst(c,1105,542,516,37,1330,white,246,51);
  path(c,'M0 882L1999 680V1080H0Z',white,black,12);
  dots(c,0,860,1920,220,15,red,(u,v)=>.33*v);
  path(c,'M1006 912L1582 842 1931 802V877L1652 917 1411 917 1493 899Z',black);
  const {art,drift}=b.pose(arm,[p],bg);
  const boxes=b.cel(c=>{
    path(c,'M32 39L846 24 806 281 48 302Z',black,black,12);
    path(c,'M19 21L826 13 781 253 21 280Z',acid,black,12);
    local(c,404,106,-.022,()=>{
      speak(c,text.caption,0,0,681,68);
      speak(c,text.event,-145,66,385,34);speak(c,text.date,207,66,258,32);
      speak(c,text.hosts,0,123,640,34);
    });
    path(c,'M-6 312L783 287 714 521 -3 558Z',black);
    local(c,380,410,-.04,()=>{
      speak(c,text.task[0],0,-3,638,43,white);
      speak(c,text.task[1],-5,69,638,43,white);
    });
  },21,[0,0,891,583]);
  const blocks=b.cel(c=>{
    block(c,902,774,.75,-.15,acid);block(c,1233,785,.61,.56,white);
    block(c,697,950,1.04,-.12,white);block(c,1104,908,.95,.33,red);
    block(c,1492,983,.87,-.08,acid);
  },39,[630,628,1920,1080]);
  const aside=b.cel(c=>{
    path(c,'M-39 1026Q90 919 105 823C-127 553 765 449 797 686C828 827 489 903 196 857Q115 993 -39 1026Z',white,black,12);
    local(c,417,736,-.069,()=>speak(c,text.turn,0,0,626,59));
  },58,[0,515,849,1061]);
  return {...b,art,duration:1500,draw(t){
    drift.set(-3*(1-glide(t/.5)),6*(1-glide(t/.5)));
    hit(boxes,0,0,1,-905*(1-glide(t/.36)));hit(blocks,1048,974,1,0,484*(1-glide((t-.18)/.31)));
    hit(aside,0,1003,glide((t-.62)/.29));
  }};
}

function balloon(c,{time,text},i){
  const w=[553,726,774,487,693,646,761][i],y=81+i*128;
  local(c,30+w/2+(i%2?48:0),y,.025*Math.sin(i*4)-.025,()=>{
    const h=60+i*.85;
    c.save();c.scale(w/600,h/60);
    path(c,'M-297 0C-307 -76 283 -92 299 -6C315 55 -90 86 -235 38Q-274 51 -346 45Q-308 38 -277 20Z',white,black,8);
    c.restore();
    mono(c,time,-w*.4,12,30,black,'left',110);
    speak(c,text,57,14,w*.82-122,32);
  });
}
export function pile({text}){
  const b=book();
  b.cel(c=>{
    rect(c,0,0,1920,1080,red);
    dots(c,0,0,1920,1080,15,black,(u,v)=>.49*Math.abs(u-v));
    burst(c,1134,776,594,133,1546,black,32,56);
    path(c,'M805 0H1920V159L812 130Z',black);
    speak(c,text.lead,1359,95,973,67,white);
  },0,undefined,true);
  const asks=text.messages.map((m,i)=>b.cel(c=>balloon(c,m,i),45,[0,i*128,836,i*128+168]));
  const papers=text.files.map(({time,name},i)=>{
    const column=Math.floor(i/17),j=i%17;
    const x=1094+525*column+Math.sin(544*i)*10,y=166+j*42.3+column*9;
    return b.cel(c=>local(c,x,y,(column?.017:-.018)+Math.sin(i*12)*.004,()=>{
      path(c,'M-244 -31H215L245 -2 243 65 -245 66Z',j%2?white:'#ffedcb',black,6);
      path(c,'M212 -30L216 5 245 0Z',red,black,4);
      mono(c,time,-228,1,29,black,'left',94);mono(c,name,-112,1,30,black,'left',319);
      blade(c,-128,-19,-130,11,4,red);
    }),10+i*.6,[x-265,y-44,x+265,y+80]);
  });
  const total=b.cel(c=>{
    path(c,'M-3 937L1920 886V1080H-2Z',black);
    local(c,980,1030,-.023,()=>{
      word(c,text.scripts,-534,0,578,101,white);
      word(c,text.blocks,364,0,939,101,acid);
    });
  },78,[0,874,1920,1080]);
  return {...b,duration:1920,draw(t){
    const start=Number(text.files[0].time.slice(0,2))*60+Number(text.files[0].time.slice(3));
    function cue(time){
      const [h,m]=time.split(':').map(Number);
      const d=h*60+m-start;
      return d<44?d*.005:d<60?.22+(d-44)*.027:.652+(d-60)*.003;
    }
    asks.forEach((a,i)=>hit(a,0,81+i*128,glide((t-cue(text.messages[i].time))/.066)));
    papers.forEach((p,i)=>hit(p,1300,400,1,649*(1-glide((t-cue(text.files[i].time)-i*.0008)/.063))));
    hit(total,980,1000,1,0,203*(1-glide((t-.888)/.112)));
  }};
}
