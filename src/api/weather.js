import axios from "axios";

const KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE = "https://api.openweathermap.org/data/2.5/weather";

export async function fetchWeather(city) {
  if (!KEY) {
    throw new Error("Missing VITE_WEATHER_API_KEY in .env (project root).");
  }
  try {
    const res = await axios.get(BASE, {
      params: { q: city, appid: KEY, units: "metric" },
    });
    return res.data;
  } catch (err) {
    const status = err?.response?.status;
    if (status === 401) throw new Error("Invalid API key (401).");
    if (status === 404) throw new Error("City not found (404).");
    throw new Error("Network/API error.");
  }
}
