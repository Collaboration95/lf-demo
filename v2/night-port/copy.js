// Edit the wording here. Braces pull recorded values from the two data files.
// Each string in a lines array has its own strip of paint.
export const copy = [
  {
    lines: ['I worked on traces at an', 'incident monitoring startup.'],
    load: ['Now I’m an infra & design', 'engineer at a startup.'],
  },
  {
    event: 'Physical AI Hackathon',
    hosts: 'Hebbian Robotics and OpenAI',
    date: '{day} December',
    job: 'One arm. One day to stack blocks.',
    lines: ['I put an AI on the arm.', 'I didn’t trace it.'],
  },
  {
    motor: 'Motor move',
    result: '{state}',
    lines: ['The gripper came up empty,', 'over a dozen times.'],
  },
  {
    radio: 'I asked for a pickup.',
    calls: '{asks}',
    files: '{scripts}',
    output: 'The AI wrote {count} scripts.',
    tally: '{blocks} blocks stacked.',
  },
  {
    lines: ['Each new photo cleared', 'the AI for one move.'],
    tally: '{standing} blocks standing',
    changes: 'New calibration and new brief, too.',
    time: '{last}',
  },
  {
    line: 'Afterwards I replayed the logs on this laptop.',
    sources: ['Astra chat', 'Opus chat', 'Robot jobs', 'Camera folder', 'Terminal'],
    replay: 'My replay',
    timing: 'Original times',
    product: 'Langfuse',
    docker: 'in Docker',
    containers: '{containers}',
    host: '{host}',
    start: '{command}',
    steps: '{steps} steps',
    counter: 'My counter',
    measure: 'Moves per photo',
    score: ['Write back','the score'],
    watcher: 'AI watcher',
    advice: 'One next step',
    experiments: 'Experiments',
    compare: ['Same watcher,', 'different inputs'],
  },
  {
    lines: ['The AI got its next photo', '{moves} moves later.'],
    last: 'Model’s last photo',
    missing: 'Picture not shown',
    next: 'New photo',
    since: '{seconds} seconds after {open}',
    count: 'Moves completed',
    check: 'Grip check',
    empty: 'Holding nothing',
    confidence: '{confidence}% sure',
    rows: '{rows}',
  },
  {
    lines: ['My counter rings at {limit} moves', 'without a fresh photo.'],
    meter: 'Moves since last photo',
    alarm: 'First bell',
    replay: 'On replay',
    me: 'I finally saw it',
  },
  {
    line: 'Did the watcher say the AI should pick each move?',
    trials: '{moments} moments, {tries} tries each',
    labels: ['Full trace', 'Trace + all scores', 'Trace + three lines'],
    omitted: 'No scores',
    right: 'Right',
    rule: 'Those lines described a good run.',
    caveat: 'They came close to my marking rule.',
  },
  {
    lines: ['The next agent I build', 'gets Langfuse first.'],
    columns: ['Agent', 'What it did', 'What it had seen'],
    examples: '{examples}',
  },
];

export function wording(story,talk) {
  const {gap,final,bell}=story, {docker,asks,scripts,runs,any_agent}=talk;
  const scripted=runs.filter(r=>r.scripts);
  const values={
    day:story.note.match(/(\d+) Dec/)[1],
    state:gap.items[0].state,
    asks, scripts, count:scripts.length, blocks:scripted.reduce((a,r)=>a+r.blocks,0),
    standing:runs.at(-1).blocks, last:final.items.at(-1).time,
    containers:docker.containers, host:docker.url, command:docker.command,
    steps:docker.steps.toLocaleString('en-US'), moves:gap.moves,
    seconds:gap.seconds, open:gap.open.time, tries:story.eval.tries,
    moments:new Set(story.eval.calls.filter(c=>c.at<story.human_call.at).map(c=>c.at)).size,
    confidence:Math.round(100*gap.check.confidence), rows:gap.items,
    limit:bell.limit, examples:any_agent,
  };
  function expand(text) {
    if(Array.isArray(text))return text.map(expand);
    const key=text.match(/^\{(\w+)\}$/)?.[1];
    if(key && Array.isArray(values[key]))return values[key];
    return text.replace(/\{(\w+)\}/g,(_,k)=>values[k]);
  }
  return copy.map(entry=>Object.fromEntries(Object.entries(entry).map(([k,v])=>[k,expand(v)])));
}
