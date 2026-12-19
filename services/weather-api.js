//Can only forecast up to 5 days
//Fetch location key first since this api requires it
export async function fetchLocationKey(cityName) {
  const url = `/api/location?q=${encodeURIComponent(
    cityName
  )}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }
    return data[0].Key;
  } catch (err) {
    console.error("Location Key fetch failed:", err);
    return null;
  }
}

//actually get the forecast api calls
export async function fetchForecast(locationKey) {

  const url = `/api/forecast?id=${encodeURIComponent(locationKey)}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!data || !data.DailyForecasts) {
      return null;
    }

    return data.DailyForecasts; 
  } catch (err) {
    console.error("Forecast fetch failed:", err);
    return null;
  }
}
