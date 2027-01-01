import {pi,rand,pick} from './model.js';
import {cream,teal,milk} from './kit.js';
export function tree(M,x,y,z,h){
  const {puff,rod,fade,leaf}=M;
  const wood='#704832';
  const top=[x+.05*h,y+.51*h,z];
  rod(wood,[x,y,z],top,h*.043);
  for(let i=0;i<9;i++){
    const a=i*pi*2/9+rand(-.18,.2),r=(i===8?.07:rand(.22,.39))*h;
    const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=y+h-r*.65+rand(-.09,.04)*h;
    const mid=[x+(X-x)*.65,y+(Y-y)*.79,z+(Z-z)*.63];
    rod(wood,top,mid,h*.022);
    rod(wood,mid,[X,Y,Z],h*.017);
    puff('#317148',X,Y-.071*h,Z,h*.222,h*.11,h*.22,0,a);
    for(let j=0;j<10;j++){
      const f=rand(.08,.18)*h;
      puff(pick(['#479539','#8ac636','#609f2d','#84b834','#33894e']),X+rand(-.14,.14)*h,Y+rand(-.03,.11)*h,Z+rand(-.16,.16)*h,f,f*.81,f,rand(-.3,.3),rand(0,pi),rand(-.2,.2));
    }
  }
  fade(x,y+.017,z,h*1.44,h*.73,.49);
}
export function hedge(M,x,y,z,w,s=1){
  for(let i=0;i<w*9/s;i++){
    const xx=x+rand(-w/2,w/2),zz=z+rand(-.34,.34)*s,f=rand(.15,.4)*s;
    M.puff(pick(['#519636','#74ae2f','#397d4b']),xx,y+.19*s,zz,f,f*1.13,f,0,rand(0,3));
    if(i%3)M.leaf(pick(['#fa5777','#e62965','#ff846f']),xx,y+f+.228*s,zz,.103*s,.087*s,.1*s);
  }
}
export function skyline(M,y=-5){
  for(let i=0;i<18;i++){
    const x=-22+i*2.56,h=rand(1.4,4.22),z=rand(-17,-10);
    M.box('#c6deeb',x,y+h*.5,z,2.56,h,2.6,0,0,0,false);
    M.box('#eef0da',x,y+h,z,1.34,.41,1.7,0,0,0,false);
    for(let k=0;k<Math.floor(h*2);k++)M.box('#80b9c1',x,y+h-k*.5-.28,z+1.33,2.26,.19,.09,0,0,0,false);
  }
}
export function fan(M,K,x,y,z,s){
  // Floor fans seen through vertical, rectangular safety grilles.
  const {box}=M,{tube,soft}=K;
  soft(teal,x,y+s*.052,z,.85*s,.096*s,.58*s,.035*s);
  tube(milk,x,y+.35*s,z,.085*s,.62*s);
  const c=y+.878*s;
  soft(teal,x,c,z,.842*s,1.188*s,.503*s,.096*s);
  soft(milk,x,c,z+.201*s,.857*s,1.159*s,.139*s,.056*s);
  soft('#24616d',x,c,z+.27*s,.704*s,1.028*s,.043*s,.02*s);
  for(let i=0;i<8;i++)box('#86d4c4',x,c+s*(.426-i*.119),z+.306*s,.696*s,.047*s,.087*s,.29);
  for(let i=-1;i<=1;i++)box(milk,x+i*.199*s,c,z+.353*s,.018*s,1.037*s,.027*s);
  box('#f9a55c',x-.218*s,c+.603*s,z,.204*s,.069*s,.131*s);
}
export function laundry(M,x,y,z,s){
  for(let sign of [-1,1])M.rod('#ad7141',[x+sign*.84*s,y,z-s],[x+sign*.84*s,y,z],s*.035);
  M.rod(cream,[x-s,y,z],[x+s,y,z],.035*s);
  for(let i=0;i<3;i++){
    const a=x+s*(i-1)*.62,h=s*rand(.58,.97),c=[milk,'#f77154','#249bc9'][i];
    M.box(c,a,y-h*.46,z,.47*s,h,.047*s,.047);
    M.box(cream,a,y-h*.835,z+.043*s,.471*s,.053*s,.025*s,.047);
    for(let d of [-1,1])M.box('#fba938',a+s*.162*d,y,z+.026*s,.043*s,.174*s,.046*s,0,0,.14*d);
  }
}
