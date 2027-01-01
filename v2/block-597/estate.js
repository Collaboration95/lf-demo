import {rand,pick,pi} from './model.js';

export function estate(M){
  const {box,fade,puff,rod,leaf}=M;
  const grass='#8db849', chalk='#fff8e0';
  box(grass,0,-.22,0,180,.42,120);
  box('#ddc3a5',0,.008,2.13,80,.052,2.68);
  box('#8a8885',0,.003,12.4,90,.05,6.8);
  for(let s of [-1,1]){
    box('#edddbd',0,.02,12.4+s*4.13,95,.12,1.54);
    for(let i=-42;i<42;i++)
      box(i%2?'#30495b':chalk,i,.077,12.4+s*3.41,1,.18,.14);
    for(let n=0;n<2;n++)box('#ffd353',0,.034,12.4+s*(3.13-.16*n),90,.012,.082);
  }
  for(let i=-36;i<36;i+=3.5)box(chalk,i,.037,12.4,1.64,.013,.112);
  // A covered link parallel to the block.
  for(let x=-20;x<9;x+=2.5){
    for(let z of [3.6,4.61])box(chalk,x,.72,z,.12,1.43,.12);
    box('#216969',x,1.38,4.1,.149,.15,1.47);
  }
  for(let s of [-1,1])box('#439c99',-6.18,1.51,4.1+s*.42,28.86,.105,.9,s*.221);
  box(chalk,-6.18,1.394,4.96,28.96,.083,.111);
  box('#c9bb9c',-6.18,.08,4.1,28.7,.13,1.68);
  fade(-6.18,.158,4.1,47,3.5,.59);
  function tree(x,z,h){
    const wood='#624735';
    const top=[x+.25,h*.47,z];
    rod(wood,[x,0,z],top,h*.038);
    for(let i=0;i<8;i++){
      const a=i*pi/4+rand(-.21,.21),r=rand(.18,.46)*h;
      const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=h*(1-r/h*.53)+rand(-.19,.19);
      const mid=[x+(X-x)*.55,Y*.8,z+(Z-z)*.55];
      rod(wood,top,mid,h*.021);
      rod(wood,mid,[X,Y,Z],h*.014);
      puff('#357846',X,Y-.055*h,Z,h*.256,h*.12,h*.212,0,a);
      for(let j=0;j<10;j++){
        const f=rand(.066,.19)*h;
        puff(pick(['#5d9f38','#91c643','#65a92e','#61a334','#438d4b']),X+rand(-.18,.18)*h,Y+rand(-.05,.12)*h,Z+rand(-.12,.12)*h,f,f*.74,f,rand(-.3,.3),rand(0,pi),rand(-.2,.2));
      }
    }
    fade(x,.046,z,h*1.5,h*.61,.56);
  }
  for(const p of [[-30.3,4.8,4.6],[27.7,3.6,5.2],[33,8.5,5.3],[-34,8,6.3],[-12,7,2.31],[7,6,2.1],[-37.14,19,5.26],[22.4,18.4,5.6]])tree(...p);
  for(let i=0;i<372;i++){
    const x=rand(-31,31),z=rand(5.6,6.9);
    if(x>8&&x<20)continue;
    const s=rand(.22,.55);
    leaf(pick(['#519636','#74ae2f','#397d4b']),x,.24,z,s,.43,s,0,rand(0,3));
  }
  for(let i=0;i<280;i++){
    const x=rand(-32,33),z=rand(16.96,18.48);
    const s=rand(.23,.65);
    puff(pick(['#338045','#5f9e36','#549433','#74b02d']),x,s/2,z,s,s,s);
    if(rand()<.52)leaf(pick(['#fa5777','#e62965','#ff846f']),x,s*1.36,z,.23,.16,.25);
  }
  // Skyline dissolves into the humid air.
  for(let i=0;i<23;i++){
    const x=-45+i*4.05,h=rand(2.6,8.32),z=rand(-31,-23);
    box('#bdd6e8',x,h*.5,z,3.8,h,4.5,0,0,0,false);
    box('#eef0da',x,h,z,2.24,.88,3.54,0,0,0,false);
    for(let k=0;k<Math.floor(h);k++)box('#74b2c2',x,h-k-.55,z+2.26,3.6,.44,.1,0,0,0,false);
  }
}
