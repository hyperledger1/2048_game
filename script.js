const GRID_SIZE = 4;
const START_TILES = 2;
const WIN_VALUE = 2048;
const STORAGE_KEY = "game2048BestScore";
const MOVE_ANIMATION_MS = 130;
const SWIPE_THRESHOLD = 32;
const BOOST_TILE_THRESHOLD = 32;

const boardElement = document.getElementById("board");
const gridElement = document.getElementById("grid");
const tileLayerElement = document.getElementById("tile-layer");
const scoreElement = document.getElementById("score-value");
const bestScoreElement = document.getElementById("best-score-value");
const restartButton = document.getElementById("restart-button");
const overlayElement = document.getElementById("overlay");
const overlayMessageElement = document.getElementById("overlay-message");
const overlayRestartButton = document.getElementById("overlay-restart-button");
const continueButton = document.getElementById("continue-button");

let board = [];
let tiles = [];
let score = 0;
let bestScore = 0;
let won = false;
let keepPlaying = false;
let gameOver = false;
let tileIdCounter = 0;
let isAnimating = false;
const tileElements = new Map();
let audioContext = null;

let touchStartX = 0;
let touchStartY = 0;

function initializeGame() {
  createGridCells();
  bestScore = loadBestScore();
  bestScoreElement.textContent = String(bestScore);
  attachEventListeners();
  resetGame();
}

function createGridCells() {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    const cell = document.createElement("div");
    cell.className = "grid-cell";
    fragment.appendChild(cell);
  }
  gridElement.appendChild(fragment);
}

function resetGame() {
  board = createEmptyBoard();
  tiles = [];
  tileIdCounter = 0;
  score = 0;
  won = false;
  keepPlaying = false;
  gameOver = false;
  isAnimating = false;

  clearTileElements();
  spawnRandomTile();
  spawnRandomTile();
  renderBoard();
}

function createEmptyBoard() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

function createTile(row, col, value, isNew = false) {
  return {
    id: tileIdCounter += 1,
    row,
    col,
    value,
    isNew,
    merged: false,
    justMerged: false,
    prevRow: row,
    prevCol: col
  };
}

function spawnRandomTile() {
  const emptyCells = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (!board[row][col]) {
        emptyCells.push({ row, col });
      }
    }
  }

  if (emptyCells.length === 0) {
    return false;
  }

  const chosenCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const value = Math.random() < 0.9 ? 2 : 4;
  const tile = createTile(chosenCell.row, chosenCell.col, value, true);
  board[chosenCell.row][chosenCell.col] = tile;
  tiles.push(tile);
  return true;
}

function mergeLine(lineTiles) {
  const mergedResult = [];
  let lineScore = 0;
  let mergedInLine = false;
  const createdValues = [];

  for (const tile of lineTiles) {
    const prevTile = mergedResult[mergedResult.length - 1];
    if (prevTile && prevTile.value === tile.value && !prevTile.merged) {
      prevTile.value *= 2;
      prevTile.merged = true;
      prevTile.justMerged = true;
      lineScore += prevTile.value;
      mergedInLine = true;
      createdValues.push(prevTile.value);
    } else {
      mergedResult.push(tile);
    }
  }

  return { mergedResult, lineScore, mergedInLine, createdValues };
}

function getLineCoordinates(direction, index) {
  const coords = [];
  for (let offset = 0; offset < GRID_SIZE; offset += 1) {
    if (direction === "left") {
      coords.push({ row: index, col: offset });
    } else if (direction === "right") {
      coords.push({ row: index, col: GRID_SIZE - 1 - offset });
    } else if (direction === "up") {
      coords.push({ row: offset, col: index });
    } else if (direction === "down") {
      coords.push({ row: GRID_SIZE - 1 - offset, col: index });
    }
  }
  return coords;
}

function moveTiles(direction) {
  if (isAnimating || gameOver || (won && !keepPlaying)) {
    return;
  }

  let boardChanged = false;
  let moveScoreGain = 0;
  const createdValues = [];
  const nextBoard = createEmptyBoard();

  for (const tile of tiles) {
    tile.prevRow = tile.row;
    tile.prevCol = tile.col;
    tile.isNew = false;
    tile.merged = false;
    tile.justMerged = false;
  }

  for (let i = 0; i < GRID_SIZE; i += 1) {
    const coords = getLineCoordinates(direction, i);
    const lineTiles = coords.map((coord) => board[coord.row][coord.col]).filter(Boolean);
    const lineResult = mergeLine(lineTiles);
    const { mergedResult, lineScore, mergedInLine } = lineResult;
    createdValues.push(...lineResult.createdValues);
    moveScoreGain += lineScore;

    for (let position = 0; position < mergedResult.length; position += 1) {
      const tile = mergedResult[position];
      const target = coords[position];
      if (tile.row !== target.row || tile.col !== target.col) {
        boardChanged = true;
      }
      tile.row = target.row;
      tile.col = target.col;
      nextBoard[target.row][target.col] = tile;
    }

    if (mergedInLine) {
      boardChanged = true;
    }
  }

  if (!boardChanged) {
    return;
  }

  board = nextBoard;
  tiles = board.flat().filter(Boolean);
  score += moveScoreGain;
  updateBestScore(score);
  playMergeSounds(createdValues);

  spawnRandomTile();
  checkWin();
  checkGameOver();

  renderBoard();
  isAnimating = true;
  window.setTimeout(() => {
    isAnimating = false;
    tiles.forEach((tile) => {
      tile.justMerged = false;
      tile.isNew = false;
      tile.merged = false;
    });
    renderBoard();
  }, MOVE_ANIMATION_MS);
}

function canMove() {
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const tile = board[row][col];
      if (!tile) {
        return true;
      }

      const right = col + 1 < GRID_SIZE ? board[row][col + 1] : null;
      const down = row + 1 < GRID_SIZE ? board[row + 1][col] : null;
      if ((right && right.value === tile.value) || (down && down.value === tile.value)) {
        return true;
      }
    }
  }
  return false;
}

function checkWin() {
  if (won) {
    return;
  }

  won = tiles.some((tile) => tile.value >= WIN_VALUE);
}

function checkGameOver() {
  gameOver = !canMove();
}

function getTileClass(value) {
  return value <= 2048 ? `tile-${value}` : "tile-super";
}

function renderBoard() {
  scoreElement.textContent = String(score);
  bestScoreElement.textContent = String(bestScore);

  const activeIds = new Set();

  for (const tile of tiles) {
    activeIds.add(tile.id);
    const element = getOrCreateTileElement(tile.id);
    element.textContent = String(tile.value);

    const classes = ["tile", getTileClass(tile.value)];
    if (tile.isNew) {
      classes.push("new");
    }
    if (tile.justMerged) {
      classes.push("merged");
    }
    element.className = classes.join(" ");

    element.style.left = `calc(${tile.col} * (var(--cell-size) + var(--gap)))`;
    element.style.top = `calc(${tile.row} * (var(--cell-size) + var(--gap)))`;
  }

  for (const [id, element] of tileElements.entries()) {
    if (!activeIds.has(id)) {
      element.remove();
      tileElements.delete(id);
    }
  }

  renderOverlay();
}

function getOrCreateTileElement(id) {
  if (tileElements.has(id)) {
    return tileElements.get(id);
  }

  const tileElement = document.createElement("div");
  tileElement.className = "tile";
  tileLayerElement.appendChild(tileElement);
  tileElements.set(id, tileElement);
  return tileElement;
}

function clearTileElements() {
  tileElements.forEach((element) => element.remove());
  tileElements.clear();
}

function renderOverlay() {
  if (gameOver) {
    overlayMessageElement.textContent = "Game over!";
    continueButton.classList.add("hidden");
    overlayElement.classList.remove("hidden");
    return;
  }

  if (won && !keepPlaying) {
    overlayMessageElement.textContent = "You win!";
    continueButton.classList.remove("hidden");
    overlayElement.classList.remove("hidden");
    return;
  }

  overlayElement.classList.add("hidden");
}

function handleKeyboardInput(event) {
  const directionMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  const direction = directionMap[event.key];
  if (!direction) {
    return;
  }

  event.preventDefault();
  if (event.repeat) {
    return;
  }

  moveTiles(direction);
}

function handleSwipeInput() {
  boardElement.addEventListener(
    "touchstart",
    (event) => {
      if (!event.touches || event.touches.length !== 1) {
        return;
      }
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  boardElement.addEventListener(
    "touchmove",
    (event) => {
      if (event.touches && event.touches.length === 1) {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  boardElement.addEventListener(
    "touchend",
    (event) => {
      if (!event.changedTouches || event.changedTouches.length !== 1) {
        return;
      }

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      if (Math.max(absX, absY) < SWIPE_THRESHOLD) {
        return;
      }

      if (absX > absY) {
        moveTiles(deltaX > 0 ? "right" : "left");
      } else {
        moveTiles(deltaY > 0 ? "down" : "up");
      }
    },
    { passive: true }
  );
}

function loadBestScore() {
  try {
    const value = Number(window.localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch (error) {
    return 0;
  }
}

function updateBestScore(nextScore) {
  if (nextScore <= bestScore) {
    return;
  }

  bestScore = nextScore;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(bestScore));
  } catch (error) {
    // Local storage may be unavailable in privacy contexts.
  }
}

function ensureAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {
      // Ignore resume failures until the next user interaction.
    });
  }

  return audioContext;
}

function playTone(frequency, durationSeconds, type, gainValue, startTimeOffset = 0) {
  const context = ensureAudioContext();
  if (!context) {
    return;
  }

  const oscillator = context.createOscillator();
  const gainNode = context.createGain();
  const startTime = context.currentTime + startTimeOffset;
  const endTime = startTime + durationSeconds;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gainNode.gain.setValueAtTime(0.0001, startTime);
  gainNode.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime);

  oscillator.connect(gainNode);
  gainNode.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(endTime);
}

function playBoostSound() {
  playTone(880, 0.12, "triangle", 0.055);
}

function playWinSound() {
  playTone(523.25, 0.16, "sine", 0.08, 0);
  playTone(659.25, 0.16, "sine", 0.08, 0.12);
  playTone(783.99, 0.22, "sine", 0.09, 0.24);
}

function playMergeSounds(newValues) {
  let shouldPlayBoost = false;
  let winCount = 0;

  for (const value of newValues) {
    if (value === WIN_VALUE) {
      winCount += 1;
    } else if (value > BOOST_TILE_THRESHOLD) {
      shouldPlayBoost = true;
    }
  }

  if (shouldPlayBoost) {
    playBoostSound();
  }

  for (let i = 0; i < winCount; i += 1) {
    // Stagger repeated 2048 events so individual win tones remain audible.
    window.setTimeout(playWinSound, i * 240);
  }
}

function attachEventListeners() {
  window.addEventListener("keydown", handleKeyboardInput, { passive: false });
  restartButton.addEventListener("click", resetGame);
  overlayRestartButton.addEventListener("click", resetGame);
  continueButton.addEventListener("click", () => {
    keepPlaying = true;
    renderOverlay();
  });
  handleSwipeInput();
}

initializeGame();
