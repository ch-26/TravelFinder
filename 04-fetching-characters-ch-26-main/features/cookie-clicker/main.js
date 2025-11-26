import { PLAYER_ONE } from "../../constants/players.js";
import { PLAYER_TWO } from "../../constants/players.js";

const savedPlayer = JSON.parse(localStorage.getItem("selectedPlayer"));

let players;
if (
  //if player is the custom player
  savedPlayer &&
  savedPlayer.name !== PLAYER_ONE.name &&
  savedPlayer.name !== PLAYER_TWO.name
) {
  players = {
    PLAYER_ONE: { ...savedPlayer, id: "PLAYER_ONE" },
    PLAYER_TWO: { ...PLAYER_TWO, id: "PLAYER_TWO" },
  };
}

//if player chooses player 2
else if (savedPlayer && savedPlayer.name === PLAYER_TWO.name) {
  players = {
    PLAYER_ONE: { ...PLAYER_TWO, id: "PLAYER_ONE" },
    PLAYER_TWO: { ...PLAYER_ONE, id: "PLAYER_TWO" },
  };
}

//default
else {
  players = {
    PLAYER_ONE: { ...PLAYER_ONE, id: "PLAYER_ONE" },
    PLAYER_TWO: { ...PLAYER_TWO, id: "PLAYER_TWO" },
  };
}

//Attaching stats methods to custom player
if (
  savedPlayer &&
  savedPlayer.name !== PLAYER_ONE.name &&
  savedPlayer.name !== PLAYER_TWO.name
) {
  const custom = players.PLAYER_ONE;
  custom.updateScore = (amount) => {
    custom.totalScore += amount;
  };

  custom.loseHealth = (amount) => {
    custom.totalHealth = Math.max(0, custom.totalHealth - amount);
  };

  custom.gainHealth = (amount) => {
    custom.totalHealth = Math.min(100, custom.totalHealth + amount);
  };
}

// Select all player containers
document.querySelectorAll(".player").forEach((playerDiv) => {
  const player = players[playerDiv.id]; // PLAYER_ONE or PLAYER_TWO

  // Hook up each button for this player
  playerDiv
    .querySelector(".bake")
    .addEventListener("click", () => bake(player));
  playerDiv
    .querySelector(".smack")
    .addEventListener("click", () => smack(player));
  playerDiv
    .querySelector(".consume")
    .addEventListener("click", () => consume(player));
});

//run display so we overide DEFAULT stuff from HTML 🤢
//show the names!
$("#PLAYER_ONE h2").text(players.PLAYER_ONE.name);
$("#PLAYER_TWO h2").text(players.PLAYER_TWO.name);

displayStats(players.PLAYER_ONE);
displayStats(players.PLAYER_TWO);

function displayStats(player) {
  const container = document.getElementById(player.id);

  // Update cookies
  container.querySelector(".cookie-count span").textContent = player.totalScore;

  // Update Hp bar
  const hpRemaining = container.querySelector(".hp-remaining");
  const hpLost = container.querySelector(".hp-lost");

  hpRemaining.style.width = player.totalHealth + "%";
  hpLost.style.width = 100 - player.totalHealth + "%";
}

function bake(player) {
  player.updateScore(1);
  displayStats(player);
  checkGameOver();
}

function smack(player) {
  const damage = 4;

  const opponent =
    player.id === "PLAYER_ONE" ? players.PLAYER_TWO : players.PLAYER_ONE;

  opponent.loseHealth(damage);
  displayStats(player);
  displayStats(opponent);
  checkGameOver();
}

function consume(player) {
  const healAmount = 2;

  if (player.totalScore >= healAmount) {
    player.gainHealth(healAmount);
    player.updateScore(-healAmount);
  }
  displayStats(player);
  checkGameOver();
}

function checkGameOver() {
  const p1 = players.PLAYER_ONE;
  const p2 = players.PLAYER_TWO;

  if (p1.totalHealth <= 0 || p2.totalHealth <= 0) {
    triggerGameOverAnimation();
    return true;
  }
  if (p1.totalScore > p2.totalScore * 3 || p2.totalScore > p1.totalScore * 3) {
    triggerGameOverAnimation();
    return true;
  }

  return false;
}

//shameless animation EPILIPSY WARNING: Proceed with caution
function triggerGameOverAnimation() {
  // Create full-screen overlay
  const overlay = document.createElement("div");
  overlay.classList.add("game-over-overlay");
  overlay.innerHTML = `
        <div class="game-over-text">🍪 GAME OVER 🍪</div>
        <div class="cookie-rain"></div>
        <div class="explosions"></div>
    `;
  document.body.appendChild(overlay);

  // Rain cookies
  for (let i = 0; i < 100; i++) {
    const cookie = document.createElement("div");
    cookie.classList.add("cookie");
    cookie.textContent = "🍪";
    cookie.style.left = Math.random() * 100 + "%";
    cookie.style.animationDelay = Math.random() * 5 + "s";
    overlay.querySelector(".cookie-rain").appendChild(cookie);
  }

  // Particle explosions
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
    overlay.querySelector(".explosions").appendChild(particle);
  }

  // Shake the whole screen
  document.body.classList.add("shake-screen");

  // Play ridiculous sound
  const audio = new Audio("./assets/soundeffect.mp3");
  audio.play();
}

//asg #4 button
$("#go-to-selection").on("click", function () {
  window.location.href = "../character-selection/player-selection.html";
});
