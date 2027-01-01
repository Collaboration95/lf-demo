import * as T from 'three';

// A painted skydome. Keep its weather seed separate from the planting
// and the colours of the laundry on the block.
export function sky(scene,sunset=false){
  let state=74122;
  const rand=(a,b)=>{state=Math.imul(1664525,state)+1013904223>>>0;
    return a+(b-a)*state/4294967296;};
  const c=document.createElement('canvas');
  c.width=2400;c.height=1350;
  const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,1100);
  grad.addColorStop(0,sunset?"#87d7eb":"#6ed1f4");grad.addColorStop(.32,sunset?"#ffddac":"#a3e6f8");
  grad.addColorStop(.62,sunset?"#ffce8b":"#d2f1fd");grad.addColorStop(1,'#fff0c5');
  g.fillStyle=grad;g.fillRect(0,0,2400,1350);

  function puff(x,y,r,s){
    g.save();g.translate(x,y);g.scale(r,r*s);
    const f=g.createRadialGradient(.41,-.59,.27,.19,-.51,1.55);
    f.addColorStop(0,'#fffff9');f.addColorStop(.38,'#fffef6');
    f.addColorStop(.77,'#e1f4f5');f.addColorStop(1,'#cae7f4');
    g.fillStyle=f;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
    g.restore();
  }
  function bank(x,y,width,h){
    const lobes=[];
    for(let j=-3;j<=3;j++){
      const w=h*(1-.23*Math.abs(j))*rand(.45,.64);
      const cx=x+j*width*.12,cy=y-w*rand(.62,.98);
      lobes.push([cx,cy,w,1]);
      for(let k=0;k<11;k++){
        const a=rand(Math.PI,Math.PI*2);
        lobes.push([cx+w*Math.cos(a)*.91,cy+Math.sin(a)*w*.91,rand(.093,.266)*w,rand(.71,1.1)]);
      }
    }
    lobes.sort((a,b)=>a[1]-b[1]);
    for(const p of lobes)puff(...p);
    for(let j=0;j<13;j++){
      const t=rand(-.5,.5);
      puff(x+t*width,y+rand(-.071,.028)*h,rand(.033,.09)*width,rand(.24,.44));
    }
    for(let j=0;j<15;j++){
      g.fillStyle='rgba(247,255,255,.43)';g.beginPath();
      g.ellipse(x+rand(-.44,.44)*width,y+rand(-.012,.12)*h,rand(.037,.26)*width,rand(1,5),rand(-.022,.022),0,Math.PI*2);g.fill();
    }
  }
  bank(-20,289,772,202);bank(270,340,654,118);
  bank(2382,315,660,176);bank(2090,355,681,98);
  bank(-14,552,895,163);bank(2375,603,1092,257);
  bank(1125,502,1569,134);
  const softened=document.createElement('canvas');
  softened.width=c.width;softened.height=c.height;
  const blur=softened.getContext('2d');
  blur.filter='blur(2.9px)';
  blur.drawImage(c,0,0);blur.filter='none';
  blur.globalAlpha=.25;blur.drawImage(c,0,0);
  const tex=new T.CanvasTexture(softened);tex.colorSpace=T.SRGBColorSpace;
  scene.background=tex;
}
