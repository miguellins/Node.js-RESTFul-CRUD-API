import User from "../models/usersModel.js";
import Product from "../models/productsModel.js";
import { catchAsync, AppError } from "../utils/errorController.js";

// Identifies which Model to use (User ou Product)
const getModel = (req) => {
  // Convert the baseUrl to lowercase for consistent matching
  const url = (req.baseUrl || "").toLowerCase();

  // Return the corresponding model depending on the URL segment
  if (url.includes("/products")) return Product;
  if (url.includes("/users")) return User;

  // If no known model matches the URL, return null
  return null;
};

// Create Product
export const createProduct = catchAsync(async (req, res, next) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    status: "Product Successfully Created!",
    product,
  });
});

// Create an Order of Products - insertMany
export const createOrder = catchAsync(async (req, res, next) => {
  const products = await Product.insertMany(req.body);

  res.status(201).json({
    status: "Order Successfully Created!",
    results: products.length,
    products,
  });
});

// Read all Documents
export const getAllDocuments = catchAsync(async (req, res, next) => {
  const Model = getModel(req);
  if (!Model) return next(new AppError("Unknown Document", 400));

  const docs = await Model.find();

  res.status(200).json({
    status: "Success!",
    results: docs.length,
    docs,
  });
});

// Get Specific Document
export const getDocument = catchAsync(async (req, res, next) => {
  const Model = getModel(req);
  if (!Model) return next(new AppError("Unknown Document", 400));

  const doc = await Model.findById(req.params.id);

  if (!doc) return next(new AppError("Document not found", 404));

  res.status(200).json({
    status: "Success!",
    doc,
  });
});

// Update a Specific Document
export const updateDocument = catchAsync(async (req, res, next) => {
  const Model = getModel(req);
  if (!Model) return next(new AppError("Unknown resource", 400));

  const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
    new: true, // returns the updated document
    runValidators: true, // validates according to the schema
  });

  if (!doc) return next(new AppError("Document not found", 404));

  res.status(200).json({
    status: "Successfully Updated",
    doc,
  });
});

// Delete Document
export const deleteDocument = catchAsync(async (req, res, next) => {
  const Model = getModel(req);
  if (!Model) return next(new AppError("Unknown resource", 400));

  const doc = await Model.findByIdAndDelete(req.params.id);

  if (!doc) return next(new AppError("Document not found", 404));

  res.status(204).json({
    status: "Successfully Deleted!",
    doc,
  });
});
