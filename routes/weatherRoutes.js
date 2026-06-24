const express = require("express");
const { getCurrentWeather, getForecast } = require("../controllers/weatherController");
const { protect } = require("../middleware/auth");

const router = express.Router();

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer")) {
    return protect(req, res, next);
  }
  next();
};

router.get("/current", optionalAuth, getCurrentWeather);
router.get("/forecast", optionalAuth, getForecast);

module.exports = router;