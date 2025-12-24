import { fetchFlights } from "../services/flight-api.js";
import { fetchLocationKey, fetchForecast } from "../services/weather-api.js";
import { validateAirport, searchAirports } from "../utils/airport-utils.js";

let startAirport = null;
let endAirport = null;

//Location search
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

  startAirport = validateAirport(starting, airports);
  endAirport = validateAirport(ending, airports);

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

fetch("../constants/airports.json")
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

///what makes suggestions appear
function showSuggestions(inputId, listId) {
  const query = $(inputId).val().trim();
  const suggestionList = $(listId);

  if (!query) {
    suggestionList.hide();
    return;
  }

  const matches = searchAirports(query, 5, airports);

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

//stuff that happens when date is confirmed
$("#confirm-date").on("click", async function () {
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

  $("#day-section").fadeOut(600);
  $("#results").fadeIn(600);

  //flight api calls
  const flights = await fetchFlights(
    startAirport.code,
    endAirport.code,
    dateStr
  );
  renderFlights(flights);

  //weather api calls
  const cityName = endAirport.city;
  const locationKey = await fetchLocationKey(cityName);
  if (!locationKey) {
    console.error("No location key found");
    return;
  }

  const forecast = await fetchForecast(locationKey);
  if (!forecast) {
    console.error("No forecast found");
    return;
  }

  const match = forecast.find((day) => day.Date.startsWith(dateStr));
  if (match) {
    const weatherCode = match.Day.Icon;
  }

  if (forecast) {
    renderForecast(forecast);
  }
});

//what makes the flights info appear
function renderFlights(flights) {
  const container = $("#results");

  container.empty();

  if (flights.length === 0) {
    container.append(
      "<p>No flights found for this date or a non-direct flight</p>"
    );
    return;
  }

  flights.forEach((f) => {
    container.append(
      `<div class="flight-card">
        <h3>${f.airline?.name || "Unknown Airline"} — ${
        f.flight?.iata || "N/A"
      }</h3>

        <p><strong>Departure:</strong> 
          ${f.departure?.airport || "Unknown"} 
          at ${f.departure?.scheduled || "N/A"}
        </p>

        <p><strong>Arrival:</strong> 
          ${f.arrival?.airport || "Unknown"} 
          at ${f.arrival?.scheduled || "N/A"}
        </p>

        <p><strong>Status:</strong> ${f.flight_status || "Unknown"}</p>
      </div>`
    );
  });
}

//what makes the forecast appear
function renderForecast(forecastArray) {
  const section = $("#forecast-section");
  const container = $("#forecast-cards");

  container.empty();

  forecastArray.forEach((day) => {
    const date = new Date(day.Date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    container.append(`
      <div class="forecast-card">
        <h4>${date}</h4>
        <p>${day.Day.IconPhrase}</p>
        <p>High: ${day.Temperature.Maximum.Value}°</p>
        <p>Low: ${day.Temperature.Minimum.Value}°</p>
      </div>
    `);
  });

  section.fadeIn(600);
}
