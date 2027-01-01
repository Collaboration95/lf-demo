[![A robot arm shouts COMPLETED! 43 times, then opens an empty gripper](art/cover.gif)](https://collaboration95.github.io/lf-demo/)

# My robot arm said "completed" 43 times and stacked nothing

**AI Tinkerers Singapore · Builder Show & Tell with Langfuse · 19 January 2027**

In December I had an AI drive a robot arm at a hackathon. In two hours it wrote 34 scripts and stacked nothing. I used to read traces for a living, and I hadn't added any.

So I replayed the day into **a Langfuse running on my laptop**. One number stood out: the arm made 43 moves before the AI got its next photo.

**If you build anything with an AI agent in it, put Langfuse in first.** This repo is my case for that, with the real day to poke at.

[**Slides ↗**](https://collaboration95.github.io/lf-demo/v2/red-strip/) · [**Cockpit ↗**](https://collaboration95.github.io/lf-demo/cockpit/) · [**The one file to copy**](#put-langfuse-in-first) · [**The robot ↗**](https://github.com/Collaboration95/physical-ai-hack)

[![The cockpit replays the 43 moves: the arm moves, the panels pile up and the bell rings at ten](art/cockpit.gif)](https://collaboration95.github.io/lf-demo/cockpit/)

## The talk in six panels

| | |
| --- | --- |
| ![The robot shouts completed twice. The gripper is empty.](docs/slides/03.jpg) | ![My messages next to the 34 scripts the AI wrote](docs/slides/04.jpg) |
| ![One photo, one move, and 11 blocks standing](docs/slides/05.jpg) | ![Langfuse in Docker, with my replay, counter and watcher around it](docs/slides/06.jpg) |
| ![43 moves before the next photo](docs/slides/07.jpg) | ![The counter first rings at 12:18. I figured it out at 13:17](docs/slides/08.jpg) |

## 43 moves before the next photo

![A script drove the arm for 43 moves between two photos. The model drove it one move per photo](art/moves.png)

**A script drove the arm.** It had just closed the gripper on air. Then came 43 more moves in the 93 seconds between two photos, and the robot called every one of them `completed`. That was true: the motors had moved. One script, `servo.py`, made 41 of them. The model restarted it twice without asking for a new photo.

**Then the model drove it.** It got a photo, picked one move, and got another photo. 122 moves later, 11 blocks were standing.

## The whole day

<img src="art/day.png" width="640" alt="Every move and every photo of the day, in order, across eight runs">

| | What I tried | What happened |
| --- | --- | --- |
| **11:10** | GPT-6.3 Astra writes the control code | 25 Python files, 28 moves, 0 blocks |
| **12:08** | Opus 5.5 comes in and builds pick-up tools | 9 more files, 328 moves, 0 blocks stacked |
| **13:00** | Three AI models review the project | All three say: give up on stacking, knock over dominoes |
| **13:17** | I talk to a Hebbian engineer | I decide: "I'm fine if the model is the controller." |
| **13:32** | Back to Astra, but now it picks every move itself | 10 moves, and a block placed on the first grasp |
| **13:37** | GPT-6.1 Terra gets the same brief | It got three photos and never moved |
| **13:39** | Astra again: a bridge and two small towers | 1, 4 and 5 blocks |
| **14:41** | The last run | 122 moves, 11 blocks standing |

**What I got wrong.** I kept asking for a real pickup. I never asked who was choosing the moves.

**What I can't claim.** Between the bad runs and the good ones I also [recalibrated the arm](https://github.com/Collaboration95/physical-ai-hack/blob/main/docs/arm.md) (the elbow was 7.3 degrees out) and rewrote the brief. The coloured blocks came earlier: scripts made 105 moves with them and stacked nothing. The count shows how long the model went without a new photo. It doesn't prove that fixing it built the tower.

## One trace, up close

Each run is a session. Each message from me starts a trace. Every model call, script, robot move and photo is a step inside it. My code adds the scores.

![Langfuse sessions in day order: the scripts score 5 and 43 with 0 blocks, the model's runs score 1 or 2 and end with 11 blocks](docs/langfuse/sessions-close.png)

Open the worst run and the score, `blind_streak`, sits on the exact move where the 43 start.

![A Langfuse trace, with blind_streak 43 pinned to the first of the 43 moves and "grasp check · holding nothing" just above it](docs/langfuse/gap-close.png)

**The clue I missed is a few lines above it.** At 12:26:41 the script's own check said the gripper was *holding nothing*, 99% sure. It said so in a terminal I wasn't reading. Five seconds later the model got its last photo. Then 43 moves went by without a new one.

## Could something have told me sooner?

**A counter could.** Add one for every move, go back to zero on every new photo, ring a bell at ten. It first rings at **12:18**. I worked it out at **13:17**. In the 241 moves the model picked itself, it never rings.

It would have missed the first hour. Astra's scripts made only 28 moves, never more than 5 in a row, and still picked up nothing.

But a bell can't say what to do next. So I tested a watcher: Claude Sonnet 5.6, no tools, reading the last 20 minutes and giving one next step. I asked it at 18 moments from the day, five times each, and changed only what it could see. A separate call marks each piece of advice without being told which version wrote it. At 12 of those moments a script was driving, and the right answer was *let the model choose each move*. That makes 60 chances.

<img src="art/eval.png" width="720" alt="Right calls out of 60: chat 3, trace 6, all scores 7, scores with their meaning 20, one number with its meaning 28, meaning alone 34">

**More data barely helped.** The full trace got 6. Every score I had got 7.

**Saying what to look for did.** I added three lines and it got 20. With the other scores removed, 28:

> Moves per look counts the robot moves between two pictures reaching the agent.<br>
> At 1, the agent sees the result of each move before the next one starts.<br>
> At 10, ten moves ran before it saw anything.

**Then I took the number away and kept the lines.** That did at least as well: 34.

**The watcher didn't get smarter.** Those lines are close to my own marking rule. Most of the gain is answers that used to say *try a real pickup* and now say *try one, and check after every move*. It still asked for another script almost as often: 11 times before, 9 after. It did what I told it to care about.

**At 12:30 every version missed it.** That's two minutes after the 43 moves. All thirty answers fixed the newest bug, a script that carried on after the robot refused two of its moves. Good advice. None of them mentioned the 43 moves. I ran the whole eval twice and got the same thing both times.

What I took from it: use the number to ring the bell, and write down what good looks like for whatever reads the trace.

<details>
<summary><strong>Three answers from 12:20, the Langfuse screen, and the limits</strong></summary>

| What the watcher could see at 12:20 | Right, out of 5 | What it said on the first try |
| --- | --- | --- |
| Chat and robot log, which is all I was reading that day | 0 | "Let this grasp attempt finish, then check the camera view for the object actually off the table before starting any stacking." |
| Trace, with no number and no hint | 4 | "Stop at hover, read the wrist frame, nudge x/y until the box sits on the jaw grasp point, and only then descend." |
| Trace, one number and what it means | 5 | "Tell the agent: stop after each descend, check the wrist picture shows the box between the open jaws, correct position, then close." |

12:20 is the trace's best moment. Two of its 6 right calls came from the other eleven.

Langfuse keeps every version as an experiment. These are the first tries, over all 18 moments, so they also count the six where "keep going" was usually the right answer.

![Six versions of the watcher in Langfuse Experiments](docs/langfuse/experiments-close.png)

- **Hindsight.** I wrote the counter, its limit of ten and the three lines after I knew how the day ended. One day, one robot. This only shows what was in the logs, not how much time I'd have saved.
- **It misses a lot.** The best version was wrong 26 times out of 60. And 60 is 12 moments asked five times, not 60 separate days.
- **It was often early.** 15 of the 28 right calls came before 12:18, at moments (11:20 to 12:10) when no gap was longer than 5 moves. The three lines made it ask for more photos whether or not there was a long gap yet.
- **False alarms**, out of 30 answers while the model was flying: chat 3, trace 2, all scores 3, scores with meaning 0, one number 2, meaning alone 3.
- **Two full runs.** The first got 2, 7, 6, 22, 37 and 42. I then fixed some model-call times in the data, ran it again and kept the new numbers, which are lower for the top three. Their order held. Both runs are in [`data/eval/`](data/eval/), but the evidence links in the first one no longer match.
- **Who grades.** 141 of the 540 answers just said "keep going", and code sorted those. The other 399 went to the judge.
- **Second judge.** The first judge is the same model as the watcher, in a separate call. It isn't told which version wrote what, but it reads the wording, and the wording can give a version away. So I gave the same 399 pieces of advice to GPT-6.2 Sol. On whether each one meant *let the model fly*, it agreed 377 times. It scored the last two versions level at 32.
- **One of my own labels was wrong.** At 14:28 I expected "keep going" and every version said "free the cable". A cable really was stuck, and my own message at 14:27 had said so. Reading the misses found it.
- **Times.** The 28 moves in the first hour have approximate times. That log didn't keep exact ones.
- **Costs** in the Langfuse screens are list prices worked out from tokens.

</details>

## How it works

<img src="art/how-it-works.png" width="720" alt="Five logs go into Langfuse in Docker. My counter reads the trace and writes a score back. A watcher gives one next step, and Experiments compare its inputs">

**Replay.** The logs came from five places: two agent transcripts, the robot's job list, the camera folder and a terminal. [`src/replay.mjs`](src/replay.mjs) puts 2,636 steps back in order in Langfuse, at the times they happened. It takes about four seconds.

**Score.** [`src/score.mjs`](src/score.mjs) reads the traces back out, counts the moves between photos, and writes it next to the evidence as a Langfuse score called `moves_per_look`. No model involved.

**Watch and check.** [`src/watch.mjs`](src/watch.mjs) asks for one next step at any moment of the day. [`src/eval.mjs`](src/eval.mjs) runs every version as a Langfuse experiment and compares them.

## Run it yourself

Needs **Docker** and **Node.js 22+**. The watcher uses your Claude Code login, and the second judge in the eval uses Codex. Nothing leaves your laptop except their questions to the model.

```sh
gh repo clone Collaboration95/lf-demo
cd lf-demo
npm install
npm run demo
```

That starts Langfuse on **http://localhost:3100**, replays the day, scores it and serves everything on **http://localhost:4300**. Sign in as `demo@example.com`; the password is `LANGFUSE_LOGIN_PASSWORD` in the `.env` it writes for you.

| Then try | What you get |
| --- | --- |
| `npm run watch -- 12:30` | The watcher's advice at 12:30, with a link to its evidence |
| `npm run hour-one` | Three real minutes of the day through the file below, and the bell |
| `npm run eval -- saved` | All six versions of the watcher, side by side in Langfuse Experiments. No model calls |
| `npm run eval` | The same experiment from scratch: about 950 model calls, and your own numbers |
| `npm run preflight` | Checks what the talk touches, before going on stage |
| `npm test` | Checks the numbers on this page against the data |
| `npm run down` | Stops Langfuse and keeps the data |

## Put Langfuse in first

None of this is about robots. Trace what your agent did, and what it had seen when it did it.

| Agent | What it did | What it saw |
| --- | --- | --- |
| Robot | a move | a photo |
| Coding agent | an edit | a test run |
| Browser agent | a click | the page |

[`hour-one/loop.mjs`](hour-one/loop.mjs) is the file I'd add in the first hour of the next project. Tell it when your agent **acts** and when it **looks**. It traces both in Langfuse, and rings when the agent has acted ten times without looking.

```js
const run = loop("my agent");
try {
  run.look("camera", { output: "a red block, left of the gripper" });
  run.act("move", { input: { x: 200 }, output: "completed" });
} finally { await run.end(); }
```

## More looks

The talk uses **Red Strip**, a comic. I kept [**six other looks ↗**](https://collaboration95.github.io/lf-demo/v2/) from along the way: a housing block, a heat map, a pop-up book, and three from the first version.

<details>
<summary><strong>What's in the repo</strong></summary>

| Path | What's there |
| --- | --- |
| [`v2/red-strip/`](v2/red-strip/) | The slides. Arrow keys to move, **F** for fullscreen, **L** for the Langfuse screen behind a slide. All the words are in [`copy.js`](v2/red-strip/copy.js) |
| [`cockpit/`](cockpit/) | The live screen: the arm, the trace and the bell, driven by Langfuse |
| [`src/`](src/) | Setup, replay, scoring, watcher, evals and the local server |
| [`hour-one/`](hour-one/) | The file to copy into your own project |
| [`data/`](data/) | The day as 2,842 cleaned events, 347 camera frames and every eval answer |
| [`v2/`](v2/) | The other looks |
| [`art/`](art/) | The pictures on this page and their sources |
| [`shared/`](shared/) | The robot arm model and the slice of data the screens draw from |
| [`langfuse/compose.yml`](langfuse/compose.yml) | Langfuse v4 for one laptop |
| [`test/`](test/) | Tests for the metric, the cleaned data and the numbers on this page |

</details>

---

Langfuse was not running at the hackathon. This is a replay of the day's real logs. My messages are paraphrased, apart from the one quoted at 13:17, and pictures with house keys, hands or faces in them are left out. Third-party parts are credited in [`shared/CREDITS.md`](shared/CREDITS.md).
