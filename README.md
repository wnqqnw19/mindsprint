# MindSprint v1.0.0

A local brain-training web app with mental arithmetic, digit recall, word recall and visual memory exercises.

## Dashboard design

![MindSprint dashboard design showing the training modes, daily goals, and progress](docs/dashboard-design.png)

## Windows desktop app

Run the `MindSprint-Setup-1.0.0-x64.exe` installer, then open MindSprint from the Start menu. The desktop app works offline and keeps its progress in its own local profile. Existing progress in the web version stays in that browser.

To rebuild the Windows x64 installer from source, run `npm install` and `npm run build:windows` on Windows. The installer is written to `release/`.

## Getting started

Install Node.js 22 LTS or newer, then run:

```bash
npm install
npm run dev -- --host 127.0.0.1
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

Web progress is specific to the browser and origin. Clearing site data removes it. Training improves practice-task performance; broader cognitive benefits are not guaranteed.

