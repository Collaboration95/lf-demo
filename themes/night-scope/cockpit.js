import {sweep} from './signal.js';
import {armView} from './arm-view.js';

const overhead=look=>look.frames?.find(f=>f.camera==='overhead')?.src;

// Each strip is bounded by two actual deliveries. Keep empty intervals too.
function intervals(stream) {
  const result=[];
  let open,moves=[];
  for(const item of stream){
    if(item.kind==='look'){
      if(open)result.push({open,moves,close:item});
      open=item;moves=[];
    }else if(item.kind==='move')moves.push(item);
  }
  return result;
}
export async function prepare(story) {
  const {gap,final}=story;
  // Continue from the end of the slide interval, including consecutive looks.
  // Select by delivery order: regenerated exports can have different IDs.
  const following=final.items.slice(final.items.findIndex(e=>e.id===final.close.id));
  const last=intervals(following).filter(s=>s.moves.length).slice(0,4).at(-1);
  const short=following.slice(0,following.indexOf(last.close)+1);
  const outcome=final.items.findLast(e=>e.kind==='look'&&overhead(e));
  const pictures=new Map();
  const arm=armView();
  for(const e of [gap.open,gap.close,...short,outcome]){
    const path=overhead(e);
    if(!path)continue;
    const image=new Image();
    image.src='../../'+path;
    pictures.set(e.id,image);
  }
  await Promise.all([...pictures.values()].map(i=>i.decode()));
  const renderArm=await arm;
  return (labels,tube,animate)=>{
    labels.innerHTML=`
      <div id="run"></div>
      <div id="switch"><button>Replay the gap</button><button>Final run</button></div>
      <div id="source"></div><div id="parent"></div>
      <div id="move"></div><div id="look"></div>
      <div id="picture"></div><div id="outcome"></div><div id="reconstruction"></div>
      <div id="opening"></div><div id="closing"></div>
      <div id="total"></div><div id="checkpoint"></div><div id="call"></div>`;
    const ui=Object.fromEntries([...labels.children].map(el=>[el.id,el]));
    const buttons=[...ui.switch.children];
    buttons[0].onclick=()=>play(false); buttons[1].onclick=()=>play(true);
    play(false);

    function play(single){
      const run=single?final:gap;
      const saved=single?story.watcher?.flying:story.watcher?.with_meaning;
      const data=single?short:[gap.open,...gap.items,gap.close];
      const spans=intervals(data);
      const start=data[0].at,finish=data.at(-1).at;
      const length=single?8000:9000;
      const rate=(finish-start)/length;
      const at=event=>(event.at-start)/rate;
      const moves=data.filter(e=>e.kind==='move');
      // The final excerpt has no jaw measurements. Hold the last recorded
      // angle in this run, rather than treating wrist roll as a jaw angle.
      const previous=single?final.items.findLast(e=>e.at<start&&e.joints):null;
      let sample=previous;
      const poses=moves.map(m=>{
        if(m.joints)sample={joints:m.joints,jaw:m.jaw??sample?.jaw};
        return sample;
      });
      ui.run.textContent=story.runs.find(r=>r.id===run.run).label;
      ui.source.textContent='Saved replay  ·  SGT  ·  '+rate.toFixed(1)+'×';
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(single)));
      let lastEvent,lastImage;
      ui.picture.replaceChildren();ui.outcome.replaceChildren();
      animate(length+(single?1650:570),t=>{
        const done=t>=length,cut=single&&t>=length+1550;
        const active=spans.findLastIndex(s=>at(s.open)<=t);
        const current=spans[active];
        // Leave the completed interval readable for a beat. The delivered
        // image and its time change immediately while its eye scans in.
        const rolling=active>0&&t<at(current.open)+670&&t<at(current.moves[0]??current.close);
        const span=rolling?spans[active-1]:current;
        const i=moves.findLastIndex(m=>at(m)<=t),m=moves[i];
        const look=done?span.close:current.open;
        const key=[look.id,m?.id,done,cut,rolling].join(':');
        if(lastEvent!==key){
          lastEvent=key;
          const trace=run.trace.find(row=>row.id===m?.id);
          ui.parent.textContent=m?.script??m?.why??'';
          ui.move.textContent=m?[m.time,single?'move':trace?.text??m.why,m.state].join('  '):'';
          ui.move.dataset.observation=m?.id??'';
          ui.look.textContent=look.time+'  '+(run.trace.find(row=>row.id===look.id)?.text??
            look.pictures+(look.pictures===1?' picture':' pictures'));
          ui.look.dataset.observation=look.id;
          ui.opening.textContent=span.open.time;
          ui.closing.textContent=done||rolling?span.close.time:'';
          ui.closing.style.left=246+310+26*span.moves.length+'px';
          ui.closing.style.top=single?'786px':'829px';
          ui.total.textContent=done?'Longest gap  ·  '+span.moves.length+(span.moves.length===1?' move':' moves'):'';
          ui.reconstruction.textContent=cut?'Later · '+outcome.time:m||previous?'Joint replay'+(m&&!m.joints?' · pose held':m&&m.jaw==null?' · jaw held':''):'';
          ui.checkpoint.textContent=done&&saved?'Watcher\n'+saved.at+' SGT':'';
          ui.call.textContent=done?saved?.next_step??'':'';
          ui.call.style.fontSize='46px';
          while(ui.call.scrollHeight>115&&parseInt(ui.call.style.fontSize)>28)
            ui.call.style.fontSize=parseInt(ui.call.style.fontSize)-1+'px';
          const photo=look;
          if(cut){
            const still=pictures.get(outcome.id);
            still.alt='Later overhead view at '+outcome.time;
            ui.outcome.append(still);
          }
          if(lastImage!==photo.id){
            lastImage=photo.id;
            ui.picture.replaceChildren();
            const img=pictures.get(photo.id);
            if(img){
              img.alt='Overhead view at '+photo.time;
              ui.picture.append(img);

            }
          }
        }
        // Interpolate only *after* a recorded sample arrives.
        let pose=poses[i]??previous;
        const before=poses[i-1]??previous;
        if(m&&before&&pose&&t-at(m)<85){
          const f=Math.min(1,(t-at(m))/85);
          pose={joints:pose.joints.map((v,k)=>before.joints[k]+(v-before.joints[k])*f),
            jaw:before.jaw+(pose.jaw-before.jaw)*f};
        }
        const {g}=tube;
        const highlight=done||rolling||!m;
        g.fillStyle='#41cfdd22';
        g.fillRect(90,highlight?434:364,650,57);
        g.fillStyle=highlight?'#fbff81':'#ff6f66';
        g.fillRect(90,highlight?434:364,5,57);
        if(!cut)renderArm(g,pose);
        sweep(g,span.moves,{elapsed:t,y:663,drop:9,arrivals:span.moves.map(at),close:at(span.close),compact:true});
        tube.show(single?.55:0);
      });
    }
  };
}
