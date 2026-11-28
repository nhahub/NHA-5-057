const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { uploadSingle } = require("../middleware/upload.middleware");
const {
  getAllUsers,
  getUserSummary,
  deactivateUser,
  reactivateUser,
  updateUserRole,
  updateMe,
  updateMeImage,
  updateMeCover,
} = require("../controllers/user.controller");

// User routes (Protected)
router.use(protect);

router.post("/me", updateMe);
router.patch("/me", updateMe);

// Update user profile image & cover
router.post("/update-me-image", uploadSingle("image"), updateMeImage);
router.patch("/update-me-image", uploadSingle("image"), updateMeImage);
router.post("/update-me-cover", uploadSingle("image"), updateMeCover);
router.patch("/update-me-cover", uploadSingle("image"), updateMeCover);

// Admin routes (Protected & Restricted to Admin)
router.use(restrictTo("admin"));

router.get("/", getAllUsers);
router.get("/:id/summary", getUserSummary);
router.patch("/:id/deactivate", deactivateUser);
router.patch("/:id/reactivate", reactivateUser);
router.patch("/role/:id", updateUserRole);

module.exports = router;
