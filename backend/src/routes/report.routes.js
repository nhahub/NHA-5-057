const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { reportSubmissionLimiter } = require("../middleware/rate-limit.middleware");

// Authenticated users can submit a report (Rate Limited)
router.post("/", reportSubmissionLimiter, protect, reportController.createReport);

// Staff routes (Admin + Reports Manager)
router.use(protect);

router.get("/stats", restrictTo("admin", "reports_manager"), reportController.getReportStats);
router.get("/assignees", restrictTo("admin", "reports_manager"), reportController.getAssignees);
router.get("/my-reports", reportController.getMyReports);
router.get("/my-reports/:id", reportController.getMyReportById);
router.get("/", restrictTo("admin", "reports_manager"), reportController.getAllReports);
router.get("/:id", restrictTo("admin", "reports_manager"), reportController.getReportById);
router.patch("/:id", restrictTo("admin", "reports_manager"), reportController.updateReport);

// Admin-only operations: deleting reports
router.delete("/:id", restrictTo("admin"), reportController.deleteReport);

module.exports = router;
