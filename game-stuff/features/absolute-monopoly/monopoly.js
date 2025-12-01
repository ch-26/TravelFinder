import { PLAYER_ONE, PLAYER_TWO } from "../../constants/players.js";
const saved = JSON.parse(localStorage.getItem("selectedPlayer"));
let currentPlayer = null;

if (saved?.name === PLAYER_ONE.name) {
  currentPlayer = PLAYER_ONE;
} else if (saved?.name === PLAYER_TWO.name) {
  currentPlayer = PLAYER_TWO;
} else if (saved) {
  // Guest
  currentPlayer = saved;
}

if (currentPlayer) {
  const playerCard = document.querySelector(".player");
  playerCard.querySelector("h2").textContent = currentPlayer.name;
  const avatar = playerCard.querySelector(".avatar");
  avatar.style.backgroundImage = `url(${currentPlayer.imgElement})`;
  avatar.style.backgroundSize = "cover";
  avatar.style.backgroundPosition = "center";

  // Example: show stats
  const statsList = playerCard.querySelector(".stats");
  statsList.insertAdjacentHTML(
    "beforeend",
    ` <li>Health: ${currentPlayer.totalHealth}</li>
      <li>Resilience: ${currentPlayer.Stats.resilience}</li>
      <li>Exhaustion: ${currentPlayer.Stats.exhaustion}</li>
      <li>Defense: ${currentPlayer.Stats.defense}</li>
    `
  );
}

// Main variables and their starting values
let funds = 0; // $
let tools = 0; // total produced (sold + unsold)
let inventory = 0; // unsold inventory
let price = 0.25; // $ per tool
let demandPercent = 32; // public demand
let marketingLevel = 1; // starts at 1
let marketingCost = 50; // $59 per level
let metalIngots = 500; // starting metal ingots
let metalIngotsPerTool = 1; // ingots consumed per tool
let metalBundleIngots = 500; // how much a bundle adds
let metalBundleCost = 26; // $26 per bundle
let toolsPerSecondBase = 0; // base auto rate (factories add to this)
let factories = 0; // simple production source
let factoryCost = 50;

// DOM
const fundsEl = document.querySelector("#funds");
const inventoryEl = document.querySelector("#inventory");
const demandEl = document.querySelector("#demand");
const priceEl = document.querySelector("#price");
const tpsEl = document.querySelector("#tps");
const metalEl = document.querySelector("#raw"); // reuse "raw" for metal
const factoriesEl = document.querySelector("#factories");
const npcSpeech = document.querySelector(".speech-bubble");

const marketingLevelEl = document.querySelector("#marketingLevel");
const marketingCostEl = document.querySelector("#marketingCost");
const metalCostBtn = document.querySelector(
  ".manufacturing button:nth-of-type(1)" //DONT CHANGE ORDER OF BUTTONS
); // purchase metal
const factoryCostBtn = document.querySelector(
  ".manufacturing button:nth-of-type(2)" //DONT CHANGE ORDER OF BUTTONS
); // purchase factory
const makeItemBtn =
  document.querySelector(".make-item") || document.querySelector(".start-btn");
const priceBtns = document.querySelectorAll(".price-control button"); // [lower, raise]

//pretty much production per second
function toolsPerSecond() {
  return toolsPerSecondBase + factories; // each factory adds 1 tool/sec
}

// Demand goes down as price rises; marketing lifts base demand.
function recomputeDemand() {
  const base = 20 + (marketingLevel - 1) * 6; // each marketing level adds ~6% base
  const priceDrag = Math.max(0, (price - 0.25) * 100); // every $0.01 above 0.25 reduces ~1%
  demandPercent = Math.max(0, Math.min(100, Math.round(base + 12 - priceDrag)));
}

//self explanatory, updates UI
function updateUI() {
  fundsEl.textContent = funds.toFixed(2);
  inventoryEl.textContent = inventory;
  demandEl.textContent = `${demandPercent} %`;
  priceEl.textContent = price.toFixed(2);
  tpsEl.textContent = toolsPerSecond();
  metalEl.textContent = `${metalIngots.toLocaleString()} ingots`;
  factoriesEl.textContent = factories;

  if (marketingLevelEl) marketingLevelEl.textContent = marketingLevel;
  if (marketingCostEl)
    marketingCostEl.textContent = `$${marketingCost.toFixed(2)}`;
}

// Make one tool manually
function makeOneTool() {
  if (metalIngots >= metalIngotsPerTool) {
    metalIngots -= metalIngotsPerTool;
    tools += 1;
    inventory += 1;
    updateUI();
  } else {
    npcSpeech.textContent = "No metal. Buy more!";
  }
}

// Auto production from factories
function autoProduce() {
  const cps = toolsPerSecond();
  // produce up to available metal
  const producible = Math.min(
    cps,
    Math.floor(metalIngots / metalIngotsPerTool)
  );
  if (producible > 0) {
    metalIngots -= producible * metalIngotsPerTool;
    tools += producible;
    inventory += producible;
  }
}

// Auto selling based on demand
function autoSell() {
  if (inventory <= 0 || demandPercent <= 0) return;

  let desired = Math.floor((demandPercent / 100) * inventory);
  if (desired < 1) desired = 1; //minimum 1
  if (desired > inventory) desired = inventory; // maximum is inventory
  const sellQty = desired;

  inventory -= sellQty;
  funds += sellQty * price;

  //npc reactions
  if (funds >= 1000 && fudns < 2000)
    npcSpeech.textContent = "Keep up the momentum!";
  else if (funds >= 200 && funds < 5000)
    npcSpeech.textContent = "Scaling nicely!";
  else if (funds > 5000)
    npcSpeech.textContent = "It seems you are the monopoly :,D";
}

// Price controls: lower / raise
if (priceBtns.length >= 2) {
  const [lowerBtn, raiseBtn] = priceBtns;

  lowerBtn.addEventListener("click", () => {
    price = Math.max(0.01, +(price - 0.01).toFixed(2));
    recomputeDemand();
    updateUI();
  });

  raiseBtn.addEventListener("click", () => {
    price = +(price + 0.01).toFixed(2);
    recomputeDemand();
    updateUI();
  });
}

// Purchase metal
metalCostBtn.addEventListener("click", () => {
  if (funds >= metalBundleCost) {
    funds -= metalBundleCost;
    metalIngots += metalBundleIngots;
    npcSpeech.textContent = "Wow you got fresh metal";
    updateUI();
  } else {
    npcSpeech.textContent = "Insufficient funds for metal! You got no money!";
  }
});

// Purchase factory
factoryCostBtn.addEventListener("click", () => {
  if (funds >= factoryCost) {
    funds -= factoryCost;
    factories += 1;
    //npc text
    if (factories === 1)
      //if you read this, would it be bad code practice to omit the curly braces for an if to use a single statement? 🤔
      npcSpeech.textContent = "Factory online.";
    else if (factories === 2)
      npcSpeech.textContent = "2 whole facotries is pretty good :3";
    else
      npcSpeech.textContent  = "WOW TOO MANY FACTORIES, THINK ABOUT THE PLANET D:"
    updateUI();
  } else {
    npcSpeech.textContent = "Cannot afford a factory. FUNDS LACKING LOL";
  }
});

// Marketing upgrade
const marketingBtn = document.querySelector("#marketingPurchase");
marketingBtn.addEventListener("click", () => {
  if (funds >= marketingCost) {
    funds -= marketingCost;
    marketingLevel += 1;
    if (marketingLevel === 1) 
      npcSpeech.textContent = "Marketing boosted.";
    else if (marketingLevel === 2)
      npcSpeech.textContent = "2  marketing goes crazy"
    else
      npcSpeech.textContent = "WOW SO MUCH MARKETING"
    recomputeDemand();
    updateUI();
  } 
  else 
    npcSpeech.textContent = "Marketing is expensive. Earn more.";
  
});

// Manual make
makeItemBtn.addEventListener("click", makeOneTool);

// Game loop: produce, sell, refresh
setInterval(() => {
  autoProduce();
  autoSell();
  updateUI();
}, 1000);

// Initial demand and UI
recomputeDemand();
updateUI();


//button asg #4
$("#go-to-selection").on("click", function () {
    window.location.href = "../character-selection/player-selection.html";
});
