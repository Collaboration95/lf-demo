// What Guru says, slide by slide. Every number comes from shared/story.json, so a new eval rewrites the script.
const story=await fetch(new URL('../shared/story.json',import.meta.url)).then(r=>r.json());
const {gap,final,eval:experiment}=story;
const right=version=>experiment.table.find(r=>r.version===version).right;
const of=experiment.table[0].of, counter=experiment.counter;
// The checkpoint right after the long gap, where every version chased the newest bug.
const late=experiment.calls.filter(r=>r.at==='12:30');
const stuck={at:'12:30',asked:late.length};
const blocks=story.runs.find(r=>r.id===final.run).blocks_placed;

const about=n=>Math.round(n/10)*10;

export const notes=[
  [
    ['0:00','The robot called this grasp completed. Watch the gripper. It closed on air.'],
    ['0:08','I gave an AI a robot arm and some blocks. Then I spent two hours watching it write scripts.']
  ],[
    ['0:19','First GPT-6.3 Astra wrote Python. Then Claude Opus built tools. After two hours, no blocks stacked.'],
    ['0:30',"I didn't have Langfuse there. I replayed the real logs locally afterwards. A run is a session. A message from me starts a trace."],
    ['0:44 · Cockpit','Each fold is one robot move. An eye means a new picture reached the model. Watch the arm. Then look at the time on that eye.'],
    ['1:00 · Open in Langfuse','So what did the model actually see? Here’s the trace.'],
    ['1:07 · Move',"The script sent a move. The robot says completed, and that's true. The motors did their job."],
    ['1:18 · Grasp check',`But just before that, the script's own check said it was holding nothing. ${Math.round(gap.check.confidence*100)} percent sure. That was buried in a terminal.`],
    ['1:32 · Score','So I count the moves between pictures. I call it moves per look. My code writes it back to Langfuse as a score, on the exact move where the gap starts.']
  ],[
    ['1:49',`${gap.moves}. About ${about(gap.seconds)} seconds from one picture to the next. The model wasn't flying the arm. Its script was. And the model restarted it twice without looking.`],
    ['2:02',`I kept asking for a real pickup. Three AI models reviewed it and told me to give up on stacking. At ${story.human_call.at}, after talking to a Hebbian engineer, I said, “${story.human_call.text}”`]
  ],[
    ['2:20',`Astra wrote the first hour's scripts. Now it picks each move itself. In the final run, the longest gap was ${final.moves}.`],
    ['2:33 · The tower',`${blocks} blocks standing. We also fixed a seven-point-three-degree elbow error and rewrote the brief. So I can't give the loop all the credit.`]
  ],[
    ['2:48 · Replay',`Could I have spotted it sooner? I wrote a counter. Every move adds one. Every new picture resets it. At ${counter.limit}, ring a bell.`],
    ['3:01 · First bell',`I worked it out at ${story.human_call.at}. On replay the bell first rang at ${counter.first.slice(0,5)}, nearly an hour earlier. In the ${counter.moves_flown_by_model} moves the model flew, it never rang once.`],
    ['3:15 · Langfuse Experiments',`A bell can't tell me what to do. So I tested a watcher on ${new Set(experiment.calls.map(c=>c.at)).size} moments from that day. It reads the last twenty minutes and gives me one next step. A separate call marks it.`],
    [`3:32 · Watcher at ${stuck.at}`,`This is ${stuck.at}, just after that long gap. I asked it ${stuck.asked} times, six different ways. Every answer fixed the newest bug. None of them mentioned the ${gap.moves} moves.`],
    ['3:47 · Right calls',`The right call was: let the model pick each move. Out of ${of}, the full trace got ${right('trace')}. Adding one number, and three plain lines saying what it means, got ${right('one')}.`],
    ['4:02 · The surprise',`Then I took the number away and kept the words. ${right('definition')}. But those words are close to my own marking rule. It did what I told it to care about.`],
    ['4:18 · Limits','One day, one robot, and I wrote all of that knowing the ending. The bell would also have missed the first hour, because the arm barely moved.']
  ],[
    ['4:32',"Next hackathon, I'd trace two things from the start. What did the agent do? What did it see before it acted again? I'd put that in Langfuse in hour one. The file's in the repo."]
  ]
];
