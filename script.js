
// GET HTML ELEMENTS

const startBtn = document.getElementById("startBtn");

const instructionBtn = document.getElementById("instructionBtn");

const backBtn = document.getElementById("backBtn");

const homeBtn = document.getElementById("homeBtn");

const homeScreen = document.getElementById("homeScreen");

const gameScreen = document.getElementById("gameScreen");

const instructions = document.getElementById("instructions");

const message = document.getElementById("message");


// CANVAS SETUP

const canvas = document.getElementById("gameCanvas");

const ctx = canvas.getContext("2d");


// START GAME

startBtn.addEventListener("click", function() {

    homeScreen.classList.add("hidden");

    gameScreen.classList.remove("hidden");

    drawGameArea();

});


// SHOW INSTRUCTIONS

instructionBtn.addEventListener("click", function() {

    instructions.classList.remove("hidden");

    message.classList.add("hidden");

});


// BACK TO HOME INSTRUCTIONS

backBtn.addEventListener("click", function() {

    instructions.classList.add("hidden");

    message.classList.remove("hidden");

});


// BACK TO MAIN MENU

homeBtn.addEventListener("click", function() {

    gameScreen.classList.add("hidden");

    homeScreen.classList.remove("hidden");

});


// DRAW MINE ENVIRONMENT

function drawGameArea() {

    // BACKGROUND

    ctx.fillStyle = "#101820";

    ctx.fillRect(0, 0, 800, 500);


    // BACKGROUND GRID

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


    // TOP MINE WALL

    ctx.fillStyle = "#34444d";

    ctx.fillRect(0, 0, 800, 30);


    // LEFT MINE WALL

    ctx.fillStyle = "#263640";

    ctx.fillRect(0, 0, 45, 500);


    // RIGHT MINE WALL

    ctx.fillRect(755, 0, 45, 500);


    // BOTTOM ROCKY GROUND

    ctx.fillStyle = "#39434a";

    ctx.fillRect(0, 455, 800, 45);


    // GROUND DETAILS

    ctx.fillStyle = "#59636a";

    for (let x = 20; x < 780; x += 90) {

        ctx.fillRect(x, 465, 35, 5);

        ctx.fillRect(x + 20, 480, 25, 4);

    }


    // COBALT ORE ROCKS

    drawRock(120, 390, 35);

    drawRock(290, 415, 25);

    drawRock(620, 395, 40);

    drawRock(700, 350, 22);


    // BLUE CRYSTALS

    drawCrystal(100, 310);

    drawCrystal(680, 280);

    drawCrystal(500, 420);


    // MINE TITLE

    ctx.fillStyle = "#00e5ff";

    ctx.font = "bold 25px Arial";

    ctx.textAlign = "center";

    ctx.fillText("DEEP COBALT MINE", 400, 80);


    // MINE SUBTITLE

    ctx.fillStyle = "#ffffff";

    ctx.font = "16px Arial";

    ctx.fillText(
        "UNDERGROUND MINING ZONE",
        400,
        110
    );

}


// DRAW ROCKS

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


// DRAW COBALT CRYSTALS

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


// CONSOLE MESSAGE

console.log("Cobalt Archimedes - Phase 4 Completed");

console.log("Mine Environment Loaded");
