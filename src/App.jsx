import { useState } from "react";
import { fetchWeather } from "./api/weather";
import { Github, Linkedin } from "lucide-react";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [week, setWeek] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    const q = city.trim();
    if (!q) return;
    setErr("");
    setLoading(true);
    setWeek([]);

    try {
      const current = await fetchWeather(q);
      setWeather(current);

      const { lat, lon } = current.coord;
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
      const f = await fetch(url).then((r) => r.json());

      const days = (f?.daily?.time || []).map((date, i) => ({
        date,
        tmax: f.daily.temperature_2m_max[i],
        tmin: f.daily.temperature_2m_min[i],
        code: f.daily.weather_code[i],
      }));
      setWeek(days.slice(0, 7));
    } catch (e) {
      setWeather(null);
      setWeek([]);
      setErr(e.message || "Failed to fetch weather");
    } finally {
      setLoading(false);
    }
  }

  const codeToText = (c) =>
    ({
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Fog",
      48: "Rime fog",
      51: "Light drizzle",
      53: "Drizzle",
      55: "Dense drizzle",
      61: "Light rain",
      63: "Rain",
      65: "Heavy rain",
      71: "Light snow",
      73: "Snow",
      75: "Heavy snow",
      80: "Rain showers",
      95: "Thunderstorm",
    }[c] || "—");

  const fmtDate = (s) =>
    new Date(s + "T00:00:00").toLocaleDateString(undefined, {
      weekday: "short",
      day: "2-digit",
    });

  return (
    <div className="min-h-screen flex flex-col bg-white text-black font-mono">
      {/* HEADER */}
      <header className="w-full border-b-4 border-black">
        <div className="mx-auto w-full max-w-4xl px-4 py-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight">
            Weather or not
          </h1>

          {/* Badges */}
          <div className="flex gap-3">
            <a
              href="https://github.com/manojadh57/Weather-Forecast.git"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 sm:w-12 sm:h-12 bg-black text-white flex items-center justify-center border-4 border-black rounded-full hover:bg-white hover:text-black transition-all"
              style={{ boxShadow: "6px 6px 0px #000" }}
              aria-label="GitHub"
              title="GitHub"
            >
              <Github size={18} />
            </a>
            <a
              href="https://www.linkedin.com/in/manojadh57/"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 sm:w-12 sm:h-12 bg-[#0A66C2] text-white flex items-center justify-center border-4 border-black rounded-full hover:bg-white hover:text-[#0A66C2] transition-all"
              style={{ boxShadow: "6px 6px 0px #000" }}
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <Linkedin size={18} />
            </a>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-6">
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <input
            type="text"
            placeholder="Enter city…"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border-4 border-black px-4 py-3 w-full focus:outline-none"
            aria-label="City"
          />
          <button
            type="submit"
            className="bg-black text-white px-6 py-3 border-4 border-black hover:bg-white hover:text-black"
          >
            Search
          </button>
        </form>

        {/* States */}
        {err && <p className="text-red-600 font-bold mb-4">{err}</p>}
        {loading && <p className="mb-4">Loading…</p>}

        {/* Current */}
        {weather && !loading && (
          <section className="border-4 border-black p-4 sm:p-6 bg-white mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold">
              {weather.name}, {weather.sys?.country}
            </h2>
            <p className="text-lg sm:text-xl mt-2">
              {Math.round(weather.main.temp)}°C
            </p>
            <p className="uppercase text-sm sm:text-base truncate">
              {weather.weather?.[0]?.description || "—"}
            </p>
          </section>
        )}

        {/* 7 Day Forecast */}
        {week.length > 0 && !loading && (
          <section>
            <ul
              className="
                grid gap-3
                grid-cols-2
                sm:grid-cols-3
                md:grid-cols-4
                lg:[grid-template-columns:repeat(7,minmax(0,1fr))]
              "
            >
              {week.map((d) => (
                <li
                  key={d.date}
                  className="border-4 border-black p-3 bg-white text-center"
                >
                  <div className="font-bold text-sm sm:text-base">
                    {fmtDate(d.date)}
                  </div>
                  <div className="text-[11px] sm:text-xs mt-1 truncate">
                    {codeToText(d.code)}
                  </div>
                  <div className="mt-2 text-base sm:text-lg">
                    <span className="font-extrabold">
                      {Math.round(d.tmax)}°
                    </span>
                    <span className="opacity-70"> / {Math.round(d.tmin)}°</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-auto w-full border-t-4 border-black">
        <div className="mx-auto w-full max-w-4xl px-4 py-3 text-center text-sm font-semibold">
          created by Manoj Adhikari
        </div>
      </footer>
    </div>
  );
}
