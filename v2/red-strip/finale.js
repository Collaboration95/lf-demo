import {book,local,rect,path,blade,dots,word,speak,hit,glide,black,white,red,acid} from './pen.js';

export function finale({qr,text}){
  const b=book();
  b.cel(c=>{
    rect(c,0,0,1920,1080,black);
    // The red edge is the backing of the oversized printed QR panel.
    path(c,'M1107 0H1920V1080H1028Z',red);
    dots(c,1110,0,824,1090,19,black,(u,v)=>.36-.63*Math.min(v,1-v));
    path(c,'M1127 154L1881 117 1893 949 1116 963Z',black);
  },0,undefined,true);
  const heading=b.cel(c=>{
    local(c,546,253,-.035,()=>word(c,text.lead,0,0,981,134,acid));
    speak(c,text.line,545,369,963,59,white);
  },22,[0,0,1080,420]);
  const table=b.cel(c=>{
    path(c,'M51 481L1031 469 1023 571 55 577Z',white);
    const columns=[243,589,882],width=[359,273,264];
    // Share one size across every cell, even if an example gets longer.
    c.font='100px Letter';
    const rows=text.examples.map(({agent,did,saw})=>[agent,did,saw]);
    const size=Math.min(45,...rows.flatMap(row=>row.map((value,i)=>70*width[i]/c.measureText(value).width)));
    text.headings.forEach((value,i)=>speak(c,value,columns[i],542,width[i],39));
    rows.forEach((row,j)=>{
      row.forEach((value,i)=>speak(c,value,columns[i],661+124*j,width[i],size,i?white:acid));
      if(j<2)blade(c,55,703+124*j,1028,695+124*j,6,red);
    });
  },35,[0,442,1050,982]);
  const mark=b.cel(c=>{
    // Keep the quiet zone and give each of the 41 modules 19 pixels.
    rect(c,1098,150,779,779,'white');
    c.imageSmoothingEnabled=false;
    c.drawImage(qr,1098,150,779,779);
  },60,[1088,140,1887,939]);
  return {...b,duration:1050,draw(t){
    hit(heading,550,183,1,-1080*(1-glide(t/.48)));
    hit(table,560,610,1,-1050*(1-glide((t-.15)/.52)));
    hit(mark,1488,540,1,0,948*(1-glide((t-.32)/.68)));
  }};
}
