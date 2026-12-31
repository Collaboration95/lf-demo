// The one number. How many robot moves happen between two pictures reaching the model?
//
//   look move look move look move     -> 1, 1, 1      the model is flying
//   look move move move ... move look -> 43           a script is flying

/**
 * @param {{kind: "move" | "look", at: number, id?: string}[]} steps
 * @returns {{moves: number, looks: number, worst: number, mean: number, streaks: {moves: number, from: number, to: number, first?: string}[]}}
 */
export function movesPerLook(steps) {
  const streaks = [];
  let open = null, moves = 0, looks = 0;
  for (const s of [...steps].sort((a, b) => a.at - b.at)) {
    if (s.kind === "look") {
      looks++;
      if (open) streaks.push(open);
      open = null;
    } else if (s.kind === "move") {
      moves++;
      open ??= { moves: 0, from: s.at, to: s.at, first: s.id };
      open.moves++;
      open.to = s.at;
    }
  }
  if (open) streaks.push(open);
  const worst = streaks.reduce((w, s) => Math.max(w, s.moves), 0);
  return { moves, looks, worst, mean: streaks.length ? moves / streaks.length : 0, streaks };
}
