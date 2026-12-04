
const homeScreen = document.getElementById("homeScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const gameScreen = document.getElementById("gameScreen");

const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backBtn = document.getElementById("backBtn");
const homeBtn = document.getElementById("homeBtn");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const waterCountDisplay = document.getElementById("waterCount");
const messageDisplay = document.getElementById("message");

// Vehicle settings
const player = {
    x: 400,
    y: 410,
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
let collectedWater = 0;

// Pump settings
const pump = {
    x: 570,
    y: 285,
    angle: -0.45,
    rotation: 0,
    rotationSpeed: 0.035
};

// Water parcels
const initialWaterParcels = [
    { x: 120, y: 400, radius: 9, phase: 0 },
    { x: 220, y: 390, radius: 9, phase: 1 },
    { x: 320, y: 420, radius: 9, phase: 2 },
    { x: 430, y: 390, radius: 9, phase: 3 },
    { x: 700, y: 410, radius: 9, phase: 4 }
];

let waterParcels = [];

function resetWater() {
    waterParcels = initialWaterParcels.map(parcel => ({
        ...parcel
    }));

    collectedWater = 0;
    waterCountDisplay.textContent = collectedWater;
    messageDisplay.textContent = "Explore the mine and collect water!";
}

// Keyboard events
document.addEventListener("keydown", function(event) {
    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = true;
    }
});

document.addEventListener("keyup", function(event) {
    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = false;
    }
});

function resetKeys() {
    Object.keys(keys).forEach(key => keys[key] = false);
}

// Start game
startBtn.addEventListener("click", function() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetPlayer();
    resetWater();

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

backBtn.addEventListener("click", function() {
    instructionsScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

// Home
homeBtn.addEventListener("click", function() {
    gameRunning = false;
    animationId = null;
    resetKeys();

    gameScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

// Reset player
function resetPlayer() {
    player.x = 400;
    player.y = 410;
    player.velocityX = 0;
    player.velocityY = 0;
}

// Draw mine environment
function drawMine() {
    ctx.clearRect(0, 0, 800, 500);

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

    // Crystals
    drawCrystal(100, 280);
    drawCrystal(700, 200);
    drawCrystal(350, 100);

    drawWaterTank();
    drawScrewPump();
}

// Rocks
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

// Crystals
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

// Water tank
function drawWaterTank() {
    ctx.fillStyle = "#263b49";
    ctx.fillRect(485, 350, 130, 75);

    ctx.fillStyle = "#087fa3";
    ctx.fillRect(490, 375, 120, 45);

    ctx.strokeStyle = "#9beaff";
    ctx.lineWidth = 3;
    ctx.strokeRect(485, 350, 130, 75);

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.fillText("WATER TANK", 505, 445);
}

// Screw pump
function drawScrewPump() {
    ctx.save();

    ctx.fillStyle = "#8b969e";
    ctx.fillRect(520, 235, 12, 120);
    ctx.fillRect(690, 175, 12, 130);

    ctx.translate(pump.x, pump.y);
    ctx.rotate(pump.angle);

    ctx.fillStyle = "#35434c";
    ctx.fillRect(-95, -28, 190, 56);

    ctx.strokeStyle = "#b4c2cc";
    ctx.lineWidth = 5;
    ctx.strokeRect(-95, -28, 190, 56);

    ctx.fillStyle = "#e1a84a";
    ctx.fillRect(-90, -5, 180, 10);

    ctx.strokeStyle = "#e6b75a";
    ctx.lineWidth = 7;

    for (let x = -80; x <= 80; x += 25) {
        ctx.beginPath();
        ctx.ellipse(x, 0, 15, 25, pump.rotation, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.fillStyle = "#c3d0d8";
    ctx.beginPath();
    ctx.arc(-95, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(95, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#ffe18a";
    ctx.font = "bold 14px Arial";
    ctx.fillText("ARCHIMEDES SCREW PUMP", 490, 145);
}

// Draw water parcels
function drawWaterParcels() {
    waterParcels.forEach(parcel => {
        const bob = Math.sin(Date.now() / 250 + parcel.phase) * 3;
        const y = parcel.y + bob;

        ctx.beginPath();
        ctx.arc(parcel.x, y, parcel.radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 217, 255, 0.15)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(parcel.x, y, parcel.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#00bfff";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(parcel.x - 3, y - 3, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#d8faff";
        ctx.fill();
    });
}

// Collect water parcels
function collectWater() {
    waterParcels = waterParcels.filter(parcel => {
        const dx = player.x - parcel.x;
        const dy = player.y - parcel.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 48) {
            collectedWater++;

            waterCountDisplay.textContent = collectedWater;
            messageDisplay.textContent = "Water parcel collected!";

            return false;
        }

        return true;
    });

    if (collectedWater === 5) {
        messageDisplay.textContent = "Amazing! All water parcels collected!";
    }
}

// Vehicle
function drawVehicle(x, y) {
    ctx.fillStyle = "#1688c9";
    ctx.fillRect(x - 50, y - 25, 100, 35);

    ctx.fillStyle = "#075b91";
    ctx.fillRect(x - 20, y - 50, 40, 30);

    ctx.fillStyle = "#9beaff";
    ctx.fillRect(x - 13, y - 44, 26, 18);

    ctx.fillStyle = "#ffe66d";
    ctx.fillRect(x + 42, y - 15, 10, 10);

    drawWheel(x - 30, y + 12);
    drawWheel(x + 30, y + 12);

    ctx.fillStyle = "white";
    ctx.font = "10px Arial";
    ctx.fillText("CA-01", x - 15, y - 5);
}

// Wheels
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

// Vehicle physics
function updatePlayer() {
    let directionX = 0;
    let directionY = 0;

    if (keys.ArrowLeft) directionX--;
    if (keys.ArrowRight) directionX++;
    if (keys.ArrowUp) directionY--;
    if (keys.ArrowDown) directionY++;

    if (directionX !== 0 && directionY !== 0) {
        directionX *= 0.707;
        directionY *= 0.707;
    }

    player.velocityX += directionX * player.acceleration;
    player.velocityY += directionY * player.acceleration;

    player.velocityX *= player.friction;
    player.velocityY *= player.friction;

    player.velocityX = Math.max(-player.maxSpeed,
        Math.min(player.maxSpeed, player.velocityX));

    player.velocityY = Math.max(-player.maxSpeed,
        Math.min(player.maxSpeed, player.velocityY));

    player.x += player.velocityX;
    player.y += player.velocityY;

    if (player.x < 80 || player.x > 720) {
        player.x = Math.max(80, Math.min(720, player.x));
        player.velocityX = 0;
    }

    if (player.y < 80 || player.y > 410) {
        player.y = Math.max(80, Math.min(410, player.y));
        player.velocityY = 0;
    }
}

// Pump animation
function updatePump() {
    pump.rotation += pump.rotationSpeed;

    if (pump.rotation >= Math.PI * 2) {
        pump.rotation = 0;
    }
}

// Main game loop
function gameLoop() {
    if (!gameRunning) {
        animationId = null;
        return;
    }

    updatePlayer();
    updatePump();
    collectWater();

    drawMine();
    drawWaterParcels();
    drawVehicle(player.x, player.y);

    animationId = requestAnimationFrame(gameLoop);
}
