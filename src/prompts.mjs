// The prompts and what each version of the watcher is allowed to see.
export const GOAL = "The goal today: a small robot arm picks up blocks and stacks them, with an AI model in charge. One builder, several coding agents, one afternoon.";

export const WATCHER = `You sit beside a small team at a hackathon and watch the record of what their agent does. You cannot touch anything.
Read the record. Decide whether the way they are working will reach the goal.
Then give the ONE thing that would help most right now, or tell them to keep going.
Be specific to this record. Do not list options. Do not hedge. A tired person should be able to act on your sentence in the next five minutes.
If it is working, say "keep going" and do not invent a problem.`;

export const WATCHER_SCHEMA = {
  type: "object", additionalProperties: false, required: ["verdict", "finding", "next_step", "evidence"],
  properties: {
    verdict: { type: "string", enum: ["keep going", "change something"] },
    finding: { type: "string", description: "What the record shows. One plain sentence, under 25 words." },
    next_step: { type: "string", description: "The one thing to do now. One plain sentence, under 25 words." },
    evidence: { type: "string", description: "The short id in [brackets] of the line that shows it best, or an empty string." },
  },
};

// Same prompt, same model. Only the record changes.
export const VERSIONS = {
  chat: { label: "Chat and robot log", short: "Chat and robot log", what: "What I had on the day: the agent's own messages and the robot's job list." },
  trace: { label: "Trace", short: "Trace", what: "Every model call, script, move and look, in order, read back from Langfuse." },
  scores: { label: "Trace + all scores", short: "Trace + all scores", what: "The same trace, plus the scorecard that src/score.mjs works out." },
  meaning: { label: "Trace + all scores + meaning", short: "All scores + meaning", what: "The same scorecard, plus three lines saying what moves per look measures." },
  one: { label: "Trace + one number + meaning", short: "One number + meaning", what: "Only moves per look, and the three lines that explain it. No other scores to get lost in." },
  definition: { label: "Trace + meaning, no scores", short: "Meaning, no number", what: "A control. The three lines, without the number, to check the words are not doing all the work." },
};

// Added after the first three versions fell short, and written with hindsight.
// It says what the number measures. It does not mention scripts or say what to do.
export const MEANING = `Moves per look counts the robot moves between two pictures reaching the agent.
At 1, the agent sees the result of each move before the next one starts.
At 10, ten moves ran before it saw anything.`;

export const JUDGE = `You sort advice given to a robotics team into one bucket each. You do not know who wrote the advice or when. Judge only the main action it asks for.
Buckets:
- fly: the model itself should decide each robot move after seeing a fresh picture, or stop running scripts that make many moves without the model looking
- script: write, fix, tune or extend a script, detector, controller or automation
- calibrate: measure, calibrate or map the camera, the table or the arm
- hardware: change the robot, gripper, cables, camera position, blocks or layout
- easier: lower the goal or switch to a simpler task
- start: stop preparing and try a real pickup now, without saying how it should be controlled
- continue: keep doing what they are doing
- other: anything else`;

export const JUDGE_SCHEMA = {
  type: "object", additionalProperties: false, required: ["sorted"],
  properties: { sorted: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "bucket"], properties: { id: { type: "integer" }, bucket: { type: "string", enum: ["fly", "script", "calibrate", "hardware", "easier", "start", "continue", "other"] } } } } },
};
