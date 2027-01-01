import * as T from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

export const edgeLight={value:0};
import {v,put,mesh,box,drum,wire,finish} from './objects.js';

// Make the injection-moulded parts and printed parts catch the light differently.
// Coordinates stay in each link's own frame as it moves.
export function plastic(_,role){
  const finger=role==='finger';
  const mat=finish(finger?0x202327:role==='servo'?0x16191b:0x202428,finger?.52:.42,.045);
  mat.onBeforeCompile=s=>{
    s.uniforms.edgeLight=edgeLight;
    s.vertexShader='varying vec3 mould;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmould=position*1000.;');
    s.fragmentShader=`
      uniform float edgeLight;
      varying vec3 mould;
      float speck(vec3 p) {
        p=fract(p*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yxz+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float mottling(vec3 p){
        vec3 q=floor(p);
        vec3 t=smoothstep(0.,1.,fract(p));
        return mix(mix(mix(speck(q),speck(q+vec3(1,0,0)),t.x),
          mix(speck(q+vec3(0,1,0)),speck(q+vec3(1,1,0)),t.x),t.y),
          mix(mix(speck(q+vec3(0,0,1)),speck(q+vec3(1,0,1)),t.x),
          mix(speck(q+vec3(0,1,1)),speck(q+vec3(1)),t.x),t.y),t.z);
      }
    `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 p=mould;
      float seed=speck(floor(p*12.));
      float wear=mottling(p*.57);
      float oils=mottling(p*.17);
      float height=max(abs(p.y),abs(p.z));
      float ridge=height*25.4 + wear*.43;
      float detail=1.-smoothstep(1.,4.,fwidth(ridge));
      float lay=sin(ridge)*detail;
      float grit=(seed-.5)*.16*detail;
      normal=normalize(normal+vec3(.044*grit,.015*lay,.021*grit));
      diffuseColor.rgb*=.62+.23*grit+.082*lay+.48*wear+.25*oils;
      diffuseColor.rgb+=.0012*detail*smoothstep(.94,.99,seed)*smoothstep(.51,.86,wear);
      float scratch=mottling(p*vec3(.63,3.,4.)+vec3(.0,.1,p.x*1.45));
      diffuseColor.rgb+=.016*detail*smoothstep(.85,.96,scratch)*smoothstep(.2,.7,oils);
      diffuseColor.rgb+=.006*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      roughnessFactor=clamp(roughnessFactor-.09+.16*oils+.064*grit+.013*lay,.22,.86);
    `).replace('#include <opaque_fragment>',`
      float fresnel=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.6);
      vec3 rim=mix(vec3(.52,.74,1.),vec3(1.,.84,.58),smoothstep(-.5,.5,normal.x));
      outgoingLight*=1.-edgeLight*.35;
      outgoingLight+=edgeLight*(.019+rim*(.24*fresnel+.073*max(0.,normal.y)));
      #include <opaque_fragment>
    `);
  };
  return mat;
}

export function details(arm){
  // Blend the shallow facets of the imported links, keeping hard seams.
  const seen=new Set();
  arm.group.traverse(o=>{
    if(o.userData.role!=='shell'||seen.has(o.geometry))return;
    seen.add(o.geometry);
    toCreasedNormals(o.geometry,Math.PI*.29,.000012);
  });
  const joint=arm.links.gripper_link;
  const moving=arm.links.moving_jaw_so101_v1_link;
  const black=finish(0x151415,.44,.19);
  const steel=finish(0x626469,.31,.87);
  const brass=finish(0x8d6a40,.37,.78);
  function bolt(root,x,y,z,r=.002){
    drum(root,black,r*1.43,.0006,x,y,z);
    drum(root,steel,r,.0011,x,y+.00058,z);
    const rim=mesh(root,new T.TorusGeometry(r*.893,r*.114,7,32),steel,x,y+.00105,z);
    rim.rotation.x=Math.PI/2;
    mesh(root,new T.CylinderGeometry(r*.54,r*.54,.00014,6),black,x,y+.00114,z);
  }
  // Bundled servo leads on the two articulated links. Each run ends
  // at a joint, so the jacket never stretches when the elbow flexes.
  const jacket=finish(0x17191d,.63),band=finish(0x252629,.51);
  const {upper_arm_link:upper,lower_arm_link:lower}=arm.links;
  wire(upper,jacket,.0029,[[.002,.001,.04],[-.006,.006,.050],[-.031,.003,.053],[-.061,-.004,.052],[-.093,-.013,.053],[-.11,-.019,.053],[-.114,-.024,.04]]);
  wire(lower,jacket,.0028,[[-.001,.001,.04],[-.013,.011,.051],[-.037,.011,.052],[-.072,.008,.052],[-.102,.008,.05],[-.127,.01,.046],[-.135,.005,.037]]);
  for(const [link,x,y,z] of [[upper,-.037,.002,.052],[upper,-.085,-.011,.052],[lower,-.035,.011,.052],[lower,-.088,.008,.052]]){
    box(link,band,.005,.009,.023,.0015,x,y,z-.0075);
  }
  for(const [link,x,y,z] of [[upper,0,0,.052],[upper,-.11257,-.028,.052],[lower,-.1349,.0052,.05]]){
    const cap=put(link,new T.Group(),x,y,z);
    cap.rotation.x=Math.PI/2;
    drum(cap,black,.009,.007,0,-.002,0);
    drum(cap,steel,.0069,.0015,0,.0018,0);
    bolt(cap,0,.0025,0,.0035);
  }
  const coat=arm.materials.shell;
  box(joint,coat,.045,.003,.042,.0013,-.009,.023,-.025);
  box(joint,black,.023,.002,.021,.0007,-.01,.0245,-.026);
  box(joint,coat,.021,.002,.019,.0009,-.01,.025,-.026);
  box(joint,coat,.009,.034,.031,.0021,-.033,.0003,-.0335);
  for(let i=0;i<4;i++){
    box(joint,black,.0008,.016,.0012,.00038,-.0375,.001,-.027-i*.004);
  }
  bolt(joint,-.027,.0246,-.039);
  bolt(joint,-.027,.0246,-.01);
  bolt(joint,.004,.0246,-.009);
  bolt(joint,.005,.0246,-.039,.00163);
  drum(joint,black,.0102,.001,.0202,.025,-.0234);
  drum(joint,brass,.0089,.001,.0202,.026,-.0234);
  const lip=mesh(joint,new T.TorusGeometry(.00845,.00047,9,48),brass,.0202,.02643,-.0234);
  lip.rotation.x=Math.PI/2;
  drum(joint,black,.0074,.00066,.0202,.0266,-.0234);
  drum(joint,steel,.00664,.00076,.0202,.02693,-.0234);
  for(let k=0;k<5;k++){
    const a=k*Math.PI*2/5+.4;
    drum(joint,black,.00065,.00008,.0202+.00548*Math.cos(a),.02734,-.0234+.00548*Math.sin(a));
  }
  bolt(joint,.0202,.0274,-.0234,.0031);
  // Thin moulded side covers over the flexible finger lattice.
  for (const movingSide of [false,true]) {
    const plate=new T.Shape();
    plate.moveTo(7,-43);
    plate.lineTo(33,-43);
    plate.bezierCurveTo(32,-60,24,-85,12,-104);
    plate.lineTo(7,-104);
    plate.quadraticCurveTo(9,-69,7,-43);
    for (const [u,z,r] of [[19,-55,2.25],[17,-68,1.96],[14,-81,1.48]]) {
      const hole=new T.Path();
      hole.absarc(u,z,r,0,Math.PI*2,true);
      plate.holes.push(hole);
    }
    const geo=new T.ExtrudeGeometry(plate,{depth:1.8,bevelEnabled:true,bevelSize:.47,bevelThickness:.36,bevelSegments:3});
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i),z=pos.getY(i);
      const y=12.9+(z+43)*.063+pos.getZ(i);
      if(movingSide)pos.setXYZ(i,(u*.88-20.8)*.001,(z+19.8)*.001,(18.8-y)*.001);
      else pos.setXYZ(i,-u*.001,y*.001,z*.001);
    }
    if(movingSide) for(let j=0;j<pos.count;j+=3){
      const tmp=v().fromBufferAttribute(pos,j);
      pos.copyAt(j,pos,j+2);
      pos.setXYZ(j+2,tmp.x,tmp.y,tmp.z);
    }
    geo.computeVertexNormals();
    mesh(movingSide?moving:joint,geo,arm.materials.finger);
  }
  const pad=finish(0x1a1919,.59);
  box(joint,pad,.003,.012,.025,.00084,-.0054,.001,-.0917);
  box(moving,pad,.003,.025,.012,.00084,-.0161,-.0718,.0175);
  for(let i=0;i<8;i++){
    box(joint,pad,.00085,.011,.00186,.00042,-.00383,.001,-.0813-i*.003);
    box(moving,pad,.00085,.00186,.011,.00042,-.01767,-.0615-i*.003,.0175);
  }
  const plug=finish(0xeee6ce,.42);
  box(joint,plug,.011,.005,.006,.0005,-.024,.027,-.024);
  for(let k=0;k<3;k++){
    const dx=k*.0015;
    wire(joint,finish([0xbe342b,0x1a1717,0xffe8cf][k],.34),.00073,[
      [-.026+dx,.028,-.024],[-.026+dx,.034,-.022],[-.012+dx,.038,-.012],[-.014+dx,.043,.003],[-.035+dx,.036,-.001],
      [-.039+dx,.022,.01],[-.034+dx,.013,.036],[-.021+dx,.005,.056]
    ]);
  }
  // Use the recorded board frame. The bracket and cable exit stay on the
  // wrist, and the dark sensor window faces down toward the fingers.
  const board=arm.links.wrist_camera_board_link;
  board.children[0].visible=false;
  const matte=finish(0x15191b,.76),rubber=finish(0x0e1012,.7);
  const frame=finish(0x50585d,.49,.46);
  box(board,frame,.032,.029,.003,.0014,0,0,-.0045);
  box(board,matte,.043,.028,.014,.0036,0,0,.003);
  box(board,rubber,.041,.026,.004,.0019,0,0,.010);
  box(board,black,.028,.010,.004,.0018,0,.002,.013);
  box(board,finish(0x13212c,.29,.25),.025,.007,.001,.00046,0,.002,.015);
  for(let i=0;i<6;i++)box(board,rubber,.0014,.010,.0015,.00065,.008-i*.003,0,-.006);
  for(const side of [-1,1]){
    box(board,frame,.002,.016,.017,.0009,side*.022,0,.001);
    box(board,steel,.0024,.009,.008,.0009,side*.023,0,.002);
    for(let j=-1;j<=1;j++)box(board,rubber,.00044,.001,.005,.00016,side*.02422,j*.0022,.002);
  }
  box(board,black,.010,.007,.006,.0013,-.004,0,-.008);
  wire(joint,black,.002,[[-.001,.075,.009],[-.018,.082,.013],[-.045,.057,.031],[-.054,.033,.058],[-.041,.012,.079],[-.016,0,.065]]);
}
