import * as T from 'three';
import {section,aim,fade} from './tools.js';

// Draw light into the elevation shader, so the wiring sits in the rock.

function etching() {
  const canvas = document.createElement('canvas');
  canvas.width=2880;
  canvas.height=1620;
  const ctx=canvas.getContext('2d');
  ctx.scale(1.5,1.5);
  ctx.lineJoin=ctx.lineCap='round';
  ctx.fillStyle='black';ctx.fillRect(0,0,1920,1080);ctx.globalCompositeOperation='lighter';
  function wire(path,colour,width=4) {
    const line=new Path2D(path);
    for(const [size,alpha] of [[11,.078],[2.35,.43],[.98,.82]]){
      ctx.strokeStyle=colour;
      ctx.lineWidth=width*size;
      ctx.globalAlpha=alpha;
      ctx.shadowColor=colour;
      ctx.shadowBlur=width>2 ? width*size*1.36 : 0;
      ctx.stroke(line);
    }
    ctx.shadowBlur=0;
    ctx.globalAlpha=1;
    ctx.lineWidth=width*.53;
    ctx.strokeStyle='#fff9e1';
    ctx.stroke(line);
  }
  function flare(x,y,r,color) {
    let g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffffd9');g.addColorStop(.1,color);
    g.addColorStop(.35,color+'53');g.addColorStop(1,color+'00');
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function arrow(x,y,angle=0,colour='#fcff91'){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.fillStyle=ctx.shadowColor=colour;ctx.shadowBlur=14;
    ctx.fill(new Path2D('M-17 -15 L16 0 L-17 15 L-10 0 Z'));
    ctx.restore();
  }
  function texture() {
    const tex=new T.CanvasTexture(canvas);
    tex.generateMipmaps=false;
    tex.minFilter=T.LinearFilter;
    return tex;
  }
  return {wire,flare,arrow,texture};
}

export function circuit({camera,field,story}){
  const {wire,flare,arrow,texture}=etching();
  const purple='#8155ff', yellow='#ff9d1c', rose='#fc286e';
  const roots=['#554aff','#863dfe','#ffa31d','#f93978','#bd37ff'];
  const Y=540;
  roots.forEach((color,i)=>{
    const y=Y+(i-2)*67;
    wire(`M-2 ${y} H170 C280 ${y} 285 ${Y} 440 ${Y}`,color,3.5);
    flare(93+i*21,y,30,color);
  });
  wire('M437 540 H760',purple,6);
  // The replay is a time-ordered trace. Its ticks are the actual gap events.
  story.gap.trace.forEach(({kind},i,rows)=>{
    const h=kind==='move'?9:kind==='look'?31:18, x=474+i*188/rows.length;
    wire(`M${x} ${Y-h}v${2*h}`,purple,1.25);
  });
  arrow(362,Y);arrow(702,Y);flare(440,Y,83,purple);
  wire('M778 491 C674 478 625 416 625 350 Q625 279 700 279 H832',purple,5);
  arrow(625,352,-Math.PI/2);
  wire('M832 279 H999 Q1066 279 1066 346 V368 Q1066 452 956 479 L900 495',yellow,6);
  arrow(970,475,2.86);flare(832,279,76,yellow);
  // Score is written back before anything leaves the trace for the watcher.
  wire('M909 540 H1300',yellow,5);
  arrow(1110,540);
  flare(1300,540,108,yellow);
  wire('M1300 540 H1712',rose,5);
  arrow(1618,540);flare(1712,540,90,rose);
  const versions=story.eval.table;
  const moments=new Set(story.eval.calls.map(c=>c.at));
  wire('M766 577 C654 609 526 621 466 745 Q395 877 552 877 H602',purple,4);
  arrow(478,724,2.12);
  versions.forEach(({version},i)=>{
    const y=877+(i-(versions.length-1)*.5)*29;
    const color=['#5143ff','#713bff','#a739ff','#f734a1','#ff5745','#ffad25'][i];
    wire(`M602 877 C695 877 680 ${y} 798 ${y} H1130 C1220 ${y} 1234 877 1320 877`,color,2.5);
    [...moments].forEach((at,j)=>{
      const x=799+330*j/(moments.size-1);
      flare(x,y,10,color);
    });
  });
  wire('M1308 877 l27 -27 27 27 -27 27 Z',rose,4);
  flare(1335,877,41,yellow);
  const chart=texture();
  const root=section('circuit',`
    <h1>I counted the moves between pictures.</h1>
    <div style="left:157px;top:333px">Five logs</div>
    <div style="left:444px;top:456px">My replay</div>
    <div style="left:832px;top:203px">My counter</div>
    <div style="left:512px;top:318px">Trace</div>
    <div class="score" style="left:1100px;top:316px">Moves per look score</div>
    <img src="langfuse-icon.svg" alt="">
    <div style="left:833px;top:637px">Local Langfuse</div>
    <div style="left:1300px;top:594px">My AI watcher</div>
    <div style="left:1695px;top:594px">One next step</div>
    <div class="experiments" style="left:1400px;top:784px">Langfuse Experiments<small>Same watcher,<br>same moments,<br>different inputs.</small></div>`);
  return {root,duration:1460,draw(t){
    const u=field.material.uniforms;
    u.circuit.value=chart;
    u.etch.value=fade(t,0,.94);
    aim(camera,[128,0,777],960,540,1.48+(.18*(1-fade(t,0,.92))),1.57,-.22);
  }};
}
