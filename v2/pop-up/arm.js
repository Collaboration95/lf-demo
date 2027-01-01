import * as T from 'three';
import {group, mesh, card, rect, flat, dot, line, lift, rad} from './paper.js';
import {stock} from './studio.js';

const fire=0xff6029, shade=0xad2614, light=0xff8a32, edge=0xffb867;
const deep=0x112537, lake=0x297484;

function rivet(parent,x,y,z,r) {
  const g=group(parent,x,y,z);
  dot(g,0,0,0,r,deep,.075);
  dot(g,0,0,.076,r*.78,0x612216,.05);
  const brass=stock(0xffc875,null,.35,.38);
  const pin=mesh(g,new T.SphereGeometry(r*.605,40,16),brass,0,0,.122);
  pin.scale.z=.33;
  const slot=rect(g,0,0,.122+r*.19,r*.87,.048,.018,0x723d23,.005,0x573121,.003);
  slot.rotation.z=.48+x*.26;
}
function cable(g) {
  line(g,[[-.3,.48,-.19],[-1.15,1.2,-.19],[-1.93,3.48,-.19],[-2.2,5.5,-.19],[-1.76,6.35,-.19],[-.6,6.45,-.18],[1.39,5.8,-.18],[3.5,5.88,-.18],[4.17,4.89,-.18],[3.99,4.22,-.18]],deep,.092);
  line(g,[[-.47,.42,-.18],[-1.54,1.81,-.18],[-2.3,4.36,-.19],[-2.27,5.97,-.18],[-1.83,6.49,-.18],[-.86,6.64,-.18],[1.4,6.04,-.18],[3.75,5.63,-.18],[4.04,4.25,-.18]],light,.043);
  for(const [x,y,r] of [[-1.81,2.75,.23],[-2.15,4.5,.075],[.4,6.18,1.32],[2.34,5.84,1.61]]) rect(g,x,y,-.135,.625,.132,.015,0x579c9e,.075).rotation.z=r;
}
function link(g,ax,ay,bx,by,z,width) {
  const arm=group(g,ax,ay,z);
  const len=Math.hypot(bx-ax,by-ay);
  arm.rotation.z=Math.atan2(ay-by,ax-bx)+Math.PI/2;
  const l=len, w=width*.5;
  const outer=[[-w*.82,-.34],[-w,-.18],[-w,.68],[-w*.73,.94],[-w*.73,l-1.05],[-w,l-.78],[-w,l+.22],[-w*.7,l+.49],[w*.66,l+.49],[w,l+.27],[w,l-.63],[w*.77,l-.9],[w*.77,.8],[w,.61],[w,-.14],[w*.68,-.34]];
  card(arm,outer,shade,-.095,.12,edge);
  card(arm,outer,fire,.04,.11,light);
  // Scored rails stand proud of the flat web, with colour through the cut.
  for(const side of [-1,1]){
    const rail=group(arm,side*w*.716,l/2,.154);
    rail.rotation.y=side*.64;
    rect(rail,-side*.095,0,0,.19,l-1.98,.012,side===1?shade:light,.036,edge);
  }
  card(arm,[[-w*.99,.66],[-w*.76,.92],[-w*.76,l-.98],[-w*.98,l-.73],[-w*.48,l-.72],[-w*.31,l-1.05],[-w*.31,1.17]],light,.158,.025,edge);
  card(arm,[[w,.6],[w*.78,.82],[w*.78,l-.9],[w,l-.61],[w*.71,l-.69],[w*.52,l-.94],[w*.52,1.1]],shade,.158,.025);
  rect(arm,.025,l/2,.181,.26,l-2.28,.09,shade,.023);
  rect(arm,.03,l/2,.212,.188,l-2.39,.067,deep,.02);
  rect(arm,.03,l/2,.239,.071,l-2.65,.029,lake,.018);
  for(let i=0;i<3;i++) rect(arm,.026,l-.72-.108*i,.18,.56,.05,.012,shade,.02);
  for(let i=0;i<3;i++) rect(arm,.026,.7+.11*i,.18,.51,.057,.014,0xffbe6d,.02);
}
export function claw(parent,x=3.33,y=5.1,tilt=.075) {
  const g=group(parent,x,y,.01);
  g.rotation.z=tilt;
  // A side plate bolts onto the end of the arm. Only the narrow edge
  // of the matte wrist camera projects beyond its supporting flange.
  card(g,[[-.65,.4],[-.26,.64],[.53,.5],[.69,.11],[.54,-1.12],[-.52,-1.12],[-.79,-.46]],shade,.282,.2,edge);
  card(g,[[-.7,.27],[-.32,.6],[.37,.49],[.57,.18],[.34,-1.06],[-.57,-1.16],[-.8,-.4]],fire,.497,.095,light);
  card(g,[[-.7,.27],[-.32,.6],[-.46,-.35],[-.57,-1.16],[-.8,-.4]],light,.6,.033,edge);
  card(g,[[.37,.49],[.57,.18],[.34,-1.06],[.07,-.97]],shade,.6,.033);
  // A plain servo cover. A round bolt here, above the claw, looks like an eye.
  const cover=group(g,-.13,-.27,.63);cover.rotation.z=-.05;
  rect(cover,0,0,0,.66,1.16,.03,shade,.07,edge);
  rect(cover,0,0,.034,.53,1.03,.028,light,.05,edge);
  rect(cover,0,-.3,.064,.53,.022,.006,shade,.004);
  const camera=group(g,.776,-.182,.269);camera.rotation.z=-.23;
  rect(camera,0,0,0,.38,.91,.046,deep,.235,0x1e4450);
  rect(camera,-.23,-.23,.243,.144,.51,.018,light,.051,edge);

  // The fixed pad ends on x=0. The opposing pad pivots into that
  // same plane, so the two inside edges meet along their whole length.
  const moving=group(g,-.475,-.989,.484);
  for(const side of [-1,1]){
    const jaw=side===-1?moving:group(g,.475,-.989,.382);
    const finger=group(jaw);finger.scale.x=side;
    card(finger,[[-.27,.15],[.147,.15],[.517,-.604],[.237,-1.61],[-.174,-2.273],[-.415,-2.273],[-.415,-1.55],[-.15,-1.401],[.052,-.748],[-.32,-.162]],deep,.027,.159,lake);
    card(finger,[[-.14,.038],[.061,.038],[.37,-.634],[.101,-1.553],[-.193,-2.021],[-.199,-1.655],[.188,-.72]],0x4fabb2,.199,.043,0x9ad8d0);
    rect(finger,-.365,-1.916,.185,.2,.737,.012,0x286372,.107,deep);
    rect(finger,-.445,-1.916,.31,.034,.707,.006,deep,.021);
  }
  return theta=>{
    const grasp=Math.min(1,Math.sin(theta)/Math.sin(rad(59)));
    moving.rotation.z=-.61*(1-grasp);
  };
}
export function armPop(leaf) {
  const x=-6.32, z=1.69;
  const rise=lift(leaf,x,z,3.05,59,0x287077,[-1.18],1.21);
  const g=rise.board;
  flat(leaf,x,z+.02,.016,3.18,.43,.105,0x062029,.045);
  flat(leaf,x,z+.238,.111,3.07,.32,.045,shade,.043);
  rect(g,0,.085,-.035,2.83,.26,.013,shade,.65,light);
  flat(leaf,x,z+.354,.089,3.02,.387,.044,fire,.026,light);
  for(const side of [-1,1]){
    const wing=group(g,side*1.35,.017,.28);
    wing.rotation.y=side*rad(80);
    card(wing,[[-.28,-.08],[.3,-.08],[.25,.23],[-.28,.59]],light,0,.045,edge);
  }
  cable(g);
  link(g,0,1.28,-1.12,5.62,.06,1.51);
  link(g,-1.12,5.62,3.33,5.1,.27,1.34);
  const close=claw(g);
  rivet(g,-1.12,5.62,.491,.54);
  card(g,[[-1.39,.07],[-1.27,.59],[-.89,.66],[-.81,1.63],[-.5,1.96],[.56,1.96],[.89,1.59],[.98,.64],[1.24,.56],[1.38,.09]],deep,.25,.147,lake);
  card(g,[[-1.31,.08],[-1.12,.47],[-.79,.54],[-.71,1.49],[-.44,1.8],[.46,1.8],[.72,1.55],[.8,.54],[1.14,.45],[1.28,.07]],fire,.409,.105,light);
  rect(g,0,.32,.53,2.39,.357,.063,light,.08,edge);
  rect(g,0,.08,.631,2.86,.216,.045,deep,.063,lake);
  rivet(g,0,1.25,.534,.49);
  // Off-centre like the stock in the day's overhead photos.
  const block=group(leaf,-2.60,.174,1.22);
  block.rotation.y=.21;
  // Parallelogram box, glued seam down the left corner.
  const cap=group(block);
  flat(cap,0,0,0,2.18,.84,.019,0xffac1a,.035,0xffe9a6);
  flat(cap,-.81,0,.036,.014,.822,.005,0xcf6b1a,.006);
  const walls=[-.41,.41].map(z=>{
    const pivot=group(block,0,0,z);
    rect(pivot,0,.308,0,2.18,.616,.016,0xe9621c,.038,0xffb346);
    return pivot;
  });
  return angle=>{
    const theta=rise.set(angle);
    close(theta);
    const phi=Math.min(1,theta/rad(59))*Math.PI/2;
    cap.position.set(0,.616*Math.sin(phi),-.616*Math.cos(phi));
    for(const wall of walls)wall.rotation.x=phi-Math.PI/2;
  };
}