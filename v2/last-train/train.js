import * as T from 'three';
import {cabGlass,windows} from './glazing.js';
import {V,PI,sin,cos,lit,flat,mesh,box,pole,plane,paint,batch,glowSprite} from './model.js';

export const length=11.6;
const shell=lit(0xf8f2d9,.376,.22), enamel=lit(0x00c9b7,.291,.33), brass=lit(0xff9d29,.29,.42), 
  roof=lit(0xa6b7b2,.39,.48), steel=lit(0x536573,.34,.6), black=lit(0x101829,.37,.22),
  trim=lit(0x223343,.2,.35), tread=lit(0x101727,.77), chrome=lit(0xc0dada,.21,.84),
  glass=lit(0x071a27,.08,.58,{envMapIntensity:2.18}),
  led=flat(new T.Color(3.8,2.78,1.61)),warm=flat(0xffba54),glow=glowSprite();

// Rounded rectangular sections follow the rake of the windscreen and the taper of the skirt.
function body(group,material,levels){
  const pos=[],uv=[],id=[];
  for(const [j,[y,w,front,r]] of levels.entries()){
    for(let k=0;k<4;k++){
      let cx=(k===0||k===3)?w-r:r-w, cz=k<2?front-r:-length+r;
      for(let i=0;i<=10;i++){
        const a=k*PI/2+i*PI/20;
        pos.push(cx+cos(a)*r,y,cz+sin(a)*r);
        uv.push((k*11+i)/44,j/(levels.length-1));
      }
    }
    if(j)for(let i=0;i<44;i++){
      let a=44*(j-1)+i,b=44*(j-1)+(i+1)%44;
      id.push(a,a+44,b,b,a+44,b+44);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(id);geo.computeVertexNormals();mesh(group,geo,material);
}
function destination(text){
  const tex=paint(1024,200,(c,w,h)=>{
    c.fillStyle='#061420';c.fillRect(0,0,w,h);
    c.textAlign='center';c.fillStyle='#ffd578';c.font='700 174px Overpass';
    c.shadowColor='#ff7100';c.shadowBlur=24;
    c.fillText(text,w/2,151,w*.95);
    c.shadowBlur=0;c.fillStyle='#130d1550';
    for(let x=0;x<w;x+=9)c.fillRect(x,0,1.5,h);
    for(let y=0;y<h;y+=9)c.fillRect(0,y,w,1.5);
  });
  return flat(new T.Color(1.63,1.35,1.06),{map:tex});
}
function cab(g,text,open,lastPhoto){
  // The continuous light bar is deliberately unpaired.
  box(g,trim,0,1.39,-.005,3.13,.235,.148,.071);
  box(g,text?led:flat(new T.Color(3,.066,.007)),0,1.404,.071,2.98,.087,.04,.02);
  box(g,chrome,0,1.224,.044,2.83,.026,.025);
  box(g,black,0,3.39,-.258,2.94,.608,.126,.06).rotation.x=-.196;
  plane(g,destination(text),0,3.39,-.187,2.77,.536).rotation.x=-.196;

  // Windscreen gasket, articulated wiper and driver's console.
  box(g,black,0,2.018,.014,2.67,.043,.058).rotation.x=-.196;
  for(let side of [-1,1]){
    const x=side*1.34;
    pole(g,trim,V(x,2,.024),V(x,3.71,-.312),.036);
    pole(g,chrome,V(x+side*.048,2,0),V(x+side*.048,3.71,-.336),.015);
  }
  if(lastPhoto){
    const map=paint(880,352,(c,w,h)=>{
      c.fillStyle='#092334';c.fillRect(0,0,w,h);
      c.textAlign='center';c.fillStyle='#b8ebde';c.font='700 125px Overpass';
      c.fillText('Last photo',w/2,123);
      c.fillStyle='#fff4d7';c.font='800 186px Overpass';c.fillText(lastPhoto,w/2,320,w-28);
    });
    plane(g,flat(0xffffff,{map}),0,2.555,-.049,2.603,1.035).rotation.x=-.196;
  }else if(!open){
  pole(g,black,V(.62,2.02,.079),V(-.41,2.35,.032),.025);
  pole(g,black,V(.68,2.02,.079),V(-.35,2.35,.032),.016);
  pole(g,black,V(-1.17,2.4,-.01),V(.46,2.33,.004),.031);
  pole(g,steel,V(.645,2.014,.03),V(.645,2.014,.128),.08,20);
  }
  box(g,black,0,.761,-.044,1.22,.509,.224,.11);
  box(g,steel,0,.728,.091,.73,.364,.338,.074);
  box(g,trim,0,.714,.25,.639,.297,.16,.058);
  box(g,tread,.047,.713,.331,.366,.182,.026);
  for(let i=-1;i<=1;i+=2){
    box(g,steel,i*.969,.825,.016,.44,.185,.081,.036);
    for(let j=0;j<3;j++)box(g,black,i*.969,.766+j*.057,.06,.39,.028,.025);
  }
}
export function rollingStock(front,sign,windowMat=windows(),open=false,lastPhoto){
  let g=new T.Group();
  body(g,tread,[[.32,1.48,-.25,.47],[.51,1.62,-.1,.51]]);
  body(g,enamel,[[.51,1.62,-.1,.51],[.589,1.684,-.052,.52],[1.12,1.81,.024,.56],[1.65,1.833,.036,.55]]);
  body(g,brass,[[1.65,1.833,.036,.55],[1.747,1.833,.036,.55]]);
  body(g,shell,[[1.747,1.833,.036,.55],[1.99,1.834,.024,.538]]);
  if(!open)body(g,glass,[[1.99,1.834,.024,.538],[3.755,1.815,-.329,.481]]);
  body(g,shell,[[3.755,1.815,-.329,.481],[3.83,1.796,-.357,.467],[3.98,1.701,-.437,.438],[4.07,1.538,-.556,.338],[4.092,1.41,-.651,.24]]);
  box(g,roof,0,4.069,-6.02,2.85,.074,10.54,.035);
  for(let i of [-1,1]){
    box(g,chrome,i*1.257,4.117,-6.04,.073,.04,10.406);
    box(g,trim,i*1.602,.522,-5.743,.039,.076,10.111);
    box(g,brass,i*1.791,1.052,-5.765,.047,.035,10.571);
    box(g,trim,i*1.724,.79,-5.893,.049,.068,9.444);
    for(let z of [-4.812,-6.721]){
      box(g,trim,i*1.834,1.487,z,.026,.918,.019);
      box(g,steel,i*1.811,1.042,z,.028,.115,.035);
    }
    box(g,trim,i*1.831,1.337,-5.842,.03,.335,1.48);
    for(let k=0;k<5;k++)box(g,steel,i*1.856,1.19+k*.069,-5.842,.034,.028,1.465);
    for(let z of [-2.5,-8.95]){
      for(let dz of [-.55,.55]){
        let p=z+dz;
        pole(g,tread,V(1.388*i,.41,p),V(.713*i,.41,p),.401,20);
        pole(g,steel,V(1.4*i,.41,p),V(1.39*i,.41,p),.21,18);
      }
      box(g,black,i*1.47,.468,z,.171,.279,2.06,.06);
      box(g,steel,i*1.53,.463,z,.141,.121,.733,.04);
    }
    for(let z of [-1.01,-3.97,-5.805,-7.64,-10.69]){
      const width=z>-2||z<-10?.74:1.67;
      box(g,trim,i*1.827,2.842,z,.047,1.492,width,.02);
      box(g,black,i*1.85,2.842,z,.05,1.375,width-.072,.025);
      plane(g,windowMat,i*1.885,2.85,z,width-.148,1.206,i*PI/2);
      box(g,led,i*1.888,3.409,z,.019,.034,width-.155);
      box(g,steel,i*1.89,2.265,z,.024,.044,width-.155);
    }
    for(let z of [-2.221,-9.402]){
      box(g,black,i*1.822,2.285,z,.117,2.929,1.526,.05);
      for(let s of [-1,1]){
        let dz=z+s*.355;
        box(g,shell,i*1.88,2.291,dz,.049,2.833,.686,.021);
        box(g,enamel,i*1.908,1.343,dz,.02,.652,.675);
        box(g,brass,i*1.908,1.71,dz,.02,.074,.675);
        box(g,trim,i*1.911,2.824,dz,.041,1.348,.547,.02);
        plane(g,windowMat,i*1.94,2.826,dz,.451,1.201,i*PI/2);
      }
      box(g,steel,i*1.92,.827,z,.146,.054,1.514);
      for(let k=0;k<3;k++)box(g,trim,i*1.93,1.126+k*.076,z+.362,.031,.035,.412);
      for(let side of [-1,1]){
        const edge=z+side*.796;
        box(g,black,i*1.838,1.329,edge,.026,1.138,.019);
        box(g,chrome,i*1.845,1.329,edge+.022,.012,1.137,.012);
      }
      box(g,warm,i*1.834,3.801,z,.03,.041,.194);
    }
  }
  for(let z of [-3.2,-8.8]){
    box(g,steel,0,4.151,z,2.514,.121,3.193,.06);
    box(g,roof,0,4.274,z,2.354,.194,3.027,.083);
    for(let i=0;i<12;i++)box(g,trim,0,4.375,z-.921+i*.166,1.742,.012,.081);
  }
  box(g,tread,0,2.263,-length-.094,3.155,3.26,.418,.147);
  if(front){cab(g,sign,open,lastPhoto);if(!open&&!lastPhoto)cabGlass(g)}
  batch(g);
  if(front){
    glow(g,0,1.417,.184,4.65,.853,sign?0xffdc90:0xff2405,.49);
    glow(g,0,3.419,-.076,3.289,1.498,0xff8111,.142);
  }
  return g;
}
export function buildTrain(scene,sign,lastPhoto){
  const windowMat=windows(), lead=rollingStock(true,sign,windowMat,false,lastPhoto), trailer=rollingStock(false,sign,windowMat);
  const cars=[lead,trailer,trailer.clone(),trailer.clone()];
  const lamp=new T.SpotLight(0xffda87,18,9,.63,.92,2);
  lamp.position.set(0,1.347,.34);lamp.target.position.set(0,-.16,4.018);
  lead.add(lamp,lamp.target);
  for(const car of cars)car.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true});
  scene.add(...cars);
  return (line,s)=>{
    cars.forEach((c,i)=>{
      let pos=s+i*(length+.397),a=line(pos),b=line(pos+length);
      c.position.copy(a);
      c.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
    });
  };
}
