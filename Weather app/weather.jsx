import React, { useState, useEffect } from "react";

export default function App() {
  const [city, setCity] = useState("Delhi");
  const [unit, setUnit] = useState("metric");
  const [symbol, setSymbol] = useState("°C");
  const [current, setCurrent] = useState(null);
  const [hourly, setHourly] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [bgImages, setBgImages] = useState([]);
  const [bgIndex, setBgIndex] = useState(0);

  const apiKey = "da5cc509bc967933cf9f957a7a06eb9b";

  const weatherBackgrounds = {
    clear: [
      "https://images.pexels.com/photos/414171/pexels-photo-414171.jpeg",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1350&q=80",
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1350&q=80"
    ],
    clouds: [
      "https://images.pexels.com/photos/158163/clouds-cloudporn-weather-lookup-158163.jpeg",
      "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?auto=format&fit=crop&w=1350&q=80",
      "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1350&q=80"
    ],
    rain: [
      "https://images.pexels.com/photos/110874/pexels-photo-110874.jpeg",
      "https://images.unsplash.com/photo-1527766833261-b09c3163a791?auto=format&fit=crop&w=1350&q=80",
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1350&q=80"
    ],
    snow: [
      "https://images.pexels.com/photos/60561/pexels-photo-60561.jpeg",
      "https://images.unsplash.com/photo-1608889175453-6b9a03e7f5e7?auto=format&fit=crop&w=1350&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1350&q=80"
    ],
    default: [
      "https://images.pexels.com/photos/268917/pexels-photo-268917.jpeg",
      "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1350&q=80",
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1350&q=80"
    ]
  };

  useEffect(() => {
    getWeather();
    // cycle bg every 10 min
    const timer = setInterval(() => setBgIndex((i) => i + 1), 600000);
    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [unit]);

  useEffect(() => {
    if (bgImages.length > 0) {
      document.body.style.backgroundImage = `url(${bgImages[bgIndex % bgImages.length]})`;
    }
  }, [bgIndex, bgImages]);

  async function getWeather() {
    try {
      const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&appid=${apiKey}&units=${unit}`;
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
        city
      )}&appid=${apiKey}&units=${unit}`;

      const currentRes = await fetch(currentUrl);
      if (!currentRes.ok) throw new Error("City not found");
      const currentData = await currentRes.json();
      setCurrent(currentData);

      let cond = currentData.weather[0].main.toLowerCase();
      setBgImages(weatherBackgrounds[cond] || weatherBackgrounds.default);

      const forecastRes = await fetch(forecastUrl);
      const forecastData = await forecastRes.json();

      setHourly(forecastData.list.slice(0, 6));
      setForecast(forecastData.list.filter((d) => d.dt_txt.includes("12:00:00")).slice(0, 4));
    } catch (e) {
      alert("Error fetching weather. Try again!");
    }
  }

  function toggleUnit() {
    if (unit === "metric") {
      setUnit("imperial");
      setSymbol("°F");
    } else {
      setUnit("metric");
      setSymbol("°C");
    }
  }

  function speakCity() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert("Speech recognition not supported");
    const rec = new SR();
    rec.lang = "en-US";
    rec.onresult = (e) => {
      setCity(e.results[0][0].transcript);
      setTimeout(() => getWeather(), 200);
    };
    rec.start();
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Live Weather App</h1>
      <div style={styles.search}>
        <input
          style={styles.input}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city..."
        />
        <button style={styles.btn} onClick={getWeather}>Get Weather</button>
        <button style={styles.btn} onClick={speakCity}>🎤 Speak</button>
        <label style={{ color: "#fff" }}>
          <input type="checkbox" checked={unit === "imperial"} onChange={toggleUnit} /> °F
        </label>
      </div>

      {current && (
        <div style={styles.card}>
          <h2>{current.name}, {current.sys.country}</h2>
          <img alt="icon" src={`https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`} />
          <p>Temperature: {current.main.temp}{symbol}</p>
          <p>{current.weather[0].description}</p>
          <p>Wind: {current.wind.speed}{unit === "metric" ? " m/s" : " mph"} | Humidity: {current.main.humidity}%</p>
        </div>
      )}

      <div style={styles.card}>
        <h3>Hourly Forecast</h3>
        <div style={styles.grid}>
          {hourly.map((h, i) => (
            <div key={i} style={styles.item}>
              <p>{new Date(h.dt_txt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
              <img alt="" src={`https://openweathermap.org/img/wn/${h.weather[0].icon}.png`} />
              <p>{Math.round(h.main.temp)}{symbol}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.card}>
        <h3>4-Day Forecast</h3>
        <div style={styles.grid}>
          {forecast.map((f, i) => (
            <div key={i} style={styles.item}>
              <p>{new Date(f.dt_txt).toLocaleDateString("en-US", { weekday: "short" })}</p>
              <img alt="" src={`https://openweathermap.org/img/wn/${f.weather[0].icon}.png`} />
              <p>{Math.round(f.main.temp)}{symbol}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 800, margin: "20px auto", padding: 20, background: "rgba(0,0,0,0.6)", borderRadius: 20, textAlign: "center", color: "#fff" },
  title: { fontSize: "2rem", marginBottom: 15, background: "linear-gradient(90deg,#82f369,#91cfff,#ffaacc)", WebkitBackgroundClip: "text", color: "transparent" },
  search: { display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 20 },
  input: { padding: 10, borderRadius: 20, border: "none", flex: "1 1 200px", minWidth: 150 },
  btn: { padding: "10px 20px", borderRadius: 20, border: "none", background: "#ff9800", color: "#fff", cursor: "pointer" },
  card: { margin: "20px 0", padding: 15, background: "rgba(255,255,255,0.1)", borderRadius: 15 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(100px,1fr))", gap: 10, marginTop: 10 },
  item: { background: "#222", padding: 10, borderRadius: 10 }
};
