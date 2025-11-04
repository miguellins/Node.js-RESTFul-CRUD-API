import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [5, "Name must be at least 5 characters long"],
      maxlength: [30, "Name must be less than 30 characters long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: [true, "Email must be unique"],
      validate: [validator.isEmail, "Please provide a valid email"],
      lowercase: true,
    },
    role: {
      type: String,
      required: [true, "The user must have an Role!"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [10, "Password must be at least 10 characters long"],
      select: false, // Dont Show the Password fields for the Client
    },
    passwordConfirm: {
      type: String,
      required: [true, "Please confirm your password"],
      validate: {
        validator: function (val) {
          return this.isModified("password") ? val === this.password : true;
        },
        message: "Passwords do not match",
      },
      select: false,
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Password Encryption with bcrypt, before saving
userSchema.pre("save", async function (next) {
  // Only run this function if password was modified
  if (!this.isModified("password")) return next();

  // Hash the password with cost of 15
  this.password = await bcrypt.hash(this.password, 15);

  // Delete passwordConfirm field
  this.passwordConfirm = undefined;
  next();
});

// Marcar quando a senha foi trocada (para invalidar JWTs antigos)
userSchema.pre("save", function (next) {
  if (!this.isModified("password") || this.isNew) return next();

  this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});

// Compare password
userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000);

    return JWTTimestamp < changedTimestamp;
  }

  return false;
};

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  console.log({ resetToken }, this.passwordResetToken);

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

// Hide Sensitive Fields and createdAt and UpdatedAt formmat
userSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;

    // Format (MM/DD/YYYY, HH:MM AM/PM)
    const formatUSDateTime = (date) =>
      new Date(date).toLocaleString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      });

    if (ret.createdAt) ret.createdAt = formatUSDateTime(ret.createdAt);
    if (ret.updatedAt) ret.updatedAt = formatUSDateTime(ret.updatedAt);

    // Hide these fields
    delete ret._id;
    delete ret.password;
    delete ret.passwordConfirm;
    //delete ret.passwordChangedAt;

    return ret;
  },
});

const User = mongoose.model("User", userSchema);

export default User;
