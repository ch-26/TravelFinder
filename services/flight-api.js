export async function fetchFlights(starting, ending, dateStr) {
  try {
    const endpoint = getApiEndpointForDate(dateStr);

    if (!endpoint) {
      alert("Invalid date selected.");
      return;
    }

    const url =
      `https://api.aviationstack.com/v1/${endpoint}?access_key=9b4167529628180d1eb5e35fc3610511` +
      `&dep_iata=${starting}` +
      `&arr_iata=${ending}` +
      `&date=${dateStr}`;

    const res = await fetch(url);
    const data = await res.json();

    return data.data || [];
  } catch (err) {
    console.error("API error:", err);
    return [];
  }
}

function getApiEndpointForDate(dateStr) {
  const selected = new Date(dateStr);
  const today = new Date();

  selected.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((selected - today) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return null; //invalid
  if (diffDays <= 7) return "flights"; //next 7 days
  return "flightsFuture"; //beyond 7 days
}
