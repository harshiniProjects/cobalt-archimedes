
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const completeScreen = document.getElementById("completeScreen");

const level1Btn = document.getElementById("level1Btn");
const level2Btn = document.getElementById("level2Btn");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const replayBtn = document.getElementById("replayBtn");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelDisplay = document.getElementById("levelDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const waterDisplay = document.getElementById("waterDisplay");
const cisternDisplay = document.getElementById("cisternDisplay");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const messageDisplay = document.getElementById("messageDisplay");

const keys = {};
let animationId = null;
let gameRunning = false;

let currentLevel = 1;
let score = 0;
let collectedWater = 0;
let transferredWater = 0;
const maxWater = 5;

let level2Unlocked = localStorage.getItem("cobaltLevel2Unlocked") === "true";

const player = {
  x: 120,
  y: 390,
  width: 75,
  height: 42,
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

function updateLevelButtons() {
  level2Btn.disabled = !level2Unlocked;
  level2Btn.textContent = level2Unlocked
    ? "Level 2 – Unlocked"
    : "Level 2 – Locked";

  document.getElementById("unlockMessage").textContent =
    level2Unlocked
      ? "Level 2 is unlocked! Start your next mining mission."
      : "Complete Level 1 to unlock Level 2.";
}

function showScreen(screen) {
  homeScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  completeScreen.classList.add("hidden");
  screen.classList.remove("hidden");
}

function resetPlayer() {
  player.x = 120;
  player.y = 390;
  player.velocityX = 0;
  player.velocityY = 0;
}

function resetWater() {
  waterParcels = initialWaterParcels.map(parcel => ({ ...parcel }));
  collectedWater = 0;
  transferredWater = 0;
  pump.rotation = 0;
}

function updateHUD() {
  levelDisplay.textContent = currentLevel;
  scoreDisplay.textContent = score;
  waterDisplay.textContent = collectedWater;
  cisternDisplay.textContent = `${transferredWater} / ${maxWater}`;

  const percentage = Math.round((transferredWater / maxWater) * 100);
  progressBar.style.width = percentage + "%";
  progressText.textContent = percentage + "% completed";
}

function startGame(level) {
  currentLevel = level;
  score = 0;
  resetPlayer();
  resetWater();
  updateHUD();

  messageDisplay.textContent = currentLevel === 1
    ? "Level 1: Collect and transfer 5 water parcels."
    : "Level 2: Your next mining mission begins!";

  showScreen(gameScreen);
  gameRunning = true;

  cancelAnimationFrame(animationId);
  gameLoop();
}

function stopGame() {
  gameRunning = false;
  cancelAnimationFrame(animationId);
  animationId = null;
}

function goHome() {
  stopGame();
  showScreen(homeScreen);
  updateLevelButtons();
}

function updatePlayer() {
  if (keys["ArrowUp"]) player.velocityY -= player.acceleration;
  if (keys["ArrowDown"]) player.velocityY += player.acceleration;
  if (keys["ArrowLeft"]) player.velocityX -= player.acceleration;
  if (keys["ArrowRight"]) player.velocityX += player.acceleration;

  player.velocityX *= player.friction;
  player.velocityY *= player.friction;

  const speed = Math.hypot(player.velocityX, player.velocityY);

  if (speed > player.maxSpeed) {
    player.velocityX = (player.velocityX / speed) * player.maxSpeed;
    player.velocityY = (player.velocityY / speed) * player.maxSpeed;
  }

  player.x += player.velocityX;
  player.y += player.velocityY;

  player.x = Math.max(45, Math.min(755 - player.width, player.x));
  player.y = Math.max(90, Math.min(440 - player.height, player.y));
}

function drawMine() {
  ctx.fillStyle = "#26343b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#354a53";
  ctx.lineWidth = 2;

  for (let x = 0; x < 800; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }

  for (let y = 0; y < 500; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#52616a";
  ctx.fillRect(0, 0, 800, 55);

  ctx.fillStyle = "#d4e2e8";
  ctx.font = "bold 17px Arial";
  ctx.fillText("COBALT UNDERGROUND MINE", 20, 34);

  drawMineZones();
  drawRocks();
  drawCrystals();
  drawCistern();
}

function drawMineZones() {
  const zones = [
    { x: 45, y: 75, w: 250, h: 145, label: "MINING ZONE" },
    { x: 45, y: 270, w: 350, h: 165, label: "WATER COLLECTION" },
    { x: 440, y: 170, w: 315, h: 265, label: "PUMP STATION" }
  ];

  zones.forEach(zone => {
    ctx.strokeStyle = "#637983";
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(zone.x, zone.y, zone.w, zone.h);
    ctx.setLineDash([]);

    ctx.fillStyle = "#a9bbc3";
    ctx.font = "12px Arial";
    ctx.fillText(zone.label, zone.x + 10, zone.y + 20);
  });
}

function drawRocks() {
  const rocks = [
    [80, 160, 25], [180, 115, 18], [330, 170, 22],
    [390, 300, 20], [80, 330, 18], [740, 120, 22],
    [690, 450, 20], [510, 430, 17]
  ];

  rocks.forEach(rock => {
    ctx.fillStyle = "#56636a";
    ctx.beginPath();
    ctx.arc(rock[0], rock[1], rock[2], 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCrystals() {
  const crystals = [
    [130, 130], [260, 180], [350, 110], [720, 350]
  ];

  crystals.forEach(crystal => {
    ctx.fillStyle = "#19c8e6";
    ctx.beginPath();
    ctx.moveTo(crystal[0], crystal[1] - 13);
    ctx.lineTo(crystal[0] + 9, crystal[1]);
    ctx.lineTo(crystal[0], crystal[1] + 13);
    ctx.lineTo(crystal[0] - 9, crystal[1]);
    ctx.closePath();
    ctx.fill();
  });
}

function drawVehicle() {
  const x = player.x;
  const y = player.y;

  ctx.fillStyle = "#1685b5";
  ctx.fillRect(x, y + 12, player.width, 25);

  ctx.fillStyle = "#f2b84b";
  ctx.fillRect(x + 15, y, 40, 18);

  ctx.fillStyle = "#a9e5f0";
  ctx.fillRect(x + 22, y + 3, 26, 10);

  ctx.fillStyle = "#fff1a6";
  ctx.fillRect(x + 68, y + 18, 7, 8);

  drawWheel(x + 16, y + 39);
  drawWheel(x + 58, y + 39);
}

function drawWheel(x, y) {
  ctx.fillStyle = "#101820";
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#9eabb1";
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawScrewPump() {
  const x = pump.x;
  const y = pump.y;

  ctx.fillStyle = "#687982";
  ctx.fillRect(x - 75, y + 45, 150, 12);

  ctx.fillStyle = "#a4b6bd";
  ctx.fillRect(x - 65, y - 12, 130, 22);

  ctx.save();
  ctx.translate(x, y - 1);
  ctx.rotate(pump.rotation);

  ctx.strokeStyle = "#e3b45a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.stroke();

  ctx.strokeStyle = "#f2d18b";
  ctx.lineWidth = 5;
  ctx.beginPath();

  for (let i = -55; i <= 55; i += 15) {
    ctx.moveTo(i, -12);
    ctx.lineTo(i + 9, 12);
  }

  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#d8e4e8";
  ctx.font = "12px Arial";
  ctx.fillText("ARCHIMEDES PUMP", x - 60, y + 75);
}

function drawCistern() {
  ctx.fillStyle = "#71838b";
  ctx.fillRect(625, 65, 125, 75);

  ctx.fillStyle = "#17232b";
  ctx.fillRect(635, 75, 105, 55);

  const fillHeight = (transferredWater / maxWater) * 55;

  ctx.fillStyle = "#159bd0";
  ctx.fillRect(635, 130 - fillHeight, 105, fillHeight);

  ctx.strokeStyle = "#d0dce1";
  ctx.strokeRect(625, 65, 125, 75);

  ctx.fillStyle = "#e7f0f3";
  ctx.font = "12px Arial";
  ctx.fillText("UPPER CISTERN", 635, 58);
}

function drawWaterParcels() {
  waterParcels.forEach(parcel => {
    const bob = Math.sin(Date.now() / 250 + parcel.phase) * 3;

    ctx.fillStyle = "#19bde8";
    ctx.beginPath();
    ctx.arc(parcel.x, parcel.y + bob, parcel.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#b9f2ff";
    ctx.beginPath();
    ctx.arc(parcel.x - 3, parcel.y - 3 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

function collectWater() {
  waterParcels = waterParcels.filter(parcel => {
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;

    const distance = Math.hypot(
      playerCenterX - parcel.x,
      playerCenterY - parcel.y
    );

    if (distance < 48) {
      collectedWater++;
      score += 10;
      messageDisplay.textContent = "Water parcel collected!";
      updateHUD();
      return false;
    }

    return true;
  });

  if (waterParcels.length === 0 && collectedWater === 0) {
    messageDisplay.textContent = "All water parcels collected or transferred!";
  }
}

function updatePump() {
  pump.rotation += pump.rotationSpeed;
}

function transferWater() {
  const playerCenterX = player.x + player.width / 2;
  const playerCenterY = player.y + player.height / 2;

  const distance = Math.hypot(
    playerCenterX - pump.x,
    playerCenterY - pump.y
  );

  if (distance > 150) {
    messageDisplay.textContent = "Move closer to the pump!";
    return;
  }

  if (collectedWater <= 0) {
    messageDisplay.textContent = "Collect water parcels first!";
    return;
  }

  if (transferredWater >= maxWater) {
    messageDisplay.textContent = "Cistern is already full!";
    return;
  }

  collectedWater--;
  transferredWater++;
  score += 20;

  updateHUD();
  messageDisplay.textContent = "Water transferred to upper cistern!";

  if (transferredWater === maxWater) {
    completeLevel();
  }
}

function completeLevel() {
  stopGame();

  if (currentLevel === 1) {
    level2Unlocked = true;
    localStorage.setItem("cobaltLevel2Unlocked", "true");
    updateLevelButtons();

    document.getElementById("completeTitle").textContent = "LEVEL 1 COMPLETED!";
    document.getElementById("completeMessage").textContent =
      "Excellent work! Level 2 is now unlocked.";

    nextLevelBtn.classList.remove("hidden");
    nextLevelBtn.textContent = "Play Level 2";
  } else {
    document.getElementById("completeTitle").textContent = "LEVEL 2 COMPLETED!";
    document.getElementById("completeMessage").textContent =
      "Amazing! You completed the Level 2 mission.";

    nextLevelBtn.classList.add("hidden");
  }

  document.getElementById("finalScore").textContent =
    "Final Score: " + score;

  showScreen(completeScreen);
}

function drawGame() {
  drawMine();
  drawWaterParcels();
  drawScrewPump();
  drawVehicle();
}

function gameLoop() {
  if (!gameRunning) return;

  updatePlayer();
  updatePump();
  collectWater();
  drawGame();

  animationId = requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", event => {
  if (
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
      .includes(event.key)
  ) {
    event.preventDefault();
  }

  keys[event.key] = true;

  if (
    event.key.toLowerCase() === "e" &&
    gameRunning &&
    !event.repeat
  ) {
    transferWater();
  }
});

document.addEventListener("keyup", event => {
  keys[event.key] = false;
});

level1Btn.addEventListener("click", () => startGame(1));

level2Btn.addEventListener("click", () => {
  if (level2Unlocked) {
    startGame(2);
  }
});

nextLevelBtn.addEventListener("click", () => {
  if (level2Unlocked) {
    startGame(2);
  }
});

replayBtn.addEventListener("click", () => {
  startGame(currentLevel);
});

document.getElementById("gameHomeBtn").addEventListener("click", goHome);
document.getElementById("completeHomeBtn").addEventListener("click", goHome);

document.getElementById("instructionsBtn").addEventListener("click", () => {
  document.getElementById("instructions").classList.toggle("hidden");
});

updateLevelButtons();
showScreen(homeScreen);
