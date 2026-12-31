// Studio dressing on the original gripper mesh. No change to the kinematics.
import * as T from '../../shared/three.module.min.js';

function trim(parent) {
  // Dimensions here are millimetres in the gripper's face plane.
  const plate=new T.Group();
  plate.rotation.x=Math.PI/2;plate.scale.setScalar(.001);parent.add(plate);
  const steel=new T.MeshStandardMaterial({color:0xc6d3ff,metalness:.54,roughness:.26});
  const rubber=new T.MeshStandardMaterial({color:0x181932,roughness:.52});
  const inlay=new T.MeshStandardMaterial({color:0x414463,roughness:.29});
  const enamel=new T.MeshStandardMaterial({color:0xff5751,roughness:.26});
  function mount(geometry,material,x,y,z) {
    const m=new T.Mesh(geometry,material);
    m.position.set(x,y,z);plate.add(m);return m;
  }
  function cap(x,y,z,r,material,sides=64) {
    const c=mount(new T.CylinderGeometry(r,r+.1,.38,sides),material,x,y,z);
    c.rotation.x=Math.PI/2;
    return c;
  }
  function ring(x,y,z,r,t,material) {
    mount(new T.TorusGeometry(r,t,10,80),material,x,y,z);
  }
  function fastener(x,y,z,r) {
    cap(x,y,z,r, rubber);
    ring(x,y,z+.2,r*.9,.19,steel);
    cap(x,y,z+.3,r*.72,steel);
    cap(x,y,z+.54,r*.36,rubber,6);
  }
  for(const x of [-24.7,8.7]) for(const y of [-7,-42])fastener(x,y,25.15,1.65);
  fastener(20.2,-23.4,24.1,4.1);
  ring(20.2,-23.4,24,6.8,.28,inlay);
  for(const y of [-12,-34])fastener(25.4,y,24.1,1.1);
  const x=-10,y=-24;
  cap(x,y,25.19,10.4,rubber);
  ring(x,y,25.55,9.5,.47,steel);
  cap(x,y,25.82,8.63,inlay);
  for(let i=0;i<32;i++) {
    const a=i*Math.PI/16;
    const m=mount(new T.BoxGeometry(.31,i%4?.8:1.5,.29),steel,x+7.7*Math.sin(a),y+7.7*Math.cos(a),26.17);
    m.rotation.z=-a;
  }
  ring(x,y,26.16,6.1,.43,rubber);
  cap(x,y,26.36,5.73,enamel);
  fastener(x,y,26.77,3.3);
}
export function finish(arm,glint,mirrored) {
  const panel=new T.CanvasTexture(mirrored);
  panel.colorSpace=T.SRGBColorSpace;
  trim(arm.links.gripper_link);
  // A pair of long area lights for the enamel. Vary the diffuse response
  // across each flat face and put a cool edge along both graphite fingers.
  for(const [role,material] of Object.entries(arm.materials)) {
    const finger=role==='finger';
    material.onBeforeCompile=shader=>{
      shader.uniforms.reflection=glint;
      shader.uniforms.mirrorPanel={value:panel};
      shader.fragmentShader='uniform float reflection;uniform sampler2D mirrorPanel;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 uvStudio=gl_FragCoord.xy/vec2(2240.,2160.);
        float h=uvStudio.y;
        float t=uvStudio.x-.30*h;
        float front=abs(normal.z);
        float sheen=exp(-pow(abs((t-.16)*6.),2.));
        float edge=pow(1.-front,3.);
        float stripe=exp(-pow(abs((h-.374)*18.),2.));
        ${finger?`
        outgoingLight*=1.6+1.0*h;
        outgoingLight+=vec3(.055,.067,.13)*stripe*front;
        outgoingLight+=vec3(.08,.17,.32)*edge;
        outgoingLight+=vec3(.013,.018,.04)*smoothstep(.15,.61,h);
        outgoingLight+=vec3(.012,.009,.02)*exp(-pow(abs((h-.23)*35.),2.));
        // The two yellow rims reflected by the inward-facing edges.
        float bounce=exp(-pow(abs((h-.282)*9.),2.));
        outgoingLight+=reflection*bounce*vec3(1.,.87,.19)*(.01+.14*abs(normal.x));
        // Compress the real interval into the polished inner edge of each jaw.
        vec2 p=uvStudio*vec2(1120.,1080.);
        float leftEdge=387.+.05*(p.y-283.);
        float rightEdge=840.-.84*(p.y-321.);
        bool fixedJaw=p.x<580.;
        vec2 surface=fixedJaw?vec2((leftEdge-p.x)/72.+.22,(p.y-283.)/164.+.5):
                               vec2((rightEdge-p.x)/43.+.80,(p.y-321.)/166.+.5);
        vec4 reflectionColor=texture2D(mirrorPanel,surface);
        float facing=fixedJaw?abs(normal.x):smoothstep(0.,.6,normal.x*.5+.5);
        float margin=smoothstep(.0,.15,surface.x)*(1.-smoothstep(.85,1.,surface.x));
        outgoingLight=mix(outgoingLight,reflectionColor.rgb,reflectionColor.a*facing*margin*reflection*.52);
        `:`
        outgoingLight*=.58+.77*smoothstep(.36,.97,h);
        outgoingLight+=vec3(.16,.18,.045)*front;
        outgoingLight+=vec3(.42,.38,.36)*sheen*(.22+.49*front);
        outgoingLight+=vec3(.38,.29,.32)*exp(-pow(abs((t-.077)*41.),2.))*front;
        outgoingLight+=vec3(.10,.17,.28)*edge;
        `}
        #include <opaque_fragment>
      `);
    };
    material.customProgramCacheKey=()=>role;
  }
}
