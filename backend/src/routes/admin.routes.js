const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const settingController = require("../controllers/setting.controller");
const auditController = require("../controllers/audit.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// All admin routes are protected and restricted to "admin"
router.use(protect, restrictTo("admin"));

router.get("/stats", adminController.getStats);
router.get("/categories", adminController.getCategories);
router.post("/categories", adminController.createCategory);
router.patch("/categories/:id", adminController.updateCategory);
router.delete("/categories/:id", adminController.deleteCategory);

// Platform settings endpoints under /api/admin
router.get("/settings", settingController.getAdminSettings);
router.patch("/settings", settingController.updateSettings);

// Audit log endpoints under /api/admin
router.get("/audit-logs", auditController.getAuditLogs);
router.get("/audit-logs/actions", auditController.getAuditActions);

module.exports = router;
