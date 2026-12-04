
const startBtn = document.getElementById("startBtn");
const instructionBtn = document.getElementById("instructionBtn");
const backBtn = document.getElementById("backBtn");

const instructions = document.getElementById("instructions");
const message = document.getElementById("message");

startBtn.addEventListener("click", function() {
    message.textContent = "Game is preparing... Get Ready!";
});

instructionBtn.addEventListener("click", function() {
    instructions.classList.remove("hidden");
    message.classList.add("hidden");
});

backBtn.addEventListener("click", function() {
    instructions.classList.add("hidden");
    message.classList.remove("hidden");
});
