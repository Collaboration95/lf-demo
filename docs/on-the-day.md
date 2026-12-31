# On the day

**Tuesday 19 January 2027 · AI Tinkerers Singapore · five minutes, then questions**

## At home, the day before

```sh
npm install
npm run demo
```

Leave Langfuse running. Sign in at http://localhost:3100 as `demo@example.com` with `LANGFUSE_LOGIN_PASSWORD` from `.env`. Close the Langfuse sidebar so the trace gets the whole screen. On the Experiments page, close the filter panel too, or the scores fall off the right edge.

If the Experiments page is empty, run `npm run eval -- saved`. It puts the saved answers back into Langfuse without calling a model, so every number still matches the slides.

Don't run plain `npm run eval` before the talk. It asks everything again, about 950 model calls, and changes the numbers in the notes but not in the pictures.

## In the room, ten minutes before

```sh
npm run show                  # in one terminal, and leave it
npm run preflight -- open     # in another
```

Preflight checks what the talk touches, then opens ten tabs in the order below. The last two are spares. Fix anything marked `FIX`. Then:

- Laptop on power, notifications off, screen mirrored, browser zoom at 125%.
- Slides in fullscreen: **F**. Your notes: **N** (they show on the big screen too, so use them only to rehearse).
- Phone hotspot ready. Only the live watcher needs the internet, and the talk doesn't depend on it.

## The five minutes

| Clock | On screen | Say |
| --- | --- | --- |
| 0:00 | Slide 1 | The robot called this grasp completed. Watch the gripper. It closed on air. |
| 0:08 | Slide 1 | I gave an AI a robot arm and some blocks. Then I spent two hours watching it write scripts. |
| 0:19 | Slide 2 | First GPT-6.3 Astra wrote Python. Then Claude Opus built tools. After two hours, no blocks stacked. |
| 0:30 | Slide 2 | I didn't have Langfuse there. I replayed the real logs locally afterwards. A run is a session. A message from me starts a trace. |
| 0:44 | Cockpit. Press **Replay the gap**. It runs for nine seconds | Each fold is one robot move. An eye means a new picture reached the model. Watch the arm. Then look at the time on that eye. |
| 1:00 | Press **Open in Langfuse**, or use the tab "The 43 moves" | So what did the model actually see? Here’s the trace. |
| 1:07 | Same trace. Point at `robot_says: completed` | The script sent a move. The robot says completed, and that's true. The motors did their job. |
| 1:18 | Tab "The clue". Point at `held: false` | But just before that, the script's own check said it was holding nothing. 99 percent sure. That was buried in a terminal. |
| 1:32 | Tab "The 43 moves". Point at `blind_streak: 43` | So I count the moves between pictures. I call it moves per look. My code writes it back to Langfuse as a score, on the exact move where the gap starts. |
| 1:49 | Slide 3 | 43. About 90 seconds from one picture to the next. The model wasn't flying the arm. Its script was. And the model restarted it twice without looking. |
| 2:02 | Slide 3 | I kept asking for a real pickup. Three AI models reviewed it and told me to give up on stacking. At 13:17, after talking to a Hebbian engineer, I said, “It shouldn't be running scripts. I'm fine if the model is the controller.” |
| 2:20 | Slide 4 | Astra wrote the first hour's scripts. Now it picks each move itself. In the final run, the longest gap was 1. |
| 2:33 | Tab "The tower" | 11 blocks standing. We also fixed a seven-point-three-degree elbow error and rewrote the brief. So I can't give the loop all the credit. |
| 2:48 | Slide 5 | Could I have spotted it sooner? I wrote a counter. Every move adds one. Every new picture resets it. At 10, ring a bell. |
| 3:01 | Slide 5 | I worked it out at 13:17. On replay the bell first rang at 12:18, nearly an hour earlier. In the 241 moves the model flew, it never rang once. |
| 3:15 | Tab "Experiments" | A bell can't tell me what to do. So I tested a watcher on 18 moments from that day. It reads the last twenty minutes and gives me one next step. A separate call marks it. |
| 3:32 | Tab "The watcher at 12:30". Point at `finding` | This is 12:30, just after that long gap. I asked it 30 times, six different ways. Every answer fixed the newest bug. None of them mentioned the 43 moves. |
| 3:47 | Tab "Right calls out of 60" | The right call was: let the model pick each move. Out of 60, the full trace got 6. Adding one number, and three plain lines saying what it means, got 28. |
| 4:02 | Same tab. Point at the bottom row | Then I took the number away and kept the words. 34. But those words are close to my own marking rule. It did what I told it to care about. |
| 4:18 | Same tab | One day, one robot, and I wrote all of that knowing the ending. The bell would also have missed the first hour, because the arm barely moved. |
| 4:32 | Slide 6. Then stop talking and leave the QR code up | Next hackathon, I'd trace two things from the start. What did the agent do? What did it see before it acted again? I'd put that in Langfuse in hour one. The file's in the repo. |

About 530 words, so there are 80 to 90 seconds spare for clicks and pauses. The Experiments tab counts all 18 moments, so its numbers differ from the ones you say. That's why 3:47 moves to the chart.

**Running late?** Skip 1:07 and the second half of 2:02. Never skip 2:33 or 4:18: they are what makes the rest believable.

**Time left over?** Open the tab "Spare: watcher at 12:20" and read its answer. It's one it got right.

## If something breaks

Give it two seconds, say "I'll use the saved one", and carry on at the same line.

| What broke | Do this |
| --- | --- |
| Langfuse won't load | Open the same screen in [`docs/langfuse/`](langfuse/): `gap`, `check`, `tower`, `experiments`, `watcher-1230`, `watcher-1220`. The chart for 3:47 is [`art/eval.png`](../art/eval.png) |
| Langfuse says "Access denied" | Sign out and in again. It happens after a reset |
| The Experiments page is empty | `npm run eval -- saved` |
| The cockpit is blank or slow | Go to slide 3. It makes the same point without 3D |
| The local server died | https://collaboration95.github.io/lf-demo/ has the slides and the cockpit, with saved data |
| No browser at all | [`docs/between-looks.pdf`](between-looks.pdf) |

## If they ask

**"Wasn't it just the calibration?"** It mattered. The elbow was 7.3 degrees out. I also rewrote the brief. The coloured blocks weren't it: scripts had them for 105 moves and stacked nothing. Moves per look shows how long the model went without seeing anything. It isn't the one reason the tower stood up.

**"Didn't the first hour score fine?"** Yes, and that's a miss. The worst gap was 5, because the arm made only 28 moves. The bell catches long blind runs. It doesn't catch a robot that hardly moves. I'd want a second counter for that: minutes since anything was picked up.

**"You told it 'no scripts'. Isn't a score of 1 just obedience?"** Partly. The new brief said look, make one move, look again. The score shows it stuck to that for 122 moves. Eleven blocks were standing at the end.

**"Isn't your hint just the answer?"** It's close. The three lines and my marking rule both talk about seeing each move before the next. So the watcher didn't get smarter. The trace alone wasn't enough, and telling it what to look for changed its advice.

**"Was the advice at 12:30 bad?"** No, it was sound. The script really did carry on after a refused move. But it was a fix inside the script, when the bigger problem was that a script was in charge.

**"Why ask a model at all if the counter works?"** The counter says something is off. It can't say what to do about it. The watcher can, some of the time.

**"Isn't this hindsight?"** Yes, and I say so. I wrote the counter, its limit and those three lines knowing the ending. What I can claim is that the evidence was already in the logs at 12:26.

**"Did you run Langfuse at the hackathon?"** No. I replayed the logs afterwards to see what I'd missed.

**"How do you grade the watcher?"** A separate call puts each piece of advice into one of eight buckets. It isn't told which version wrote it. That's the same model as the watcher, so I had GPT-6.2 Sol sort them all again. On whether the advice was "let the model fly", it agreed 377 times out of 399. It scored the last two versions level.

**"What does this look like without a robot?"** Pick your own act and look. An edit is an act, a test run is a look. A click is an act, a page load is a look. The file is [`hour-one/loop.mjs`](../hour-one/loop.mjs).

**"Would you put the bell in Langfuse itself?"** I count in my own code and write the score back. Langfuse has an Alerts page. I haven't set it up here.
