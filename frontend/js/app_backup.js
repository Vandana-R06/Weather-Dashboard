document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const searchError = document.getElementById("searchError");

  searchBtn.addEventListener("click", handleSearch);
  searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") handleSearch(); });
  searchInput.addEventListener("input", () => {
    searchError.classList.add("hidden");
    searchError.textContent = "";
  });

  async function handleSearch() {
    const city = searchInput.value.trim();
    if (!city) { showError("Please enter a city name."); searchInput.focus(); return; }

    UI.show("loadingContainer");
    UI.hide("weatherResults");
    UI.hide("emptyState");
    UI.hide("searchError");

    try {
      const [weather, forecast] = await Promise.all([
        WeatherAPI.getCurrent(city),
        WeatherAPI.getForecast(city),
      ]);
      renderCurrentWeather(weather);
      renderForecast(forecast);
      UI.hide("loadingContainer");
      UI.show("weatherResults");
    } catch (error) {
      UI.hide("loadingContainer");
      UI.show("emptyState");
      showError(error.message);
    }
  }

  function renderCurrentWeather(w) {
    document.getElementById("cityName").textContent = w.city;
    document.getElementById("countryName").textContent = w.country;
    document.getElementById("weatherDate").textContent = UI.formatDate(w.dt);
    document.getElementById("temperature").textContent = w.temperature;
    document.getElementById("weatherDesc").textContent = w.description;
    document.getElementById("humidity").textContent = `${w.humidity}%`;
    document.getElementById("windSpeed").textContent = `${w.windSpeed} m/s ${UI.windDirection(w.windDirection)}`;
    document.getElementById("feelsLike").textContent = `${w.feelsLike}°C`;
    document.getElementById("pressure").textContent = `${w.pressure} hPa`;
    document.getElementById("sunrise").textContent = UI.formatTime(w.sunrise, w.timezone);
    document.getElementById("sunset").textContent = UI.formatTime(w.sunset, w.timezone);
    const icon = document.getElementById("weatherIcon");
    icon.src = w.iconUrl;
    icon.alt = w.description;
  }

  function renderForecast(forecastDays) {
    const grid = document.getElementById("forecastGrid");
    grid.innerHTML = "";
    forecastDays.forEach((day, index) => {
      const card = document.createElement("div");
      card.className = "forecast-card";
      card.style.setProperty("--i", index);
      card.innerHTML = `
        <div class="forecast-day">${UI.formatDayShort(day.date)}</div>
        <img class="forecast-icon" src="${day.iconUrl}" alt="${day.description}" loading="lazy" />
        <div class="forecast-temp">${day.temperature}°</div>
        <div class="forecast-range">${day.tempMin}° / ${day.tempMax}°</div>
        <div class="forecast-desc">${day.description}</div>
      `;
      grid.appendChild(card);
    });
  }

  function showError(message) {
    searchError.textContent = message;
    searchError.classList.remove("hidden");
  }

  const urlParams = new URLSearchParams(window.location.search);
  const cityParam = urlParams.get("city");
  if (cityParam) { searchInput.value = cityParam; handleSearch(); }
});