# 2048 Game (Vanilla HTML/CSS/JS)

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)](https://2048-game-five-inky.vercel.app/)

A polished, responsive, single-player 2048 clone built from scratch using plain HTML, CSS, and JavaScript.

This project is designed to be portfolio-friendly and production-quality while staying lightweight and framework-free.

## Live Demo

Play it here: [https://2048-game-five-inky.vercel.app/](https://2048-game-five-inky.vercel.app/)

## Features

- Faithful **4x4 2048 gameplay** with correct movement and merge rules
- **Keyboard controls** (Arrow keys) on desktop
- **Swipe controls** on touch devices (mobile/tablet)
- Smooth **tile movement, spawn pop-in, and merge animations**
- **Score tracking** and **best score persistence** using `localStorage`
- Accurate **win detection** (when tile 2048 appears)
- Accurate **game-over detection** (no legal moves remain)
- **Continue after win** support (`Keep Going`)
- Clean, responsive UI inspired by the classic 2048 style

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)

No external libraries or frameworks are used.

## Project Structure

```text
.
├── index.html   # App structure and UI layout
├── style.css    # Visual design, responsive layout, animations
└── script.js    # Game state, movement logic, rendering, input handling
```

## Gameplay Rules Implemented

- Tiles slide fully in the chosen direction until blocked.
- Equal-value tiles merge once per move.
- Merge order follows official 2048 line processing behavior.
- A new tile spawns only after a **valid board change**.
- New tiles are `2` most of the time and `4` occasionally.
- Score increases by the value of merged tiles.
- Win triggers immediately when a `2048` tile appears.
- Game over triggers only when no legal moves remain.

## How to Run Locally

1. Clone or download this repository.
2. Open `index.html` in any modern browser.

That’s it — no build tools or installation required.

## Controls

- **Desktop:** Arrow keys
- **Mobile/Tablet:** Swipe in any direction
- **New Game:** Click the `New Game` button

## Accessibility & UX Notes

- Buttons are keyboard accessible.
- Game messages are surfaced through live regions.
- Touch interactions disable scroll inside the board for cleaner swipes.

## Why this project is resume-worthy

- Demonstrates strong fundamentals in front-end engineering without frameworks.
- Implements non-trivial game state transitions and edge-case-safe logic.
- Shows attention to UX polish (responsive design, animations, interaction quality).
- Uses maintainable architecture with clear function separation and readable code.

## Future Enhancements

- Add undo functionality
- Add dark mode theme
- Add move counter and timer
- Add persistent in-progress game save/load
- Add simple automated tests for merge/move behavior
