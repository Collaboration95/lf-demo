import * as T from 'three';
import {section,aim,fade,line} from './tools.js';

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

export function circuit({camera,field,story},c){
  const {wire,flare,arrow,texture}=etching();
  const purple='#7851ff', yellow='#ff9d1c', rose='#fd286b';
  const roots=['#554aff','#863dfe','#ffa31d','#f93978','#bd37ff'];
  const mid=560;
  roots.forEach((color,i)=>{
    const y=mid+(i-2)*88;
    wire(`M-2 ${y} H333 C397 ${y} 358 ${mid} 437 ${mid}`,color,3.25);
    flare(68,y,29,color);
  });
  wire('M437 560 H616',purple,5);
  story.gap.trace.forEach(({kind},i,rows)=>{
    const h=kind==='move'?9:kind==='look'?33:18, x=442+i*117/rows.length;
    wire(`M${x} ${mid-h} v${2*h}`,purple,1.3);
  });
  arrow(397,mid);arrow(589,mid);flare(437,mid,60,purple);
  // The outer contour is the installation boundary, not a service graph.
  wire('M615 561 V410 Q615 361 664 361 H1261 Q1310 361 1310 410 V710 Q1310 759 1261 759 H664 Q615 759 615 710 Z',purple,2.4);
  wire('M717 361 C717 242 788 241 927 241',purple,5);
  arrow(748,273,-.77);
  wire('M927 241 C1062 241 1144 242 1144 361',yellow,5);
  flare(927,241,73,yellow);arrow(1143,330,Math.PI/2);
  flare(1144,361,38,yellow);
  wire('M1310 560 H1490',yellow,5);
  arrow(1396,mid);flare(1490,mid,96,yellow);
  wire('M1490 560 H1751',rose,5);
  arrow(1614,mid);flare(1751,mid,81,rose);

  // The six input variants are measured at the same set of moments.
  const moments=new Set(story.eval.calls.map(call=>call.at));
  wire('M696 759 Q696 915 827 915 H866',purple,4);
  arrow(737,884,.64);
  const versions=story.eval.table;
  versions.forEach((v,i)=>{
    const y=915+(i-(versions.length-1)*.5)*28;
    const color=['#5143ff','#713bff','#a739ff','#f734a1','#ff5745','#ffad25'][i];
    wire(`M866 915 C933 915 898 ${y} 965 ${y} H1167 Q1210 ${y} 1210 915`,color,2.4);
    [...moments].forEach((at,j)=>flare(965+202*j/(moments.size-1),y,9,color));
  });
  flare(1210,915,38,rose);
  const chart=texture();
  const place=(text,x,y,w,cls='')=>`<div class="${cls}" style="left:${x}px;top:${y}px">${line(text,w)}</div>`;
  const root=section('circuit',`
    <h1>${line(c.title,1730)}</h1>
    ${c.sources.map((name,i)=>place(name,193,i?mid+(i-1)*88-72:400,326,'source')).join('')}
    ${place(c.replay,497,447,210,'replay-label')}
    ${place(c.steps,499,609,206,'mono steps')}
    ${place(c.counter,927,161,372)}
    ${place(c.read,600,252,185,'mono')}
    ${place(c.write,1331,286,305,'mono hot')}
    ${place(c.score,1369,218,388,'metric')}
    <img src="langfuse-icon.svg" alt="">
    ${place(c.docker,1004,394,496,'docker')}
    ${place(c.address,963,470,590,'url')}
    ${c.containers.map((name,i)=>place(name,[791,1105][i%2],551+Math.floor(i/2)*62,[281,336][i%2],'container mono')).join('')}
    ${place(c.watcher,1490,455,315)}
    ${place(c.advice,1699,604,380)}
    ${place(c.experiment,1555,807,606,'experiments')}
    ${place(c.compare,1555,881,606,'compare')}`);
  return {root,duration:1460,draw(t){
    const u=field.material.uniforms;
    u.circuit.value=chart;
    u.etch.value=fade(t,0,.94);
    aim(camera,[128,0,777],960,540,1.48+(.18*(1-fade(t,0,.92))),1.57,-.22);
  }};
}
