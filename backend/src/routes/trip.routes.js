const express = require("express");
const router = express.Router();

const {
    createTrip,
    getMyTrips,
    getTripById,
    updateTrip,
    deleteTrip,
    addExperienceToTrip
} = require("../controllers/trip.controller");

const { protect } = require("../middleware/auth.middleware");

// Protected Routes
router.use(protect);

router.post("/", createTrip);
router.get("/", getMyTrips);
router.get("/my-trips", getMyTrips);
router.get("/:id", getTripById);
router.patch("/:id", updateTrip);
router.delete("/:id", deleteTrip);
router.patch("/:id/experiences", addExperienceToTrip);

module.exports = router;
