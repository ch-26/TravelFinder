//Can only forecast up to 5 days
//Fetch location key first since this api requires it
export async function fetchLocationKey(cityName) {
  const apiKey = "zpka_78e5496f5a56416da476fa9f027cfd31_15b71a08";
  const url = `https://dataservice.accuweather.com/locations/v1/cities/search?apikey=${apiKey}&q=${encodeURIComponent(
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
  const apiKey = "zpka_78e5496f5a56416da476fa9f027cfd31_15b71a08";

  const url = `https://dataservice.accuweather.com/forecasts/v1/daily/5day/${locationKey}?apikey=${apiKey}&details=true&metric=true`;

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
