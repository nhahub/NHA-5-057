const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 50,
    },
    type: {
      type: String,
      enum: ["category", "mood"],
      default: "category",
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

categorySchema.index({ name: 1, type: 1 }, { unique: true });

const Category = mongoose.model("Category", categorySchema);
module.exports = Category;
