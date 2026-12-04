const express = require("express");
const placeController = require("../controllers/place.controller");
const { createRateLimiter } = require("../middleware/rate-limit.middleware");

const router = express.Router();

const placeImageReadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: "Too many place image requests. Please try again shortly.",
});

const placeImageRefreshLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many image refresh requests. Please try again in 15 minutes.",
});

router.get("/:placeId/images", placeImageReadLimiter, placeController.getPlaceImages);
router.post("/:placeId/images/refresh", placeImageRefreshLimiter, placeController.refreshPlaceImages);

module.exports = router;
