
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const overlayBtn = document.getElementById("overlayBtn");
const howToPlayBtn = document.getElementById("howToPlayBtn");
const instructionPanel = document.getElementById("instructionPanel");

const levelDisplay = document.getElementById("levelDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const crystalDisplay = document.getElementById("crystalDisplay");
const storedDisplay = document.getElementById("storedDisplay");
const remainingDisplay = document.getElementById("remainingDisplay");
const timeDisplay = document.getElementById("timeDisplay");

let level = 1;
let score = 0;
let collected = 0;
let stored = 0;
let target = 5;
let time = 30;

let running = false;
let paused = false;
let gameEnded = false;
let pumpActive = false;
let processing = false;
let speedBoost = 0;

let animationId = null;
let timerId = null;
let transitionId = null;
let processingId = null;

let gearAngle = 0;
let cartWheelAngle = 0;
let lastHit = 0;

const player = {
    x: 70,
    y: 250,
    width: 28,
    height: 38,
    speed: 4
};

const keys = {};

let crystals = [];
let bonuses = [];
let rocks = [];

let speedItem = {
    x: 430,
    y: 200,
    taken: false
};

const cart = {
    x: 400,
    y: 425,
    speed: 2
};

const machine = {
    x: 700,
    y: 170,
    width: 115,
    height: 130
};

// HUD
function updateHUD() {
    levelDisplay.textContent = level;
    scoreDisplay.textContent = score;
    crystalDisplay.textContent = collected;
    storedDisplay.textContent = stored;
    remainingDisplay.textContent = Math.max(0, target - stored);
    timeDisplay.textContent = time;
}

// CREATE GAME ITEMS
function createItems() {
    crystals = [];
    bonuses = [];
    rocks = [];

    for (let i = 0; i < target + 4; i++) {
        crystals.push({
            x: 170 + Math.random() * 470,
            y: 70 + Math.random() * 320,
            taken: false
        });
    }

    bonuses.push({ x: 350, y: 65, taken: false });
    bonuses.push({ x: 500, y: 330, taken: false });

    speedItem = {
        x: 430,
        y: 200,
        taken: false
    };

    rocks.push({ x: 250, y: 0, speed: 2 });
    rocks.push({ x: 570, y: 0, speed: 2.5 });
}

// START GAME
function startGame(newLevel = 1) {
    clearInterval(timerId);
    clearTimeout(transitionId);
    clearTimeout(processingId);
    cancelAnimationFrame(animationId);

    level = newLevel;
   if (level === 1) {
    target = 4;
    time = 30;
} else {
    target = 7;
    time = 60;
}
    collected = 0;
    stored = 0;

    player.x = 70;
    player.y = 250;
    player.speed = 4;

    pumpActive = false;
    processing = false;
    speedBoost = 0;

    running = true;
    paused = false;
    gameEnded = false;

    cart.x = 400;
    cart.speed = 2;

    createItems();
    updateHUD();

    overlay.classList.add("hidden");
    instructionPanel.classList.remove("show");
    howToPlayBtn.classList.remove("hidden");
    overlayBtn.textContent = "START GAME";
    overlayBtn.onclick = null;

    document.getElementById("pauseBtn").textContent = "PAUSE";

    timerId = setInterval(() => {
        if (!running || paused || gameEnded) return;

        time--;
        updateHUD();

        if (time <= 0) {
            endGame(false);
        }
    }, 1000);

    animationId = requestAnimationFrame(gameLoop);
}

// BACKGROUND
function drawGame() { 
    ctx.clearRect(0, 0, 900, 520);

    const bg = ctx.createLinearGradient(0, 0, 0, 520);
    bg.addColorStop(0, "#100d2c");
    bg.addColorStop(0.5, "#172c50");
    bg.addColorStop(1, "#091b30");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 520);

    const glow = ctx.createRadialGradient(450, 180, 10, 450, 180, 350);
    glow.addColorStop(0, "rgba(76,170,255,0.24)");
    glow.addColorStop(1, "rgba(10,10,50,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 900, 520);

    // Cave mountains
    ctx.fillStyle = "#172444";
    ctx.beginPath();
    ctx.moveTo(0, 270);
    ctx.lineTo(100, 140);
    ctx.lineTo(210, 260);
    ctx.lineTo(330, 120);
    ctx.lineTo(470, 260);
    ctx.lineTo(610, 130);
    ctx.lineTo(760, 260);
    ctx.lineTo(850, 150);
    ctx.lineTo(900, 240);
    ctx.lineTo(900, 475);
    ctx.lineTo(0, 475);
    ctx.closePath();
    ctx.fill();

    // Cave ceiling
    ctx.fillStyle = "#202d51";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(900, 0);
    ctx.lineTo(900, 100);
    ctx.lineTo(790, 150);
    ctx.lineTo(690, 100);
    ctx.lineTo(570, 155);
    ctx.lineTo(450, 95);
    ctx.lineTo(330, 155);
    ctx.lineTo(210, 100);
    ctx.lineTo(90, 155);
    ctx.lineTo(0, 100);
    ctx.closePath();
    ctx.fill();
}
    // Hanging crystals
    const hanging = [
        [80, 110], [230, 125], [390, 90],
        [570, 125], [760, 105], [860, 140]
    ];

    hanging.forEach(([x, y], i) => {
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#a45bff";
        ctx.fillStyle = i % 2 === 0 ? "#8e5cff" : "#37dfff";

        ctx.beginPath();
        ctx.moveTo(x - 10, y);
        ctx.lineTo(x, y + 42);
        ctx.lineTo(x + 10, y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    });

    // Magical waterfalls
    const water = ctx.createLinearGradient(0, 130, 0, 420);
    water.addColorStop(0, "rgba(40,220,255,0.05)");
    water.addColorStop(0.5, "rgba(40,220,255,0.38)");
    water.addColorStop(1, "rgba(40,220,255,0.02)");

    ctx.fillStyle = water;
    ctx.fillRect(120, 145, 35, 290);
    ctx.fillRect(745, 155, 25, 270);

    ctx.strokeStyle = "rgba(130,245,255,0.45)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(125 + i * 7, 150);
        ctx.lineTo(125 + i * 7, 420);
        ctx.stroke();
    }

    // Floor
    const floor = ctx.createLinearGradient(0, 440, 0, 520);
    floor.addColorStop(0, "#24385d");
    floor.addColorStop(1, "#101c38");

    ctx.fillStyle = floor;
    ctx.fillRect(0, 440, 900, 80);

    ctx.fillStyle = "rgba(74,190,255,0.13)";
    ctx.fillRect(0, 440, 900, 8);

    // Decorative crystals
    const decorations = [
        [45, 380], [180, 425], [300, 390],
        [480, 430], [650, 390], [820, 420]
    ];

    decorations.forEach(([x, y], i) => {
        ctx.save();
        ctx.shadowBlur = 22;
        ctx.shadowColor = i % 2 === 0 ? "#30eaff" : "#b66cff";
        ctx.fillStyle = i % 2 === 0 ? "#36dfff" : "#ad6cff";

        ctx.beginPath();
        ctx.moveTo(x, y - 30);
        ctx.lineTo(x + 14, y);
        ctx.lineTo(x + 5, y + 18);
        ctx.lineTo(x - 8, y + 18);
        ctx.lineTo(x - 14, y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    });

    // Floating particles
    for (let i = 0; i < 35; i++) {
        const x = (i * 97 + 30) % 900;
        const y = (i * 61 + 40) % 430;

        ctx.fillStyle = i % 2 === 0
            ? "rgba(75,225,255,0.7)"
            : "rgba(190,120,255,0.7)";

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // Red collectible crystals
    crystals.forEach(c => {
        if (!c.taken) drawCrystal(c.x, c.y);
    });

    // Golden bonuses
    bonuses.forEach(b => {
        if (!b.taken) {
            ctx.save();
            ctx.shadowBlur = 20;
            ctx.shadowColor = "#ffd700";
            ctx.fillStyle = "#1aa762";

            ctx.beginPath();
            ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.fillStyle = "#111";
            ctx.font = "bold 14px Arial";
            ctx.fillText("+", b.x - 4, b.y + 5);
        }
    });

    // Green speed boost
  
function drawSpeedItem() {
    if (speedItem.taken) return;

    ctx.save();

    ctx.shadowColor = "#00FF00";
    ctx.shadowBlur = 30;

    // Green outer ball
    ctx.beginPath();
    ctx.arc(speedItem.x, speedItem.y, 25, 0, Math.PI * 2);
    ctx.fillStyle = "#00FF00";
    ctx.fill();

    // Bright green inner ball
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(speedItem.x, speedItem.y, 19, 0, Math.PI * 2);
    ctx.fillStyle = "#ADFF2F";
    ctx.fill();

    // Dark green S
    ctx.fillStyle = "#18d518";
    ctx.font = "bold 27px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S", speedItem.x, speedItem.y);

    ctx.restore();
}
// RED CRYSTAL
function drawCrystal(x, y) {
    ctx.save();

    ctx.shadowBlur = 25;
    ctx.shadowColor = "#ff0000";

    const gradient = ctx.createLinearGradient(
        x - 12, y - 16,
        x + 12, y + 16
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.3, "#ff5555");
    gradient.addColorStop(0.7, "#ff0000");
    gradient.addColorStop(1, "#8b0000");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.lineTo(x + 12, y - 5);
    ctx.lineTo(x + 8, y + 13);
    ctx.lineTo(x - 8, y + 13);
    ctx.lineTo(x - 12, y - 5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#ffcccc";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

// GREEN SPEED ITEM

function drawSpeedItem() {
    if (speedItem.taken) return;

    const bob = Math.sin(Date.now() / 180) * 5;
    const x = speedItem.x;
    const y = speedItem.y + bob;

    ctx.save();

    // Bright green glow
    ctx.shadowColor = "#00ff00";
    ctx.shadowBlur = 35;

    // Green outer circle
    ctx.fillStyle = "#00ff00";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    // Light green inner circle
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#7CFF00";
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fill();

    // Dark green S
    ctx.fillStyle = "#004400";
    ctx.font = "bold 28px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S", x, y);

    ctx.restore();
}
// PLAYER
function drawPlayer() {
    ctx.fillStyle = "#e6a84c";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.fillStyle = "#222";
    ctx.fillRect(player.x + 5, player.y + 8, 5, 5);
    ctx.fillRect(player.x + 18, player.y + 8, 5, 5);

    ctx.fillStyle = "#f7d58a";
    ctx.fillRect(player.x + 5, player.y - 5, 18, 7);
}

// MACHINE
function drawMachine() {
    ctx.fillStyle = "#172d3c";
    ctx.fillRect(machine.x, machine.y, machine.width, machine.height);

    ctx.strokeStyle = "#28dfff";
    ctx.lineWidth = 3;
    ctx.strokeRect(machine.x, machine.y, machine.width, machine.height);

    ctx.fillStyle = "#45dfff";
    ctx.font = "12px Arial";
    ctx.fillText("CRYSTAL", machine.x + 25, machine.y + 18);

    ctx.strokeStyle = "#45dfff";
    ctx.strokeRect(machine.x + 18, machine.y + 28, 78, 48);

    if (processing) {
        ctx.save();
        ctx.fillStyle = "#20eaff";
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#20eaff";
        ctx.fillRect(machine.x + 45, machine.y + 40, 25, 25);
        ctx.restore();
    }

    ctx.save();
    ctx.translate(machine.x + 58, machine.y + 100);
    ctx.rotate(gearAngle);

    ctx.fillStyle = "#b4c5d0";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#172d3c";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = pumpActive ? "#32ff91" : "#888";
    ctx.fillText(pumpActive ? "ON" : "OFF", machine.x + 48, machine.y + 125);
}

// CART
function drawCart() {
    ctx.fillStyle = "#a66b28";
    ctx.fillRect(cart.x, cart.y, 75, 30);

    for (let i = 0; i < 2; i++) {
        const wx = cart.x + 15 + i * 40;

        ctx.save();
        ctx.translate(wx, cart.y + 33);
        ctx.rotate(cartWheelAngle);

        ctx.strokeStyle = "#aaa";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.moveTo(0, -6);
        ctx.lineTo(0, 6);
        ctx.stroke();

        ctx.restore();
    }
}

// GAME UPDATE
function updateGame() {
    if (!running || paused || gameEnded) return;

    const currentSpeed = speedBoost > 0 ? 8 : player.speed;

    if (keys["ArrowLeft"] || keys["a"]) player.x -= currentSpeed;
    if (keys["ArrowRight"] || keys["d"]) player.x += currentSpeed;
    if (keys["ArrowUp"] || keys["w"]) player.y -= currentSpeed;
    if (keys["ArrowDown"] || keys["s"]) player.y += currentSpeed;

    player.x = Math.max(20, Math.min(850, player.x));
    player.y = Math.max(30, Math.min(430, player.y));

    if (speedBoost > 0) speedBoost--;

    // Collect red crystals
    crystals.forEach(c => {
        if (!c.taken &&
            Math.abs(player.x - c.x) < 25 &&
            Math.abs(player.y - c.y) < 25) {

            c.taken = true;
            collected++;
            score += 10;
            updateHUD();
        }
    });

    // Collect golden bonuses
    bonuses.forEach(b => {
        if (!b.taken &&
            Math.abs(player.x - b.x) < 25 &&
            Math.abs(player.y - b.y) < 25) {

            b.taken = true;
            score += 50;
            updateHUD();
        }
    });

    // Collect green S speed boost
    if (!speedItem.taken &&
        Math.abs(player.x - speedItem.x) < 30 &&
        Math.abs(player.y - speedItem.y) < 30) {

        speedItem.taken = true;
        speedBoost = 300;
    }

    // Falling rocks
    rocks.forEach(r => {
        r.y += r.speed;

        if (r.y > 500) {
            r.y = 0;
            r.x = 100 + Math.random() * 650;
        }

        if (Math.abs(player.x - r.x) < 22 &&
            Math.abs(player.y - r.y) < 22) {

            time = Math.max(0, time - 5);
            r.y = 0;
            updateHUD();
        }
    });

    // Moving cart
    cart.x += cart.speed;

    if (cart.x > 800 || cart.x < 50) {
        cart.speed *= -1;
    }

    cartWheelAngle += 0.1;
    gearAngle += 0.04;

    if (Math.abs(player.x - (cart.x + 35)) < 35 &&
        Math.abs(player.y - cart.y) < 30) {

        if (Date.now() - lastHit > 1000) {
            time = Math.max(0, time - 3);
            lastHit = Date.now();
            updateHUD();
        }
    }

    if (time <= 0) endGame(false);
}

// GAME LOOP
function gameLoop() {
    if (!running || paused || gameEnded) return;

    updateGame();
    drawGame();
drawSpeedItem();
    animationId = requestAnimationFrame(gameLoop);
}

// MACHINE DISTANCE
function nearMachine() {
    const dx = player.x - (machine.x + 55);
    const dy = player.y - (machine.y + 70);

    return Math.sqrt(dx * dx + dy * dy) < 120;
}

// USE MACHINE
function useMachine() {
    if (!running || paused || gameEnded) return;
    if (!nearMachine()) return;

    if (!pumpActive) {
        pumpActive = true;
        return;
    }

    if (collected > 0 && !processing) {
        processing = true;

        processingId = setTimeout(() => {
            if (!running || gameEnded) {
                processing = false;
                return;
            }

            collected--;
            stored++;
            score += 20;
            processing = false;

            updateHUD();

            if (stored >= target) {
                endGame(true);
            }
        }, 1400);
    }
}

// END GAME
function endGame(won) {
    if (gameEnded) return;

    gameEnded = true;
    running = false;

    clearInterval(timerId);
    clearTimeout(processingId);
    cancelAnimationFrame(animationId);

    processing = false;

    overlay.classList.remove("hidden");
    instructionPanel.classList.remove("show");
    howToPlayBtn.classList.add("hidden");

    if (won && level === 1) {
        overlayTitle.textContent = "🎉 LEVEL 1 COMPLETED!";
        overlayMessage.textContent = "Great job! Level 2 starts in 3 seconds.";
        overlayBtn.textContent = "PLEASE WAIT...";

        transitionId = setTimeout(() => {
            startGame(2);
        }, 3000);

    } else if (won) {
        overlayTitle.textContent = "🏆 MISSION COMPLETED!";
        overlayMessage.textContent =
            "You completed all levels! Final Score: " + score;

        overlayBtn.textContent = "PLAY AGAIN";

        overlayBtn.onclick = () => {
            score = 0;
            startGame(1);
        };

    } else {
        overlayTitle.textContent = "💥 GAME OVER";
        overlayMessage.textContent =
            "Time is over! Your score: " + score;

        overlayBtn.textContent = "TRY AGAIN";

        overlayBtn.onclick = () => {
            score = 0;
            startGame(1);
        };
    }
}

// HOW TO PLAY
howToPlayBtn.addEventListener("click", () => {
    instructionPanel.classList.toggle("show");

    howToPlayBtn.textContent =
        instructionPanel.classList.contains("show")
        ? "📘 HOW TO PLAY ▲"
        : "📘 HOW TO PLAY ▼";
});

// START BUTTON
overlayBtn.addEventListener("click", () => {
    if (!running && !gameEnded) {
        score = 0;
        startGame(1);
    }
});

// PAUSE / RESUME
document.getElementById("pauseBtn").addEventListener("click", () => {
    if (!running || gameEnded) return;

    paused = !paused;

    document.getElementById("pauseBtn").textContent =
        paused ? "RESUME" : "PAUSE";

    if (paused) {
        cancelAnimationFrame(animationId);
        drawGame();
    } else {
        animationId = requestAnimationFrame(gameLoop);
    }
});

// RESTART
document.getElementById("restartBtn").addEventListener("click", () => {
    score = 0;
    startGame(1);
});

// KEYBOARD
document.addEventListener("keydown", e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

    keys[key] = true;

    if (key === "e" && !e.repeat) {
        useMachine();
    }
});

document.addEventListener("keyup", e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys[key] = false;
});

// INITIAL DISPLAY
drawGame();
updateHUD();
