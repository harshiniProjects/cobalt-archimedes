
const homeScreen = document.getElementById("homeScreen");
const instructionsScreen = document.getElementById("instructionsScreen");
const gameScreen = document.getElementById("gameScreen");

const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backBtn = document.getElementById("backBtn");
const homeBtn = document.getElementById("homeBtn");

const waterCountDisplay = document.getElementById("waterCount");
const cisternCountDisplay = document.getElementById("cisternCount");
const messageDisplay = document.getElementById("message");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameRunning = false;
let animationId = null;

let collectedWater = 0;
let transferredWater = 0;

const maxWater = 5;

const player = {
    x: 150,
    y: 400,
    width: 100,
    height: 55,
    velocityX: 0,
    velocityY: 0,
    acceleration: 0.18,
    friction: 0.94,
    maxSpeed: 3.5
};

const pump = {
    x: 570,
    y: 285,
    rotation: 0,
    rotationSpeed: 0.035
};

const initialWaterParcels = [
    { x: 120, y: 400, radius: 9, phase: 0 },
    { x: 220, y: 390, radius: 9, phase: 1 },
    { x: 320, y: 420, radius: 9, phase: 2 },
    { x: 430, y: 390, radius: 9, phase: 3 },
    { x: 700, y: 410, radius: 9, phase: 4 }
];

let waterParcels = [];

function updateWaterDisplay() {
    waterCountDisplay.textContent = collectedWater;
    cisternCountDisplay.textContent = transferredWater;
}

function resetPlayer() {
    player.x = 150;
    player.y = 400;
    player.velocityX = 0;
    player.velocityY = 0;
}

function resetWater() {
    waterParcels = initialWaterParcels.map(parcel => ({
        ...parcel
    }));

    collectedWater = 0;
    transferredWater = 0;

    updateWaterDisplay();
}

function startGame() {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetPlayer();
    resetWater();

    pump.rotation = 0;

    messageDisplay.textContent = "Collect water parcels!";

    gameRunning = true;
    gameLoop();
}

function goHome() {
    gameRunning = false;

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    gameScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
}

startBtn.addEventListener("click", startGame);

instructionsBtn.addEventListener("click", () => {
    homeScreen.classList.add("hidden");
    instructionsScreen.classList.remove("hidden");
});

backBtn.addEventListener("click", () => {
    instructionsScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

homeBtn.addEventListener("click", goHome);

// Keyboard controls
const keys = {};

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;

    if (key === "e" && !event.repeat && gameRunning) {
        transferWater();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// Player movement
function updatePlayer() {
    if (keys["arrowup"]) {
        player.velocityY -= player.acceleration;
    }

    if (keys["arrowdown"]) {
        player.velocityY += player.acceleration;
    }

    if (keys["arrowleft"]) {
        player.velocityX -= player.acceleration;
    }

    if (keys["arrowright"]) {
        player.velocityX += player.acceleration;
    }

    const speed = Math.hypot(player.velocityX, player.velocityY);

    if (speed > player.maxSpeed) {
        player.velocityX = (player.velocityX / speed) * player.maxSpeed;
        player.velocityY = (player.velocityY / speed) * player.maxSpeed;
    }

    player.velocityX *= player.friction;
    player.velocityY *= player.friction;

    player.x += player.velocityX;
    player.y += player.velocityY;

    player.x = Math.max(65, Math.min(735, player.x));
    player.y = Math.max(90, Math.min(445, player.y));
}

// Collect water parcels
function collectWater() {
    waterParcels = waterParcels.filter(parcel => {
        const dx = player.x - parcel.x;
        const dy = player.y - parcel.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 48) {
            collectedWater++;
            updateWaterDisplay();

            messageDisplay.textContent =
                "Water parcel collected! " + collectedWater + "/5";

            if (collectedWater === maxWater) {
                messageDisplay.textContent =
                    "All water collected! Go to the pump and press E.";
            }

            return false;
        }

        return true;
    });
}

// Phase 12: Transfer water to upper cistern
function transferWater() {
    const distance = Math.hypot(
        player.x - pump.x,
        player.y - pump.y
    );

    if (distance > 150) {
        messageDisplay.textContent =
            "Move closer to the pump and press E.";
        return;
    }

    if (collectedWater <= 0) {
        messageDisplay.textContent =
            "Collect water parcels first!";
        return;
    }

    if (transferredWater >= maxWater) {
        messageDisplay.textContent =
            "Upper cistern is full!";
        return;
    }

    collectedWater--;
    transferredWater++;

    updateWaterDisplay();

    messageDisplay.textContent =
        "Water transferred to Upper Cistern!";

    if (transferredWater === maxWater) {
        messageDisplay.textContent =
            "Mission Complete! Upper Cistern is full!";
    }
}

// Draw mine environment
function drawMine() {
    ctx.fillStyle = "#18232d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Floor grid
    ctx.strokeStyle = "#293c48";
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Mine walls
    ctx.fillStyle = "#35434c";
    ctx.fillRect(0, 0, 800, 35);
    ctx.fillRect(0, 465, 800, 35);
    ctx.fillRect(0, 0, 35, 500);
    ctx.fillRect(765, 0, 35, 500);

    // Rocks
    ctx.fillStyle = "#59646b";

    ctx.beginPath();
    ctx.arc(90, 180, 22, 0, Math.PI * 2);
    ctx.arc(175, 260, 18, 0, Math.PI * 2);
    ctx.arc(350, 160, 24, 0, Math.PI * 2);
    ctx.arc(710, 230, 20, 0, Math.PI * 2);
    ctx.fill();

    // Cobalt crystals
    ctx.fillStyle = "#24bde5";

    ctx.beginPath();
    ctx.moveTo(280, 300);
    ctx.lineTo(295, 270);
    ctx.lineTo(310, 300);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(680, 350);
    ctx.lineTo(695, 320);
    ctx.lineTo(710, 350);
    ctx.closePath();
    ctx.fill();
}

// Draw mining vehicle
function drawVehicle(x, y) {
    ctx.save();

    // Wheels
    drawWheel(x - 27, y + 20);
    drawWheel(x + 27, y + 20);

    // Vehicle body
    ctx.fillStyle = "#1679a8";
    ctx.fillRect(x - 50, y - 12, 100, 35);

    // Cabin
    ctx.fillStyle = "#259dc9";
    ctx.fillRect(x - 18, y - 35, 40, 25);

    // Glass
    ctx.fillStyle = "#a5e9f7";
    ctx.fillRect(x - 12, y - 30, 28, 15);

    // Headlight
    ctx.fillStyle = "#ffdc61";
    ctx.fillRect(x + 42, y - 3, 9, 10);

    // Label
    ctx.fillStyle = "white";
    ctx.font = "10px Arial";
    ctx.fillText("CA-01", x - 18, y + 9);

    ctx.restore();
}

function drawWheel(x, y) {
    ctx.fillStyle = "#111820";
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8c9ba3";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
}

// Draw Archimedes screw pump
function updatePump() {
    pump.rotation += pump.rotationSpeed;
}

function drawScrewPump() {
    ctx.save();

    // Pump supports
    ctx.fillStyle = "#89979e";
    ctx.fillRect(480, 305, 12, 85);
    ctx.fillRect(645, 305, 12, 85);

    // Pump body
    ctx.translate(pump.x, pump.y);
    ctx.rotate(-0.35);

    ctx.fillStyle = "#71828b";
    ctx.fillRect(-95, -13, 190, 26);

    // Rotating spiral blades
    ctx.strokeStyle = "#d6e3e8";
    ctx.lineWidth = 5;

    for (let i = -85; i <= 85; i += 18) {
        const angle = pump.rotation + i * 0.04;

        ctx.beginPath();
        ctx.ellipse(
            i,
            Math.sin(angle) * 5,
            9,
            22,
            angle,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }

    // Central shaft
    ctx.strokeStyle = "#e8f0f3";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-100, 0);
    ctx.lineTo(100, 0);
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = "#f4d36a";
    ctx.font = "13px Arial";
    ctx.fillText("ARCHIMEDES PUMP", 495, 330);
}

// Draw upper cistern
function drawUpperCistern() {
    const tankX = 625;
    const tankY = 65;
    const tankWidth = 125;
    const tankHeight = 90;

    // Connecting pipe
    ctx.strokeStyle = "#9aabb2";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(620, 280);
    ctx.lineTo(620, 110);
    ctx.lineTo(625, 110);
    ctx.stroke();

    // Tank background
    ctx.fillStyle = "#263d4b";
    ctx.fillRect(tankX, tankY, tankWidth, tankHeight);

    // Water level
    const waterHeight = (transferredWater / maxWater) * 75;

    if (waterHeight > 0) {
        ctx.fillStyle = "#12aee0";
        ctx.fillRect(
            tankX + 5,
            tankY + 80 - waterHeight,
            tankWidth - 10,
            waterHeight
        );
    }

    // Tank border
    ctx.strokeStyle = "#c0d1d9";
    ctx.lineWidth = 4;
    ctx.strokeRect(tankX, tankY, tankWidth, tankHeight);

    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";
    ctx.fillText("UPPER CISTERN", tankX + 8, tankY - 10);

    ctx.fillStyle = "#f5dc75";
    ctx.font = "13px Arial";
    ctx.fillText(
        transferredWater + "/5",
        tankX + 45,
        tankY + 110
    );
}

// Draw floating water parcels
function drawWaterParcels() {
    waterParcels.forEach(parcel => {
        const bob = Math.sin(Date.now() / 250 + parcel.phase) * 3;

        ctx.save();

        ctx.shadowColor = "#00cfff";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#18c9f5";
        ctx.beginPath();
        ctx.arc(
            parcel.x,
            parcel.y + bob,
            parcel.radius,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
    });
}

// Main game loop
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updatePump();
    collectWater();

    drawMine();
    drawUpperCistern();
    drawScrewPump();
    drawWaterParcels();
    drawVehicle(player.x, player.y);

    // Interaction hint near pump
    const distance = Math.hypot(
        player.x - pump.x,
        player.y - pump.y
    );

    if (distance < 150) {
        ctx.fillStyle = "#ffe17b";
        ctx.font = "16px Arial";
        ctx.fillText("Press E to transfer water", 450, 390);
    }

    animationId = requestAnimationFrame(gameLoop);
}
