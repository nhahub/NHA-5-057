const express = require("express");
const router = express.Router();
const aiController = require("../controllers/ai.controller");
const { uploadSingle } = require("../middleware/upload.middleware");

// Curate trip itinerary
router.post("/curate-trip", aiController.curateTrip);

// Craft memory story
router.post("/craft-story", aiController.craftStory);

// Explore visual heritage photo
router.post("/explore-visual", uploadSingle("image"), aiController.exploreVisual);

module.exports = router;
