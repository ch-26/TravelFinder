//validates if airport exist
export function validateAirport(input, airports) {
  input = input.toLowerCase();

  return airports.find((a) => a._search.includes(input));
}

//searches for airport according to query
export function searchAirports(query, limit = 5, airports) {
  query = query.toLowerCase();
  return airports.filter((a) => a._search.includes(query)).slice(0, limit);
}
