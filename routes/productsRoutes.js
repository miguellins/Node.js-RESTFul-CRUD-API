import express from "express";
import {
  getAllDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  createProduct,
  createOrder,
} from "../controllers/globalController.js";
import { protect, restrictTo } from "../controllers/authController.js";

const router = express.Router();

// Get and Create Product
router
  .route("/")
  .get(getAllDocuments)
  .post(protect, restrictTo("admin"), createProduct);

// Create an Order of Products (multiple products at once)
router.route("/orders").post(protect, restrictTo("admin"), createOrder);

// Get, Update and Delete Specific Product
router
  .route("/:id")
  .get(getDocument)
  .patch(protect, restrictTo("admin"), updateDocument)
  .delete(protect, restrictTo("admin"), deleteDocument);

export default router;
