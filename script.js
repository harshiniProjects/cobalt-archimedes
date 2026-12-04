
const homeScreen = document.getElementById("homeScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const gameScreen = document.getElementById("gameScreen");

const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backBtn = document.getElementById("backBtn");
const homeBtn = document.getElementById("homeBtn");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Player vehicle settings
const player = {
    x: 400,
    y: 410,
    width: 100,
    height: 55,
    speed: 4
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

// Home screen
startBtn.addEventListener("click", function() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    player.x = 400;
    player.y = 410;

    gameRunning = true;

    if (animationId === null) {
        gameLoop();
    }
});

// Instructions screen
instructionsBtn.addEventListener("click", function() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.remove("hidden");
});

// Back button
backBtn.addEventListener("click", function() {
    instructionsScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

// Return home
homeBtn.addEventListener("click", function() {
    gameRunning = false;
    animationId = null;

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    gameScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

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

// Draw vehicle wheels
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

// Update vehicle position
function updatePlayer() {
    if (keys.ArrowUp) {
        player.y -= player.speed;
    }

    if (keys.ArrowDown) {
        player.y += player.speed;
    }

    if (keys.ArrowLeft) {
        player.x -= player.speed;
    }

    if (keys.ArrowRight) {
        player.x += player.speed;
    }

    // Keep vehicle inside mine boundaries
    player.x = Math.max(80, Math.min(720, player.x));
    player.y = Math.max(80, Math.min(410, player.y));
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
