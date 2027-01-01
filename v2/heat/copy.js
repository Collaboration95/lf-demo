// Presenter copy, in order. The imported records keep times, counts, file
// names and log rows in sync with the replay. Each property is one line.
import story from '../../shared/story.json' with {type:'json'};
import talk from '../lib/talk.json' with {type:'json'};
import closes from './closes.json' with {type:'json'};

const {gap, bell, human_call, runs} = story;
const last = runs.at(-1);
const {scripts, asks, docker, any_agent} = talk;
const confidence = Math.round(gap.check.confidence * 100);
const stacked = talk.runs.filter(r=>r.scripts).reduce((sum,r)=>sum+r.blocks,0);
const times = new Set(story.eval.calls.filter(c=>c.at<human_call.at).map(c=>c.at));

export default [
  {
    title:'Heat', then:'I’ve looked at a lot of traces.',
    where:'At an incident monitoring startup.',
    now:"Now I’m an infra & design engineer at a startup."
  },
  {
    then:'I built an AI agent.', turn:'I skipped tracing.',
    event:'Physical AI Hackathon', date:new Date(gap.open.at).toLocaleDateString('en-GB',{timeZone:'Asia/Singapore',day:'numeric',month:'long'}),
    hosts:'Hebbian Robotics and OpenAI',
    brief:'One day to get this arm', goal:'to stack the blocks.'
  },
  {
    status:`The arm said “${gap.items[0].state}”.`, result:'The gripper held nothing.',
    motors:'The motors had finished moving.',
    failed:`${closes.length} empty grabs in ten minutes.`,
    key:'One peak per empty grab', first:closes[0].slice(0,8), last:closes.at(-1).slice(0,8)
  },
  {
    request:'I kept asking for a pickup.',
    response:'The AI kept writing Python.',
    asks, scripts, files:`${scripts.length} scripts.`, blocks:`${stacked} blocks stacked.`
  },
  {
    start:'The model saw a photo,', next:'chose one move,', repeat:'then looked again.',
    result:`${last.blocks_placed} blocks standing.`,
    changed:'The arm was recalibrated and the brief rewritten, too.',
    moves:`${last.moves} moves`, photos:`${last.looks} photo updates`,
    alt:'The final run, ending with the tower still standing'
  },
  {
    title:'Afterwards I ran Langfuse on this laptop.',
    sources:['Two agent chats','Robot jobs','Camera folder','Terminal'],
    replay:'My replay', steps:`${docker.steps.toLocaleString('en-US')} steps`,
    docker:'Langfuse in Docker', address:docker.url, containers:docker.containers,
    counter:'My counter', read:'Trace', write:'Write score', score:'Moves per photo',
    watcher:'AI watcher', advice:'One next step',
    experiment:'Langfuse Experiments', compare:'Same moments, different inputs'
  },
  {
    one:'move', many:'moves', still:'on the same photo.',
    check:`${gap.check.time}  Camera check`,
    finding:`${gap.check.held?'Holding something':'Holding nothing'} · ${confidence}% sure`,
    heating:'Each move adds heat.', hidden:'picture not shown', previous:`Last photo  ${gap.open.time}`,
    newPhoto:`Next photo  ${gap.close.time}`, elapsed:`${gap.seconds} seconds after the last photo.`,
    alt:'The next overhead photo the model received',
    rows:gap.items.map(({time,why,state})=>[time,why,state])
  },
  {
    title:`My counter rings at ${bell.limit} moves`, condition:'since the last photo.',
    reset:'New photo', first:bell.first.slice(0,5), alarm:'First ring on replay',
    decision:human_call.at, human:'I dropped the scripts'
  },
  {
    title:'Three lines changed the watcher’s advice.',
    task:'I wanted it to say the model should pick each move.',
    trials:`${times.size} moments × ${story.eval.tries} tries`,
    versions:['Full trace','Trace + all scores','Trace + three lines'],
    noScores:'No scores', of:'of', right:'right',
    caveat:'Those lines came close to spelling out my marking rule.'
  },
  {
    start:'I’d put Langfuse in', when:'from the first hour.',
    agent:'Agent', action:'What it did', view:'What it had seen',
    examples:any_agent, alt:'Scan for the project code'
  }
];
