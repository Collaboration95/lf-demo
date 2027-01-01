# Heat

- The terrain, lighting, circuit and thermal print shaders were created for this deck. Heights and counts come from the local replay in `../../shared/story.json`. Time runs in event order. Horizontal spacing is expanded around busy stretches of the day. The staircase magnifies a short sequence in the Opus run, with heat scaled to that sequence.
- The robot is loaded through `../../shared/arm.js`. The shared SO-101 mesh was simplified and packed from TheRobotStudio's SO-ARM100 via Hebbian Robotics' RUA, under Apache 2.0. The project modelled the gripper, fingers and camera bracket. See `../../shared/CREDITS.md`. This deck smooths the shell normals and adds a small matte camera housing and cable to the wrist. The opening illustrates an empty grip. The replay uses the recorded joints and jaw, with interpolation between poses.
- The two overhead photos are from the hackathon robot. Their paths in `../../data/frames/` come from the story. The earlier picture at the start of the replay is unpublished.
- The Langfuse icon is an unmodified official file from [Langfuse](https://langfuse.com/brand). This independent demo is unaffiliated with Langfuse.
- The project QR is copied unchanged from `../../deck/qr.svg`.
- Geist and Geist Mono by The Geist Project Authors are distributed under the SIL Open Font License 1.1. The variable fonts and their licence files are copied from `../../cockpit/`.
- The shared three.js r188 library is distributed under MIT. See `../lib/three/LICENSE`.
