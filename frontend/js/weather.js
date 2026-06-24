const WeatherAPI = (() => {
  const getCurrent = async (city) => {
    const headers = Auth.getAuthHeaders();
    const response = await fetch(
      `${CONFIG.API_BASE_URL}/weather/current?city=${encodeURIComponent(city)}`,
      { headers }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch weather.");
    return data.data;
  };

  const getForecast = async (city) => {
    const headers = Auth.getAuthHeaders();
    const response = await fetch(
      `${CONFIG.API_BASE_URL}/weather/forecast?city=${encodeURIComponent(city)}`,
      { headers }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch forecast.");
    return data.data;
  };

  return { getCurrent, getForecast };
})();