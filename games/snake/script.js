const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let snake = [{x: 10, y: 10}];
let food = {x: 15, y: 15};
let dx = 0;
let dy = 0;
let nextDx = 0; // Buffer for next move to prevent reverse instantly
let nextDy = 0;
let gameInterval;
let isGameRunning = false;
let isPaused = false;

highScoreElement.textContent = highScore;

// Audio Context
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (type === 'eat') {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'die') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    }
}

function drawGame() {
    if (!isGameRunning || isPaused) return;

    changeSnakePosition();
    let result = isGameOver();
    if (result) {
        return;
    }

    clearScreen();
    checkFoodCollision();
    drawFood();
    drawSnake();
}

function clearScreen() {
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    ctx.fillStyle = '#4ade80';
    for (let i = 0; i < snake.length; i++) {
        if (i === 0) ctx.fillStyle = '#22c55e';
        else ctx.fillStyle = '#4ade80';
        
        ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 2, gridSize - 2);
    }
}

function drawFood() {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

function changeSnakePosition() {
    dx = nextDx;
    dy = nextDy;

    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        playSound('eat');
        generateFood();
    } else {
        snake.pop();
    }
}

function generateFood() {
    food.x = Math.floor(Math.random() * tileCount);
    food.y = Math.floor(Math.random() * tileCount);
    for (let part of snake) {
        if (part.x === food.x && part.y === food.y) {
            generateFood();
        }
    }
}

function isGameOver() {
    let gameOver = false;

    if (dx === 0 && dy === 0) return false; 

    if (snake[0].x < 0 || snake[0].x >= tileCount || snake[0].y < 0 || snake[0].y >= tileCount) {
        gameOver = true;
    }

    for (let i = 1; i < snake.length; i++) {
        if (snake[0].x === snake[i].x && snake[0].y === snake[i].y) {
            gameOver = true;
        }
    }

    if (gameOver) {
        playSound('die');
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '30px "Press Start 2P"';
        ctx.textAlign = "center";
        
        ctx.fillText("Game Over!", canvas.width / 2, canvas.height / 2);
        
        ctx.font = '15px "Press Start 2P"';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 40);

        isGameRunning = false;
        clearInterval(gameInterval);
    }
    return gameOver;
}

document.addEventListener('keydown', keyDownEvent);

function keyDownEvent(event) {
    if (event.code === 'KeyP') {
        togglePause();
        return;
    }

    if(!isGameRunning && (event.keyCode >= 37 && event.keyCode <= 40)) {
        startGame();
    }
    
    const left = 37;
    const right = 39;
    const up = 38;
    const down = 40;

    const key = event.keyCode;

    // Changes affect 'next' direction to prevent 180 turn in single frame
    if (key === left && dx !== 1) {
        nextDx = -1;
        nextDy = 0;
    } else if (key === right && dx !== -1) {
        nextDx = 1;
        nextDy = 0;
    } else if (key === up && dy !== 1) {
        nextDx = 0;
        nextDy = -1;
    } else if (key === down && dy !== -1) {
        nextDx = 0;
        nextDy = 1;
    }
}

function startGame() {
    if (isGameRunning) return;
    isGameRunning = true;
    isPaused = false;
    pauseBtn.textContent = "Pause";
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(drawGame, 100);
}

function togglePause() {
    if (!isGameRunning) return;
    
    isPaused = !isPaused;
    if (isPaused) {
        pauseBtn.textContent = "Resume";
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '20px "Press Start 2P"';
        ctx.textAlign = "center";
        ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
    } else {
        pauseBtn.textContent = "Pause";
    }
}

function resetGame() {
    snake = [{x: 10, y: 10}];
    food = {x: 15, y: 15};
    dx = 0;
    dy = 0;
    nextDx = 0;
    nextDy = 0;
    score = 0;
    scoreElement.textContent = score;
    isGameRunning = false;
    isPaused = false;
    pauseBtn.textContent = "Pause";
    clearInterval(gameInterval);
    clearScreen();
    drawSnake();
    drawFood();
    
    ctx.fillStyle = 'white';
    ctx.textAlign = "center";
    ctx.font = '15px "Press Start 2P"';
    ctx.fillText("Press Arrow Key", canvas.width / 2, canvas.height / 2);
}

restartBtn.addEventListener('click', resetGame);
pauseBtn.addEventListener('click', togglePause);

// Initial draw
resetGame();
