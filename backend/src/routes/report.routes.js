const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { reportSubmissionLimiter } = require("../middleware/rate-limit.middleware");

// Authenticated users can submit a report (Rate Limited)
router.post("/", reportSubmissionLimiter, protect, reportController.createReport);

// Staff routes (Admin + Reporter)
router.use(protect);

router.get("/stats", restrictTo("admin", "reporter"), reportController.getReportStats);
router.get("/assignees", restrictTo("admin", "reporter"), reportController.getAssignees);
router.get("/my-reports", reportController.getMyReports);
router.get("/", restrictTo("admin", "reporter"), reportController.getAllReports);
router.patch("/:id", restrictTo("admin", "reporter"), reportController.updateReport);

// Admin-only operations: deleting reports
router.delete("/:id", restrictTo("admin"), reportController.deleteReport);

module.exports = router;
