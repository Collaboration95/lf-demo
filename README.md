<a href="https://github.com/Collaboration95/physical-ai-hack"><img src="art/hill-climb.gif" width="100%" alt="Stars swirl into a small robot arm, then into the words Hill Climb"></a>

# Between Looks: what my robot did while the AI wasn't looking

**AI Tinkerers Singapore · Builder Show & Tell with Langfuse · 19 January 2027**

I gave an AI a robot arm and some blocks. For two hours it wrote Python scripts and stacked nothing. Then I let it move the arm itself, one move at a time, and it built a tower of 11 blocks.

This repo replays that day into **a Langfuse running on your laptop**, finds one number that shows what went wrong, and tests whether anything could have told me sooner.

[**Slides ↗**](https://collaboration95.github.io/lf-demo/deck/) · [**Cockpit ↗**](https://collaboration95.github.io/lf-demo/cockpit/) · [**Twelve themes ↗**](https://collaboration95.github.io/lf-demo/themes/) · [**Five-minute plan**](docs/on-the-day.md)

The robot: [**Hill Climb ↗**](https://github.com/Collaboration95/physical-ai-hack), from the Hebbian physical AI hackathon · [**its slides ↗**](https://htmlpreview.github.io/?https://github.com/Collaboration95/physical-ai-hack/blob/main/docs/slides.html)

[![The cockpit replays 43 moves in about nine seconds: the arm moves, the bellows grows, the bell rings at ten](art/cockpit.gif)](https://collaboration95.github.io/lf-demo/cockpit/)

Each red fold is one robot move. Each eye is a new picture reaching the AI.

## What you'll see in five minutes

| | | |
| --- | --- | --- |
| ![The gripper closed on air](docs/slides/01.jpg)<br>A grasp the robot called `completed`. | ![Langfuse puts the day back together](docs/slides/02.jpg)<br>One real trace, opened live in Langfuse. | ![The script made 43 moves between looks](docs/slides/03.jpg)<br>What went wrong, as one number. |
| ![The model made 1 move between looks](docs/slides/04.jpg)<br>What changed, and what I can't claim. | ![A simple counter spotted the gap before I did](docs/slides/05.jpg)<br>A bell, a watcher, and an eval of the watcher. | ![I'd use Langfuse from hour one](docs/slides/06.jpg)<br>One file to take home. |

Most of it is live. Everything has a saved copy in case the live version fails.

## The one number

**Moves per look:** how many times the robot moves before the AI sees a new picture.

![43 folds between two eyes when a script flies the arm, and one fold between eyes when the model does](art/moves-per-look.png)

**43 when a script flew the arm.** It had just closed the gripper on air. Then came 43 more moves in the 93 seconds between two pictures, and the robot called every one of them `completed`. One script, `servo.py`, made 41 of them. The model restarted it twice without asking for a new picture.

**1 when the model flew it.** It looked, chose one move, and looked again. 122 moves later, 11 blocks were standing.

## What I tried

![The whole day, one mark for every move and every look](art/day.png)

| | What I tried | What happened |
| --- | --- | --- |
| **11:11** | GPT-6.3 Astra writes the control code | 25 Python files, 28 moves, 0 blocks |
| **12:08** | Opus 5.5 comes in and builds pick-up tools | 9 more files, 328 moves, 0 blocks stacked |
| **13:00** | Three AI models review the project | All three say: give up on stacking, knock over dominoes |
| **13:17** | I talk to a Hebbian engineer | I decide: "I'm fine if the model is the controller." |
| **13:32** | Back to Astra, but now it picks every move itself | 10 moves, and a block placed on the first grasp |
| **13:37** | GPT-6.1 Terra gets the same brief | It looked three times and never moved |
| **13:39** | Astra again: a bridge and two small towers | 1, 4 and 5 blocks |
| **14:41** | The last run | 122 moves, 11 blocks standing |

**What I got wrong.** I kept asking for a real pickup. I never asked who was choosing the moves.

**What I can't claim.** Between the bad runs and the good ones I also [recalibrated the arm](https://github.com/Collaboration95/physical-ai-hack/blob/main/docs/arm.md) (the elbow was 7.3 degrees out) and rewrote the brief. The coloured blocks came earlier: scripts made 105 moves with them and stacked nothing. Moves per look shows how long the model went without seeing anything. It doesn't prove that fixing it built the tower.

## One trace, up close

Each run is a session. Each message from me starts a trace. Every model call, script, robot move and picture is a step inside it. My code adds the scores.

![Langfuse sessions in day order: scripts score 5 and 43 moves per look with 0 blocks, the model's runs score 1 or 2 and end with 11 blocks](docs/langfuse/sessions-close.png)

Open the worst run and the score, `blind_streak`, sits on the exact move where the gap starts.

![A Langfuse trace, with blind_streak 43 pinned to the first of the 43 moves and "grasp check · holding nothing" just above it](docs/langfuse/gap-close.png)

**The clue I missed is a few lines above it.** At 12:26:41 the script's own check said the gripper was *holding nothing*, 99% sure. It said so in a terminal I wasn't reading. Five seconds later the model got its last picture. Then 43 moves went by without a new one.

## Could something have told me sooner?

**A counter could.** Add one for every move, go back to zero on every look, ring a bell at ten. It first rings at **12:18**. I worked it out at **13:17**. In the 241 moves the model flew, it never rings.

It would have missed the first hour. Astra's scripts made only 28 moves, never more than 5 in a row, and still picked up nothing.

But a bell can't say what to do next. So I tested a watcher: Claude Sonnet 5.6, no tools, reading the last 20 minutes and giving one next step. I asked it at 18 moments from the day, five times each, and changed only what it could see. A separate call grades each piece of advice without being told which version wrote it. At 12 of those moments a script was flying, and the right answer was *let the model choose each move*. That makes 60 chances.

![Right calls out of 60: chat 3, trace 6, all scores 7, scores with their meaning 20, one number with its meaning 28, meaning alone 34](art/eval.png)

**More data barely helped.** The full trace got 6. Every score I had got 7.

**Saying what to look for did.** I added three lines and it got 20. With the other scores removed, 28:

> Moves per look counts the robot moves between two pictures reaching the agent.<br>
> At 1, the agent sees the result of each move before the next one starts.<br>
> At 10, ten moves ran before it saw anything.

**Then I took the number away and kept the lines.** That did at least as well: 34.

**The watcher didn't get smarter.** Those lines are close to my own marking rule. Most of the gain is answers that used to say *try a real pickup* and now say *try one, and look after every move*. It still asked for another script almost as often: 11 times before, 9 after. It did what I told it to care about.

**At 12:30 every version missed it.** That's two minutes after the 43-move gap. All thirty answers fixed the newest bug, a script that carried on after the robot refused two of its moves. Good advice. None of them mentioned the 43 moves. I ran the whole eval twice and got the same thing both times.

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
- **It was often early.** 15 of the 28 right calls came before 12:18, at moments (11:20 to 12:10) when no gap was longer than 5. The hint made it ask for more looking whether or not there was a long gap yet.
- **False alarms**, out of 30 answers while the model was flying: chat 3, trace 2, all scores 3, scores with meaning 0, one number 2, meaning alone 3.
- **Two full runs.** The first got 2, 7, 6, 22, 37 and 42. I then fixed some model-call times in the data, ran it again and kept the new numbers, which are lower for the top three. Their order held. Both runs are in [`data/eval/`](data/eval/), but the evidence links in the first one no longer match.
- **Who grades.** 141 of the 540 answers just said "keep going", and code sorted those. The other 399 went to the judge.
- **Second judge.** The first judge is the same model as the watcher, in a separate call. It isn't told which version wrote what, but it reads the wording, and the wording can give a version away. So I gave the same 399 pieces of advice to GPT-6.2 Sol. On whether each one meant *let the model fly*, it agreed 377 times. It scored the last two versions level at 32.
- **One of my own labels was wrong.** At 14:28 I expected "keep going" and every version said "free the cable". A cable really was stuck, and my own message at 14:27 had said so. Reading the misses found it.
- **Times.** The 28 moves in the first hour have approximate times. That log didn't keep exact ones.
- **Costs** in the Langfuse screens are list prices worked out from tokens.

</details>

## How it works

![Day logs go into a local Langfuse, my code adds scores, a watcher reads the history and suggests one next step](art/how-it-works.png)

**Replay.** The logs came from five places: two agent transcripts, the robot's job list, the camera folder and a terminal. [`src/replay.mjs`](src/replay.mjs) puts 2,636 steps back in order in Langfuse, at the times they happened. It takes about four seconds.

**Score.** [`src/score.mjs`](src/score.mjs) reads the traces back out, counts moves per look, and writes it next to the evidence as a Langfuse score. No model involved.

**Watch and check.** [`src/watch.mjs`](src/watch.mjs) asks for one next step at any moment of the day. [`src/eval.mjs`](src/eval.mjs) runs every version as a Langfuse experiment and compares them.

## Run it yourself

Needs **Docker** and **Node.js 22+**. The watcher uses your Claude Code login, and the second judge in the eval uses Codex. Nothing leaves your laptop except their questions to the model.

```sh
gh repo clone Collaboration95/lf-demo
cd lf-demo
npm install
npm run demo
```

That starts Langfuse on **http://localhost:3100**, replays the day, scores it and serves the slides and cockpit on **http://localhost:4300**. Sign in as `demo@example.com`; the password is `LANGFUSE_LOGIN_PASSWORD` in the `.env` it writes for you.

| Then try | What you get |
| --- | --- |
| `npm run watch -- 12:30` | The watcher's advice at 12:30, with a link to its evidence |
| `npm run hour-one` | Three real minutes of the day through the file below, and the bell |
| `npm run eval -- saved` | My six versions of the watcher, side by side in Langfuse Experiments. No model calls |
| `npm run eval` | The same experiment from scratch: about 950 model calls, and your own numbers |
| `npm run preflight` | Checks what the talk touches, before going on stage |
| `npm test` | Checks the numbers on this page against the data |
| `npm run down` | Stops Langfuse and keeps the data |

## Take this one file with you

I'd add [`hour-one/loop.mjs`](hour-one/loop.mjs) in the first hour of the next hackathon. Tell it when your agent **acts** and when it **looks**. It traces both, and rings when the agent has acted ten times without looking.

```js
const run = loop("my agent");
try {
  run.look("camera", { output: "a red block, left of the gripper" });
  run.act("move", { input: { x: 200 }, output: "completed" });
} finally { await run.end(); }
```

It works without a robot. An edit is an act and a test run is a look. A click is an act and a page load is a look.

## Twelve themes

[![Between Looks](art/cover.png)](https://collaboration95.github.io/lf-demo/themes/)

The same five scenes, twelve ways. [**Open the gallery ↗**](https://collaboration95.github.io/lf-demo/themes/)

| | | |
| --- | --- | --- |
| [![Pocket Bellows](themes/stills/pocket-bellows-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#pocket-bellows/gap)<br>**Pocket Bellows**<br>Rubber, enamel and glass | [![Last Train](themes/stills/last-train-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#last-train/gap)<br>**Last Train**<br>A miniature Singapore viaduct at dusk | [![Echo Glass](themes/stills/echo-glass-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#echo-glass/gap)<br>**Echo Glass**<br>Stacked glass and light |
| [![Red Edition](themes/stills/red-edition-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#red-edition/gap)<br>**Red Edition**<br>Ink on a matchbox | [![Soft Jaws](themes/stills/soft-jaws-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#soft-jaws/gap)<br>**Soft Jaws**<br>Clay, one frame at a time | [![Night Scope](themes/stills/night-scope-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#night-scope/gap)<br>**Night Scope**<br>Phosphor on curved glass |
| [![Shuttle](themes/stills/shuttle-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#shuttle/gap)<br>**Shuttle**<br>Thread on green cloth | [![Thermal Bath](themes/stills/thermal-bath-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#thermal-bath/gap)<br>**Thermal Bath**<br>Heat | [![Cutaway](themes/stills/cutaway-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#cutaway/gap)<br>**Cutaway**<br>Cut paper |
| [![Deep Current](themes/stills/deep-current-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#deep-current/gap)<br>**Deep Current**<br>Water and light | [![Index Case](themes/stills/index-case-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#index-case/gap)<br>**Index Case**<br>Lacquer, brass and leather | [![Shutter Speed](themes/stills/shutter-speed-gap.webp)](https://collaboration95.github.io/lf-demo/themes/#shutter-speed/gap)<br>**Shutter Speed**<br>A long exposure |

The slides above are Pocket Bellows. Three more themes have the whole deck, ready to present:

| | | |
| --- | --- | --- |
| [![Last Train](docs/decks/last-train.webp)](https://collaboration95.github.io/lf-demo/themes/last-train/deck.html)<br>[**Last Train deck ↗**](https://collaboration95.github.io/lf-demo/themes/last-train/deck.html) | [![Echo Glass](docs/decks/echo-glass.webp)](https://collaboration95.github.io/lf-demo/themes/echo-glass/deck.html)<br>[**Echo Glass deck ↗**](https://collaboration95.github.io/lf-demo/themes/echo-glass/deck.html) | [![Red Edition](docs/decks/red-edition.webp)](https://collaboration95.github.io/lf-demo/themes/red-edition/deck.html)<br>[**Red Edition deck ↗**](https://collaboration95.github.io/lf-demo/themes/red-edition/deck.html) |

<details>
<summary><strong>Repository guide and presentation sources</strong></summary>

| Path | What's there |
| --- | --- |
| [`deck/`](deck/) | The slides. Arrow keys to move, **F** for fullscreen, **N** for notes |
| [`cockpit/`](cockpit/) | The live screen: the arm, the trace and the bellows, driven by Langfuse |
| [`docs/on-the-day.md`](docs/on-the-day.md) | The five minutes, line by line, and what to do when something breaks |
| [`src/`](src/) | Setup, replay, scoring, watcher, evals and the local server |
| [`hour-one/`](hour-one/) | The file to copy into your own project |
| [`data/`](data/) | The day as 2,842 cleaned events, 347 camera frames and every eval answer |
| [`themes/`](themes/) | Twelve themes and the gallery |
| [`art/`](art/) | The pictures on this page and their sources |
| [`shared/`](shared/) | The robot arm model and the slice of data the screens draw from |
| [`langfuse/compose.yml`](langfuse/compose.yml) | Langfuse v4 for one laptop |
| [`test/`](test/) | Tests for the metric, the cleaned data and the numbers on this page |

</details>

---

Langfuse was not running at the hackathon. This is a replay of the day's real logs. My messages are paraphrased, apart from the one quoted at 13:17, and pictures with house keys, hands or faces in them are left out. Third-party parts are credited in [`shared/CREDITS.md`](shared/CREDITS.md).
