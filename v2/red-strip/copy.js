// Edit here. Each string fits its own space. The defaults below pull the
// evidence (including shortened messages and timestamps) from both ledgers.
import talk from '../lib/talk.json' with {type:'json'};
import story from '../../shared/story.json' with {type:'json'};
const {gap,runs}=story;
const {docker}=talk;
const day=new Date(gap.open.at).toLocaleDateString('en-SG',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Singapore'});
const check=gap.check, confidence=Math.round(100*check.confidence)+'%';
const shout=gap.items.at(-1).state+'!';
const tower=runs.at(-1).blocks_placed;
const {tries,calls}=story.eval;
const moments=new Set(calls.filter(m=>m.version==='trace'&&m.at<story.human_call.at).map(m=>m.at)).size;
const empty=talk.runs.filter(r=>r.scripts).reduce((n,r)=>n+r.blocks,0);
export default [
  {
    lead:'I used to read traces for a living.',
    then:'I worked on metrics, logs and traces at an incident monitoring startup.',
    now:'Now I’m an infra & design engineer at a startup.'
  },
  {
    caption:'Back in December…', event:'Physical AI Hackathon', date:day, hosts:'Hebbian Robotics and OpenAI',
    task:['I had one day to get an AI agent','to stack blocks with a robot arm.'],
    turn:'I left out the tracing.'
  },
  {
    shout, ask:['The motors moved.','What did it pick up?'], answer:'Nothing.',
    repeat:'Over a dozen times in ten minutes.'
  },
  {
    lead:'The AI kept stacking scripts.',
    messages:talk.asks, files:talk.scripts,
    scripts:story.totals.scripts+' scripts.', blocks:empty+' blocks stacked.'
  },
  {
    method:['The model got a photo.','It picked one move.','Then it looked again.'],
    result:tower+' blocks standing.', time:story.final.items.at(-1).time,
    change:['I’d also recalibrated the arm','and rewritten its brief.']
  },
  {
    intro:['Later I replayed five logs as traces on this laptop.',docker.steps.toLocaleString('en-US')+' steps at the times in the logs.'],
    inputs:['Astra chat','Opus chat','Robot jobs','Photos','Terminal'],
    replay:['My replay','code'], title:'Langfuse in Docker', url:docker.url,
    crates:docker.containers, count:'My counter', unit:'Moves between photos',
    score:'Writes score', output:['One next','step.'], watcher:'AI watcher',
    lab:'Langfuse Experiments', compare:['Same AI, same moments,','different inputs']
  },
  {
    check:check.time+'   Empty gripper. '+confidence+' sure.',
    before:'Model’s last photo', hidden:'Picture not shown', after:'Model’s new photo',
    openTime:gap.open.time, closeTime:gap.close.time,
    single:'move', plural:'moves', waiting:'since the last photo',
    end:'before the next photo', source:'A script drove the arm.',
    rows:gap.items.map(({time,why,state})=>[time,why,state])
  },
  {
    ring:'Rrriing!', lead:'On replay, the first alarm came at',
    once:'move since the last photo.', rule:'moves since the last photo.', response:'I figured it out at'
  },
  {
    ask:'How often did the AI give this answer?',
    answer:'Let the model choose each move.',
    cohort:moments+' moments, '+tries+' tries each',
    labels:['Full trace','Trace + every score','Trace + three lines'],
    sub:'No scores', of:'of', note:['I wrote three lines about what a good run looks like.',
      'They came close to my marking rule.']
  },
  {
    lead:'Add Langfuse first.', line:'Trace what it did and what it saw.',
    headings:['Agent','What it did','What it saw'], examples:talk.any_agent
  }
];
