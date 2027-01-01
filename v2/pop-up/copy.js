// The two pages of each spread share one entry. Braces pull in real records.
// Keep the braces when editing. Each string is one line of type.
export const copy = [
  {
    title: 'The paperwork',
    hello: 'I’m Guru.',
    headline: ['I used to work', 'on traces.'],
    then: ['At an incident monitoring startup,', 'I worked on metrics, logs and traces.'],
    now: ['Now I’m an infra & design', 'engineer at a startup.'],
    time: 'Time'
  },
  {
    event: 'Physical AI Hackathon',
    by: 'Hebbian Robotics and OpenAI',
    date: '{date}',
    task: ['One day. One arm.', 'A pile of blocks to stack.'],
    pocket: 'Trace',
    headline: ['My AI agent', 'had no trace.']
  },
  {
    stamp: '{state}',
    receipt: ['The motors moved.', 'The gripper closed.'],
    headline: ['It picked up', 'air.'],
    repeats: ['Over a dozen times', 'in ten minutes.']
  },
  {
    headline: 'I kept asking.',
    reply: 'The AI kept writing.',
    ask: '{message}', file: '{name}', time: '{time}',
    result: ['{blocks} blocks stacked.', '{scripts} scripts.']
  },
  {
    headline: ['One photo.', 'One move.'],
    instructions: ['The model chose each move', 'from a fresh photo.'],
    time: '{towerTime}',
    memo: ['I recalibrated the arm', 'and rewrote the brief, too.'],
    result: ['{standing} blocks', 'stayed up.']
  },
  {
    logs: 'Five logs', sources: ['{first} chat','{second} chat','Robot jobs','Camera folder','Terminal'],
    replay: 'Later I replayed', steps: '{steps} steps',
    home: 'Langfuse', docker: 'in Docker on my laptop', address: '{url}',
    box: '{container}',
    counter: 'My counter', metric: 'Moves between photos', trace: 'Trace', score: 'Score',
    watcher: 'AI watcher', advice: 'One next step',
    test: 'Experiments', sheets: ['Trace', '+ scores'],
    inputs: ['Same AI, same moments,', 'different inputs.']
  },
  {
    headline: ['{moves} moves.', 'No fresh photo.'],
    check: ['{check}   Holding nothing. {confidence}% sure.', 'First move at {start}'],
    missing: ['The model got a photo.', 'Picture not shown.'],
    photo: ['Last photo   {open}', 'New photo   {close}'],
    startRow: ['{index}', '{open}', 'Photo delivered'],
    row: ['{index}', '{time}', '{why}', '{state}']
  },
  {
    headline: ['First ring', '{ring}'],
    result: ['I caught on', '{call}'],
    count: '{count}', counter: 'My counter on replay',
    rule: ['Rings at {limit} moves', 'without a fresh photo.'],
    quote: ['“{begin}', '{end}”']
  },
  {
    question: 'Did the watcher say to let the model drive?',
    sample: '{moments} moments, {tries} tries each',
    versions: ['Full trace', 'Trace with every score', 'Trace with three lines\nand no scores'],
    score: '{right} of {of}', mark: 'Correct calls',
    headline: ['My three lines', 'on good control'],
    rule: ['almost gave away', 'my marking rule.']
  },
  {
    headline: ['Next time, Langfuse', 'goes in first.'],
    intro: 'I’d trace every agent.',
    columns: ['Agent', 'What it did', 'What it\nhad seen'],
    pair: ['{agent}', '{did}', '{saw}']
  }
];
