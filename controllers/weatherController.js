const axios = require("axios");
const SearchHistory = require("../models/SearchHistory");

const BASE_URL = process.env.OPENWEATHER_BASE_URL || "https://api.openweathermap.org/data/2.5";
const API_KEY = process.env.OPENWEATHER_API_KEY;

const getCurrentWeather = async (req, res, next) => {
  try {
    const { city } = req.query;
    if (!city || city.trim() === "") {
      return res.status(400).json({ success: false, message: "City name is required." });
    }
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: { q: city.trim(), appid: API_KEY, units: "metric" },
    });
    const data = response.data;
    const weatherData = {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      pressure: data.main.pressure,
      visibility: data.visibility,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      timezone: data.timezone,
      dt: data.dt,
    };
    if (req.user) {
      await SearchHistory.create({
        userId: req.user._id,
        cityName: weatherData.city,
        countryCode: weatherData.country,
        weatherSnapshot: {
          temperature: weatherData.temperature,
          description: weatherData.description,
          icon: weatherData.icon,
          humidity: weatherData.humidity,
          windSpeed: weatherData.windSpeed,
        },
      });
    }
    res.status(200).json({ success: true, data: weatherData });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, message: `City "${req.query.city}" not found.` });
    }
    next(error);
  }
};

const getForecast = async (req, res, next) => {
  try {
    const { city } = req.query;
    if (!city || city.trim() === "") {
      return res.status(400).json({ success: false, message: "City name is required." });
    }
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: { q: city.trim(), appid: API_KEY, units: "metric" },
    });
    const list = response.data.list;
    const dailyMap = {};
    list.forEach((item) => {
      const date = new Date(item.dt * 1000);
      const dateStr = date.toISOString().split("T")[0];
      const hour = date.getHours();
      if (!dailyMap[dateStr] || Math.abs(hour - 12) < Math.abs(new Date(dailyMap[dateStr].dt * 1000).getHours() - 12)) {
        dailyMap[dateStr] = item;
      }
    });
    const forecast = Object.values(dailyMap).slice(0, 5).map((item) => ({
      date: item.dt,
      temperature: Math.round(item.main.temp),
      tempMin: Math.round(item.main.temp_min),
      tempMax: Math.round(item.main.temp_max),
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      iconUrl: `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`,
      humidity: item.main.humidity,
      windSpeed: item.wind.speed,
    }));
    res.status(200).json({ success: true, city: response.data.city.name, country: response.data.city.country, data: forecast });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, message: `City "${req.query.city}" not found.` });
    }
    next(error);
  }
};

module.exports = { getCurrentWeather, getForecast };