import {group,card,sheet,shadow,Stock,disk,rect,path,canvas,print} from './paper.js';

function fir(g,x,y,z,h,light,dark,lean=0){
  const tree=group(g,x,y,z,lean,h/100);
  const side=[[0,-100],[13,-69],[7,-71],[20,-47],[12,-49],[26,-21],[17,-25],[32,0],[0,0]];
  const other=side.map(([a,b])=>[-a,b]);
  shadow(tree,[...side,...other.slice(1,-1).reverse()],-4,5,.55);
  const paper=new Stock();
  paper.card(other,0,light,.65).card(side,.05,dark,.65);
  paper.mount(tree);
}
function cloud(g,x,y,z,k){
  const c=group(g,x,y,z,0,k);
  const cut=path(-126,0,[-126,-26,-103,-53,-64,-49],[-51,-113,46,-123,67,-53],[99,-60,133,-40,134,0]);
  card(c,rect(3,-600,2.5,525),-3,'#7768be',1);
  sheet(c,cut,0,['#dfccff','#b9b3fc'],14,3);
  sheet(c,path(-31,0,[-27,-58,39,-72,61,-28],[82,-33,103,-20,107,0]),8,['#ead7ff','#cfcaff'],8,2);
  card(c,disk(5,20,4,-80),1,'#9788d8',1);
}
function mountains(g){
  const far=new Stock();
  const range=[[-90,780],[340,462],[455,572],[595,418],[700,554],[802,502],[923,586],[1088,446],[1200,559],[1420,390],[1610,590],[1754,435],[2020,740],[2020,1150],[-90,1150]];
  far.card(range,25,['#9988e9','#5353cf'],3);
  for(const [x,y,w,h] of [[595,418,121,165],[1088,446,139,155],[1420,390,230,245],[340,462,133,136]]){
    far.card([[x,y],[x+10,y+h*.8],[x+w,y+h]],26,'#7467d5',0);
  }
  far.mount(g);
  sheet(g,path(-90,500,[148,439,465,478,754,655],[1020,807,1253,465,2000,442],[2000,1150],[-90,1150]),55,['#6588f4','#3d38bd'],32,4,true);
  for(const [x,y,h] of [[540,700,116],[474,675,169],[620,750,137],[1370,684,162],[1440,620,124],[1540,620,161],[1170,711,111]]){
    fir(g,x,y,58,h,'#5565dd','#444dc1');
  }
  sheet(g,path(-110,463,[490,469,588,742,1075,705],[1390,711,1547,405,2030,447],[2030,1150],[-110,1150]),92,['#485ce0','#2530a9'],37,4,true);
  sheet(g,path(-100,589,[259,567,485,600,710,736],[1050,890,1440,561,2010,564],[2010,1190],[-100,1190]),128,['#358cf7','#464bcf'],28,4,true);
}
function wing(g,dir){
  const side=group(g,dir<0?0:1920);
  side.scale.x=-dir;
  const layers=[
    [path(-140,-96,[665,-96],[552,90,445,123,336,126],[293,227,146,292,-140,333]),'#7475ed','#5144cd'],
    [path(-140,-90,[520,-90],[485,56,415,88,247,86],[191,241,89,304,-140,343]),'#4659df','#242db4'],
    [path(-140,-90,[359,-90],[334,20,237,61,146,68],[111,190,69,215,18,247],[25,451,29,768,300,1069],[-140,1150]),'#243bb1','#152069'],
    [path(-140,-90,[198,-90],[189,53,70,167,-34,243],[-140,250]),'#1a226a','#121848']
  ];
  layers.forEach(([p,a,b],i)=>sheet(side,p,140+i*32,[a,b],27,5));
  return side;
}
function foreground(g,wide=false){
  for(const [x,y,h] of [[52,941,344],[162,922,240],[258,1003,302],[377,960,151],[455,1080,233],[1550,1000,233],[1668,949,269],[1762,981,212],[1875,929,340]]){
    if(wide&&x<800&&x>160)continue;
    fir(g,x,y,355,h,'#4055cf','#28309b');
  }
  sheet(g,path(-130,673,[308,889,721,1002,1086,954],[1350,913,1586,825,2060,730],[2060,1200],[-130,1200]),380,['#384cc1','#233580'],24,4,true);
  for(const [x,y,h] of [[0,975,388],[92,973,254],[188,1010,228],[290,1090,243],[413,1045,117],[1508,1110,207],[1638,1061,292],[1771,1000,283],[1910,1002,473]]){
    if(wide&&x<800&&x>160)continue;
    fir(g,x,y,388,h,'#222c8a','#121956');
  }
  sheet(g,path(-120,823,[217,858,542,1107,998,1036],[1340,981,1585,971,2070,827],[2070,1210],[-120,1210]),421,['#1f2a7e','#10164a'],35,5,true);
}
export function valley(g,key){
  const bg=canvas(960,540),light=bg.createRadialGradient(421,118,54,495,211,533);
  light.addColorStop(0,key==='one'?'#b9e4ff':'#d6c7ff');light.addColorStop(.57,key==='one'?'#8bc5ff':'#b5afea');light.addColorStop(1,'#7771de');
  bg.fillStyle=light;bg.fillRect(0,0,960,540);
  print(g,bg,0,0,0,1920,1080);
  if(key==='how'){
    const left=wing(g,-1),right=wing(g,1);
    left.scale.x=.39;right.scale.x=-.39;
    left.position.y=right.position.y=184;
    mountains(group(g,0,127));
    foreground(group(g,0,118),true);
    sheet(g,path(-100,700,[564,539,1320,699,2040,556],[2040,1160],[-100,1160]),160,['#3845af','#171854'],36,5,true);
    return;
  }
  if(key==='cockpit'){
    mountains(group(g,0,-165));
    const left=wing(g,-1),right=wing(g,1);
    left.scale.x=.55;right.scale.x=-.52;
    left.position.y=right.position.y=72;
    foreground(group(g,0,-63));
    return;
  }
  if(key==='cover'){
    mountains(group(g,0,72));
    const left=wing(g,-1),right=wing(g,1);
    left.scale.x=.88;right.scale.x=-.88;
    foreground(g);
    return p=>{left.position.x=-25*p;right.position.x=1920+25*p};
  }
  const short=key==='one';
  mountains(group(g,0,short?101:0));
  cloud(g,197,314,110,.65);
  if(short)cloud(g,1766,482,110,.72);
  else cloud(g,1723,310,110,.68);
  const wings=[wing(g,-1),wing(g,1)];
  foreground(g);
  return p=>{
    wings.forEach((w,i)=>{w.position.x=(i?1920:0)+(i?1:-1)*p*24;w.position.y=13*p});
  };
}
