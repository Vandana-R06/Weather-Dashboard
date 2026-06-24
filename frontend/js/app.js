// app.js — Enhanced with unit toggle, geolocation, favorites, chart, weather themes

const WeatherApp = (() => {
  let currentWeatherData = null;
  let currentForecastData = null;
  let currentUnit = localStorage.getItem("zephyr_unit") || "metric";
  let tempChart = null;

  // ── Weather background themes ─────────────────────────
  const weatherThemes = {
    clear: { gradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)", accent: "#f59e0b" },
    clouds: { gradient: "linear-gradient(135deg, #1a1a2e 0%, #2d3561 50%, #1a1a2e 100%)", accent: "#94a3b8" },
    rain: { gradient: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)", accent: "#60a5fa" },
    drizzle: { gradient: "linear-gradient(135deg, #1a1a2e 0%, #1e3a5f 50%, #0f2027 100%)", accent: "#7dd3fc" },
    thunderstorm: { gradient: "linear-gradient(135deg, #0f0c29 0%, #1a0a2e 50%, #24243e 100%)", accent: "#a855f7" },
    snow: { gradient: "linear-gradient(135deg, #1a2a4a 0%, #2d4a7a 50%, #1a3a6a 100%)", accent: "#e0f2fe" },
    mist: { gradient: "linear-gradient(135deg, #1a1a2e 0%, #2a2a3e 50%, #1a1a2e 100%)", accent: "#cbd5e1" },
    default: { gradient: "linear-gradient(135deg, #0d0f14 0%, #141720 50%, #0d0f14 100%)", accent: "#f97316" },
  };

  const applyWeatherTheme = (condition) => {
    const key = condition.toLowerCase();
    let theme = weatherThemes.default;
    for (const [name, val] of Object.entries(weatherThemes)) {
      if (key.includes(name)) { theme = val; break; }
    }
    const hero = document.getElementById("heroSection");
    if (hero) hero.style.background = theme.gradient;
  };

  // ── Unit toggle ───────────────────────────────────────
  const setUnit = (unit) => {
    currentUnit = unit;
    localStorage.setItem("zephyr_unit", unit);
    document.getElementById("celsiusBtn").classList.toggle("active", unit === "metric");
    document.getElementById("fahrenheitBtn").classList.toggle("active", unit === "imperial");
    // Re-render if data exists
    if (currentWeatherData && currentForecastData) {
      renderCurrentWeather(currentWeatherData);
      renderForecast(currentForecastData);
    }
  };

  const convertTemp = (tempC) => {
    if (currentUnit === "imperial") return Math.round(tempC * 9/5 + 32);
    return Math.round(tempC);
  };

  const getTempSymbol = () => currentUnit === "imperial" ? "°F" : "°C";

  // ── Geolocation ───────────────────────────────────────
  const initGeolocation = () => {
    const btn = document.getElementById("locationBtn");
    if (!btn) return;

    btn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        UI.showToast("Geolocation not supported by your browser.", "error");
        return;
      }
      btn.textContent = "⏳";
      btn.disabled = true;

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Reverse geocode using OpenWeatherMap
            const response = await fetch(
              `http://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=7346f3ffe48a9c0b9cbd60053823d465`
            );
            const data = await response.json();
            if (data && data[0]) {
              const cityName = data[0].name;
              document.getElementById("searchInput").value = cityName;
              handleSearch();
            }
          } catch (err) {
            UI.showToast("Could not detect city. Try searching manually.", "error");
          } finally {
            btn.textContent = "📍";
            btn.disabled = false;
          }
        },
        (error) => {
          UI.showToast("Location access denied. Please search manually.", "error");
          btn.textContent = "📍";
          btn.disabled = false;
        }
      );
    });
  };

  // ── Favorites ─────────────────────────────────────────
  const getFavorites = () => JSON.parse(localStorage.getItem("zephyr_favorites") || "[]");

  const isFavorite = (city) => getFavorites().some(f => f.toLowerCase() === city.toLowerCase());

  const toggleFavorite = (city) => {
    let favs = getFavorites();
    if (isFavorite(city)) {
      favs = favs.filter(f => f.toLowerCase() !== city.toLowerCase());
      UI.showToast(`Removed ${city} from favorites`, "info");
    } else {
      favs.push(city);
      UI.showToast(`Added ${city} to favorites ⭐`, "success");
    }
    localStorage.setItem("zephyr_favorites", JSON.stringify(favs));
    updateFavoriteBtn(city);
  };

  const updateFavoriteBtn = (city) => {
    const btn = document.getElementById("favoriteBtn");
    if (!btn) return;
    if (isFavorite(city)) {
      btn.innerHTML = "⭐ Saved!";
      btn.style.color = "#f59e0b";
      btn.style.borderColor = "#f59e0b";
    } else {
      btn.innerHTML = "⭐ Add to Favorites";
      btn.style.color = "";
      btn.style.borderColor = "";
    }
  };

  // ── Temperature Chart ─────────────────────────────────
  const renderChart = (forecastDays) => {
    const canvas = document.getElementById("tempChart");
    if (!canvas) return;

    const labels = forecastDays.map(d => UI.formatDayShort(d.date));
    const temps = forecastDays.map(d => convertTemp(d.temperature));
    const highs = forecastDays.map(d => convertTemp(d.tempMax));
    const lows = forecastDays.map(d => convertTemp(d.tempMin));

    if (tempChart) tempChart.destroy();

    tempChart = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: `High ${getTempSymbol()}`,
            data: highs,
            borderColor: "#f97316",
            backgroundColor: "rgba(249,115,22,0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: "#f97316",
            pointRadius: 5,
          },
          {
            label: `Low ${getTempSymbol()}`,
            data: lows,
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59,130,246,0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: "#3b82f6",
            pointRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: "#8890a8" } },
        },
        scales: {
          x: { ticks: { color: "#8890a8" }, grid: { color: "rgba(255,255,255,0.05)" } },
          y: { ticks: { color: "#8890a8" }, grid: { color: "rgba(255,255,255,0.05)" } },
        },
      },
    });
  };

  // ── Search ────────────────────────────────────────────
  const handleSearch = async () => {
    const city = document.getElementById("searchInput").value.trim();
    if (!city) {
      showError("Please enter a city name.");
      document.getElementById("searchInput").focus();
      return;
    }

    UI.show("loadingContainer");
    UI.hide("weatherResults");
    UI.hide("emptyState");
    UI.hide("searchError");

    try {
      const [weather, forecast] = await Promise.all([
        WeatherAPI.getCurrent(city),
        WeatherAPI.getForecast(city),
      ]);

      currentWeatherData = weather;
      currentForecastData = forecast;

      renderCurrentWeather(weather);
      renderForecast(forecast);
      renderChart(forecast);
      applyWeatherTheme(weather.description);
      updateFavoriteBtn(weather.city);

      UI.hide("loadingContainer");
      UI.show("weatherResults");

    } catch (error) {
      UI.hide("loadingContainer");
      UI.show("emptyState");
      showError(error.message);
    }
  };

  // ── Render current weather ────────────────────────────
  const renderCurrentWeather = (w) => {
    document.getElementById("cityName").textContent = w.city;
    document.getElementById("countryName").textContent = w.country;
    document.getElementById("weatherDate").textContent = UI.formatDate(w.dt);
    document.getElementById("temperature").textContent = convertTemp(w.temperature);
    document.getElementById("tempUnitLabel").textContent = getTempSymbol();
    document.getElementById("weatherDesc").textContent = w.description;
    document.getElementById("humidity").textContent = `${w.humidity}%`;
    document.getElementById("windSpeed").textContent = `${w.windSpeed} m/s ${UI.windDirection(w.windDirection)}`;
    document.getElementById("feelsLike").textContent = `${convertTemp(w.feelsLike)}${getTempSymbol()}`;
    document.getElementById("pressure").textContent = `${w.pressure} hPa`;
    document.getElementById("sunrise").textContent = UI.formatTime(w.sunrise, w.timezone);
    document.getElementById("sunset").textContent = UI.formatTime(w.sunset, w.timezone);

    // Humidity progress bar
    const bar = document.getElementById("humidityBar");
    if (bar) bar.style.width = `${w.humidity}%`;

    const icon = document.getElementById("weatherIcon");
    icon.src = w.iconUrl;
    icon.alt = w.description;

    // Favorite button
    const favBtn = document.getElementById("favoriteBtn");
    if (favBtn) {
      favBtn.onclick = () => toggleFavorite(w.city);
    }
  };

  // ── Render forecast ───────────────────────────────────
  const renderForecast = (forecastDays) => {
    const grid = document.getElementById("forecastGrid");
    grid.innerHTML = "";
    forecastDays.forEach((day, index) => {
      const card = document.createElement("div");
      card.className = "forecast-card";
      card.style.setProperty("--i", index);
      card.innerHTML = `
        <div class="forecast-day">${UI.formatDayShort(day.date)}</div>
        <img class="forecast-icon" src="${day.iconUrl}" alt="${day.description}" loading="lazy" />
        <div class="forecast-temp">${convertTemp(day.temperature)}${getTempSymbol()}</div>
        <div class="forecast-range">${convertTemp(day.tempMin)}° / ${convertTemp(day.tempMax)}°</div>
        <div class="forecast-desc">${day.description}</div>
      `;
      grid.appendChild(card);
    });
  };

  const showError = (message) => {
    const searchError = document.getElementById("searchError");
    searchError.textContent = message;
    searchError.classList.remove("hidden");
  };

  // ── Init ──────────────────────────────────────────────
  const init = () => {
    // Restore unit preference
    setUnit(currentUnit);

    const searchBtn = document.getElementById("searchBtn");
    const searchInput = document.getElementById("searchInput");

    if (searchBtn) searchBtn.addEventListener("click", handleSearch);
    if (searchInput) {
      searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") handleSearch(); });
      searchInput.addEventListener("input", () => {
        document.getElementById("searchError").classList.add("hidden");
      });
    }

    initGeolocation();

    // Auto search from URL param
    const cityParam = new URLSearchParams(window.location.search).get("city");
    if (cityParam) { searchInput.value = cityParam; handleSearch(); }
  };

  document.addEventListener("DOMContentLoaded", init);

  return { setUnit, handleSearch };
})();