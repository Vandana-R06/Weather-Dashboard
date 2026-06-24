const express = require("express");
const { getHistory, deleteHistoryEntry, clearHistory } = require("../controllers/historyController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", getHistory);
router.delete("/", clearHistory);
router.delete("/:id", deleteHistoryEntry);

module.exports = router;