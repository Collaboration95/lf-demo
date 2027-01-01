import {pi,rand,pick} from './model.js';

export function corner(M){
  const {box,rod,puff,leaf,fade}=M;
  const cream='#fff9d9', navy='#174064';
  function palm(x,z,h){
    let base=[x,0,z],tip;
    const lean=rand(-.47,.66);
    for(let j=1;j<=10;j++){
      const t=j/10;
      tip=[x+lean*Math.sin(t*1.6),h*t,z+.29*t];
      rod(j%2?'#997053':'#ad8763',base,tip,.122-.061*t);base=tip;
    }
    for(let i=0;i<13;i++){
      const theta=i*2.399,dx=Math.cos(theta),dz=Math.sin(theta);
      const length=rand(1,1.52),a=rand(.38,2.02);
      let from=tip;
      const shade=pick(['#488032','#288247','#51a439','#97b73b']);
      for(let j=0;j<7;j++){
        const t=(j+1)/7, r=t*length;
        const b=[tip[0]+dx*r,h+t*a-1.26*t*t,tip[2]+dz*r];
        rod(shade,from,b,.021,false);
        for(let side of [-1,1]){
          const w=.25*Math.sin(pi*(.06+.85*t));
          const end=[b[0]+.18*dx+w*dz*side,b[1]-.10-w*.78,b[2]+.18*dz-w*dx*side];
          rod(shade,from,end,.041);
        }
        from=b;
      }
    }
    fade(x,.06,z,1.42,.69,.65);
  }
  for(const p of [[-22.4,3.8,1.84],[-21.1,3.65,1.62],[-1.4,6.1,1.93],[.2,6.4,1.61],[20.3,6.2,1.89],[21.76,6.5,2.22],[-32.84,9,6.24],[25,12,8]])palm(...p);
  // A small blue cab, with white roof sign, mirrors and yellow side stripe.
  function cab(x,z,blue){
    box('#293649',x,.285,z,2.3,.28,1.01);
    box(blue,x,.484,z,2.48,.356,1.055);
    box(blue,x+.13,.76,z,1.47,.386,.971);
    box(blue,x+.18,.971,z,1.32,.064,.92);
    box(cream,x+.18,1.072,z,.32,.167,.502);
    box('#e9bb54',x+.18,1.16,z,.323,.029,.505);
    for(let side of [-1,1]){
      box(navy,x+.105,.81,z+side*.488,1.38,.249,.025);
      box(blue,x+.108,.804,z+side*.515,.053,.29,.014);
      box('#ffcf34',x,.543,z+side*.532,2.22,.052,.022);
      box(blue,x-.61,.74,z+side*.567,.13,.09,.135);
      box(cream,x-1.245,.552,z+side*.32,.033,.125,.27);
      box('#e55237',x+1.24,.496,z+side*.34,.033,.154,.24);
      for(let dx of [-.782,.762]){
        rod('#222f40',[x+dx,.26,z+side*.44],[x+dx,.26,z+side*.588],.229);
        rod('#b0c4c5',[x+dx,.26,z+side*.53],[x+dx,.26,z+side*.596],.117);
      }
    }
    box(navy,x-.67,.799,z,.072,.384,.906,0,0,-.647);
    box(navy,x+.943,.79,z,.059,.363,.885,0,0,.53);
    box(cream,x-1.251,.416,z,.027,.117,.37);
    fade(x,.055,z,4.4,1.75,.98);
  }
  cab(-16.5,13.69,'#1477b5');
  for(let x of [-23.2,-8.73,5.79,20.28]){
    const pole='#6c8487',z=8.29;
    rod(pole,[x,0,z],[x,2.36,z],.046);rod('#526470',[x,0,z],[x,.51,z],.083);
    rod(pole,[x,2.36,z],[x,2.58,z+.5],.037);
    rod(pole,[x,2.58,z+.5],[x,2.69,z+1.35],.035);
    box('#526a72',x,2.7,z+1.47,.219,.098,.64,-.064);
    box(cream,x,2.644,z+1.5,.196,.039,.581,-.064);
  }
  // Terrazzo play court. Rainbow climbing tunnel and mosaic-tiled slides.
  const x=13.28,z=5.5;
  const rust='#df5933',brick='#b63b25';
  box('#e4a965',x,.061,z,7.8,.097,3.93);
  box('#ffe2a2',x,.114,z,7.57,.048,3.69);
  fade(x,.146,z,7.47,3.55,.56);
  for(let j=0;j<18;j++){
    const shade=['#cf4430','#f08336','#ffce37','#4b9c6b','#2d83a8','#4b5998'][Math.floor(j/3)];
    let last;
    for(let s=0;s<=7;s++){
      const a=s*pi/7;
      const t=[x-1.7+j*.17,.68+j*.033+Math.sin(a)*.57,z+.56*Math.cos(a)];
      if(last)rod(shade,last,t,.042);
      last=t;
    }
  }
  box('#386f81',x-.19,.936,z,3.32,.119,1.12,0,0,.19);
  for(let sign of [-1,1]){
    const X=x+sign*1.78, y=sign>0?1.29:.77;
    for(let dz of [-.56,.56]){
      box(brick,X,.53,z+dz,.37,.91,.167);
      box(rust,X+.165*sign,y+.12,z+dz,.74,.54,.19);
      rod(cream,[X-.24*sign,y+.396,z+dz],[X+.56*sign,y+.396,z+dz],.033);
      const p=[X+.52*sign,y+.34,z+dz],q=[X+1.62*sign,.45,z+dz];
      rod(rust,p,q,.149);
      rod(cream,[p[0],p[1]+.132,p[2]],[q[0],q[1]+.132,q[2]],.045);
    }
    box(cream,X+.928*sign,y*.5+.124,z,1.86,.117,1.023,0,0,-sign*.61);
  }
  for(let j=0;j<12;j++){
    const X=x+2.04+j*.036,Y=1.22+j*.11;
    box(j%3===0?brick:rust,X,Y,z,.57,.116,1.18);
    box(cream,X-.279,Y,z,.066,.13,1.21);
  }
  box(rust,x+2.38,2.37,z,.958,.334,1.18);
  box(cream,x+2.38,2.558,z,.97,.068,1.216);
  for(let j=0;j<4;j++)box('#fcac35',x+1.86+j*.061,1.88+j*.17,z,.22,.12,.97,0,0,-.23);
  // Flowering hedges, a few fallen petals in the grass.
  for(let k=0;k<450;k++){
    const xx=rand(-36,30),zz=rand(19,31),r=.18+.21*Math.sin(xx);
    if(Math.abs(xx)<12 && zz<21)continue;
    if(rand()<.31) leaf('#fb658b',xx,.052,zz,.066,.042,.073);
    else leaf(pick(['#afc54a','#78b851','#8fc743']),xx,.035,zz,.135,.066,.12,0,r);
  }
  for(let i=0;i<600;i++){
    const xx=rand(-36,30),zz=rand(17.8,18.6);
    if(Math.sin(xx*1.4)<-.32)continue;
    const s=rand(.11,.22),h=rand(.27,.72);
    leaf(pick(['#f53c73','#db2862','#ff6c7d','#fa8475']),xx,h,zz,s,s*.96,s,0,h);
  }
}
