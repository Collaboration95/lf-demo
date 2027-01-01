// One entry per scene. Braces insert recorded values from the two JSON files.
// <br> sets a hard line break on a wall. The paint and signs fit each line.
export const copy = [
  {
    name: 'Block {moves}', endWall: 'MOVES',
    title: 'I’m Guru. Traces were my day job.',
    then: 'I worked on metrics, logs and traces at an incident monitoring startup.',
    now: 'Now I’m an infra & design engineer at a startup.',
    description: 'One window per move. The coloured bars show how work nests inside a trace.'
  },
  {
    title: 'The AI agent moved in.<br><strong>The tracing didn’t.</strong>',
    event: 'Physical AI Hackathon', organisers: 'Hebbian Robotics and OpenAI',
    date: '{date}', task: 'One day to stack blocks with a robot arm.'
  },
  {
    title: 'The arm said <strong>{state}.</strong><br>It had a fistful of air.',
    detail: 'Six empty grasps in one minute.',
    receipt: '{time}', stamp: '{state}'
  },
  {
    title: ['I asked for a pickup.','The AI wrote Python.'],
    ask: '{time}   {text}', file: '{time}     {name}',
    totals: '{scripts} scripts.   {blocks} blocks stacked.'
  },
  {
    title: 'I showed the AI a photo.<br>It made one move. Repeat.',
    result: '<strong>{blocks} blocks</strong> standing.',
    note: 'Other things changed too. I recalibrated<br>the arm and rewrote the instructions.',
    at: '{time}', alt: 'The last overhead photo of the tower'
  },
  {
    title: 'Later I moved the whole day into Langfuse, on this laptop.',
    logs: 'Five logs', sources: ['Astra chat','Opus chat','Robot jobs','Camera folder','Terminal'],
    replay: 'My replay', steps: '{steps} steps, in order',
    host: 'Langfuse in Docker', address: '{url}', unit: '{container}', logo: 'Langfuse',
    experiment: 'Langfuse Experiments', inputs: 'Same watcher, different inputs',
    watcher: 'AI watcher', next: 'Suggests one next step',
    counter: 'My counter', score: 'Writes its score back'
  },
  {
    title: '<strong>{moves} moves later,</strong> the AI got a new photo.',
    check: '{time}   Holding nothing, {confidence}% sure',
    last: 'Last photo', missing: 'picture not shown', next: 'Next photo',
    clock: '{label}<br><b>{time}</b>', alt: 'Overhead photo at {time}',
    elapsed: '{seconds}s since {time}', tally: '{count} moves', single: '{count} move', time: '{time}', action: '{why}', state: '{state}',
    label: '{moves} shut windows, one for each move before the next photo.'
  },
  {
    title: 'My counter rang first on replay.',
    ring: 'First ring', me: 'I worked it out', count: '{n} moves since', single: '{n} move since', photo: 'the last photo'
  },
  {
    title: 'Three lines about moves per photo helped most.',
    answer: 'Right meant the watcher said <strong>let the model pick each move.</strong><br>{moments} moments, {tries} tries each.',
    labels: [['Full trace',''],['Full trace','+ every score'],['Trace + three lines','No scores']],
    outOf: 'of {total}', caveat: 'I’d almost given away my marking rule in those three lines.'
  },
  {
    title: 'If it has an AI agent,<br><strong>I’d put Langfuse in first.</strong>',
    columns: ['Agent','What it did','What it saw'], row: ['{agent}','{did}','{saw}'],
    qr: 'Scan to open the project', endWall: 'MOVES'
  }
];
