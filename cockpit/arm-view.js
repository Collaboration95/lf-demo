import * as T from 'three';
import {renderer,prepareRobot,printPoses,engrave,panelMaterial,W,H} from '../v2/red-strip/press.js';
import {plate,panel,corners,burst,blade,dots,path,red,black,white} from '../v2/red-strip/pen.js';

const w=1024,h=660;
function backdrop() {
  const bg=plate(), c=bg.ctx;
  c.fillStyle=red;
  c.fillRect(0,0,w,h);
  dots(c,0,0,w,h,13,black,(u,v)=>.41*Math.hypot(u-.34,v-.6)-.04);
  burst(c,365,378,285,110,1100,black,22,74);
  burst(c,365,378,318,35,1060,white,410,47);
  path(c,'M-5 549L1033 491V665H-5Z',white,black,11);
  dots(c,0,561,w,110,10,red,(_,v)=>.31*v);
  path(c,'M412 581L665 533 1021 525 966 541 1020 551 460 601 549 573Z',black);
  for(let j=0;j<21;j++)blade(c,1014,540+j*2,640+130*Math.sin(j*3),603+j,6,black);
  return bg;
}

// One packed print of the measured poses for both strips. Use the same
// normal/depth pass as the large arm, with solid ink at thumbnail scale.
function contactSheet(arm,poses) {
  const cols=16,tw=120,th=90,panels=[];
  const tiles=new Map();
  for(const [event,record] of poses) {
    if(event.kind!=='move' || event.state!=='completed' || !record)continue;
    const x=panels.length%cols*tw,y=Math.floor(panels.length/cols)*th;
    panels.push(panel(record,corners(x,y,tw,th),{az:.24,el:.19,zoom:.88,cx:.5,cy:.5},0));
    tiles.set(event.id,{x,y});
  }
  const art=engrave(printPoses(arm,panels),panels);
  const scene=new T.Scene();
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{sheet:{value:art.texture}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform sampler2D sheet;void main(){vec4 s=texture2D(sheet,v);gl_FragColor=vec4(s.rgb+vec3(1.,.984,.929)*(1.-s.a),1.);}'
  }));
  scene.add(quad);
  renderer.setSize(W,H,false);
  renderer.render(scene,new T.OrthographicCamera());
  const sheet=document.createElement('canvas');
  sheet.width=W;sheet.height=H;
  sheet.getContext('2d').drawImage(renderer.domElement,0,0);
  art.dispose();quad.material.dispose();quad.geometry.dispose();
  return (c,id)=>{
    const src=tiles.get(id);
    if(src)c.drawImage(sheet,src.x,src.y,tw,th,0,0,c.canvas.width,c.canvas.height);
  };
}

export async function makeArm(container,poses) {
  const arm=await prepareRobot();
  const stamp=contactSheet(arm,poses);
  const p=panel(poses[0][1],corners(0,0,w,h),{
    anchor:[-.155,.143,0],scale:1610,cx:.55,cy:.465,az:.30,el:.19,bank:.047
  });
  const density=1.35;
  const scan=new T.WebGLRenderTarget(Math.round(w*density),Math.round(h*density),{
    type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter
  });
  scan.density=density;
  const art=engrave(printPoses(arm,[p],scan),[p],true);
  const bg=backdrop();
  const mat=panelMaterial(p,art,bg.map,new T.Vector2());
  // The cockpit occupies a single panel, so map the deck's page coordinates
  // into the smaller sheet of paper and skip the slide camera.
  mat.vertexShader=`
    varying vec2 pos;
    void main(){
      pos=vec2(uv.x*${w/W},1.-(1.-uv.y)*${h/H});
      gl_Position=vec4(position.xy,0.,1.);
    }`;
  const scene=new T.Scene(),camera=new T.OrthographicCamera();
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
  container.append(renderer.domElement);
  function resize() {
    renderer.setSize(scan.width,scan.height,false);
    renderer.render(scene,camera);
  }
  addEventListener('resize',resize);
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    printPoses(arm,[p],scan);art.reprint();resize();
  });
  resize();
  return {stamp,pose(record) {
    if(!record || record===p.record)return;
    p.record=record;
    printPoses(arm,[p],scan);
    art.reprint();
    renderer.render(scene,camera);
  }};
}
