import * as T from 'three';
import {paint, stock, random} from './studio.js';

export const rad=T.MathUtils.degToRad;
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function mesh(parent, geometry, material,x=0,y=0,z=0,cast=true) {
  const m=new T.Mesh(geometry,Array.isArray(material)?material:stock(material));
  m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=cast;
  parent.add(m); return m;
}
export function path(points) {
  const s=new T.Shape();
  for(const [i,p] of points.entries()){
    if(!i)s.moveTo(...p);
    else if(p.length===4)s.quadraticCurveTo(...p);
    else if(p.length===6)s.bezierCurveTo(...p);
    else s.lineTo(...p);
  }
  s.closePath();return s;
}
export function card(parent,pts,col,z=0,depth=.065,edge=col,bevel=.012) {
  const shape=Array.isArray(pts)?path(pts):pts;
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:10});
  return mesh(parent,geo,col===edge?col:[stock(col),stock(edge)],0,0,z);
}
export function rectangle(w,h,r){
  const x=w/2,y=h/2;
  return path([[-x+r,-y],[x-r,-y],[x,-y,x,-y+r],[x,y-r],[x,y,x-r,y],[-x+r,y],[-x,y,-x,y-r],[-x,-y+r],[-x,-y,-x+r,-y]]);
}
export function rect(p,x,y,z,w,h,r,col,d=.065,edge=col,bevel=.01) {
  const m=card(p,rectangle(w,h,r),col,z,d,edge,bevel);
  m.position.set(x,y,z);return m;
}
export function flat(p,x,z,alt,w,h,r,col,d=.06,edge=col) {
  const m=rect(p,x,alt,z,w,h,r,col,d,edge,.006);m.rotation.x=-Math.PI/2;return m;
}
export function line(parent,points,color,radius=.035){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return mesh(parent,new T.TubeGeometry(curve,Math.max(6,points.length*5),radius,8,false),color);
}
export function dot(p,x,y,z,r,c,d=.065) {
  const m=mesh(p,new T.CylinderGeometry(r,r,d,48),c,x,y,z+d/2);
  m.rotation.x=Math.PI/2;return m;
}

// Paper hinge about x. The brace is a rigid link, with one end glued to the
// upright and a sliding foot inside the book. Closing draws the foot aft.
export function lift(leaf,x,z,span,incline,tabColor,feet=[0],travel=1) {
  const root=group(leaf,x,.16,z);
  const board=group(root);
  const H=span, L=span*1.08;
  const run=H*Math.cos(rad(incline))+Math.sqrt(L*L-(H*Math.sin(rad(incline)))**2);
  const legs=feet.map(dx=>{
    const width=.45;
    const leg=rect(root,dx,0,0,width,L,.03,tabColor,.031);
    flat(root,dx,-.13,-.026,width+.05,.36,.03,tabColor,.03);
    const shoe=flat(root,dx,0,-.024,width,.4,.03,tabColor,.03);
    flat(root,dx,-(L+H+run)/2,-.065,.021,L+H-run+.24,.009,0x0d4246,.012);
    return {leg,shoe};
  });
  return {board,set(angle){
    const pull=Math.pow(1-Math.cos(angle*.5),2.25*travel);
    const d=H+L-(H+L-run)*pull;
    const theta=Math.acos(T.MathUtils.clamp((d*d+H*H-L*L)/(2*d*H),-1,1));
    board.rotation.x=theta-Math.PI/2;
    for(const {leg,shoe} of legs) {
      leg.position.y=H*Math.sin(theta)*.5;
      leg.position.z=-(d+H*Math.cos(theta))*.5;
      leg.rotation.x=Math.atan2(d-H*Math.cos(theta),H*Math.sin(theta));
      shoe.position.z=-d;
    }
    return theta;
  }};
}

const timber = new T.TextureLoader().loadAsync('./wood.jpg');
export const tableReady=timber.then(surface=>{
  surface.colorSpace=T.SRGBColorSpace;
  surface.wrapS=surface.wrapT=T.RepeatWrapping;
  surface.repeat.set(2,2);
  surface.anisotropy=4;
  return surface;
});

function desktop(scene,surface) {
  const wood=mesh(scene,new T.PlaneGeometry(70,70),stock(0xffebd4,surface,.53),0,-.62,0,false);
  wood.rotation.set(-Math.PI/2,0,1.42);
  line(scene,[[-19,-.49,-10],[-14.4,-.49,-8.3],[-12.6,-.49,-7.6],[-11.7,-.49,-6.45],[-12.2,-.49,-4.1],[-14.5,-.49,-3.2],[-20,-.49,-4]],0x101923,.117);
  line(scene,[[-23,-.49,-5.5],[-15.5,-.49,-7.1],[-12.5,-.49,-9.66],[-10,-.49,-16]],0x171c22,.09);
  const pen=group(scene,12.47,-.32,-2.82);pen.rotation.y=-.32;
  for(const [pos,len,r,col] of [[-.1,5.15,.26,0xaac3c9],[-3.5,1.7,.31,0x1344ad],[2.48,.18,.27,0x173295],[-2.32,.12,.265,0x1641a1]]){
    const part=mesh(pen,new T.CylinderGeometry(r,r,len,40),stock(col,null,.38),0,0,pos);part.rotation.x=Math.PI/2;
  }
  rect(pen,0,.325,-4.18,.21,.12,.055,0x112d8c,.36);
  rect(pen,0,.401,-4.16,.21,.057,.022,stock(0x193ba6,null,.34),1.74);
  for (let i=0;i<5;i++){
    const grip=mesh(pen,new T.CylinderGeometry(.321,.321,.026,32),0x0c2d83,0,0,-3.91+i*.07);
    grip.rotation.x=Math.PI/2;
  }
}

const pageWidth=10, pageDepth=13.25;
// Measure at a large size so sub-pixel book units don't round the advances.
// A smaller font preserves both axes and the stroke weight of the type.
export function fitType(ctx,str,width,size,font='Fraunces'){
  ctx.font='800 100px '+font;
  const metrics=ctx.measureText(str);
  const span=Math.max(metrics.width,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight);
  return Math.min(size,98*width/span);
}
function printedPage(left,lines,tint) {
  return paint(1440,1908,(c,w,h)=>{
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    const g=c.createLinearGradient(left?w:0,0,left?0:w,0);
    g.addColorStop(0,'#001117b0');g.addColorStop(.012,'#08171c60');
    g.addColorStop(.048,'#06272711');g.addColorStop(.11,'#6cf9fa0d');g.addColorStop(.3,'#0f372800');
    g.addColorStop(.96,'#05232600');g.addColorStop(1,'#09231215');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.save();
    c.scale(w/pageWidth,h/pageDepth);
    c.translate(pageWidth/2,pageDepth/2);
    c.textAlign='center';c.textBaseline='alphabetic';
    for(const [text,y,ink,size=1.38,width=9] of lines) {
      c.font='800 '+fitType(c,text,width,size)+'px Fraunces';
      c.fillStyle='#00181f';c.fillText(text,0,y+.021);
      c.fillStyle=ink;c.fillText(text,0,y);
    }
    c.restore();
  });
}

function leafSide(book,side){
  const leaf=group(book);
  const left=side<0;
  const cover=flat(leaf,side*5.11,0,-.607,10.25,13.77,.18,0x7d152a,.18,0x9f2830);
  cover.castShadow=true;
  flat(leaf,side*5.05,0,-.429,10.13,13.56,.13,0xe85a27,.055);

  const stack=[0xb6cbc0,0x709a9a,0xd1e2dc,0xdeb09c,0xb94129,0xd9e6ca,0x10626a,0x092737,0x19636b];
  const r=random(257);
  const profiles=stack.map((_,i)=>[pageWidth+(r()-.5)*.08,pageDepth+(r()-.5)*.12]);
  for(let i=0;i<stack.length;i++){
    const alt=-.36+i*.049;
    const [width,depth]=profiles[i];
    const surface = stock(stack[i]);
    // Run the same section through the face, head, tail and fore-edge.
    const nx=96,ny=40,geom=new T.PlaneGeometry(width,depth,nx,ny);
    const pos=geom.attributes.position;
    const edgePos=[],edgeIndices=[];
    for(let k=0;k<pos.count;k++){
      const x=pos.getX(k), y=pos.getY(k), t=width*.5+x*side;
      const fillet=Math.max(0,Math.abs(y)-depth*.5+.14);
      const dx=t>width-.14?.14-Math.sqrt(Math.max(.0001,.0196-fillet*fillet)):0;
      const bow=.21*t*Math.exp(-t*.82)+.08*Math.sin(t*.54)+.123*(t/10)**4;
      const ripple=.006*Math.sin(2*t+i)+.009*Math.sin(y*1.45+t*.41);
      pos.setXYZ(k,x-side*dx,y+.026*Math.cos(t*1.7+i*.32),alt+Math.max(-.065,bow)*(i+1)/9+ripple);
    }
    geom.computeVertexNormals();
    const page=mesh(leaf,geom,surface,side*width*.5,0,0,i===8);
    page.rotation.x=-Math.PI/2;
    function seam(a,b) {
      const j=edgePos.length/3;
      for(const k of [a,b])for(const off of [0,-.052])edgePos.push(pos.getX(k),pos.getY(k),pos.getZ(k)+off);
      edgeIndices.push(j,j+1,j+2,j+2,j+1,j+3);
    }
    for(let u=0;u<nx;u++){seam(u,u+1);seam((nx+1)*ny+u,(nx+1)*ny+u+1);}
    for(let v=0;v<ny;v++){const k=(nx+1)*v+(left?0:nx);seam(k,k+nx+1);}
    const edge=new T.BufferGeometry();
    edge.setAttribute('position',new T.Float32BufferAttribute(edgePos,3));edge.setIndex(edgeIndices);edge.computeVertexNormals();
    mesh(page,edge,i===8?0x1b8a8c:stack[i],0,0,0,false);
  }
  return {leaf,page:leaf.children.at(-1)};
}

// The book block stays on the table. Only the two faces of the moving
// leaf leave the spine. Their normals point outwards on opposite sides.
export function makeBook({scene,imprint},timber,still){
  desktop(scene,timber);
  const cover=group(scene);
  cover.rotation.y=-.036;
  const L=leafSide(cover,-1), R=leafSide(cover,1);
  flat(L.leaf,-.55,6.45,-.27,.53,1.69,.01,0xf89629,.042).rotation.z=.27;
  const nx=48,ny=16;
  const leaf=group(cover);
  const faces=[L,R].map((_,i)=>{
    const geom=new T.PlaneGeometry(10,13.25,nx,ny);
    const m=mesh(leaf,geom,0xffffff);
    m.frustumCulled=false;
    return m;
  });
  let warmed=false;
  function prepare(data){
    const pages=[data.left,data.right].map((lines,i)=>{
      const mat=stock(0xffffff,printedPage(!i,lines,data.color));
      mat.side=T.FrontSide;
      return mat;
    });
    const root=group(cover),left=group(root),right=group(root);
    const set=data.mount(left,right);
    const pressed=[];
    let target;
    function press(time){
      set(.001,time);
      target=imprint(root,target);
    }
    if(!still){
      press(0);
      const image=target.texture;
      // The same folded cutouts travel round the curl with the printed text.
      for(const [i,base] of pages.entries()){
        const mat=base.clone();
        mat.onBeforeCompile=shader=>{
          base.onBeforeCompile(shader);
          shader.uniforms.uSheet={value:image};
          shader.fragmentShader='uniform sampler2D uSheet;\n'+shader.fragmentShader
            .replace('#include <map_fragment>',`#include <map_fragment>
             vec4 cut=texture2D(uSheet,vec2(vMapUv.x*.5+${(i*.5).toFixed(1)},vMapUv.y));
             diffuseColor.rgb=mix(diffuseColor.rgb,cut.rgb,cut.a);`);
        };
        mat.customProgramCacheKey=()=>'folded'+i;
        pressed.push(mat);
      }
      if(!warmed){
        // Compile the curl materials in the opening frame, so the first
        // actual page turn does not stop to compile a shader mid-swing.
        warmed=true;
        pressed.forEach((mat,i)=>faces[i].material=mat);
      }
    }
    root.visible=false;
    return {root,pages,pressed,press,set,alt:data.alt};
  }
  function display(page,f,seconds){
    page.root.visible=f>0;
    const flatten=T.MathUtils.smoothstep(f,0,.4);
    page.root.scale.y=.16+.84*flatten;
    page.root.position.y=.24*(1-flatten);
    if(f>0)page.set(Math.PI*f,seconds);
  }
  function show(page,old,dir,t,seconds){
    leaf.visible=!!old;
    if(!old){
      L.page.material=page.pages[0];R.page.material=page.pages[1];
      display(page,t,seconds);
      return;
    }
    const close=.195,open=.628;
    if(t<=close||t>=open){
      const closing=t<=close;
      const shown=closing?old:page;
      leaf.visible=false;
      L.page.material=shown.pages[0];R.page.material=shown.pages[1];
      (closing?page:old).root.visible=false;
      const f=closing?1-T.MathUtils.smoothstep(t,0,close):T.MathUtils.smoothstep(t,open,1);
      display(shown,Math.max(.001,f),closing?old.time:seconds);
      return;
    }
    old.root.visible=page.root.visible=false;
    const a=dir>0?old:page,b=dir>0?page:old;
    L.page.material=a.pressed[0];R.page.material=b.pressed[1];
    const turn=T.MathUtils.smoothstep(t,close,open);
    const v=dir>0?turn:1-turn;
    const phi=Math.PI*v,bend=Math.sin(phi);
    faces[0].material=b.pressed[0];faces[1].material=a.pressed[1];
    for(let k=0;k<2;k++){
      const geom=faces[k].geometry,pos=geom.attributes.position;
      for(let j=0;j<=ny;j++){
        let x=0,h=.14;
        const z=(j/ny-.5)*13.25;
        for(let i=0;i<=nx;i++){
          const d=i/nx;
          // Integrate tangents to preserve the length of each paper strip.
          const angle=phi+bend*(.49-d*.92+z*.029);
          if(i){x+=10/nx*Math.cos(angle);h+=10/nx*Math.sin(angle)}
          const skin=(k?1:-1)*.024;
          const bow=(.22*Math.sin(Math.PI*d)+.13*d**4)*(1-bend);
          pos.setXYZ(j*(nx+1)+(k?i:nx-i),x-skin*Math.sin(angle),h+bow+skin*Math.cos(angle),z);
        }
      }
      pos.needsUpdate=true;geom.computeVertexNormals();
    }

  }
  return {prepare,show,leaf};
}
