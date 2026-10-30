const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/auth.middleware");
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserRole,
  updateMe,
  changePassword,
  deleteMe,
  updateMeImage,
} = require("../controllers/user.controller");

// User routes (Protected)
router.use(protect);

router.post("/me", updateMe);
router.patch("/me", updateMe);
router.post("/change-password", changePassword);
router.patch("/change-password", changePassword);
router.post("/delete-me", deleteMe);
router.delete("/delete-me", deleteMe);
router.post("/update-me-image", updateMeImage);
router.patch("/update-me-image", updateMeImage);

// Admin routes (Protected & Restricted)
router.use(restrictTo("admin"));

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.patch("/:id", updateUser);
router.delete("/:id", deleteUser);
router.patch("/role/:id", updateUserRole);

module.exports = router;
