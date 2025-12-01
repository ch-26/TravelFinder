import { PLAYER_ONE, PLAYER_TWO } from "../../constants/players.js"; // adjust if players.js is elsewhere
import { fetchCharacters } from "../../services/character-api.js";
import { sortByStrength } from "../../utils/character-sorters.js";

//DOM stuff
const cards = document.querySelectorAll(".character-card");
const startBtn = document.querySelector(".start-btn");
let selectedPlayer = null;

// Selection handling
cards.forEach((card) => {
  card.addEventListener("click", () => {
    cards.forEach((c) => c.classList.remove("selected"));
    card.classList.add("selected");

    if (card.dataset.player === "one") {
      selectedPlayer = PLAYER_ONE;
    } else if (card.dataset.player === "two") selectedPlayer = PLAYER_TWO;
    else if (card.classList.contains("guest"))
      selectedPlayer = { type: "guest", card };
  });
});

// Guest avatar upload (click the plus circle)
const guestCard = document.querySelector(".character-card.guest");

const avatarEl = guestCard.querySelector(".avatar");
avatarEl.addEventListener("click", () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = (e) => {
    //Dynamically creates a hidden <input type="file"> element that only accepts images.
    const file = e.target.files[0];
    if (!file) return; //When the user picks a file, grab the first selected file. If nothing was chosen, stop.
    //Uses a FileReader to convert the image file into a base64 data URL.
    const reader = new FileReader();
    reader.onload = (ev) => {
      avatarEl.style.backgroundImage = `url(${ev.target.result})`;
      avatarEl.style.backgroundSize = "cover";
      avatarEl.style.backgroundPosition = "center";
      avatarEl.classList.remove("plus"); // remove plus overlay after setting image
    };
    reader.readAsDataURL(file);
  };
  input.click();
});

//API STUFF
//  Render one api character card
function renderCharacterCard(character) {
  return `
    <div class="character-card api-character" data-id="${character.id}">
      <div class="avatar" style="background-image: url(${character.image});"></div>
      <h2>${character.name}</h2>
      <p>Score: ${character.score}</p>
      <p>Health: ${character.health}</p>
      <p>Resilience: ${character.resilience}</p>
      <p>Exhaustion: ${character.exhaustion}</p>
      <p>Defense: ${character.defense}</p>
    </div>
  `;
}

//convert api to guest format
function converApiCharacterToPlayer(character) {
  return {
    name: character.name,
    totalScore: character.score,
    totalHealth: character.health,
    Stats: {
      resilience: character.resilience,
      exhaustion: character.exhaustion,
      defense: character.defense,
    },
    imgElement: character.image,
  };
}


//Load api character into grid
async function loadAPICharacters() {
  const characters = await fetchCharacters();

  //sort before rendering
  const sortedCharacters = sortByStrength(characters);


  const html = sortedCharacters.map(renderCharacterCard).join("");
  $(".character-grid").append(html);

  // Add selection handling for api cards
 $(".character-card.api-character").on("click", function () {
    // remove selection from all cards
    $(".character-card").removeClass("selected");

    // add selection to clicked card
    $(this).addClass("selected");

    // get the id from data-id
    const charId = parseInt($(this).data("id"), 10);

    // find the matching character
    const character = sortedCharacters.find((c) => c.id === charId);

    // normalize into player format
    selectedPlayer = converApiCharacterToPlayer(character);
  });
}

loadAPICharacters();

// Start game
startBtn.addEventListener("click", () => {
  if (!selectedPlayer) alert("Please select a character");

  // Build guest object with numeric validation
  if (selectedPlayer.type === "guest") {
    const card = selectedPlayer.card;
    const name = card.querySelector('input[type="text"]').value.trim();
    const age = parseInt(
      card.querySelector('input[placeholder="Age"]').value,
      10
    );
    const resilience = parseInt(card.querySelector(".resilience").value, 10);
    const exhaustion = parseInt(card.querySelector(".exhaustion").value, 10);
    const defense = parseInt(card.querySelector(".defense").value, 10);
    const avatarEl = card.querySelector(".avatar");

    // Validate
    if (!name) {
      alert("Must have a name");
      return;
    }
    if (isNaN(age) || age < 16) {
      alert("Must be 16 or older.");
      return;
    }

    if (age > 100) {
      alert("Must be 100 or younger.");
      return;
    }

    if (!avatarEl.style.backgroundImage) {
      alert("Please upload a pfp.");
      return;
    }

    const invalid = [resilience, exhaustion, defense].some(
      (num) => isNaN(num) || num < 0
    );
    if (invalid === true) {
      alert("Stats MUST be valid non-negative numbers.");
      return;
    }

    // Extract raw URL from background-image, ngl I used copilot for this part
    const imgUrl = avatarEl.style.backgroundImage
      .replace(/^url\(["']?/, "") //D: scary looking
      .replace(/["']?\)$/, "");

    selectedPlayer = {
      name,
      totalScore: 1,
      totalHealth: 100,
      Stats: { resilience, exhaustion, defense },
      imgElement: imgUrl,
    };
  }

  // Save and go
  localStorage.setItem("selectedPlayer", JSON.stringify(selectedPlayer));
  window.location.href = "../main-menu/index.html";
});
