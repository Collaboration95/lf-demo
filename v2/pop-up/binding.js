import {group,rect,card,flat,lift,rad} from './paper.js';
import {couplet,text,white,dark,gold,red,letter,print,ease,pin,fill} from './tools.js';
import {armPop,claw} from './arm.js';
import {block} from './tower.js';

const navy=0x10233c,teal=0x12737a,sun=0xffbd39,fire=0xff5d22,ice=0xf7fff1;

// Parallel telescoping strips. Each coloured tip tucks under a short
// sleeve of the same stock. The threads join child spans to their parent.
function timeline(board,time){
  const g=group(board);g.rotation.z=-.041;
  rect(g,0,4.38,-.11,8.71,8.77,.17,teal,.13,0x85e2c7);
  rect(g,0,4.38,.03,8.46,8.46,.08,navy,.074);
  print(g,0,4.38,.115,8.32,8.35,(c,w,h)=>{
    c.strokeStyle='#74b7b5';c.lineWidth=.023;c.setLineDash([.088,.073]);
    c.strokeRect(.05,.05,w-.1,h-.1);
    c.fillStyle='#295266';
    for(let i=0;i<=12;i++)c.fillRect(.43+i*.62,.46,.017,6.87);
    c.fillStyle='#a4ebe0';c.fillRect(.43,7.18,7.42,.042);
    for(let i=0;i<49;i++)c.fillRect(.43+i*.155,7.18,.027,i%4?.09:.2);
    letter(c,time,4.16,7.83,4,.55,white);
  });
  const amber=[sun,0xe05d15],mint=[0x5ceac1,0x006859],ruby=[0xff6749,0xbb1f31],sky=[0x65cafa,0x165db7];
  const spans=[
    [0,0,12,amber],[1,.5,5.38,mint],[2,1,2.75,sky],[3,1.5,2.22,ruby],
    [2,3.16,5,mint],[1,5.93,11.62,ruby],[2,6.44,11.14,amber],
    [3,6.98,8.43,sky],[4,7.45,8.22,mint],[3,8.86,10.85,mint],[4,9.45,10.57,ruby]
  ];
  const bars=spans.map(([row,start,end,[face,side]],i)=>{
    const x=-3.72+start*.62,y=7.96-row*1.24,w=(end-start)*.62;
    const strip=group(g,x,y,.19+row*.039);
    if(row){
      rect(strip,0,.64,-.018,.062,1.13,.012,0x99ccd1,.031);
      rect(strip,-.144,1.07,-.018,.31,.06,.012,0x99ccd1,.03);
    }
    const slider=group(strip);
    rect(slider,w/2,0,0,w,.71,.032,side,.135);
    rect(slider,w/2,.066,.14,w,.62,.024,face,.06,0xffecac);
    rect(slider,w/2,.29,.213,w-.082,.045,.01,0xffebc6,.011);
    const latch=group(strip);
    rect(latch,0,0,.21,.18,.89,.019,side,.065,0xffdfaa);
    rect(latch,-.037,0,.276,.076,.86,.01,face,.021);
    return f=>{slider.scale.x=.16+.84*ease(f,.07+row*.1,.71+row*.07)};
  });
  const tab=group(g,4.27,7.96,.25);
  card(tab,[[0,-.41],[.83,-.41],[1.25,0],[.83,.41],[0,.41]],fire,0,.07,sun);
  for(let i=0;i<3;i++)rect(tab,.29+i*.13,0,.08,.048,.53,.01,sun,.02);
  for(const x of [-3.97,3.97])pin(g,x,.51,.155,.125);
  return f=>{bars.forEach(set=>set(f));tab.position.x=3.35+.92*ease(f,.14,.83)};
}
export function intro(c){
  return {
    color:'#00565d',right:[],
    left:[[c.hello,-4.34,white,1.19],[c.headline[0],-1.89,gold,1.68],[c.headline[1],-.27,gold,1.80],
      ...c.then.map((s,i)=>[s,1.99+i*.95,white,.72,8.58]),
      ...c.now.map((s,i)=>[s,4.49+i*.84,white,.72,8.5])],
    mount(left,right){
      const liftTrace=lift(right,4.91,4.29,4.13,46,0x087b73,[-2.91,2.92]);
      const set=timeline(liftTrace.board,c.time);
      for(const z of [-3.56,.76,3.71]){
        flat(left,-5,z,.177,7.59,.031,.01,0xffbc53,.012);
        flat(left,-5,z,.19,.27,.27,.02,0xffbc53,.012).rotation.z=.785;
      }
      return angle=>{liftTrace.set(angle);set(angle/Math.PI)};
    }
  };
}
function pocket(board,c){
  const g=group(board,0,.09,0);
  g.rotation.z=-.062;
  rect(g,0,2.06,0,7.62,4.09,.11,0x9b3022,.066,0xffac3d);
  rect(g,0,2.24,.083,7.33,3.41,.06,0x421c32,.035);
  const front=group(g);
  card(front,[[-3.81,0],[3.81,0],[3.81,3.24],[.79,3.24],[.66,2.43,-.66,2.43,-.79,3.24],[-3.81,3.24]],fire,0,.09,sun);
  card(front,[[-3.81,0],[0,2.22],[3.81,0]],0xff8b23,.101,.036,sun);
  rect(front,0,1.49,.152,4.28,1.38,.03,sun,.053,0xffefb8);
  print(front,0,1.49,.232,4.16,1.31,(ctx,w,h)=>{
    ctx.setLineDash([.08,.054]);ctx.lineWidth=.027;ctx.strokeStyle='#a43625';
    ctx.strokeRect(.06,.06,w-.12,h-.12);
    letter(ctx,c.pocket,w/2,.71,w-.44,.97);
  });
  const sides=[-1,1].map(s=>{
    const wing=group(g,3.775*s,0,0);
    rect(wing,-s*.33,1.59,0,.66,3.17,.016,0xb23922,.033);return wing;
  });
  return f=>{
    const a=ease(f,.2,1)*Math.PI*.5;
    front.position.z=.14+.66*Math.sin(a);
    for(const [i,wing] of sides.entries())wing.rotation.y=(i?1:-1)*a;
  };
}
export function december(c){
  return {
    color:'#51356d',left:couplet(...c.task,white).map(row=>[...row,1.05,8.82]),
    right:couplet(...c.headline,white,gold).map(row=>[...row,1.09,8.78]),
    mount(left,right){
      const arm=armPop(left);
      const a=lift(right,5.15,2.33,3.54,45,0x71204d,[-2.8,2.8]);
      const pouch=pocket(a.board,c);
      const ticket=group(a.board,-.11,6.02,.07);ticket.rotation.z=.039;
      rect(ticket,0,0,0,8.63,3.33,.065,0x20304c,.101,0x5298a4);
      rect(ticket,0,.06,.11,8.41,3.13,.055,ice,.043);
      text(ticket,0,.97,.17,c.date,6.88,.65,red);
      text(ticket,0,.02,.17,c.event,7.91,.86);
      text(ticket,0,-.92,.17,c.by,7.67,.57);
      for(const x of [-3.83,3.83])pin(ticket,x,1.18,.19,.157);
      const loose=[[-4.59,.47,.92,'green'],[-1.04,.09,-.21,'red'],[-4.71,-1.47,1.28,'blue']].map(([x,z,rot,col])=>{
        const base=group(left,x,.18,z);base.scale.setScalar(.435);
        return block(base,col,0,rot);
      });
      return angle=>{arm(angle);a.set(angle);pouch(angle/Math.PI);loose.forEach(set=>set(angle/Math.PI))};
    }
  };
}
export function empty(c){
  return {
    color:'#075560',left:[[c.headline[0],3.36,white,1.38],[c.headline[1],5.67,gold,2.32]],
    right:couplet(...c.repeats).map(row=>[...row,1.12]),
    mount(left,right){
      const a=lift(left,-5,1.49,3.63,53,0x105569,[-3.09]);
      const wrist=group(a.board,-1.21,5.98,0);
      wrist.scale.setScalar(1.69);
      const close=claw(wrist,0,0,.29);
      // A short section of the forearm carries the side-on gripper.
      rect(a.board,-3.09,3.05,-.32,.49,6.1,.042,teal,.11,0x489d96);
      rect(a.board,-3.09,3.05,-.19,.083,6.1,.022,0x37949a,.024);
      const link=group(a.board,-2.35,5.86,0);link.rotation.z=.105;
      rect(link,0,0,0,3.03,1.19,.13,fire,.33,sun);
      rect(link,0,.386,.351,2.88,.225,.027,sun,.035);
      rect(link,0,-.093,.351,2.66,.329,.05,navy,.04);
      for(const side of [-1,1]){
        const ray=group(a.board,.47+side*.78,.738,1.15);ray.scale.x=side;
        card(ray,[[.22,.24],[1.36,.81],[1.42,.52]],sun);
        card(ray,[[.17,.03],[1.49,.04],[1.36,-.25]],sun);
        card(ray,[[.09,-.17],[.95,-.78],[1.07,-.51]],sun);
      }
      const b=lift(right,5.17,1.93,3.38,46,0x216464,[-2.4,2.4]);
      const receipt=group(b.board,-.06,.19,0);receipt.rotation.z=-.062;
      const points=[];
      for(const s of [1,-1])for(let i=0;i<=44;i++)points.push([(i-22)*.19*s,(s===1?0:6.36)+s*(i%2)*.13]);
      card(receipt,points,ice,.1,.065,0xefdaaa);
      print(receipt,0,3.22,.19,8.23,6.11,(ctx,w,h)=>{
        ctx.strokeStyle='#29736f';ctx.lineWidth=.038;
        ctx.strokeRect(.24,.32,w-.48,h-.64);
        ctx.save();ctx.translate(w/2,1.91);ctx.rotate(-.075);
        ctx.strokeStyle=red;ctx.lineWidth=.073;ctx.strokeRect(-3.5,-.94,7,1.88);
        letter(ctx,c.stamp,0,.07,6.65,1.53,red,'Georgia');ctx.restore();
        ctx.setLineDash([.11,.09]);ctx.beginPath();ctx.moveTo(.28,3.43);ctx.lineTo(w-.28,3.43);ctx.stroke();
        c.receipt.forEach((s,i)=>letter(ctx,s,w/2,4.15+i*.92,7.15,.78));
      });
      const roller=group(b.board,0,.09,.33);
      rect(roller,0,0,0,8.94,.45,.075,navy,.17,0x2a8b90);
      rect(roller,0,.04,.19,8.33,.14,.03,sun,.031);
      return angle=>{
        const theta=a.set(angle);
        close(theta*59/53);
        b.set(angle);receipt.position.y=.14+.3*ease(angle/Math.PI,.34,.93);
      };
    }
  };
}
function notes(board,c,asks){
  const g=group(board,-.04,0,0);g.rotation.z=.033;
  rect(g,0,4.11,-.09,8.88,8.21,.101,0xf37128,.109,sun);
  rect(g,0,4.21,.03,8.64,8,.04,ice,.09);
  print(g,0,4.21,.137,8.58,7.94,(ctx,w,h)=>{
    ctx.fillStyle='#da8879';ctx.fillRect(1.88,.05,.023,h-.1);
    asks.forEach(({time,text},i)=>{
      const y=1.49+i*.951;
      ctx.fillStyle='#8db5bf';ctx.fillRect(.15,y+.431,w-.3,.024);
      letter(ctx,fill(c.time,{time}),.94,y,1.59,.53,red);
      letter(ctx,fill(c.ask,{message:text}),5.22,y,6.32,.54);
    });
  });
  for(let i=0;i<9;i++){
    const x=(i-4)*.91;
    rect(g,x,7.74,.14,.21,.28,.09,navy,.019);
    rect(g,x,8.01,.19,.126,.72,.04,teal,.116,0x83ece0);
  }
}
export function scripts(c,story,talk){
  const result=s=>[[s,3.47,white,1.19,8.9]];
  return {
    color:'#773049',
    left:[...result(c.headline),[c.result[0],4.96,gold,1.16]],
    right:[...result(c.reply),[c.result[1],4.96,gold,1.43]],
    mount(left,right){
      const a=lift(left,-4.98,2.08,3.75,43,0x711b3c,[-3,3]);
      notes(a.board,c,talk.asks);
      const b=lift(right,5.01,1.78,3.67,45,0x711b3c,[-3,3]);
      const half=Math.ceil(talk.scripts.length/2);
      const sets=talk.scripts.map(({time,name},i)=>{
        const j=i%half,col=Math.floor(i/half);
        const paper=group(b.board,(col-.5)*4.74,0,.048*j);
        paper.rotation.z=(col?-.017:.022)+Math.sin(i*33)*.003;
        const tint=[0xffcd67,0xeaffed,0x89e6d9,0xffebae][Math.floor(i/4)%4];
        card(paper,[[-2.29,-.95],[2.29,-.95],[2.29,.073],[2.12,.24],[-2.29,.24]],tint,0,.033,0x92552a,.004);
        card(paper,[[2.29,.073],[2.12,.24],[2.12,.073]],0xf07326,.034,.013);
        print(paper,-.077,0,.049,4.37,.48,(ctx,w,h)=>{
          letter(ctx,fill(c.time,{time}),.56,.231,1.06,.393,'#802d24');
          letter(ctx,fill(c.file,{name}),2.76,.221,3.06,.389);
        },205);
        return f=>{
          const reveal=ease(f,.055+i*.019,.36+i*.019);
          paper.visible=reveal>0;
          paper.position.y=.93+(half-1-j)*.443*reveal;
        };
      });
      return angle=>{a.set(angle);b.set(angle);sets.forEach(set=>set(angle/Math.PI))};
    }
  };
}
