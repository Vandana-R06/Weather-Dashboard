const SearchHistory = require("../models/SearchHistory");

const getHistory = async (req, res, next) => {
  try {
    const history = await SearchHistory.find({ userId: req.user._id })
      .sort({ searchedAt: -1 })
      .limit(20);
    res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) { next(error); }
};

const deleteHistoryEntry = async (req, res, next) => {
  try {
    const entry = await SearchHistory.findById(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Entry not found." });
    if (entry.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }
    await entry.deleteOne();
    res.status(200).json({ success: true, message: "Entry deleted." });
  } catch (error) { next(error); }
};

const clearHistory = async (req, res, next) => {
  try {
    await SearchHistory.deleteMany({ userId: req.user._id });
    res.status(200).json({ success: true, message: "History cleared." });
  } catch (error) { next(error); }
};

module.exports = { getHistory, deleteHistoryEntry, clearHistory };