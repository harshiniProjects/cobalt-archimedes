
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const completeScreen = document.getElementById("completeScreen");

const messageDisplay = document.getElementById("message");
const scoreDisplay = document.getElementById("scoreDisplay");
const waterDisplay = document.getElementById("waterDisplay");
const cisternDisplay = document.getElementById("cisternDisplay");
const levelDisplay = document.getElementById("levelDisplay");
const pumpStatusDisplay = document.getElementById("pumpStatus");
const progressBar = document.getElementById("progressBar");

let score = 0;
let level = 1;
let collectedWater = 0;
let transferredWater = 0;
let maxWater = 5;

let gameRunning = false;
let animationId = null;
let pumpActive = false;
let pumpRotation = 0;

let level2Unlocked =
    localStorage.getItem("cobaltLevel2Unlocked") === "true";

// Phase 18
let bonusScore = 0;
let bonusCollected = false;

// Phase 19
let challengeTarget = 5;
let challengeCompleted = false;

// Phase 20: Achievement system
let totalWaterCollected = 0;

let achievements = {
    firstWater: false,
    goldenHunter: false,
    waterMaster: false,
    pumpOperator: false
};

let achievementMessage = "";
let achievementMessageTime = 0;

const player = {
    x: 400,
    y: 410,
    width: 65,
    height: 38,
    speed: 3
};

const initialWaterParcels = [
    { x: 120, y: 400, radius: 9 },
    { x: 220, y: 390, radius: 9 },
    { x: 320, y: 420, radius: 9 },
    { x: 430, y: 390, radius: 9 },
    { x: 700, y: 410, radius: 9 }
];

let waterParcels = [];

const bonusParcel = {
    x: 180,
    y: 280,
    radius: 13,
    visible: true,
    phase: 0
};

const keys = {};

// Reset game
function resetGame() {
    score = 0;
    collectedWater = 0;
    transferredWater = 0;

    pumpActive = false;
    pumpRotation = 0;

    bonusScore = 0;
    bonusCollected = false;

    challengeCompleted = false;

    totalWaterCollected = 0;

    achievements = {
        firstWater: false,
        goldenHunter: false,
        waterMaster: false,
        pumpOperator: false
    };

    achievementMessage = "";
    achievementMessageTime = 0;

    bonusParcel.visible = true;
    bonusParcel.phase = Math.random() * 6;

    player.x = 400;
    player.y = 410;

    waterParcels = initialWaterParcels.map(parcel => ({
        ...parcel,
        phase: Math.random() * 6
    }));

    updateHUD();
    updateAchievementDisplay();
}

// Update HUD
function updateHUD() {
    scoreDisplay.textContent = score;
    waterDisplay.textContent = collectedWater;
    cisternDisplay.textContent = transferredWater;
    levelDisplay.textContent = level;

    pumpStatusDisplay.textContent = pumpActive ? "ON" : "OFF";

    pumpStatusDisplay.style.color =
        pumpActive ? "#42f59b" : "#ff7777";

    progressBar.style.width =
        (transferredWater / maxWater) * 100 + "%";

    const challengeProgress =
        document.getElementById("challengeProgress");

    const challengeText =
        document.getElementById("challengeText");

    if (challengeProgress && challengeText) {
        const percentage = Math.min(
            (totalWaterCollected / challengeTarget) * 100,
            100
        );

        challengeProgress.style.width = percentage + "%";

        challengeText.textContent = challengeCompleted
            ? "Water Challenge Completed!"
            : `Collect ${challengeTarget} Water Parcels (${totalWaterCollected}/${challengeTarget})`;
    }

    updateAchievementDisplay();
}

// Phase 20: Achievement display
function updateAchievementDisplay() {
    const achievementBox =
        document.getElementById("achievementList");

    if (!achievementBox) return;

    achievementBox.innerHTML = `
        <h3>🏆 Mining Achievements</h3>

        <p>${achievements.firstWater ? "✅" : "🔒"}
        First Water Collector</p>

        <p>${achievements.goldenHunter ? "✅" : "🔒"}
        Golden Hunter</p>

        <p>${achievements.waterMaster ? "✅" : "🔒"}
        Water Master</p>

        <p>${achievements.pumpOperator ? "✅" : "🔒"}
        Pump Operator</p>
    `;
}

// Phase 20: Unlock achievement
function unlockAchievement(name, key) {
    if (achievements[key]) return;

    achievements[key] = true;

    achievementMessage = "🏆 Achievement Unlocked: " + name;
    achievementMessageTime = 180;

    messageDisplay.textContent = achievementMessage;

    updateAchievementDisplay();
}

// Draw achievement notification
function drawAchievementNotification() {
    if (achievementMessageTime <= 0) return;

    ctx.save();

    ctx.fillStyle = "rgba(10, 25, 35, 0.92)";
    ctx.fillRect(190, 20, 420, 45);

    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 2;
    ctx.strokeRect(190, 20, 420, 45);

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";

    ctx.fillText(achievementMessage, 400, 48);

    ctx.textAlign = "left";

    ctx.restore();

    achievementMessageTime--;
}

// Draw mine
function drawMine() {
    ctx.fillStyle = "#172b37";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#29495b";
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, 740, 440);

    const rocks = [
        [70, 100, 25], [180, 180, 18],
        [300, 90, 22], [470, 130, 20],
        [720, 190, 25], [100, 300, 18],
        [350, 330, 24], [720, 350, 20]
    ];

    rocks.forEach(rock => {
        ctx.fillStyle = "#53616b";
        ctx.beginPath();
        ctx.arc(rock[0], rock[1], rock[2], 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.fillStyle = "#18c9ff";

    [[150, 150], [260, 250], [500, 100],
     [680, 250], [380, 450]].forEach(point => {
        ctx.beginPath();
        ctx.moveTo(point[0], point[1] - 12);
        ctx.lineTo(point[0] + 9, point[1]);
        ctx.lineTo(point[0], point[1] + 12);
        ctx.lineTo(point[0] - 9, point[1]);
        ctx.closePath();
        ctx.fill();
    });

    ctx.fillStyle = "#d5a64c";
    ctx.font = "14px Arial";
    ctx.fillText("MINING ZONE", 55, 55);
    ctx.fillText("PUMP STATION", 510, 220);
}

// Draw vehicle
function drawVehicle() {
    ctx.fillStyle = "#1686c5";
    ctx.fillRect(player.x - 32, player.y - 19, 64, 30);

    ctx.fillStyle = "#8de5ff";
    ctx.fillRect(player.x - 13, player.y - 34, 29, 17);

    ctx.fillStyle = "#f5ce42";
    ctx.fillRect(player.x + 23, player.y - 12, 9, 7);

    ctx.fillStyle = "#111";
    ctx.beginPath();

    ctx.arc(player.x - 20, player.y + 13, 9, 0, Math.PI * 2);
    ctx.arc(player.x + 20, player.y + 13, 9, 0, Math.PI * 2);

    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "10px Arial";
    ctx.fillText("CA-01", player.x - 13, player.y + 1);
}

// Draw pump
function drawPump() {
    ctx.fillStyle = "#8a969d";
    ctx.fillRect(500, 310, 12, 65);
    ctx.fillRect(690, 310, 12, 65);

    ctx.fillStyle = pumpActive ? "#178e72" : "#647681";
    ctx.fillRect(500, 275, 200, 45);

    ctx.save();
    ctx.translate(600, 297);
    ctx.rotate(pumpRotation);

    ctx.fillStyle = "#f0bd49";
    ctx.fillRect(-85, -5, 170, 10);

    ctx.strokeStyle = "#f8e1a0";
    ctx.lineWidth = 7;

    for (let i = -75; i <= 75; i += 22) {
        ctx.beginPath();
        ctx.ellipse(i, 0, 10, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();

    ctx.fillStyle = "#fff";
    ctx.font = "13px Arial";
    ctx.fillText("ARCHIMEDES PUMP", 535, 260);
}

// Draw cistern
function drawCistern() {
    ctx.fillStyle = "#657d8a";
    ctx.fillRect(625, 65, 110, 75);

    ctx.fillStyle = "#0b2638";
    ctx.fillRect(632, 72, 96, 60);

    const waterHeight = (transferredWater / maxWater) * 60;

    ctx.fillStyle = "#12bdf2";
    ctx.fillRect(632, 132 - waterHeight, 96, waterHeight);

    ctx.strokeStyle = "#d6e8ef";
    ctx.strokeRect(625, 65, 110, 75);

    ctx.fillStyle = "#fff";
    ctx.fillText("UPPER CISTERN", 625, 55);
}

// Draw normal water
function drawWater() {
    waterParcels.forEach(parcel => {
        const bob = Math.sin(
            Date.now() / 250 + parcel.phase
        ) * 3;

        ctx.fillStyle = "#14caff";
        ctx.beginPath();

        ctx.arc(
            parcel.x,
            parcel.y + bob,
            parcel.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });
}

// Phase 18: Draw bonus parcel
function drawBonusParcel() {
    if (!bonusParcel.visible) return;

    const bob = Math.sin(
        Date.now() / 200 + bonusParcel.phase
    ) * 5;

    ctx.save();

    ctx.shadowColor = "#ffd700";
    ctx.shadowBlur = 20;

    ctx.fillStyle = "#ffd700";
    ctx.beginPath();

    ctx.arc(
        bonusParcel.x,
        bonusParcel.y + bob,
        bonusParcel.radius,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px Arial";

    ctx.fillText(
        "+50",
        bonusParcel.x - 12,
        bonusParcel.y - 20 + bob
    );

    ctx.restore();
}

// Phase 18: Collect bonus
function collectBonus() {
    if (!bonusParcel.visible) return;

    const dx = player.x - bonusParcel.x;
    const dy = player.y - bonusParcel.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 35) {
        bonusParcel.visible = false;
        bonusCollected = true;

        bonusScore = 50;
        score += bonusScore;

        unlockAchievement("Golden Hunter", "goldenHunter");

        messageDisplay.textContent =
            "GOLDEN BONUS COLLECTED! +50 POINTS!";

        updateHUD();
    }
}

// Update player
function updatePlayer() {
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;

    player.x = Math.max(45, Math.min(755, player.x));
    player.y = Math.max(65, Math.min(455, player.y));
}

// Phase 19: Challenge check
function checkChallenge() {
    if (
        totalWaterCollected >= challengeTarget &&
        !challengeCompleted
    ) {
        challengeCompleted = true;
        score += 30;

        messageDisplay.textContent =
            "CHALLENGE COMPLETED! +30 BONUS POINTS!";

        updateHUD();
    }
}

// Collect water
function collectWater() {
    waterParcels = waterParcels.filter(parcel => {
        const dx = player.x - parcel.x;
        const dy = player.y - parcel.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 35) {
            collectedWater++;
            totalWaterCollected++;
            score += 10;

            unlockAchievement(
                "First Water Collector",
                "firstWater"
            );

            if (totalWaterCollected >= 5) {
                unlockAchievement(
                    "Water Master",
                    "waterMaster"
                );
            }

            messageDisplay.textContent =
                "Water parcel collected!";

            updateHUD();
            checkChallenge();

            return false;
        }

        return true;
    });
}

// Toggle pump
function togglePump() {
    const dx = player.x - 600;
    const dy = player.y - 297;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 150) {
        messageDisplay.textContent =
            "Move closer to the pump!";
        return;
    }

    pumpActive = !pumpActive;

    messageDisplay.textContent = pumpActive
        ? "Pump activated! Move water into the cistern using E."
        : "Pump deactivated.";

    updateHUD();
}

// Transfer water
function transferWater() {
    const dx = player.x - 600;
    const dy = player.y - 297;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 150) {
        messageDisplay.textContent =
            "Move closer to the pump!";
        return;
    }

    if (!pumpActive) {
        togglePump();
        return;
    }

    if (collectedWater <= 0) {
        messageDisplay.textContent =
            "Collect water parcels first!";
        return;
    }

    if (transferredWater >= maxWater) {
        messageDisplay.textContent =
            "Cistern is full!";
        return;
    }

    collectedWater--;
    transferredWater++;
    score += 20;

    unlockAchievement(
        "Pump Operator",
        "pumpOperator"
    );

    messageDisplay.textContent =
        "Water transferred successfully!";

    updateHUD();

    if (transferredWater === maxWater) {
        completeLevel();
    }
}

// E key
function handleEKey() {
    if (!pumpActive) {
        togglePump();
    } else {
        transferWater();
    }
}

// Complete level
function completeLevel() {
    gameRunning = false;
    cancelAnimationFrame(animationId);

    if (level === 1) {
        level2Unlocked = true;

        localStorage.setItem(
            "cobaltLevel2Unlocked",
            "true"
        );
    }

    document.getElementById("finalScore").textContent = score;

    gameScreen.classList.add("hidden");
    completeScreen.classList.remove("hidden");

    document.getElementById("playLevel2Btn").disabled =
        !level2Unlocked;
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();

    if (pumpActive) {
        pumpRotation += 0.06;
    }

    collectWater();
    collectBonus();

    drawMine();
    drawCistern();
    drawPump();
    drawWater();
    drawBonusParcel();
    drawVehicle();

    // Phase 20 notification
    drawAchievementNotification();

    animationId = requestAnimationFrame(gameLoop);
}

// Start game
function startGame(selectedLevel = 1) {
    level = selectedLevel;

    resetGame();

    homeScreen.classList.add("hidden");
    completeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    messageDisplay.textContent =
        "Collect water, find golden bonus and unlock achievements!";

    gameRunning = true;
    gameLoop();
}

// Stop game
function stopGame() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
}

// Home
function goHome() {
    stopGame();

    gameScreen.classList.add("hidden");
    completeScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
}

// Buttons
document.getElementById("startBtn").addEventListener("click", () => {
    startGame(1);
});

document.getElementById("instructionsBtn").addEventListener("click", () => {
    document.getElementById("instructions").classList.toggle("hidden");
});

document.getElementById("homeBtn").addEventListener("click", goHome);

document.getElementById("completeHomeBtn").addEventListener("click", goHome);

document.getElementById("replayBtn").addEventListener("click", () => {
    startGame(level);
});

document.getElementById("playLevel2Btn").addEventListener("click", () => {
    if (level2Unlocked) {
        startGame(2);
    }
});

// Keyboard controls
document.addEventListener("keydown", event => {
    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]
        .includes(event.key)
    ) {
        event.preventDefault();
        keys[event.key] = true;
    }

    if (
        event.key.toLowerCase() === "e" &&
        !event.repeat &&
        gameRunning
    ) {
        handleEKey();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

document.getElementById("playLevel2Btn").disabled =
    !level2Unlocked;

updateHUD();
