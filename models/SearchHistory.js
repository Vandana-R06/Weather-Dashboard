const mongoose = require("mongoose");

const searchHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  cityName: { type: String, required: true, trim: true },
  countryCode: { type: String, trim: true, uppercase: true },
  weatherSnapshot: {
    temperature: Number,
    description: String,
    icon: String,
    humidity: Number,
    windSpeed: Number,
  },
  searchedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model("SearchHistory", searchHistorySchema);