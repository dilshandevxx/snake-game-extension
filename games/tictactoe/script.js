const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const gameModeSelect = document.getElementById('gameMode');

const scoreXElt = document.getElementById('scoreX');
const scoreOElt = document.getElementById('scoreO');
const scoreDrawElt = document.getElementById('scoreDraw');
const playerONameElt = document.getElementById('playerOName');

let currentPlayer = 'X';
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let isPvC = false;

let scores = { X: 0, O: 0, Draw: 0 };

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
    
    // If PvC and game is still active and it's O's turn (CPU)
    if (isPvC && gameActive && currentPlayer === 'O') {
        setTimeout(makeCpuMove, 500); // Small delay for realism
    }
}

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    clickedCell.classList.add('taken');
    clickedCell.classList.add(currentPlayer.toLowerCase());
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerHTML = `Player ${currentPlayer} has won!`;
        scores[currentPlayer]++;
        updateScoreboard();
        gameActive = false;
        return;
    }

    let roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusDisplay.innerHTML = "Game ended in a draw!";
        scores.Draw++;
        updateScoreboard();
        gameActive = false;
        return;
    }

    handlePlayerChange();
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    if (isPvC && currentPlayer === 'O') {
        statusDisplay.innerHTML = `CPU is thinking...`;
    } else {
        statusDisplay.innerHTML = `Player ${currentPlayer}'s turn`;
    }
}

function makeCpuMove() {
    if (!gameActive) return;

    // Simple AI: 
    // 1. Try to win
    // 2. Block opponent win
    // 3. Take center
    // 4. Random available

    let moveIndex = findBestMove('O'); // Win
    if (moveIndex === -1) moveIndex = findBestMove('X'); // Block
    if (moveIndex === -1) {
        if (gameState[4] === "") moveIndex = 4; // Center
    }
    if (moveIndex === -1) {
        // Random
        let available = gameState.map((val, idx) => val === "" ? idx : null).filter(val => val !== null);
        if (available.length > 0) {
            moveIndex = available[Math.floor(Math.random() * available.length)];
        }
    }

    if (moveIndex !== -1) {
        const cell = document.querySelector(`.cell[data-index='${moveIndex}']`);
        handleCellPlayed(cell, moveIndex);
        handleResultValidation();
    }
}

function findBestMove(player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const values = [gameState[a], gameState[b], gameState[c]];
        const playerCount = values.filter(v => v === player).length;
        const emptyCount = values.filter(v => v === "").length;

        if (playerCount === 2 && emptyCount === 1) {
            if (gameState[a] === "") return a;
            if (gameState[b] === "") return b;
            if (gameState[c] === "") return c;
        }
    }
    return -1;
}

function updateScoreboard() {
    scoreXElt.textContent = scores.X;
    scoreOElt.textContent = scores.O;
    scoreDrawElt.textContent = scores.Draw;
}

function handleRestartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    statusDisplay.innerHTML = `Player X's turn`;
    cells.forEach(cell => {
        cell.innerHTML = "";
        cell.classList.remove('taken', 'x', 'o');
    });
}

function handleModeChange() {
    isPvC = gameModeSelect.value === 'pvc';
    playerONameElt.textContent = isPvC ? "CPU" : "Player O";
    scores = { X: 0, O: 0, Draw: 0 }; // Reset scores on mode change? Yes, makes sense.
    updateScoreboard();
    handleRestartGame();
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', handleRestartGame);
gameModeSelect.addEventListener('change', handleModeChange);

// Initialize
handleModeChange();
