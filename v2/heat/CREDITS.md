# Heat

The presenter can edit the ten entries in [copy.js](./copy.js). The deck imports the records it displays from the local data files below.

- The introductory trace is a diagram of nested spans. It illustrates time spent inside a request. There was no trace recorder at the hackathon.
- The terrain, thermal cross sections, circuit and lighting are original to Heat. The terrain uses the event sequence in `../../shared/story.json`. Height counts moves since a photo reached the model. The log projection expands busy parts of the day and interpolates between measured peaks. The full terrain is visible when the text is blanked and under the circuit and replay. The counter enlarges the first stretch to reach its threshold, including the next photo. The flash is visual.
- The 15 peaks under the closed gripper use the Singapore completion times in `closes.json`. From `../../data/day.jsonl`, select completed `opus-scripts` moves with purpose `close`, grip below 0.01 and an end time from 12:17:03 through 12:26:37. Horizontal distance is elapsed time. Each peak has the same height. The detail uses the angle where the two mesh tips touch.
- The file timeline uses the shortened messages and script creation times in `../lib/talk.json`. The glowing marks are messages. The height counts files by minute. This file also supplies the Docker details and agent examples.
- The circuit shows logical data flow across the installation boundary. The six paths into Experiments represent six input variants. The three result grids use individual watcher responses for the twelve moments before the decision, ordered by time across and attempt down.
- The shared SO-101 mesh in `../../shared/arm.js` was simplified and packed from TheRobotStudio’s SO-ARM100 via Hebbian Robotics’ RUA under Apache 2.0. See `../../shared/CREDITS.md`. Heat smooths the shell normals and adds a matte housing, cable, loose blocks and contact shadows. The December view and gripper detail are illustrations. The replay interpolates recorded joint and jaw positions.
- The real overhead images in `../../data/frames/` are five crops from the final run, each drawn from the top-left 396 × 297 source pixels, ending on the last photo, and the next photo after the long gap. The preceding photo has no published frame.
- The Langfuse icon is the unmodified official file from [Langfuse](https://langfuse.com/brand). This demo is independent of Langfuse.
- The QR is copied unchanged from `../red-strip/qr.svg`.
- Geist and Geist Mono by The Geist Project Authors are distributed under the SIL Open Font License 1.1. The variable fonts and their licence files are copied from `../../cockpit/`.
- The shared three.js r188 library and RoundedBoxGeometry are distributed under MIT. See `../lib/three/LICENSE`.
