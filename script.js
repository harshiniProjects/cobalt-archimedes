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

// GAME VARIABLES
let score = 0;
let level = 1;
let collectedWater = 0;
let transferredWater = 0;
let maxWater = 5;

let gameRunning = false;
let animationId = null;
let pumpActive = false;
let pumpRotation = 0;

// PHASE 22 - GAME STATES
const GAME_STATES = {
    HOME: "HOME",
    READY: "READY",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETED: "LEVEL_COMPLETED",
    GAME_OVER: "GAME_OVER"
};

let gameState = GAME_STATES.HOME;
let readyCountdown = 3;
let readyCountdownTimer = 0;
let pauseButton = null;
let restartButton = null;

let level2Unlocked =
    localStorage.getItem("cobaltLevel2Unlocked") === "true";

// PHASE 18 - BONUS
let bonusScore = 0;
let bonusCollected = false;
let bonusParcels = [];

// PHASE 19 - CHALLENGE
let challengeTarget = 5;
let challengeCompleted = false;
let totalWaterCollected = 0;

// PHASE 20 - ACHIEVEMENTS
let achievements = {
    firstWater: false,
    goldenHunter: false,
    waterMaster: false,
    pumpOperator: false
};

let achievementMessage = "";
let achievementMessageTime = 0;

// PHASE 21 - TIMER
let gameTime = 60;
let lastFrameTime = 0;
let timerWarningShown = false;

// PHASE 21 - MOVING CART
let mineCart = {
    x: 100,
    y: 220,
    width: 75,
    height: 35,
    speed: 2.5
};

// PHASE 21 - FALLING ROCKS
let fallingRocks = [];
let rockSpawnTimer = 0;
let rockHitCooldown = 0;

// PHASE 21 - SPEED BOOST
let speedBoost = {
    x: 370,
    y: 190,
    visible: true,
    phase: 0
};

let speedBoostTime = 0;
let normalPlayerSpeed = 3;

const player = {
    x: 400,
    y: 410,
    width: 65,
    height: 38,
    speed: 3
};

// WATER PARCEL POSITIONS
const level1Water = [
    { x: 120, y: 400, radius: 9 },
    { x: 220, y: 390, radius: 9 },
    { x: 320, y: 420, radius: 9 },
    { x: 430, y: 390, radius: 9 },
    { x: 700, y: 410, radius: 9 }
];

const level2Water = [
    { x: 100, y: 400, radius: 9 },
    { x: 190, y: 350, radius: 9 },
    { x: 280, y: 420, radius: 9 },
    { x: 370, y: 350, radius: 9 },
    { x: 450, y: 410, radius: 9 },
    { x: 540, y: 390, radius: 9 },
    { x: 650, y: 420, radius: 9 },
    { x: 730, y: 350, radius: 9 }
];

let waterParcels = [];
const keys = {};

// PHASE 23 - UI & ANIMATION IMPROVEMENTS
let visualTime = 0;
let visualParticles = [];
let screenFlash = 0;

function injectPhase23Styles() {
    if (document.getElementById("phase23Styles")) return;

    const style = document.createElement("style");
    style.id = "phase23Styles";

    style.textContent = `
        #phase22GameControls button {
            transition: transform .18s ease, background .18s ease,
                        box-shadow .18s ease;
        }

        #phase22GameControls button:hover:not(:disabled) {
            transform: translateY(-2px) scale(1.04);
            background: #176080 !important;
            box-shadow: 0 0 14px rgba(108,207,246,.45);
        }

        #phase22GameControls button:active:not(:disabled) {
            transform: scale(.96);
        }

        #progressBar {
            transition: width .35s ease;
        }

        #message {
            transition: color .2s ease, transform .2s ease;
        }

        .phase23-screen-enter {
            animation: phase23ScreenEnter .42s ease both;
        }

        @keyframes phase23ScreenEnter {
            from {
                opacity: 0;
                transform: translateY(10px) scale(.99);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
    `;

    document.head.appendChild(style);
}

function animateScreen(element) {
    if (!element) return;

    element.classList.remove("phase23-screen-enter");
    void element.offsetWidth;
    element.classList.add("phase23-screen-enter");
}

function createVisualParticles(x, y, color, count = 10, power = 2.5) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = .7 + Math.random() * power;

        visualParticles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 30 + Math.random() * 18,
            maxLife: 48,
            size: 2 + Math.random() * 3,
            color
        });
    }
}

function updateVisualEffects(deltaTime) {
    visualTime += deltaTime;

    const step = Math.min(deltaTime / 16.67, 3);

    visualParticles.forEach(p => {
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vy += .035 * step;
        p.life -= step;
    });

    visualParticles = visualParticles.filter(p => p.life > 0);

    if (screenFlash > 0) {
        screenFlash = Math.max(0, screenFlash - step);
    }
}

function drawVisualEffects() {
    visualParticles.forEach(p => {
        ctx.save();

        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });

    if (screenFlash > 0) {
        ctx.save();

        ctx.globalAlpha = Math.min(.16, screenFlash * .025);
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.restore();
    }
}

// RESET GAME
function resetGame() {
    visualParticles = [];
    screenFlash = 0;

    score = 0;
    collectedWater = 0;
    transferredWater = 0;

    maxWater = level === 1 ? 5 : 8;
    challengeTarget = maxWater;
    gameTime = level === 1 ? 60 : 30;

    player.speed = level === 1 ? 3 : 3.5;
    normalPlayerSpeed = player.speed;

    pumpActive = false;
    pumpRotation = 0;

    bonusScore = 0;
    bonusCollected = false;

    challengeCompleted = false;
    totalWaterCollected = 0;

    timerWarningShown = false;
    lastFrameTime = 0;

    fallingRocks = [];
    rockSpawnTimer = 0;
    rockHitCooldown = 0;

    mineCart.x = 100;
    mineCart.speed = level === 1 ? 2.5 : 4;

    speedBoost.visible = true;
    speedBoost.phase = Math.random() * 6;
    speedBoostTime = 0;

    achievements = {
        firstWater: false,
        goldenHunter: false,
        waterMaster: false,
        pumpOperator: false
    };

    achievementMessage = "";
    achievementMessageTime = 0;

    player.x = 400;
    player.y = 410;

    const selectedWater =
        level === 1 ? level1Water : level2Water;

    waterParcels = selectedWater.map(parcel => ({
        ...parcel,
        phase: Math.random() * 6
    }));

    if (level === 1) {
        bonusParcels = [
            {
                x: 180,
                y: 280,
                radius: 13,
                visible: true,
                phase: Math.random() * 6
            }
        ];
    } else {
        bonusParcels = [
            {
                x: 180,
                y: 280,
                radius: 13,
                visible: true,
                phase: Math.random() * 6
            },
            {
                x: 550,
                y: 170,
                radius: 13,
                visible: true,
                phase: Math.random() * 6
            }
        ];
    }

    updateHUD();
    updateAchievementDisplay();
}

// UPDATE HUD
function updateHUD() {
    scoreDisplay.textContent = score;
    waterDisplay.textContent = collectedWater;
    cisternDisplay.textContent = transferredWater;
    levelDisplay.textContent = level;

    pumpStatusDisplay.textContent =
        pumpActive ? "ON" : "OFF";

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

// ACHIEVEMENT DISPLAY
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

// UNLOCK ACHIEVEMENT
function unlockAchievement(name, key) {
    if (achievements[key]) return;

    achievements[key] = true;

    achievementMessage = "🏆 Achievement Unlocked: " + name;
    achievementMessageTime = 180;

    messageDisplay.textContent = achievementMessage;
    updateAchievementDisplay();
}
// DRAW ACHIEVEMENT NOTIFICATION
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

// DRAW MINE
function drawMine() {
    ctx.fillStyle = "#172b37";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#29495b";
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, 740, 440);

    const rocks = [
        [70, 100, 25],
        [180, 180, 18],
        [300, 90, 22],
        [470, 130, 20],
        [720, 190, 25],
        [100, 300, 18],
        [350, 330, 24],
        [720, 350, 20]
    ];

    rocks.forEach(rock => {
        ctx.fillStyle = "#53616b";
        ctx.beginPath();
        ctx.arc(rock[0], rock[1], rock[2], 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.fillStyle = "#18c9ff";

    [
        [150, 150],
        [260, 250],
        [500, 100],
        [680, 250],
        [380, 450]
    ].forEach(point => {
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

// DRAW VEHICLE
function drawVehicle() {
    const bounce = Math.sin(visualTime / 110) * 2;
    const wheelRotation = visualTime / 100;

    ctx.save();
    ctx.translate(0, bounce);

    ctx.fillStyle = "#1686c5";
    ctx.fillRect(
        player.x - 32,
        player.y - 19,
        64,
        30
    );

    ctx.fillStyle = "#8de5ff";
    ctx.fillRect(
        player.x - 13,
        player.y - 34,
        29,
        17
    );

    ctx.fillStyle = "#f5ce42";
    ctx.fillRect(
        player.x + 23,
        player.y - 12,
        9,
        7
    );

    [-20, 20].forEach(offset => {
        ctx.save();
        ctx.translate(player.x + offset, player.y + 13);
        ctx.rotate(wheelRotation);

        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#aaa";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.moveTo(0, -5);
        ctx.lineTo(0, 5);
        ctx.stroke();

        ctx.restore();
    });

    ctx.fillStyle = "#fff";
    ctx.font = "10px Arial";
    ctx.fillText("CA-01", player.x - 13, player.y + 1);

    ctx.restore();
}

// DRAW PUMP
function drawPump() {
    ctx.fillStyle = "#8a969d";
    ctx.fillRect(500, 310, 12, 65);
    ctx.fillRect(690, 310, 12, 65);

    ctx.fillStyle = pumpActive
        ? "#178e72"
        : "#647681";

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

// DRAW CISTERN
function drawCistern() {
    ctx.fillStyle = "#657d8a";
    ctx.fillRect(625, 65, 110, 75);

    ctx.fillStyle = "#0b2638";
    ctx.fillRect(632, 72, 96, 60);

    const waterHeight =
        (transferredWater / maxWater) * 60;

    ctx.fillStyle = "#12bdf2";
    ctx.fillRect(
        632,
        132 - waterHeight,
        96,
        waterHeight
    );

    ctx.strokeStyle = "#d6e8ef";
    ctx.strokeRect(625, 65, 110, 75);

    ctx.fillStyle = "#fff";
    ctx.fillText("UPPER CISTERN", 625, 55);
}

// DRAW WATER PARCELS
function drawWater() {
    waterParcels.forEach(parcel => {
        const bob = Math.sin(
            Date.now() / 250 + parcel.phase
        ) * 3;

        ctx.save();
        ctx.shadowColor = "#14caff";
        ctx.shadowBlur = 10;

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
        ctx.restore();
    });
}

// DRAW GOLDEN BONUSES
function drawBonusParcel() {
    bonusParcels.forEach(parcel => {
        if (!parcel.visible) return;

        const bob = Math.sin(
            Date.now() / 200 + parcel.phase
        ) * 5;

        ctx.save();

        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = 20;

        ctx.fillStyle = "#ffd700";
        ctx.beginPath();

        ctx.arc(
            parcel.x,
            parcel.y + bob,
            parcel.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px Arial";

        ctx.fillText(
            "+50",
            parcel.x - 12,
            parcel.y - 20 + bob
        );

        for (let i = 0; i < 4; i++) {
            const angle = visualTime / 300 + i * Math.PI / 2;
            const sx = parcel.x + Math.cos(angle) * 20;
            const sy = parcel.y + bob + Math.sin(angle) * 20;

            ctx.fillStyle = "#fff7b0";
            ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }

        ctx.restore();
    });
}

// COLLECT GOLDEN BONUS
function collectBonus() {
    bonusParcels.forEach(parcel => {
        if (!parcel.visible) return;

        const dx = player.x - parcel.x;
        const dy = player.y - parcel.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 35) {
            parcel.visible = false;
            bonusCollected = true;

            bonusScore += 50;
            score += 50;

            createVisualParticles(
                parcel.x,
                parcel.y,
                "#ffd700",
                20,
                4
            );

            screenFlash = 5;

            unlockAchievement(
                "Golden Hunter",
                "goldenHunter"
            );

            messageDisplay.textContent =
                "GOLDEN BONUS COLLECTED! +50 POINTS!";

            updateHUD();
        }
    });
}

// DRAW MOVING MINE CART
function drawMineCart() {
    ctx.fillStyle = "#9b5b27";

    ctx.fillRect(
        mineCart.x,
        mineCart.y,
        mineCart.width,
        mineCart.height
    );

    ctx.fillStyle = "#f3b34c";

    ctx.fillRect(
        mineCart.x + 10,
        mineCart.y - 10,
        55,
        10
    );

    [-1, 1].forEach((_, index) => {
        const wheelX = mineCart.x + (index === 0 ? 15 : 60);

        ctx.save();
        ctx.translate(wheelX, mineCart.y + 38);
        ctx.rotate(visualTime / 90);

        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#bbb";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.moveTo(0, -5);
        ctx.lineTo(0, 5);
        ctx.stroke();

        ctx.restore();
    });
}

// UPDATE MOVING CART
function updateMineCart() {
    mineCart.x += mineCart.speed;

    if (mineCart.x > 700 || mineCart.x < 50) {
        mineCart.speed *= -1;
    }

    const hit =
        Math.abs(player.x - (mineCart.x + 37)) < 55 &&
        Math.abs(player.y - mineCart.y) < 35;

    if (hit && rockHitCooldown <= 0) {
        gameTime = Math.max(0, gameTime - 3);
        rockHitCooldown = 60;

        messageDisplay.textContent =
            "Mine Cart Hit! 3 Seconds Lost!";
    }
}

// CREATE FALLING ROCK
function createFallingRock() {
    fallingRocks.push({
        x: 60 + Math.random() * 680,
        y: 45,
        radius: 12,
        speed: level === 1
            ? 2 + Math.random() * 1.5
            : 3 + Math.random() * 2
    });
}

// DRAW FALLING ROCKS
function drawFallingRocks() {
    fallingRocks.forEach(rock => {
        ctx.fillStyle = "#89949c";
        ctx.beginPath();

        ctx.arc(
            rock.x,
            rock.y,
            rock.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });
}

// UPDATE FALLING ROCKS
function updateFallingRocks(deltaTime) {
    rockSpawnTimer += deltaTime;

    const spawnInterval = level === 1 ? 3000 : 1800;

    if (rockSpawnTimer >= spawnInterval) {
        createFallingRock();
        rockSpawnTimer = 0;
    }

    fallingRocks.forEach(rock => {
        rock.y += rock.speed;

        const dx = player.x - rock.x;
        const dy = player.y - rock.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 28 && rockHitCooldown <= 0) {
            gameTime = Math.max(0, gameTime - 5);
            rockHitCooldown = 60;
            rock.y = 600;

            messageDisplay.textContent =
                "FALLING ROCK HIT! 5 SECONDS LOST!";
        }
    });

    fallingRocks = fallingRocks.filter(
        rock => rock.y < 500
    );
}
// DRAW SPEED BOOST
function drawSpeedBoost() {
    if (!speedBoost.visible) return;

    const bob = Math.sin(
        Date.now() / 200 + speedBoost.phase
    ) * 5;

    ctx.save();

    ctx.shadowColor = "#39ff88";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "#39ff88";
    ctx.beginPath();

    ctx.arc(
        speedBoost.x,
        speedBoost.y + bob,
        14,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#102b1c";
    ctx.font = "bold 17px Arial";

    ctx.fillText(
        "S",
        speedBoost.x - 5,
        speedBoost.y + 6 + bob
    );

    ctx.restore();
}

// COLLECT SPEED BOOST
function collectSpeedBoost() {
    if (!speedBoost.visible) return;

    const dx = player.x - speedBoost.x;
    const dy = player.y - speedBoost.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 35) {
        speedBoost.visible = false;

        player.speed = normalPlayerSpeed * 2;
        speedBoostTime = 5000;

        createVisualParticles(
            speedBoost.x,
            speedBoost.y,
            "#39ff88",
            18,
            3
        );

        messageDisplay.textContent =
            "SPEED BOOST ACTIVATED!";

        updateHUD();
    }
}

// UPDATE PLAYER
function updatePlayer() {
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;

    player.x = Math.max(
        45,
        Math.min(755, player.x)
    );

    player.y = Math.max(
        65,
        Math.min(455, player.y)
    );
}

// CHALLENGE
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


// COLLECT WATER
function collectWater() {
    waterParcels = waterParcels.filter(parcel => {
        const dx = player.x - parcel.x;
        const dy = player.y - parcel.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 35) {
            collectedWater++;
            totalWaterCollected++;
            score += 10;

            // Blue water particle animation
            createVisualParticles(
                parcel.x,
                parcel.y,
                "#14caff",
                14,
                3
            );

            // Water collection score animation
            createVisualParticles(
                parcel.x,
                parcel.y - 15,
                "#ffffff",
                6,
                2
            );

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
                "Water Parcel Collected! +10";

            updateHUD();
            checkChallenge();

            return false;
        }

        return true;
    });
}

// TIMER DISPLAY
function drawTimer() {
    ctx.save();

    ctx.fillStyle = gameTime <= 10
        ? "#ff3333"
        : "#ffffff";

    ctx.font = "bold 20px Arial";
    ctx.textAlign = "right";

    ctx.fillText(
        "TIME: " + Math.ceil(gameTime) + "s",
        canvas.width - 40,
        65
    );

    ctx.textAlign = "left";
    ctx.restore();
}

// UPDATE TIMER
function updateTimer(deltaTime) {
    gameTime -= deltaTime / 1000;

    if (gameTime <= 10 && !timerWarningShown) {
        timerWarningShown = true;

        messageDisplay.textContent =
            "WARNING! ONLY 10 SECONDS LEFT!";
    }

    if (gameTime <= 0) {
        gameTime = 0;
        gameOver();
    }
}

// UPDATE GAME STATE
function setGameState(newState) {
    gameState = newState;

    gameRunning =
        newState === GAME_STATES.READY ||
        newState === GAME_STATES.PLAYING;

    updateGameControlButtons();
}

// CREATE PAUSE AND RESTART BUTTONS
function createGameControls() {
    if (pauseButton && restartButton) return;

    const controlStyle = `
        padding: 10px 16px;
        border: 1px solid #6ccff6;
        border-radius: 8px;
        background: #102b3b;
        color: white;
        font-weight: bold;
        cursor: pointer;
        margin: 4px;
        z-index: 1000;
    `;

    pauseButton = document.createElement("button");
    pauseButton.id = "phase22PauseBtn";
    pauseButton.textContent = "⏸ Pause";
    pauseButton.style.cssText = controlStyle;
    pauseButton.addEventListener("click", togglePause);

    restartButton = document.createElement("button");
    restartButton.id = "phase22RestartBtn";
    restartButton.textContent = "↻ Restart";
    restartButton.style.cssText = controlStyle;

    restartButton.addEventListener("click", () => {
        startGame(level);
    });

    const controls = document.createElement("div");
    controls.id = "phase22GameControls";

    controls.style.cssText = `
        position: fixed;
        top: 12px;
        right: 16px;
        display: none;
        z-index: 1000;
    `;

    controls.appendChild(pauseButton);
    controls.appendChild(restartButton);

    document.body.appendChild(controls);
}

function updateGameControlButtons() {
    const controls =
        document.getElementById("phase22GameControls");

    if (!controls) return;

    const active =
        gameState === GAME_STATES.READY ||
        gameState === GAME_STATES.PLAYING ||
        gameState === GAME_STATES.PAUSED;

    controls.style.display = active ? "block" : "none";

    if (pauseButton) {
        pauseButton.textContent =
            gameState === GAME_STATES.PAUSED
                ? "▶ Resume"
                : "⏸ Pause";

        pauseButton.disabled =
            gameState === GAME_STATES.READY;
    }
}

// DRAW STATE OVERLAY
function drawStateOverlay(title, subtitle) {
    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd45c";
    ctx.font = "bold 42px Arial";

    ctx.fillText(
        title,
        canvas.width / 2,
        canvas.height / 2 - 12
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Arial";

    ctx.fillText(
        subtitle,
        canvas.width / 2,
        canvas.height / 2 + 28
    );

    ctx.textAlign = "left";
    ctx.restore();
}

// PAUSE / RESUME GAME
function togglePause() {
    if (gameState === GAME_STATES.PLAYING) {
        setGameState(GAME_STATES.PAUSED);
        cancelAnimationFrame(animationId);

        drawPauseScreen();

        messageDisplay.textContent =
            "Game Paused. Press P or Resume to continue.";

        return;
    }

    if (gameState === GAME_STATES.PAUSED) {
        setGameState(GAME_STATES.PLAYING);

        lastFrameTime = 0;

        messageDisplay.textContent = "Game Resumed!";

        animationId = requestAnimationFrame(gameLoop);
    }
}

// DRAW PAUSE SCREEN
function drawPauseScreen() {
    drawMine();
    drawCistern();
    drawPump();
    drawWater();
    drawBonusParcel();
    drawMineCart();
    drawFallingRocks();
    drawSpeedBoost();
    drawVehicle();
    drawTimer();
    drawAchievementNotification();

    drawStateOverlay(
        "PAUSED",
        "Press P or click Resume to continue"
    );
}
// RESTART CURRENT LEVEL
function restartCurrentLevel() {
    startGame(level);
}

// GAME OVER
function gameOver() {
    setGameState(GAME_STATES.GAME_OVER);
    cancelAnimationFrame(animationId);

    messageDisplay.textContent = "TIME UP! TRY AGAIN!";

    document.getElementById("endGameTitle").textContent =
        "GAME OVER!";

    document.getElementById("endGameMessage").textContent =
        "Time is up! Try again.";

    document.getElementById("endGameScore").textContent = score;

    document.getElementById("replayCurrentBtn").textContent =
        "↻ Replay Level";

    document.getElementById("nextLevelBtn").classList.add("hidden");

    gameScreen.classList.remove("hidden");
    completeScreen.classList.add("hidden");

    document.getElementById("endGameOverlay").classList.remove("hidden");
}

// TOGGLE PUMP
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
        ? "Pump Activated! Press E to transfer water."
        : "Pump Deactivated.";

    updateHUD();
}

// TRANSFER WATER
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

    createVisualParticles(600, 297, "#14caff", 12, 3);

    unlockAchievement(
        "Pump Operator",
        "pumpOperator"
    );

    messageDisplay.textContent =
        "Water Transferred Successfully!";

    updateHUD();

    if (transferredWater === maxWater) {
        completeLevel();
    }   
}

// E KEY
function handleEKey() {
    if (!pumpActive) {
        togglePump();
    } else {
        transferWater();
    }
}



function completeLevel() {
    setGameState(GAME_STATES.LEVEL_COMPLETED);
    cancelAnimationFrame(animationId);

    if (level === 1) {
        level2Unlocked = true;

        localStorage.setItem(
            "cobaltLevel2Unlocked",
            "true"
        );

        document.getElementById("endGameTitle").textContent =
            "LEVEL 1 COMPLETED!";

        document.getElementById("endGameMessage").textContent =
            "Excellent! Level 2 is unlocked.";

        document.getElementById("nextLevelBtn").classList.remove("hidden");

    } else {
        document.getElementById("endGameTitle").textContent =
            "LEVEL 2 COMPLETED!";

        document.getElementById("endGameMessage").textContent =
            "Congratulations! You completed the game.";

        document.getElementById("nextLevelBtn").classList.add("hidden");
    }

    document.getElementById("endGameScore").textContent = score;

    gameScreen.classList.remove("hidden");
    completeScreen.classList.add("hidden");

    document.getElementById("endGameOverlay").classList.remove("hidden");
}

// GAME LOOP
function gameLoop(timestamp = 0) {
    if (!gameRunning) return;

    const deltaTime = lastFrameTime
        ? Math.min(timestamp - lastFrameTime, 50)
        : 16;

    lastFrameTime = timestamp;

    // READY STATE
    if (gameState === GAME_STATES.READY) {
        updateVisualEffects(deltaTime);

        drawMine();
        drawCistern();
        drawPump();
        drawWater();
        drawBonusParcel();
        drawMineCart();
        drawFallingRocks();
        drawSpeedBoost();
        drawVehicle();
        drawVisualEffects();

        readyCountdownTimer += deltaTime;

        if (readyCountdownTimer >= 1000) {
            readyCountdown--;
            readyCountdownTimer = 0;
        }

        if (readyCountdown > 0) {
            drawStateOverlay(
                String(readyCountdown),
                "Get Ready!"
            );
        } else {
            setGameState(GAME_STATES.PLAYING);

            messageDisplay.textContent =
                "GO! Collect water and fill the cistern!";

            lastFrameTime = timestamp;
        }

        animationId = requestAnimationFrame(gameLoop);
        return;
    }

    if (gameState !== GAME_STATES.PLAYING) return;

    updateVisualEffects(deltaTime);
    updateTimer(deltaTime);

    if (gameState !== GAME_STATES.PLAYING) return;

    updatePlayer();

    if (pumpActive) {
        pumpRotation += 0.06;
    }

    if (rockHitCooldown > 0) {
        rockHitCooldown--;
    }

    if (speedBoostTime > 0) {
        speedBoostTime -= deltaTime;

        if (speedBoostTime <= 0) {
            player.speed = normalPlayerSpeed;

            messageDisplay.textContent =
                "Speed Boost Finished!";
        }
    }

    updateMineCart();
    updateFallingRocks(deltaTime);

    collectWater();
    collectBonus();
    collectSpeedBoost();

    drawMine();
    drawCistern();
    drawPump();

    drawWater();
    drawBonusParcel();

    drawMineCart();
    drawFallingRocks();
    drawSpeedBoost();

    drawVehicle();
    drawTimer();

    drawAchievementNotification();
    drawVisualEffects();

    animationId = requestAnimationFrame(gameLoop);
}

// START GAME
function startGame(selectedLevel = 1) {
    cancelAnimationFrame(animationId);

    level = selectedLevel;
    resetGame();

    homeScreen.classList.add("hidden");
    completeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
document.getElementById("endGameOverlay").classList.add("hidden");
    animateScreen(gameScreen);

    messageDisplay.textContent =
        level === 1
            ? "LEVEL 1: Beginner Mine - Collect 5 Water Parcels!"
            : "LEVEL 2: Advanced Mine - Collect 8 Water Parcels!";

    readyCountdown = 3;
    readyCountdownTimer = 0;
    lastFrameTime = 0;

    createGameControls();
    setGameState(GAME_STATES.READY);

    animationId = requestAnimationFrame(gameLoop);
}

// STOP GAME
function stopGame() {
    setGameState(GAME_STATES.HOME);
    cancelAnimationFrame(animationId);
}

// GO HOME
function goHome() {
    stopGame();

    gameScreen.classList.add("hidden");
    completeScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    animateScreen(homeScreen);
}

// BUTTONS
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
});document.getElementById("replayCurrentBtn").addEventListener("click", () => {
    startGame(level);
});

document.getElementById("nextLevelBtn").addEventListener("click", () => {
    if (level === 1 && level2Unlocked) {
        startGame(2);
    }
});
// KEYBOARD CONTROLS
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
        gameState === GAME_STATES.PLAYING
    ) {
        handleEKey();
    }

    if (event.key.toLowerCase() === "p" && !event.repeat) {
        togglePause();
    }

    if (
        event.key.toLowerCase() === "r" &&
        !event.repeat &&
        [GAME_STATES.PLAYING, GAME_STATES.PAUSED].includes(gameState)
    ) {
        restartCurrentLevel();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

// INITIAL SETUP
injectPhase23Styles();

document.getElementById("playLevel2Btn").disabled =
    !level2Unlocked;

setGameState(GAME_STATES.HOME);
updateHUD();