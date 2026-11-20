const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Authenticated users can submit a report
router.post("/", protect, reportController.createReport);

// All subsequent routes are restricted to administrators
router.use(protect, restrictTo("admin"));

router.get("/", reportController.getAllReports);
router.get("/:id", reportController.getReportById);
router.patch("/:id", reportController.updateReport);
router.delete("/:id", reportController.deleteReport);

module.exports = router;
