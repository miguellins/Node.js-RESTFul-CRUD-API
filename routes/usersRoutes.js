import express from "express";
import {
  getAllDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
} from "../controllers/globalController.js";
import {
  protect,
  restrictTo,
  signup,
  login,
  updateMyPassword,
} from "../controllers/authController.js";

const router = express.Router();

// Signup
router.post("/signup", signup);

// Login Route
router.post("/login", login);

// Update Password
router.patch(
  "/updatePassword/:id",
  protect,
  restrictTo("admin"),
  updateMyPassword
);

// Get All Users
router.route("/").get(getAllDocuments);

// Get, Update and Delete Specific User
router
  .route("/:id")
  .get(getDocument)
  .patch(protect, restrictTo("admin"), updateDocument)
  .delete(protect, restrictTo("admin"), deleteDocument);

export default router;
