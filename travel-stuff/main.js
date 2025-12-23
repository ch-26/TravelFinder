$("#flightForm").on("submit", (e) => {
  e.preventDefault();

  const starting = $("#from").val().trim();
  const ending = $("#to").val().trim();

  if (starting === "" || ending === "") {
    alert("Please enter both a starting point and a destination.");
    return;
  }

  if (starting.toLowerCase() === ending.toLowerCase()) {
    alert("Starting point and destination must be different.");
    return;
  }

  const startAirport = validateAirport(starting);
  const endAirport = validateAirport(ending);

  if (!startAirport) {
    alert("Invalid starting airport.");
    return;
  }

  if (!endAirport) {
    alert("Invalid destination airport.");
    return;
  }

  $("#flightForm").fadeOut(600, () => {
    $("#day-section").fadeIn(600);
  });
});

//got the airports info from openflights and trimmed the data into a json with a python script
let airports = [];

fetch("../data/airports.json")
  .then((res) => res.json())
  .then((data) => {
    airports = data;

    //normalize
    airports.forEach((a) => {
      a._search = (
        a.code +
        " " +
        a.city +
        " " +
        a.name +
        " " +
        a.country
      ).toLowerCase();
    });

    console.log("Airports loaded:", airports.length);
  })
  .catch((err) => console.error("Failed to load airports:", err));

function validateAirport(input) {
  input = input.toLowerCase();

  return airports.find((a) => a._search.includes(input));
}

function searchAirports(query, limit = 5) {
  query = query.toLowerCase();
  return airports.filter((a) => a._search.includes(query)).slice(0, limit);
}

function showSuggestions(inputId, listId) {
  const query = $(inputId).val().trim();
  const suggestionList = $(listId);

  if (!query) {
    suggestionList.hide();
    return;
  }

  const matches = searchAirports(query);

  if (matches.length === 0) {
    suggestionList.hide();
    return;
  }

  suggestionList.empty();

  matches.forEach((a) => {
    suggestionList.append(`
      <li data-code="${a.code}">
        <strong>${a.code}</strong>: ${a.city}, ${a.country}
      </li>
    `);
  });

  suggestionList.show();
}

$(".suggestions").on("click", "li", function () {
  const code = $(this).data("code");
  const $input = $(this).closest(".point").children("input");

  $input.val(code);
  $(this).parent().hide();
});

$("#from").on("input", () => showSuggestions("#from", "#from-suggestions"));
$("#to").on("input", () => showSuggestions("#to", "#to-suggestions"));

let travelDate = null;
$("#confirm-date").on("click", function () {
  const dateStr = $("#leave-date").val();
  if (!dateStr) {
    alert("Please select a date before continuing.");
    return;
  }

  const selected = new Date(dateStr);
  const today = new Date();
  if (selected <= today) {
    alert("Please choose a date starting from tomorrow");
    return;
  }
  if (!dateStr) {
    alert("Please select a date before continuing.");
    return;
  }
  $("#day-section").fadeOut(600);
});
