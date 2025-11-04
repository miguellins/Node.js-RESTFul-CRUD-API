import { promisify } from "util";
import jwt from "jsonwebtoken";
import User from "../models/usersModel.js";
import { AppError, catchAsync } from "../utils/errorController.js";

// JWT Token
// Create an token containing the User's ID.
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  res.status(statusCode).json({
    status: "Sucess",
    token,
    user,
  });
};

// Handles User Registration and automatically issues a JWT Token
export const signup = catchAsync(async (req, res, next) => {
  // Create a new User using request data (name, email, password and passwordConfirm)
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    role: req.body.role,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
  });

  createSendToken(newUser, 201, res);
});

// Handles User login and JWT Token creation
export const login = catchAsync(async (req, res, next) => {
  const { email, password, passwordConfirm } = req.body;

  // Check if both email and password were provided
  if (!email || !password || !passwordConfirm) {
    return next(new AppError("Please provide email and password!", 400));
  }

  // Check if password match
  if (password !== passwordConfirm) {
    return next(new AppError("Passwords do not match!", 400));
  }

  // Find the User by email and explicitly select the password field (hidden by default)
  const user = await User.findOne({ email }).select("+password");

  // Check if the user exists and the password is correct
  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError("Incorrect email or password", 401));
  }

  res.status(200).json({
    status: "Sucessfully Logged!",
  });
});

// Protects routes by checking for a valid JWT Token
export const protect = catchAsync(async (req, res, next) => {
  let token;

  // Extract token from "Authorization" header: "Bearer <token>"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // If no token was provided, deny acess
  if (!token) {
    return next(
      new AppError("You are not logged in! Please log in to get acess.", 401)
    );
  }

  // Verify the token using the secret key (promisified so we can use async/await)
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

  // Check if the user belonging to this token still exists
  const currentUser = await User.findById(decoded.id);

  if (!currentUser) {
    return next(
      new AppError(
        "The user belonging to this token does no longer exist.",
        401
      )
    );
  }

  // Check if the user changed the password after the token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError("User recently changed password! Please login in again", 401)
    );
  }

  // Grant access: attach user data to the request object
  req.user = currentUser;
  next();
});

// Limits acess to role "admin"
export const restrictTo = (...role) => {
  return (req, res, next) => {
    // Check if current User's role is allowed
    if (!role.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403)
      );
    }

    next();
  };
};

// Update Password
export const updateMyPassword = catchAsync(async (req, res, next) => {
  // Find the User
  const user = await User.findById(req.user.id).select("+password");

  if (!user) return next(new AppError("User not found", 404));

  // Get the current password, new password and new password confirmation from the request body
  const { currentPassword, newPassword, newPasswordConfirm } = req.body;

  // Checks if the current password is correct
  const correct = await user.correctPassword(currentPassword, user.password);
  if (!correct)
    return next(new AppError("Your current password is wrong.", 401));

  // Save the new password
  user.password = newPassword;
  user.passwordConfirm = newPasswordConfirm;

  await user.save();

  // Create a new Token with the new password
  const token = signToken(user._id);

  res.status(200).json({
    status: "Password Successfully Updated!",
    message: "New Token Below!",
    token,
  });
});
