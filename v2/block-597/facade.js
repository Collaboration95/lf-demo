import * as T from 'three';
import {pi} from './model.js';
import {sky} from './sky.js';
import {lettering} from './words.js';
import {slab,roof,H} from './slab.js';
import {corner} from './corner.js';
import {estate} from './estate.js';

export function facade({scene,camera,title,day,story,renderer,M,section,words}){
  title.textContent=words.title;
  lettering(section,'history',words.then+'<br>'+words.now);
  camera.left=-28;camera.right=28;camera.top=15.75;camera.bottom=-15.75;
  sky(scene);
  scene.fog=new T.Fog(0xc9eeff,89,118);
  const sun=new T.DirectionalLight(0xffeed1,4.10);
  sun.position.set(38,60,29);
  sun.shadow.mapSize.set(4096,4096);
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:3,far:140});
  sun.castShadow=true;
  sun.shadow.bias=-.00013;sun.shadow.normalBias=.016;sun.shadow.radius=2.25;
  scene.add(sun,new T.HemisphereLight(0xc1e5ff,0xc0c9ff,1.73));
  slab(M,day,words.endWall,true);estate(M);corner(M);
  // A few black-naped terns high above the water tanks.
  for(const [x,y,z,r] of [[-16,19.96,-7,.41],[-14.37,20.45,-8,.28],[-12.98,20.08,-9,.22]]){
    for(let k of [-1,1]){
      const bend=[x+k*r*.51,y+r*.32,z+r*.09];
      M.rod('#37697a',[x,y,z],bend,r*.068,false);
      M.rod('#37697a',bend,[x+k*r,y+r*.24,z+.06],r*.042,false);
    }
  }
  const parts=M.finish();
  if(parts.infill.count!==story.totals.moves)throw Error('Window count changed');
  renderer.domElement.setAttribute('aria-label',words.description);
  // Span bars stand off the wall on the laundry rails. The long parent
  // contains three branches. This is an illustration, not incident telemetry.
  const bars=[
    [0,-19.7,23.9,0],
    [1,-18.9,-8.7,1],[2,-18.3,-14.4,2],[3,-13.9,-9.1,2],
    [4,-8.3,13.5,1],[5,-7.8,-1.1,2],[6,-.8,12.7,2],
    [7,.1,4.5,3],[8,5.1,11.7,3],
    [9,14,23,1],[10,14.6,17.1,2],[11,17.9,22.3,2]
  ];
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.77}),bars.length*3);
  mesh.frustumCulled=false;
  const paint=['#ea3c0c','#006b7b','#1680bc','#f7780b'];
  const obj=new T.Object3D();
  for(const [i,row] of bars.entries()){
    for(const [j,c] of ['#123f51','#fff8cc',paint[row[3]]].entries())mesh.setColorAt(i*3+j,new T.Color(c));
  }
  scene.add(mesh);
  return p=>{
    const t=1-(1-p)**3;
    for(const [i,[floor,start,end]] of bars.entries()){
      const w=(end-start)*T.MathUtils.smoothstep(p,.018*i,.61+.03*i);
      for(let j=0;j<3;j++){
        obj.position.set(start+w/2,roof-(floor+.5)*H,1.42+j*.16);
        obj.scale.set(Math.max(.001,w+[.17,.127,0][j]),[1.05,.986,.81][j],.149);
        obj.updateMatrix();mesh.setMatrixAt(i*3+j,obj.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate=true;
    const az=(-18-8*(1-t))*pi/180,el=(9-4*(1-t))*pi/180;
    const target=new T.Vector3(-.68-8*(1-t),12.38+(1-t)*1.6,0);
    camera.position.setFromSphericalCoords(78,pi/2-el,az).add(target);
    camera.lookAt(target);
    camera.zoom=.913+(1-t)*.56;camera.updateProjectionMatrix();
  };
}
