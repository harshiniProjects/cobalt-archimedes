
const startBtn = document.getElementById("startBtn");
const instructionBtn = document.getElementById("instructionBtn");
const backBtn = document.getElementById("backBtn");
const homeBtn = document.getElementById("homeBtn");

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const instructions = document.getElementById("instructions");
const message = document.getElementById("message");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

startBtn.addEventListener("click", function() {
    homeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    drawGameArea();
});

instructionBtn.addEventListener("click", function() {
    instructions.classList.remove("hidden");
    message.classList.add("hidden");
});

backBtn.addEventListener("click", function() {
    instructions.classList.add("hidden");
    message.classList.remove("hidden");
});

homeBtn.addEventListener("click", function() {
    gameScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
});

// MINE ENVIRONMENT

function drawGameArea() {
    ctx.fillStyle = "#101820";
    ctx.fillRect(0, 0, 800, 500);

    // Grid
    ctx.strokeStyle = "#1b303b";
    ctx.lineWidth = 1;

    for (let x = 0; x <= 800; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 500);
        ctx.stroke();
    }

    for (let y = 0; y <= 500; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(800, y);
        ctx.stroke();
    }

    // Mine walls
    ctx.fillStyle = "#263640";
    ctx.fillRect(0, 0, 45, 500);
    ctx.fillRect(755, 0, 45, 500);

    // Top wall
    ctx.fillStyle = "#34444d";
    ctx.fillRect(0, 0, 800, 30);

    // Ground
    ctx.fillStyle = "#39434a";
    ctx.fillRect(0, 455, 800, 45);

    for (let x = 20; x < 780; x += 90) {
        ctx.fillStyle = "#59636a";
        ctx.fillRect(x, 465, 35, 5);
        ctx.fillRect(x + 20, 480, 25, 4);
    }

    // Rocks
    drawRock(120, 390, 35);
    drawRock(290, 415, 25);
    drawRock(620, 395, 40);
    drawRock(700, 350, 22);

    // Crystals
    drawCrystal(100, 310);
    drawCrystal(680, 280);
    drawCrystal(500, 420);

    // Title
    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 25px Arial";
    ctx.textAlign = "center";
    ctx.fillText("DEEP COBALT MINE", 400, 80);

    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.fillText("UNDERGROUND MINING ZONE", 400, 110);

    // PLAYER VEHICLE
    drawVehicle(400, 410);
}

// ROCKS

function drawRock(x, y, size) {
    ctx.fillStyle = "#56616a";

    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x - size / 2, y - size);
    ctx.lineTo(x + size / 2, y - size * 0.8);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size / 2, y + size / 2);
    ctx.lineTo(x - size / 2, y + size / 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#75838a";
    ctx.stroke();
}

// CRYSTALS

function drawCrystal(x, y) {
    ctx.fillStyle = "#00bcd4";
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.moveTo(x, y - 25);
    ctx.lineTo(x + 12, y);
    ctx.lineTo(x, y + 25);
    ctx.lineTo(x - 12, y);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
}

// VEHICLE DESIGN

function drawVehicle(x, y) {

    ctx.save();

    // Vehicle shadow
    ctx.fillStyle = "#05090d";
    ctx.beginPath();
    ctx.ellipse(x, y + 25, 75, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vehicle main body
    ctx.fillStyle = "#087f91";
    ctx.fillRect(x - 60, y - 15, 120, 35);

    // Upper body
    ctx.fillStyle = "#00bcd4";
    ctx.fillRect(x - 45, y - 35, 75, 22);

    // Driver cabin
    ctx.fillStyle = "#263b49";
    ctx.fillRect(x - 25, y - 58, 48, 25);

    // Cabin glass
    ctx.fillStyle = "#80deea";
    ctx.fillRect(x - 18, y - 52, 34, 14);

    // Vehicle front
    ctx.fillStyle = "#e0a526";
    ctx.fillRect(x + 42, y - 10, 18, 15);

    // Headlight
    ctx.fillStyle = "#fff59d";
    ctx.shadowColor = "#fff176";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x + 57, y - 4, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Wheels
    drawWheel(x - 35, y + 20);
    drawWheel(x + 35, y + 20);

    // Vehicle label
    ctx.fillStyle = "white";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.fillText("CA-01", x, y + 9);

    ctx.restore();
}

// WHEEL DESIGN

function drawWheel(x, y) {
    ctx.fillStyle = "#111820";

    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#89979e";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#00bcd4";

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
}

console.log("Phase 5 - Player Vehicle Created");
