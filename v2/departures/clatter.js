import {random} from './stock.js';

// Brief mechanical impulses only. No audio device is opened until S is pressed.
function impact(context,heavy,seed){
  const rate=context.sampleRate;
  const sound=context.createBuffer(1,Math.ceil(rate*.081),rate);
  const rng=random(seed);
  const data=sound.getChannelData(0);
  let band=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate, x=t*(heavy?.71:1);
    const white=2*rng()-1;
    band+=.32*(white-band);
    const release=white*Math.exp(-x*560)+band*Math.exp(-x*206);
    const snap=Math.sin(16201*x)*Math.exp(-x*402)+.6*Math.sin(10877*x)*Math.exp(-x*302);
    const stop=Math.sin(2117*x)*Math.exp(-x*119)+.55*Math.sin(3809*x)*Math.exp(-x*160);
    data[i]=(release+.31*snap+.42*stop)*(heavy?.17:.032);
  }
  return sound;
}

export class Clatter {
  async toggle(){
    if(!this.context){
      const ctx=this.context=new AudioContext();
      this.sounds=[impact(ctx,false,61),impact(ctx,true,19)];
    }
    this.enabled=!this.enabled;
    if(this.enabled)await this.context.resume();
    else await this.context.suspend();
  }
  strike(heavy,seed,late){
    if(!this.enabled||document.hidden)return;
    const ctx=this.context;
    const hit=ctx.createBufferSource();
    hit.buffer=this.sounds[+heavy];
    hit.playbackRate.value=.88+.24*seed;
    hit.connect(ctx.destination);
    hit.start(ctx.currentTime+Math.max(0,.014-late*.001));
  }
}
