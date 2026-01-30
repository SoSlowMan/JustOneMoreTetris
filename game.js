// ===== CONSTANTS =====
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

// Tetromino shapes
const SHAPES = {
    'I': [[1, 1, 1, 1]],
    'O': [[1, 1], [1, 1]],
    'T': [[0, 1, 0], [1, 1, 1]],
    'S': [[0, 1, 1], [1, 1, 0]],
    'Z': [[1, 1, 0], [0, 1, 1]],
    'J': [[1, 0, 0], [1, 1, 1]],
    'L': [[0, 0, 1], [1, 1, 1]]
};

const COLORS = {
    'I': '#00f0f0',
    'O': '#f0f000',
    'T': '#a000f0',
    'S': '#00f000',
    'Z': '#f00000',
    'J': '#5090ff',
    'L': '#f0a000',
    'GHOST': 'rgba(255, 255, 255, 0.2)',
    'GRID': 'rgba(255, 255, 255, 0.1)'
};

// Scoring
const SCORE_SINGLE = 100;
const SCORE_DOUBLE = 300;
const SCORE_TRIPLE = 500;
const SCORE_TETRIS = 800;
const SCORE_TSPIN_MINI = 100;
const SCORE_TSPIN_SINGLE = 800;
const SCORE_TSPIN_DOUBLE = 1200;
const SCORE_TSPIN_TRIPLE = 1600;
const SCORE_SOFT_DROP = 1;
const SCORE_HARD_DROP = 2;

// Wall kick data (SRS - Super Rotation System)
const WALL_KICKS = {
    'JLSTZ': {
        '0->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
        '1->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
        '1->2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
        '2->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
        '2->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
        '3->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
        '3->0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
        '0->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]
    },
    'I': {
        '0->1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
        '1->0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
        '1->2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
        '2->1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
        '2->3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
        '3->2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
        '3->0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
        '0->3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]
    }
};

// ===== GAME STATE =====
const gameState = {
    field: [],
    currentPiece: null,
    currentX: 0,
    currentY: 0,
    currentRotation: 0,
    nextPiece: null,
    holdPiece: null,
    canHold: true,
    score: 0,
    lines: 0,
    combo: 0,
    level: 1,
    linesForNextLevel: 5,
    bag: [],
    gameOver: false,
    lastDropTime: 0,
    dropInterval: 1000,
    lastMoveWasRotation: false,
    tspinType: ''
};

// ===== DOM ELEMENTS =====
const menuScene = document.getElementById('menu-scene');
const gameScene = document.getElementById('game-scene');
const leaderboardScene = document.getElementById('leaderboard-scene');
const creditsScene = document.getElementById('credits-scene');

const startGameBtn = document.getElementById('start-game-btn');
const showLeaderboardBtn = document.getElementById('show-leaderboard-btn');
const showCreditsBtn = document.getElementById('show-credits-btn');
const backToMenuBtn = document.getElementById('back-to-menu-btn');
const backToMenuFromCreditsBtn = document.getElementById('back-to-menu-from-credits-btn');
const clearScoresBtn = document.getElementById('clear-scores-btn');
const saveScoreBtn = document.getElementById('save-score-btn');

const gameCanvas = document.getElementById('game-canvas');
const gameCtx = gameCanvas.getContext('2d');
const holdCanvas = document.getElementById('hold-canvas');
const holdCtx = holdCanvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');

const scoreValue = document.getElementById('score-value');
const linesValue = document.getElementById('lines-value');
const comboValue = document.getElementById('combo-value');
const levelValue = document.getElementById('level-value');
const tspinIndicator = document.getElementById('tspin-indicator');
const finalScore = document.getElementById('final-score');
const playerNameInput = document.getElementById('player-name');
const gameOverOverlay = document.getElementById('game-over-overlay');
// ===== ERROR NOTIFICATION =====
const errorNotification = document.getElementById('error-notification');
let errorTimeout = null;

// ===== TILE IMAGE =====
const tileImage = new Image();
tileImage.src = 'images/TILE.png';
let tileImageLoaded = false;
tileImage.onload = () => {
    tileImageLoaded = true;
    console.log('Tile image loaded successfully');
};
tileImage.onerror = () => {
    console.error('Failed to load tile image');
};

// ===== MUSIC SYSTEM =====
const menuMusic = document.getElementById('menu-music');
const gameMusic = document.getElementById('game-music');
const menuVolumeSlider = document.getElementById('menu-volume-slider');
const gameVolumeSlider = document.getElementById('game-volume-slider');
const leaderboardVolumeSlider = document.getElementById('leaderboard-volume-slider');
const creditsVolumeSlider = document.getElementById('credits-volume-slider');

let currentMusic = null;
let musicVolume = 0.5; // Default 50%
let musicInitialized = false;
let pendingMusic = null;

// ===== MUSIC FUNCTIONS =====
function playMusic(music) {
    if (currentMusic === music && !music.paused) {
        return; // Already playing this track
    }
    
    // Stop ALL music first to prevent overlap
    menuMusic.pause();
    menuMusic.currentTime = 0;
    gameMusic.pause();
    gameMusic.currentTime = 0;
    
    // Play new music
    music.volume = musicVolume;
    const playPromise = music.play();
    
    if (playPromise !== undefined) {
        playPromise.then(() => {
            musicInitialized = true;
            pendingMusic = null;
        }).catch(err => {
            console.log('Music autoplay prevented, waiting for user interaction:', err);
            pendingMusic = music;
        });
    }
    
    currentMusic = music;
}

// Initialize music on first user interaction
function initializeMusicOnInteraction() {
    if (!musicInitialized) {
        musicInitialized = true;
        if (pendingMusic) {
            pendingMusic.play().then(() => {
                console.log('Music started after user interaction');
            }).catch(err => {
                console.log('Music play failed:', err);
            });
        }
    }
}

// Add listeners for first interaction
document.addEventListener('click', initializeMusicOnInteraction, { once: true });
document.addEventListener('keydown', initializeMusicOnInteraction, { once: true });
document.addEventListener('touchstart', initializeMusicOnInteraction, { once: true });

function updateVolume(volume) {
    musicVolume = volume;
    if (currentMusic) {
        currentMusic.volume = musicVolume;
    }
    // Sync all sliders
    menuVolumeSlider.value = volume * 100;
    gameVolumeSlider.value = volume * 100;
    leaderboardVolumeSlider.value = volume * 100;
    creditsVolumeSlider.value = volume * 100;
}

// ===== EVENT LISTENERS =====
startGameBtn.addEventListener('click', () => {
    showScene('game');
    startGame();
});

showLeaderboardBtn.addEventListener('click', () => {
    showScene('leaderboard');
    displayLeaderboard();
});

showCreditsBtn.addEventListener('click', () => {
    showScene('credits');
});

backToMenuBtn.addEventListener('click', () => {
    showScene('menu');
});

backToMenuFromCreditsBtn.addEventListener('click', () => {
    showScene('menu');
});

clearScoresBtn.addEventListener('click', () => {
    clearAllScores();
});

saveScoreBtn.addEventListener('click', () => {
    const name = playerNameInput.value.trim() || 'Anonymous';
    saveScore(name, gameState.score);
    gameOverOverlay.classList.add('hidden');
    playerNameInput.value = '';
    showScene('menu');
});

// Volume slider event listeners
menuVolumeSlider.addEventListener('input', (e) => {
    updateVolume(e.target.value / 100);
});

gameVolumeSlider.addEventListener('input', (e) => {
    updateVolume(e.target.value / 100);
});

leaderboardVolumeSlider.addEventListener('input', (e) => {
    updateVolume(e.target.value / 100);
});

creditsVolumeSlider.addEventListener('input', (e) => {
    updateVolume(e.target.value / 100);
});

// ===== SCENE MANAGEMENT =====
function showScene(sceneName) {
    menuScene.classList.remove('active');
    gameScene.classList.remove('active');
    leaderboardScene.classList.remove('active');
    creditsScene.classList.remove('active');
    
    if (sceneName === 'menu') {
        menuScene.classList.add('active');
        playMusic(menuMusic);
    } else if (sceneName === 'game') {
        gameScene.classList.add('active');
        playMusic(gameMusic);
    } else if (sceneName === 'leaderboard') {
        leaderboardScene.classList.add('active');
        playMusic(menuMusic);
    } else if (sceneName === 'credits') {
        creditsScene.classList.add('active');
        playMusic(menuMusic);
    }
}

// ===== GAME INITIALIZATION =====
function startGame() {
    // Reset game state
    gameState.field = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
    gameState.score = 0;
    gameState.lines = 0;
    gameState.combo = 0;
    gameState.level = 1;
    gameState.linesForNextLevel = 5;
    gameState.dropInterval = 1000;
    gameState.bag = [];
    gameState.holdPiece = null;
    gameState.canHold = true;
    gameState.gameOver = false;
    gameState.lastDropTime = Date.now();
    gameState.tspinType = '';
    
    // Initialize pieces
    gameState.nextPiece = getNextPiece();
    spawnPiece();
    
    updateUI();
    drawHoldPiece();
    drawNextPiece();
    
    gameLoop();
}

// ===== 7-BAG RANDOM GENERATOR =====
function getNextPiece() {
    if (gameState.bag.length === 0) {
        gameState.bag = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
        // Shuffle bag
        for (let i = gameState.bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [gameState.bag[i], gameState.bag[j]] = [gameState.bag[j], gameState.bag[i]];
        }
    }
    return gameState.bag.pop();
}

// ===== PIECE SPAWNING =====
function spawnPiece() {
    gameState.currentPiece = gameState.nextPiece;
    gameState.nextPiece = getNextPiece();
    gameState.currentRotation = 0;
    gameState.currentX = Math.floor(COLS / 2) - 1;
    gameState.currentY = 0;
    gameState.canHold = true;
    gameState.lastMoveWasRotation = false;
    
    drawNextPiece();
    
    // Check if spawn position is valid
    if (!isValidMove(gameState.currentPiece, gameState.currentX, gameState.currentY)) {
        gameOver();
    }
}

// ===== COLLISION DETECTION =====
function isValidMove(pieceType, x, y, rotation = gameState.currentRotation) {
    const shape = getRotatedShape(pieceType, rotation);
    
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const newX = x + col;
                const newY = y + row;
                
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return false;
                }
                
                if (newY >= 0 && gameState.field[newY][newX]) {
                    return false;
                }
            }
        }
    }
    
    return true;
}

// ===== ROTATION =====
function getRotatedShape(pieceType, rotation) {
    let shape = SHAPES[pieceType];
    
    for (let i = 0; i < rotation % 4; i++) {
        shape = rotateMatrix(shape);
    }
    
    return shape;
}

function rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated = Array(cols).fill(null).map(() => Array(rows).fill(0));
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            rotated[col][rows - 1 - row] = matrix[row][col];
        }
    }
    
    return rotated;
}

function tryRotate(clockwise = true) {
    const newRotation = clockwise 
        ? (gameState.currentRotation + 1) % 4 
        : (gameState.currentRotation + 3) % 4;
    
    // Try basic rotation
    if (isValidMove(gameState.currentPiece, gameState.currentX, gameState.currentY, newRotation)) {
        gameState.currentRotation = newRotation;
        gameState.lastMoveWasRotation = true;
        return;
    }
    
    // Try wall kicks
    const kickData = gameState.currentPiece === 'I' ? WALL_KICKS['I'] : WALL_KICKS['JLSTZ'];
    const kickKey = `${gameState.currentRotation}->${newRotation}`;
    const kicks = kickData[kickKey] || [[0, 0]];
    
    for (const [dx, dy] of kicks) {
        if (isValidMove(gameState.currentPiece, gameState.currentX + dx, gameState.currentY + dy, newRotation)) {
            gameState.currentX += dx;
            gameState.currentY += dy;
            gameState.currentRotation = newRotation;
            gameState.lastMoveWasRotation = true;
            return;
        }
    }
}

// ===== MOVEMENT =====
function moveLeft() {
    if (isValidMove(gameState.currentPiece, gameState.currentX - 1, gameState.currentY)) {
        gameState.currentX--;
        gameState.lastMoveWasRotation = false;
    }
}

function moveRight() {
    if (isValidMove(gameState.currentPiece, gameState.currentX + 1, gameState.currentY)) {
        gameState.currentX++;
        gameState.lastMoveWasRotation = false;
    }
}

function moveDown() {
    if (isValidMove(gameState.currentPiece, gameState.currentX, gameState.currentY + 1)) {
        gameState.currentY++;
        gameState.score += SCORE_SOFT_DROP;
        gameState.lastMoveWasRotation = false;
        updateUI();
        return true;
    }
    return false;
}

function hardDrop() {
    let dropDistance = 0;
    while (isValidMove(gameState.currentPiece, gameState.currentX, gameState.currentY + 1)) {
        gameState.currentY++;
        dropDistance++;
    }
    gameState.score += dropDistance * SCORE_HARD_DROP;
    gameState.lastMoveWasRotation = false;
    updateUI();
    
    // Screen shake effect
    const gameFieldContainer = document.querySelector('.game-field-container');
    gameFieldContainer.classList.add('shake');
    setTimeout(() => {
        gameFieldContainer.classList.remove('shake');
    }, 300);
    
    lockPiece();
}

// ===== HOLD PIECE =====
function holdPiece() {
    if (!gameState.canHold) return;
    
    if (gameState.holdPiece === null) {
        gameState.holdPiece = gameState.currentPiece;
        spawnPiece();
    } else {
        const temp = gameState.holdPiece;
        gameState.holdPiece = gameState.currentPiece;
        gameState.currentPiece = temp;
        gameState.currentRotation = 0;
        gameState.currentX = Math.floor(COLS / 2) - 1;
        gameState.currentY = 0;
    }
    
    gameState.canHold = false;
    gameState.lastMoveWasRotation = false;
    drawHoldPiece();
}

// ===== LOAD PIECE =====
function loadPiece() {
    if (!gameState.holdPiece) return; // Nothing to load
    
    gameState.currentPiece = gameState.holdPiece;
    gameState.holdPiece = null;
    gameState.currentRotation = 0;
    gameState.currentX = Math.floor(COLS / 2) - 1;
    gameState.currentY = 0;
    gameState.canHold = true;
    gameState.lastMoveWasRotation = false;
    
    drawHoldPiece();
    
    // Check if load position is valid
    if (!isValidMove(gameState.currentPiece, gameState.currentX, gameState.currentY)) {
        gameOver();
    }
}

// ===== T-SPIN DETECTION =====
function detectTSpin() {
    if (gameState.currentPiece !== 'T' || !gameState.lastMoveWasRotation) {
        return null;
    }
    
    const shape = getRotatedShape('T', gameState.currentRotation);
    
    // Find center of T piece
    const centerX = gameState.currentX + 1;
    const centerY = gameState.currentY + 1;
    
    // Check 4 corners around center
    const corners = [
        [centerX - 1, centerY - 1],
        [centerX + 1, centerY - 1],
        [centerX - 1, centerY + 1],
        [centerX + 1, centerY + 1]
    ];
    
    let filledCorners = 0;
    let frontCorners = 0;
    
    // Determine front corners based on rotation
    const frontCornerIndices = [
        [0, 1], // rotation 0: top corners
        [1, 3], // rotation 1: right corners
        [2, 3], // rotation 2: bottom corners
        [0, 2]  // rotation 3: left corners
    ][gameState.currentRotation];
    
    corners.forEach(([x, y], index) => {
        const filled = x < 0 || x >= COLS || y < 0 || y >= ROWS || 
                      (y >= 0 && y < ROWS && gameState.field[y][x]);
        
        if (filled) {
            filledCorners++;
            if (frontCornerIndices.includes(index)) {
                frontCorners++;
            }
        }
    });
    
    // T-Spin requires at least 3 corners filled
    if (filledCorners >= 3) {
        // T-Spin Mini: only 1 front corner filled
        if (frontCorners === 1) {
            return 'mini';
        }
        // Regular T-Spin: 2 front corners filled
        if (frontCorners === 2) {
            return 'regular';
        }
    }
    
    return null;
}



// ===== PIECE LOCKING =====
function lockPiece() {
    const shape = getRotatedShape(gameState.currentPiece, gameState.currentRotation);
    
    // Lock piece into field
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const y = gameState.currentY + row;
                const x = gameState.currentX + col;
                if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
                    gameState.field[y][x] = gameState.currentPiece;
                }
            }
        }
    }
    
    // Detect T-Spin before clearing lines
    const tspinType = detectTSpin();
    
    // Clear lines and calculate score
    const linesCleared = clearLines();
    
    // Calculate score with T-Spin bonuses
    calculateScore(linesCleared, tspinType);
    
    // Spawn next piece
    spawnPiece();
}

// ===== LINE CLEARING =====
function clearLines() {
    let linesCleared = 0;
    
    for (let row = ROWS - 1; row >= 0; row--) {
        if (gameState.field[row].every(cell => cell !== 0)) {
            gameState.field.splice(row, 1);
            gameState.field.unshift(Array(COLS).fill(0));
            linesCleared++;
            row++; // Check same row again
        }
    }
    
    return linesCleared;
}

// ===== SCORING =====
function calculateScore(linesCleared, tspinType) {
    if (linesCleared === 0) {
        gameState.combo = 0;
        gameState.tspinType = '';
        return;
    }
    
    let points = 0;
    let description = '';
    
    // T-Spin scoring
    if (tspinType) {
        if (tspinType === 'mini') {
            points = SCORE_TSPIN_MINI;
            description = 'T-SPIN MINI';
        } else {
            if (linesCleared === 1) {
                points = SCORE_TSPIN_SINGLE;
                description = 'T-SPIN SINGLE';
            } else if (linesCleared === 2) {
                points = SCORE_TSPIN_DOUBLE;
                description = 'T-SPIN DOUBLE';
            } else if (linesCleared === 3) {
                points = SCORE_TSPIN_TRIPLE;
                description = 'T-SPIN TRIPLE';
            }
        }
    } else {
        // Regular line clear scoring
        if (linesCleared === 1) {
            points = SCORE_SINGLE;
            description = 'SINGLE';
        } else if (linesCleared === 2) {
            points = SCORE_DOUBLE;
            description = 'DOUBLE';
        } else if (linesCleared === 3) {
            points = SCORE_TRIPLE;
            description = 'TRIPLE';
        } else if (linesCleared === 4) {
            points = SCORE_TETRIS;
            description = 'TETRIS!';
        }
    }
    
    // Combo bonus
    gameState.combo++;
    if (gameState.combo > 1) {
        points += 50 * gameState.combo;
    }
    
    gameState.score += points;
    gameState.lines += linesCleared;
    gameState.tspinType = description;
    
    // Colorful flash effect based on lines cleared
    const gameFieldContainer = document.querySelector('.game-field-container');
    if (linesCleared >= 1 && linesCleared <= 4) {
        const flashClass = `flash-${linesCleared}`;
        gameFieldContainer.classList.add(flashClass);
        setTimeout(() => {
            gameFieldContainer.classList.remove(flashClass);
        }, linesCleared === 4 ? 3500 : linesCleared === 3 ? 3000 : linesCleared === 2 ? 2500 : 2000);
    }
    
    // Check for level up
    if (gameState.lines >= gameState.linesForNextLevel) {
        gameState.level++;
        gameState.linesForNextLevel += gameState.level * 5;
        
        // Increase speed: reduce drop interval
        // Formula: max(100ms, 1000ms - (level-1) * 50ms)
        gameState.dropInterval = Math.max(100, 1000 - (gameState.level - 1) * 50);
    }
    
    updateUI();
}

// ===== GHOST PIECE =====
function getGhostY() {
    let ghostY = gameState.currentY;
    while (isValidMove(gameState.currentPiece, gameState.currentX, ghostY + 1)) {
        ghostY++;
    }
    return ghostY;
}

// ===== RENDERING =====
function drawBlock(ctx, x, y, color, size = BLOCK_SIZE) {
    const posX = x * size;
    const posY = y * size;
    
    if (tileImageLoaded) {
        // Save context state
        ctx.save();
        
        // Draw the tile image
        ctx.drawImage(tileImage, posX, posY, size, size);
        
        // Apply color tinting
        if (color.startsWith('rgba')) {
            // Handle ghost piece with translucency
            const alphaMatch = color.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
            if (alphaMatch) {
                ctx.globalAlpha = parseFloat(alphaMatch[4]);
                ctx.fillStyle = `rgb(${alphaMatch[1]}, ${alphaMatch[2]}, ${alphaMatch[3]})`;
                ctx.globalCompositeOperation = 'multiply';
                ctx.fillRect(posX, posY, size, size);
            }
        } else {
            // Apply color tint using multiply blend mode
            ctx.globalCompositeOperation = 'multiply';
            ctx.fillStyle = color;
            ctx.fillRect(posX, posY, size, size);
        }
        
        // Restore context state
        ctx.restore();
    } else {
        // Fallback to solid color if image not loaded
        ctx.fillStyle = color;
        ctx.fillRect(posX, posY, size, size);
    }
    
    // Draw border stroke
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(posX, posY, size, size);
}

function drawField() {
    // Clear canvas
    gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    
    // Draw grid
    gameCtx.strokeStyle = COLORS.GRID;
    gameCtx.lineWidth = 0.5;
    for (let row = 0; row <= ROWS; row++) {
        gameCtx.beginPath();
        gameCtx.moveTo(0, row * BLOCK_SIZE);
        gameCtx.lineTo(COLS * BLOCK_SIZE, row * BLOCK_SIZE);
        gameCtx.stroke();
    }
    for (let col = 0; col <= COLS; col++) {
        gameCtx.beginPath();
        gameCtx.moveTo(col * BLOCK_SIZE, 0);
        gameCtx.lineTo(col * BLOCK_SIZE, ROWS * BLOCK_SIZE);
        gameCtx.stroke();
    }
    
    // Draw locked pieces
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (gameState.field[row][col]) {
                drawBlock(gameCtx, col, row, COLORS[gameState.field[row][col]]);
            }
        }
    }
    
    // Draw ghost piece
    if (gameState.currentPiece) {
        const ghostY = getGhostY();
        const shape = getRotatedShape(gameState.currentPiece, gameState.currentRotation);
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const x = gameState.currentX + col;
                    const y = ghostY + row;
                    if (y >= 0) {
                        drawBlock(gameCtx, x, y, COLORS.GHOST);
                    }
                }
            }
        }
    }
    
    // Draw current piece
    if (gameState.currentPiece) {
        const shape = getRotatedShape(gameState.currentPiece, gameState.currentRotation);
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const x = gameState.currentX + col;
                    const y = gameState.currentY + row;
                    if (y >= 0) {
                        drawBlock(gameCtx, x, y, COLORS[gameState.currentPiece]);
                    }
                }
            }
        }
    }
}

function drawPieceOnCanvas(ctx, pieceType, offsetX = 0, offsetY = 0) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    if (!pieceType) return;
    
    const shape = SHAPES[pieceType];
    const blockSize = 25;
    
    // Center the piece
    const startX = offsetX + (ctx.canvas.width - shape[0].length * blockSize) / 2;
    const startY = offsetY + (ctx.canvas.height - shape.length * blockSize) / 2;
    
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const posX = startX + col * blockSize;
                const posY = startY + row * blockSize;
                
                if (tileImageLoaded) {
                    // Save context state
                    ctx.save();
                    
                    // Draw the tile image
                    ctx.drawImage(tileImage, posX, posY, blockSize, blockSize);
                    
                    // Apply color tint using multiply blend mode
                    ctx.globalCompositeOperation = 'multiply';
                    ctx.fillStyle = COLORS[pieceType];
                    ctx.fillRect(posX, posY, blockSize, blockSize);
                    
                    // Restore context state
                    ctx.restore();
                } else {
                    // Fallback to solid color
                    ctx.fillStyle = COLORS[pieceType];
                    ctx.fillRect(posX, posY, blockSize, blockSize);
                }
                
                // Draw border stroke
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 1;
                ctx.strokeRect(posX, posY, blockSize, blockSize);
            }
        }
    }
}

function drawHoldPiece() {
    drawPieceOnCanvas(holdCtx, gameState.holdPiece);
}

function drawNextPiece() {
    drawPieceOnCanvas(nextCtx, gameState.nextPiece);
}

function updateUI() {
    scoreValue.textContent = gameState.score;
    linesValue.textContent = gameState.lines;
    comboValue.textContent = gameState.combo;
    levelValue.textContent = gameState.level;
    tspinIndicator.textContent = gameState.tspinType;
}

// ===== KEYBOARD CONTROLS =====
const keys = {};
let moveRepeatTimer = null;
const MOVE_REPEAT_DELAY = 150; // Initial delay before repeat starts (ms)
const MOVE_REPEAT_INTERVAL = 50; // Interval between repeated moves (ms)

document.addEventListener('keydown', (e) => {
    if (gameState.gameOver) return;
    
    if (!keys[e.key]) {
        keys[e.key] = true;
        
        switch(e.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                moveLeft();
                startMoveRepeat('left');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                moveRight();
                startMoveRepeat('right');
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                moveDown();
                startMoveRepeat('down');
                break;
            case ' ':
                e.preventDefault();
                hardDrop();
                break;
            case 'ArrowUp':
            case 'w':
            case 'W':
            case 'x':
            case 'X':
                tryRotate(true);
                break;
            case 'z':
            case 'Z':
                tryRotate(false);
                break;
            case 'c':
            case 'C':
                holdPiece();
                break;
            case 'v':
            case 'V':
                loadPiece();
                break;
            case 'Escape':
                showScene('menu');
                break;
        }
        
        drawField();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    stopMoveRepeat();
});

function startMoveRepeat(direction) {
    stopMoveRepeat(); // Clear any existing timer
    
    moveRepeatTimer = setTimeout(() => {
        const repeatInterval = setInterval(() => {
            if (!keys['ArrowLeft'] && !keys['a'] && !keys['A'] && 
                !keys['ArrowRight'] && !keys['d'] && !keys['D'] &&
                !keys['ArrowDown'] && !keys['s'] && !keys['S']) {
                clearInterval(repeatInterval);
                return;
            }
            
            if (direction === 'left' && (keys['ArrowLeft'] || keys['a'] || keys['A'])) {
                moveLeft();
                drawField();
            } else if (direction === 'right' && (keys['ArrowRight'] || keys['d'] || keys['D'])) {
                moveRight();
                drawField();
            } else if (direction === 'down' && (keys['ArrowDown'] || keys['s'] || keys['S'])) {
                moveDown();
                drawField();
            }
        }, MOVE_REPEAT_INTERVAL);
        
        // Store interval ID so we can clear it later
        moveRepeatTimer = repeatInterval;
    }, MOVE_REPEAT_DELAY);
}

function stopMoveRepeat() {
    if (moveRepeatTimer) {
        clearTimeout(moveRepeatTimer);
        clearInterval(moveRepeatTimer);
        moveRepeatTimer = null;
    }
}

// ===== GAME LOOP =====
function gameLoop() {
    if (gameState.gameOver) return;
    
    const now = Date.now();
    
    if (now - gameState.lastDropTime > gameState.dropInterval) {
        if (!moveDown()) {
            lockPiece();
        }
        gameState.lastDropTime = now;
    }
    
    drawField();
    requestAnimationFrame(gameLoop);
}

// ===== LOAD PIECE =====
function loadPiece() {
    if (!gameState.holdPiece) return; // Nothing to load
    
    gameState.currentPiece = gameState.holdPiece;
    gameState.holdPiece = null;
    gameState.currentRotation = 0;
    gameState.currentX = Math.floor(COLS / 2) - 1;
    gameState.currentY = 0;
    gameState.canHold = true;
    gameState.lastMoveWasRotation = false;
    
    drawHoldPiece();
    
    // Check if load position is valid
    if (!isValidMove(gameState.currentPiece, gameState.currentX, gameState.currentY)) {
        gameOver();
    }
}

// ===== GAME OVER =====
function gameOver() {
    gameState.gameOver = true;
    finalScore.textContent = gameState.score;
    gameOverOverlay.classList.remove('hidden');
    playerNameInput.focus();
}

// ===== LEADERBOARD =====
function saveScore(name, score) {
    try {
        let leaderboard = JSON.parse(localStorage.getItem('tetrisLeaderboard') || '[]');
        console.log('Current leaderboard:', leaderboard);
        
        leaderboard.push({ name, score, date: new Date().toISOString() });
        leaderboard.sort((a, b) => b.score - a.score);
        leaderboard = leaderboard.slice(0, 10);
        
        localStorage.setItem('tetrisLeaderboard', JSON.stringify(leaderboard));
        console.log('Saved leaderboard:', leaderboard);
    } catch (error) {
        console.error('Error saving score:', error);
        showError('Failed to save score. Please check your browser settings.');
    }
}

function displayLeaderboard() {
    try {
        const leaderboard = JSON.parse(localStorage.getItem('tetrisLeaderboard') || '[]');
        console.log('Displaying leaderboard:', leaderboard);
        
        const tbody = document.getElementById('leaderboard-body');
        if (!tbody) {
            showError('Error: table element not found');
            return;
        }
        
        tbody.innerHTML = '';
        
        if (leaderboard.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No entries</td></tr>';
            return;
        }
        
        leaderboard.forEach((entry, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error displaying leaderboard:', error);
        showError('Error loading leaderboard');
        const tbody = document.getElementById('leaderboard-body');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">Error loading data</td></tr>';
        }
    }
}

function clearAllScores() {
    try {
        localStorage.removeItem('tetrisLeaderboard');
        console.log('All scores cleared');
        displayLeaderboard();
    } catch (error) {
        console.error('Error clearing scores:', error);
        showError('Failed to clear scores');
    }
}

function showError(message) {
    errorNotification.textContent = message;
    errorNotification.classList.remove('hidden');
    
    // Clear existing timeout
    if (errorTimeout) {
        clearTimeout(errorTimeout);
    }
    
    // Auto-hide after 5 seconds
    errorTimeout = setTimeout(() => {
        errorNotification.classList.add('hidden');
    }, 5000);
}

// ===== INITIALIZE =====
// Set initial volume for all sliders
updateVolume(0.5);

// Start menu music
showScene('menu');