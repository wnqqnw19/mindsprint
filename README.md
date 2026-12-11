# MindSprint v1.0.0

A local brain-training web app with mental arithmetic, digit recall, word recall and visual memory exercises.

## Getting started

Install Node.js 22 LTS or newer, then run:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

Production: `npm run build`, then `npm run preview`.

## Features
- Three difficulty levels and ten rounds per session.
- Four arithmetic operations and mixed practice.
- Timed memory prompts, answer feedback and score tracking.
- Per-mode accuracy and average response time, best streak, daily goal.
- Responsive layout and persistent light/dark preference.
- Browser localStorage persistence; no server or account required.

Progress is specific to the browser and origin. Clearing site data removes it. This version is a web app, not an installable PWA. Training improves practice-task performance; broader cognitive benefits are not guaranteed.

## v1.1.0 update
Copy the files in this update over the v1.0.0 project, retaining engine.ts, index.html and tsconfig.json. Run npm install and npm run dev. Speed math and reaction records are stored separately in ms-speed-records; the original dashboard counts original exercises only. Reaction measurements include device/browser latency. Switching tabs abandons the current speed/reaction session.

# MindSprint v1.2.0 update
Apply over v1.1.0. Copy package.json and src/ files into the existing project. Keep SpeedTraining.tsx, index.html and tsconfig.json. Run npm install, npm run dev, and npm run build.

New: reverse number recall, sequence recall, matching cards, optional adaptive difficulty for core training. Adaptive mode checks the last three attempts in the selected exercise: three correct raises one level; two or more incorrect lowers one level. Levels are bounded. Advanced games save separate personal records by difficulty; existing storage keys remain unchanged. Advanced records appear in their own pages, not aggregate dashboard statistics.
