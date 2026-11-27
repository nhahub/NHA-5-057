const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { uploadSingle } = require("../middleware/upload.middleware");
const {
  getAllUsers,
  getUserById,
  getUserSummary,
  deactivateUser,
  reactivateUser,
  updateUser,
  deleteUser,
  updateUserRole,
  getMe,
  updateMe,
  changePassword,
  deleteMe,
  updateMeImage,
  updateMeCover,
} = require("../controllers/user.controller");

// User routes (Protected)
router.use(protect);

router.get("/me", getMe);
router.post("/me", updateMe);
router.patch("/me", updateMe);
router.post("/change-password", changePassword);
router.patch("/change-password", changePassword);
router.post("/delete-me", deleteMe);
router.delete("/delete-me", deleteMe);

// Update user profile image (supports both JSON image URL and multipart file upload)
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
router.get("/:id", getUserById);
router.patch("/:id", updateUser);
router.delete("/:id", deleteUser);
router.patch("/role/:id", updateUserRole);

module.exports = router;
