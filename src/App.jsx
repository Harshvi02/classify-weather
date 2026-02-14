import { useState,useEffect } from "react";
import "./index.css";
function formatDay(dateStr) {
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
  }).format(new Date(dateStr));
}


export default function App() {
 
  const [location, setLocation] = useState("");

  return (
    <div className="app">

    <h1>Classy weather</h1>

   <input
        type="text"
        placeholder="Search location..."
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      />
       <Weather location={location} />


    </div>
  );
}
function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if ([1, 2].includes(code)) return "🌤";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫";
  if ([51, 56, 61, 66, 80].includes(code)) return "🌦";
  if ([53, 55, 63, 65, 57, 67, 81, 82].includes(code)) return "🌧";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if (code === 95) return "🌩";
  if ([96, 99].includes(code)) return "⛈";

  return "☀️";
}

async function getWeather(location, setWeather)
 {
  console.log("Location is:", location);
  try {

    // 1. Get location data
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${location}`
    );

    const geoData = await geoRes.json();

    if (!geoData.results)
      throw new Error("Location not found");

    const { latitude, longitude, timezone } =
      geoData.results.at(0);

    // 2. Get weather data
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&timezone=${timezone}&daily=weathercode,temperature_2m_max,temperature_2m_min`
    );

    const weatherData = await weatherRes.json();

    console.log(weatherData.daily);
    setWeather(weatherData.daily);   

  } catch (err) {
    console.error(err);
  }
}

 function Weather({ location }) {

  const [weather, setWeather] = useState(null);
  useEffect(function () {

    if (!location) return;

    getWeather(location, setWeather);

  }, [location]);
  if (!weather) return <p>Loading weather...</p>;
 
  return (
  <>
    <h2>{location}</h2>

    <ul className="weather">
      {weather.time.map((date, i) => (
        <li key={date} className="day">
          <span>{getWeatherIcon(weather.weathercode[i])}</span>

          <p>{formatDay(date)}</p>


          <p>
            {weather.temperature_2m_max[i]}° /{" "}
            {weather.temperature_2m_min[i]}°
          </p>
        </li>
      ))}
    </ul>
  </>
);


  
    

}
