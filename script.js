
const homeScreen = document.getElementById("homeScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const gameScreen = document.getElementById("gameScreen");

const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backBtn = document.getElementById("backBtn");
const homeBtn = document.getElementById("homeBtn");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Vehicle physics settings
const player = {
    x: 400,
    y: 410,
    width: 100,
    height: 55,

    velocityX: 0,
    velocityY: 0,

    acceleration: 0.18,
    friction: 0.94,
    maxSpeed: 3.5
};

// Keyboard controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

let gameRunning = false;
let animationId = null;

// Keyboard key press
document.addEventListener("keydown", function(event) {
    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = true;
    }
});

// Keyboard key release
document.addEventListener("keyup", function(event) {
    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = false;
    }
});

// Reset keyboard controls
function resetKeys() {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
}

// Start game
startBtn.addEventListener("click", function() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetPlayer();

    gameRunning = true;

    if (animationId === null) {
        gameLoop();
    }
});

// Instructions
instructionsBtn.addEventListener("click", function() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.remove("hidden");
});

// Back button
backBtn.addEventListener("click", function() {
    instructionsScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

// Home button
homeBtn.addEventListener("click", function() {
    gameRunning = false;
    animationId = null;

    resetKeys();

    gameScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

// Reset vehicle position and speed
function resetPlayer() {
    player.x = 400;
    player.y = 410;

    player.velocityX = 0;
    player.velocityY = 0;
}

// Draw mine environment
function drawMine() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = "#18232d";
    ctx.fillRect(0, 0, 800, 500);

    // Grid
    ctx.strokeStyle = "#263b49";
    ctx.lineWidth = 1;

    for (let x = 0; x <= 800; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 500);
        ctx.stroke();
    }

    for (let y = 0; y <= 500; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(800, y);
        ctx.stroke();
    }

    // Mine walls
    ctx.fillStyle = "#35434c";
    ctx.fillRect(0, 0, 800, 25);
    ctx.fillRect(0, 475, 800, 25);
    ctx.fillRect(0, 0, 25, 500);
    ctx.fillRect(775, 0, 25, 500);

    // Ground
    ctx.fillStyle = "#574b3e";
    ctx.fillRect(25, 455, 750, 20);

    // Rocks
    drawRock(150, 350, 45);
    drawRock(650, 300, 55);
    drawRock(250, 150, 35);
    drawRock(550, 120, 40);

    // Cobalt crystals
    drawCrystal(100, 280);
    drawCrystal(700, 200);
    drawCrystal(350, 100);
}

// Draw rocks
function drawRock(x, y, size) {
    ctx.fillStyle = "#687780";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size, y - 20);
    ctx.lineTo(x + size + 15, y + 10);
    ctx.lineTo(x + size / 2, y + 30);
    ctx.closePath();
    ctx.fill();
}

// Draw cobalt crystals
function drawCrystal(x, y) {
    ctx.fillStyle = "#00d9ff";
    ctx.beginPath();
    ctx.moveTo(x, y - 25);
    ctx.lineTo(x + 15, y);
    ctx.lineTo(x, y + 25);
    ctx.lineTo(x - 15, y);
    ctx.closePath();
    ctx.fill();
}

// Draw vehicle
function drawVehicle(x, y) {
    // Vehicle body
    ctx.fillStyle = "#1688c9";
    ctx.fillRect(x - 50, y - 25, 100, 35);

    // Cabin
    ctx.fillStyle = "#075b91";
    ctx.fillRect(x - 20, y - 50, 40, 30);

    // Window
    ctx.fillStyle = "#9beaff";
    ctx.fillRect(x - 13, y - 44, 26, 18);

    // Headlight
    ctx.fillStyle = "#ffe66d";
    ctx.fillRect(x + 42, y - 15, 10, 10);

    // Wheels
    drawWheel(x - 30, y + 12);
    drawWheel(x + 30, y + 12);

    // Vehicle label
    ctx.fillStyle = "white";
    ctx.font = "10px Arial";
    ctx.fillText("CA-01", x - 15, y - 5);
}

// Draw wheels
function drawWheel(x, y) {
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#aab5bc";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
}

// Update vehicle physics
function updatePlayer() {
    // Calculate movement direction
    let directionX = 0;
    let directionY = 0;

    if (keys.ArrowLeft) directionX -= 1;
    if (keys.ArrowRight) directionX += 1;
    if (keys.ArrowUp) directionY -= 1;
    if (keys.ArrowDown) directionY += 1;

    // Normalize diagonal movement
    if (directionX !== 0 && directionY !== 0) {
        directionX *= 0.707;
        directionY *= 0.707;
    }

    // Apply acceleration
    player.velocityX += directionX * player.acceleration;
    player.velocityY += directionY * player.acceleration;

    // Apply friction when slowing down
    player.velocityX *= player.friction;
    player.velocityY *= player.friction;

    // Limit maximum speed
    player.velocityX = Math.max(
        -player.maxSpeed,
        Math.min(player.maxSpeed, player.velocityX)
    );

    player.velocityY = Math.max(
        -player.maxSpeed,
        Math.min(player.maxSpeed, player.velocityY)
    );

    // Update position using velocity
    player.x += player.velocityX;
    player.y += player.velocityY;

    // Mine boundary limits
    const minX = 80;
    const maxX = 720;
    const minY = 80;
    const maxY = 410;

    if (player.x < minX) {
        player.x = minX;
        player.velocityX = 0;
    }

    if (player.x > maxX) {
        player.x = maxX;
        player.velocityX = 0;
    }

    if (player.y < minY) {
        player.y = minY;
        player.velocityY = 0;
    }

    if (player.y > maxY) {
        player.y = maxY;
        player.velocityY = 0;
    }
}

// Main game loop
function gameLoop() {
    if (!gameRunning) {
        animationId = null;
        return;
    }

    updatePlayer();
    drawMine();
    drawVehicle(player.x, player.y);

    animationId = requestAnimationFrame(gameLoop);
}
