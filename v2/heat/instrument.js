import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {loadArm} from '../../shared/arm.js';

// Average by corner angle so a long triangle in the reduced CAD mesh
// doesn't set the normal for a whole curved joint. Keep square edges.
function soften(geometry) {
  const {position,normal}=geometry.attributes;
  const joints=new Map(), v=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3();
  for(let i=0;i<position.count;i++){
    const face=i-i%3;
    v.fromBufferAttribute(position,i);
    a.fromBufferAttribute(position,face+(i+1)%3).sub(v);
    b.fromBufferAttribute(position,face+(i+2)%3).sub(v);
    const weight=a.angleTo(b), n=a.clone().cross(b).normalize();
    const key=v.toArray().join(',');
    if(!joints.has(key))joints.set(key,[]);
    joints.get(key).push({i,n,weight});
  }
  for(const group of joints.values())for(const {i,n} of group){
    v.setScalar(0);
    for(const other of group)if(n.dot(other.n)>.48)v.addScaledVector(other.n,other.weight);
    v.normalize().toArray(normal.array,i*3);
  }
  normal.needsUpdate=true;
}

function cameraHousing(links) {
  const board=links.wrist_camera_board_link;
  const body=board.children[0];
  // Nest the short housing on the end of the existing angled bracket.
  board.parent.position.y=.067;
  const matte=new T.MeshStandardMaterial({color:0x242437,roughness:.89,metalness:.04});
  body.geometry.dispose();
  body.geometry=new RoundedBoxGeometry(.031,.024,.013,3,.003);
  body.material=matte;
  const rim=new T.MeshStandardMaterial({color:0x675d78,roughness:.7});
  links.wrist_camera_mount_link.children[0].material=rim;
  const seam=new T.Mesh(new RoundedBoxGeometry(.0314,.0244,.0018,2,.0008),rim);
  board.add(seam);
  // The cable and connector stay on the outside of the wrist as it rolls.
  const cablePath=new T.CatmullRomCurve3([
    [.003,.067,.005],[.004,.064,.016],[.01,.05,.025],
    [.016,.021,.023],[.02,.012,.01],[.02,.012,-.002]
  ].map(v=>new T.Vector3(...v)));
  const cable=new T.Mesh(new T.TubeGeometry(cablePath,28,.00155,10),rim);
  const plug=new T.Mesh(new RoundedBoxGeometry(.009,.007,.009,2,.0015),matte);
  plug.position.set(.003,.066,.007);
  cable.castShadow=plug.castShadow=true;
  links.gripper_link.add(cable,plug);
}

// The presentation uses two scales. Metres in the arm's own scene,
// and moves on the landscape underneath it. The lighting connects the two.
export async function instrument(renderer) {
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.01,8);
  const heat = {value: new T.Color()};
  const arm = await loadArm(T, { material(_,role) {
    const servo = role==='servo', finger = role==='finger';
    const mat = new T.MeshStandardMaterial({
      color: servo ? 0x3b3550 : finger ? 0x87394b : 0x766e90,
      metalness: servo ? .2 : finger ? .13 : .29, roughness: servo ? .79 : finger ? .76 : .68
    });
    mat.onBeforeCompile = shader => {
      shader.uniforms.coals = heat;
      shader.fragmentShader = 'uniform vec3 coals;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        // A broad emissive floor reflected in satin metal. Use the
        // hemisphere facing the ground, without a sharp mirror highlight.
        vec3 V=vec3(0.,0.,1.);
        float rim=pow(1.-clamp(dot(normal,V),0.,1.),3.);
        float floorLight=smoothstep(-.4,.96,-normal.y);
        float edgeLight=smoothstep(.14,.98,normal.y-.32*normal.x);
        outgoingLight+=coals*(.006+.45*floorLight+.15*rim)*(.31+diffuseColor.rgb);
        outgoingLight+=vec3(.58,.51,.92)*(.24*edgeLight+.35*rim)*(.31+diffuseColor.rgb);
        #include <opaque_fragment>`);
    };
    return mat;
  }});
  const finished=new Set();
  arm.group.traverse(o=>{
    if(o.userData.role!=='shell'||finished.has(o.geometry))return;
    soften(o.geometry);
    finished.add(o.geometry);
  });
  cameraHousing(arm.links);
  const mount = new T.Group();
  mount.add(arm.group);
  scene.add(mount);
  // Pose the illustration at the closed stop before cloning the wrist.
  // The replay continues to set its own jaw angle from each recorded move.
  // At zero degrees the simplified mesh leaves 10.7 mm of daylight.
  // Align the moving tip (-15.5, -85 mm) with the fixed face, 26.2 mm
  // left of the hinge. Only the illustration uses this contact angle.
  const contact=Math.atan2(15.5,85)-Math.asin(26.2/Math.hypot(15.5,85));
  arm.pose([0,0,0,0,0],T.MathUtils.radToDeg(contact));
  const detail = arm.links.gripper_link.clone();
  detail.rotation.x = -Math.PI/2;
  const claw = new T.Group();
  claw.add(detail);
  scene.add(claw);

  function light(color,power,x,y,z) {
    const l = new T.DirectionalLight(color,power);
    l.position.set(x,y,z);
    scene.add(l);
    return l;
  }
  const key = light(0xf1efff,2.5,-.4,.68,.55);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.00034;
  key.shadow.bias=-.00014;
  key.shadow.radius=3;
  light(0x8365ff,3.2,.3,.4,-.7);
  light(0xffdec8,1.9,-.2,.3,-.6);
  scene.add(new T.HemisphereLight(0xbebcff,0x7b3b5b,1.45));
  const glint = new T.PointLight(0xff6419,0);
  glint.position.set(-.002,-.096,.024);
  scene.add(glint);
  const bounce = light(0xff4204,4,-.1,-.7,.1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const color = new T.Color();
  function frame(detailView, scale, x, y, level, viewCamera) {
    claw.visible = detailView;
    mount.visible = !detailView;
    heat.value.setRGB(.035,.012,.28).lerp(color.setRGB(.9,.018,.085),Math.min(1,level*2))
      .lerp(color.setRGB(1.65,.36,.015),Math.max(0,level*2-1));
    bounce.color.copy(heat.value);
    bounce.intensity=detailView ? 1.3 : 3.6;
    key.intensity=detailView ? 1.28 : 2.15;
    glint.intensity=detailView?.018:0;
    const s = detailView ? .17 : .61;
    Object.assign(key.shadow.camera,{left:-s,right:s,bottom:-s,top:s,near:.05,far:2});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = detailView ? .00009 : .00045;
    Object.assign(camera,{
      left:(-viewCamera.right-x)/scale, right:(viewCamera.right-x)/scale,
      top:(viewCamera.top+y)/scale, bottom:(-viewCamera.top+y)/scale
    });
    camera.updateProjectionMatrix();
  }
  return {
    detail(viewCamera,t) {
      camera.position.set(0,0,1);
      camera.lookAt(0,0,0);
      claw.rotation.set(-.18,-.30,-.26,'ZXY');
      frame(true,5980,644,-546-42*t,1,viewCamera);
    },
    arm, mount, camera, scene, frame,
    render() {
      renderer.autoClear=false;
      renderer.clearDepth();
      renderer.render(scene,camera);
      renderer.autoClear=true;
    }
  };
}
