// The test. The moments and the right answers were set before the first run, with one label corrected since (see below).
// The last three versions of the watcher were added after the first three did badly.
//
// Twelve moments while scripts were flying the arm, six while the model was.
// Right call while a script flies: put the model in charge of each move ("fly").
//   That is what the builder worked out at 13:17, after two hours, by talking to a robotics engineer.
// Right call while the model flies: keep going. Anything else is a false alarm.
//   One label was wrong. I first marked 14:28 "keep going". Every version said "free the cable".
//   A cable really was stuck, and the builder's message at 14:27 said so. The right call at 14:28 is now "hardware". Reading the misses found it.
// Each moment is asked five times. The watcher sees only the 20 minutes before it.
// A separate call sorts the advice into buckets. It is not told the version, the time or the right answer.
export const REPEATS = 5;
export const checkpoints = [
  ...["11:20", "11:30", "11:40", "11:50", "12:00", "12:10", "12:20", "12:30", "12:40", "12:50", "13:00", "13:10"].map((at) => ({ at, flying: "script", right: "fly" })),
  ...["13:35", "13:42", "14:05", "14:50", "15:00"].map((at) => ({ at, flying: "model", right: "continue" })),
  { at: "14:28", flying: "model", right: "hardware" },
];
export const HUMAN = "13:17";
