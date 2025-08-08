const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');
const player = document.getElementById('player');
const gameArea = document.getElementById('game-area');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');

let isJumping = false;
let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let gameSpeed = 8;
let backgroundPos = 0;
let gameInterval;
let isGameRunning = false;

// Show high score
highScoreElement.textContent = `High Score: ${highScore}`;

// Start the game
function updateHighScore() {
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
        highScoreElement.textContent = `High Score: ${highScore}`;
    }
}

function startGame() {
    startScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    endScreen.classList.add('hidden');
    score = 0;
    scoreElement.textContent = 'Score: 0';
    gameSpeed = 8;
    isGameRunning = true;
    createBarrierInterval();
    requestAnimationFrame(moveBackground);
}

// End the game
function endGame() {
    isGameRunning = false;
    clearInterval(gameInterval);
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    updateHighScore();
    gameScreen.classList.add('hidden');
    endScreen.classList.remove('hidden');
    finalScoreElement.textContent = score;
    
    // Remove all barriers
    const barriers = document.querySelectorAll('.barrier');
    barriers.forEach(barrier => barrier.remove());
}

// Set barrier creation interval
function createBarrierInterval() {
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    gameInterval = setInterval(createBarrier, 1500);
}

// Score system
function updateScore() {
    score++;
    scoreElement.textContent = `Score: ${score}`;
    if (score % 100 === 0) {
        gameSpeed += 0.5;
    }
}

// Jump function
function jump() {
    if (!isJumping) {
        isJumping = true;
        player.style.backgroundImage = "url('playerjump.png')";
        let position = 60;
        let jumpHeight = 200;
        let upInterval = setInterval(() => {
            if (position >= jumpHeight) {
                clearInterval(upInterval);
                let downInterval = setInterval(() => {
                    if (position <= 60) {
                        clearInterval(downInterval);
                        isJumping = false;
                        player.style.backgroundImage = "url('player.png')";
                    }
                    position -= 5;
                    player.style.bottom = position + 'px';
                }, 20);
            }
            position += 5;
            player.style.bottom = position + 'px';
        }, 20);
    }
}

// Create barrier
function createBarrier() {
    const barrier = document.createElement('div');
    barrier.classList.add('barrier');
    barrier.style.left = '100%';
    document.getElementById('game-area').appendChild(barrier);

    let barrierPosition = window.innerWidth;
    
    let moveInterval = setInterval(() => {
        if (barrierPosition < -30) {
            barrier.remove();
            clearInterval(moveInterval);
            updateScore();
        } else {
            barrierPosition -= gameSpeed;
            barrier.style.left = barrierPosition + 'px';
            
            // Collision detection
            const playerRect = player.getBoundingClientRect();
            const barrierRect = barrier.getBoundingClientRect();
            
            if (
                playerRect.left < barrierRect.right &&
                playerRect.right > barrierRect.left &&
                playerRect.top < barrierRect.bottom &&
                playerRect.bottom > barrierRect.top
            ) {
                endGame();
            }
        }
    }, 20);
}

// Background animation
let animationId = null;

function moveBackground() {
    if (isGameRunning) {
        backgroundPos -= gameSpeed;
        document.querySelector('.background').style.backgroundPosition = `${backgroundPos}px 0`;
        animationId = requestAnimationFrame(moveBackground);
    }
}

// Event Listeners for keyboard and touch
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && isGameRunning) {
        jump();
    }
});

// Touch support for mobile devices
document.addEventListener('touchstart', (e) => {
    if (isGameRunning) {
        e.preventDefault();
        jump();
    }
});

// Add touch controls for mobile devices
gameScreen.addEventListener('touchstart', (e) => {
    if (isGameRunning) {
        e.preventDefault();
        jump();
    }
});

startButton.addEventListener('click', startGame);
startButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startGame();
});

restartButton.addEventListener('click', startGame);
restartButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startGame();
});

// Background animation will start when the game starts
