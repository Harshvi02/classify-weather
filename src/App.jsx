import { useState, useEffect } from "react";
import "./index.css";

import {
  getWeatherIcon,
  formatDay,
  convertToFlag,
} from "./utils";

export default function App() {
  const [location, setLocation] = useState("");
  const [displayLocation, setDisplayLocation] =
    useState("");
  const [weather, setWeather] = useState(null);
  const [isLoading, setIsLoading] =
    useState(false);

  useEffect(() => {
    if (location.length < 2) {
      setWeather(null);
      return;
    }

    async function fetchWeather() {
      try {
        setIsLoading(true);

        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${location}`
        );

        const geoData = await geoRes.json();

        if (!geoData.results)
          throw new Error("Location not found");

        const {
          latitude,
          longitude,
          timezone,
          name,
          country_code,
        } = geoData.results.at(0);

        setDisplayLocation(
          `${name} ${convertToFlag(
            country_code
          )}`
        );

        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&timezone=${timezone}&daily=weathercode,temperature_2m_max,temperature_2m_min`
        );

        const weatherData =
          await weatherRes.json();

        setWeather(weatherData.daily);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchWeather();
  }, [location]);

  return (
    <div className="app">
      <h1>Classy Weather</h1>

      <input
        type="text"
        placeholder="Search location..."
        value={location}
        onChange={(e) =>
          setLocation(e.target.value)
        }
      />

      {isLoading && (
        <p className="loader">
          Loading...
        </p>
      )}

      {weather && (
        <Weather
          weather={weather}
          location={displayLocation}
        />
      )}
    </div>
  );
}

function Weather({
  weather,
  location,
}) {
  const {
    temperature_2m_max: max,
    temperature_2m_min: min,
    time: dates,
    weathercode: codes,
  } = weather;

  return (
    <div>
      <h2>
        Weather {location}
      </h2>

      <ul className="weather">
        {dates.map((date, i) => (
          <Day
            key={date}
            date={date}
            max={max[i]}
            min={min[i]}
            code={codes[i]}
            isToday={i === 0}
          />
        ))}
      </ul>
    </div>
  );
}

function Day({
  date,
  max,
  min,
  code,
  isToday,
}) {
  return (
    <li className="day">
      <span>
        {getWeatherIcon(code)}
      </span>

      <p>
        {isToday
          ? "Today"
          : formatDay(date)}
      </p>

      <p>
        {Math.floor(min)}°
        —
        <strong>
          {Math.ceil(max)}°
        </strong>
      </p>
    </li>
  );
}
