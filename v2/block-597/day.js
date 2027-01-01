// Slots are robot commands, including refusals. A photo belongs to the entire
// batch up to the next photo. Multiple adjacent photos don't create slots.
export function readDay(story) {
  const moves = [];
  let gap;
  for (const run of story.runs) {
    const firstMove=moves.length;
    let fresh = false;
    for (const match of run.beat.matchAll(/o+|[|x]+/g)) {
      const group = match[0];
      if (group[0] === 'o') { fresh = true; continue; }
      const focus = run.id === story.gap.run && group.length === story.gap.moves;
      if (focus) {
        if (gap !== undefined) throw Error('Ambiguous gap in replay');
        gap = moves.length;
      }
      for (const [index, symbol] of [...group].entries()) {
        moves.push({number:moves.length + 1, run:run.id, fresh:fresh && index === 0,
          refused:symbol === 'x', shut:!fresh || group.length > 1, focus, index});
      }
      fresh = false;
    }
    if (moves.length-firstMove !== run.moves) throw Error('Run length changed');
  }
  if (moves.length !== story.totals.moves || gap === undefined ||
      story.gap.items.length !== story.gap.moves) throw Error('Trace changed');
  // The end wall doubles as the spacer that lines up the long batch.
  const columns = story.gap.moves + 1;
  let first = 0;
  const widths = [40,40,40,gap - 120,story.gap.moves,...Array(8).fill(columns),columns - 1];
  const floors = widths.map((width, floor) => {
    const slots = moves.slice(first, first + width);
    first += width;
    if (width > columns || slots.length !== width) throw Error('Invalid floor plan');
    return {floor, offset:columns-width, slots};
  });
  if (moves.length !== first || !floors[4].slots.every(m => m.focus))
    throw Error('Window positions need recalculating');
  return {floors,columns,moves};
}
