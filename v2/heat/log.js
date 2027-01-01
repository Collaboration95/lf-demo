// Move number runs east. Picture number runs away from the camera.
// A nonlinear projection gives the dense, hot part of the day more room.
export function readDay(story) {
  let moves = 0, pictures = 0, count = 0;
  const ridges = [], events = [];
  for (const run of story.runs) {
    for (const beat of run.beat) {
      if (beat === 'o') {
        if (count) ridges.push(events.at(-1));
        pictures++;
        count = 0;
      } else {
        moves++;
        count++;
      }
      events.push({moves, pictures, count, beat, run:run.id});
    }
  }
  if (count) ridges.push(events.at(-1));
  const peak = ridges.reduce((a,b) => a.count > b.count ? a : b);
  if (moves !== story.totals.moves || pictures !== story.totals.looks ||
      peak.count !== story.gap.items.length || peak.run !== story.gap.run) {
    throw new Error("Story and gap disagree");
  }
  const east = n => 451 + (n < peak.moves ? 1120 : 363) * Math.atan((n - peak.moves) / 92);
  const north = n => 660 - (n < peak.pictures ? 275 : 243) * Math.atan((n - peak.pictures) / 12);
  for (const e of events) {
    e.x = east(e.moves);
    e.z = north(e.pictures);
  }
  // Only the record and its two largest predecessors face the audience.
  const earlier = ridges.filter(r => r.moves < peak.moves)
    .sort((a, b) => b.count - a.count).slice(0, 2)
    .sort((a, b) => a.moves - b.moves);
  return { events, ridges, peak, earlier };
}
