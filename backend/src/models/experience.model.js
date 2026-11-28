const mongoose = require("mongoose");
const { EGYPT_BOUNDS, getMapLabelDisplay, buildGoogleMapsUrl } = require("../utils/experience-stops");

const coordinatesSchema = new mongoose.Schema(
  {
    lat: {
      type: Number,
      required: [true, "Latitude is required when coordinates are provided"],
      min: [EGYPT_BOUNDS.latMin, `Latitude must be >= ${EGYPT_BOUNDS.latMin}`],
      max: [EGYPT_BOUNDS.latMax, `Latitude must be <= ${EGYPT_BOUNDS.latMax}`],
    },
    lng: {
      type: Number,
      required: [true, "Longitude is required when coordinates are provided"],
      min: [EGYPT_BOUNDS.lngMin, `Longitude must be >= ${EGYPT_BOUNDS.lngMin}`],
      max: [EGYPT_BOUNDS.lngMax, `Longitude must be <= ${EGYPT_BOUNDS.lngMax}`],
    },
  },
  { _id: false }
);

const optionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Option name is required"],
      trim: true,
      minlength: [1, "Option name cannot be empty"],
      maxlength: [80, "Option name cannot exceed 80 characters"],
    },
    price: {
      type: Number,
      default: 0,
      min: [0, "Option price cannot be negative"],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
      minlength: [2, "Service name must be at least 2 characters"],
      maxlength: [100, "Service name cannot exceed 100 characters"],
    },
    category: {
      type: String,
      trim: true,
      maxlength: [50, "Service category cannot exceed 50 characters"],
      default: "General",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Service description cannot exceed 1000 characters"],
    },
    image: {
      type: {
        _id: false,
        url: { type: String, trim: true },
        publicId: { type: String, trim: true },
      },
      default: undefined,
    },
    isIncluded: {
      type: Boolean,
      default: true,
    },
    pricingType: {
      type: String,
      enum: ["per_person", "per_group"],
      default: "per_person",
    },
    price: {
      type: Number,
      default: 0,
      min: [0, "Service price cannot be negative"],
    },
    currency: {
      type: String,
      default: "EGP",
      trim: true,
    },
    options: {
      type: [optionSchema],
      validate: [
        {
          validator: (opts) => !opts || opts.length <= 10,
          message: "A service cannot have more than 10 options",
        },
        {
          validator: (opts) => {
            if (!opts || !opts.length) return true;
            const activeDefaults = opts.filter((o) => o && o.isActive !== false && o.isDefault === true);
            return activeDefaults.length <= 1;
          },
          message: "A service cannot have more than one default option",
        },
      ],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
      min: [0, "Order cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Enforce price semantics before validation: if options exist, service price is 0
serviceSchema.pre("validate", function () {
  const activeOpts = Array.isArray(this.options)
    ? this.options.filter((opt) => opt && opt.isActive !== false)
    : [];
  if (activeOpts.length > 0) {
    this.price = 0;
  } else if (Number(this.price) > 0) {
    this.isIncluded = false;
  }
});

const stopImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, "Stop image URL is required"],
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [200, "Caption cannot exceed 200 characters"],
    },
    publicId: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const stopSchema = new mongoose.Schema(
  {
    governorate: {
      type: String,
      enum: [
        "Alexandria", "Aswan", "Asyut", "Beheira", "Beni Suef", "Cairo", "Dakahlia",
        "Damietta", "Faiyum", "Gharbiyya", "Giza", "Ismailia", "Kafr el-Sheikh",
        "Luxor", "Matrouh", "Minya", "Monufia", "New Valley", "North Sinai", "Port Said",
        "Qalyubia", "Qena", "Red Sea", "Sohag", "South Sinai", "Suez", "Al Sharqia",
      ],
      trim: true,
      default: undefined,
    },
    city: { type: String, trim: true, maxlength: 100, default: undefined },
    name: {
      type: String,
      required: [true, "Stop name is required"],
      trim: true,
      minlength: [2, "Stop name must be at least 2 characters"],
      maxlength: [100, "Stop name cannot exceed 100 characters"],
    },
    shortName: {
      type: String,
      trim: true,
      maxlength: [25, "Short name cannot exceed 25 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    order: {
      type: Number,
      default: 0,
      min: [0, "Order cannot be negative"],
    },
    coordinates: {
      type: coordinatesSchema,
      default: undefined,
    },
    mapUrl: { type: String, default: "", trim: true, maxlength: 2048 },
    images: {
      type: [stopImageSchema],
      validate: {
        validator: (imgs) => !imgs || imgs.length <= 10,
        message: "A stop cannot have more than 10 images",
      },
      default: [],
    },
    services: {
      type: [serviceSchema],
      validate: {
        validator: (srvs) => !srvs || srvs.length <= 15,
        message: "A stop cannot have more than 15 services",
      },
      default: [],
    },
    allowCustomRequest: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

stopSchema.virtual("googleMapsUrl").get(function () {
  if (this.coordinates && this.coordinates.lat != null && this.coordinates.lng != null) {
    return buildGoogleMapsUrl(this.coordinates.lat, this.coordinates.lng);
  }
  return undefined;
});

const experienceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Experience name is required"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (images) => images.length > 0,
        message: "At least one image is required",
      },
    },
    // Kept alongside `images` so older clients and records remain compatible.
    imageAssets: {
      type: [
        {
          _id: false,
          url: { type: String, required: true },
          publicId: { type: String, required: true },
        },
      ],
      default: [],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      required: true,
      min: 1,
    },
    // duration remains as a compatibility field for existing API consumers.
    durationDays: {
      type: Number,
      min: 1,
      validate: { validator: Number.isInteger, message: "Trip duration must be a whole number of days" },
    },
    // Unset on historical records, which were recorded in hours.
    durationUnit: {
      type: String,
      enum: ["hours", "days"],
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    governorate: {
      type: String,
      trim: true,
      enum: [
        "Alexandria", "Aswan", "Asyut", "Beheira", "Beni Suef", "Cairo", "Dakahlia", "Damietta",
        "Faiyum", "Gharbiyya", "Giza", "Ismailia", "Kafr el-Sheikh", "Luxor", "Matrouh", "Minya",
        "Monufia", "New Valley", "North Sinai", "Port Said", "Qalyubia", "Qena", "Red Sea", "Sohag",
        "South Sinai", "Suez", "Al Sharqia",
      ],
    },
    city: { type: String, trim: true, default: "" },
    moods: {
      type: [String],
      required: [true, "At least one mood is required"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    reviews: {
      type: [
        {
          user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
          placeName: { type: String, trim: true, maxlength: 120, default: "" },
          rating: { type: Number, required: true, min: 1, max: 5 },
          review: { type: String, trim: true, maxlength: 2000, default: "" },
          whatDid: { type: String, trim: true, maxlength: 500, default: "" },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    places: {
      type: [
        {
          name: {
            type: String,
            required: [true, "Place name is required"],
            trim: true,
            minlength: [1, "Place name cannot be empty"],
            maxlength: [120, "Place name cannot exceed 120 characters"],
          },
          photo: { type: String, default: "", trim: true },
          details: { type: String, default: "", trim: true, maxlength: 2000 },
          address: { type: String, default: "", trim: true, maxlength: 300 },
          mapUrl: { type: String, default: "", trim: true, maxlength: 2048 },
        },
      ],
      default: [],
    },
    mapLabel: {
      type: String,
      trim: true,
      maxlength: [25, "Map label cannot exceed 25 characters"],
    },
    coordinates: {
      type: coordinatesSchema,
      default: undefined,
    },
    mapUrl: { type: String, default: "", trim: true, maxlength: 2048 },
    stops: {
      type: [stopSchema],
      validate: {
        validator: (stops) => !stops || stops.length <= 20,
        message: "An experience cannot have more than 20 stops",
      },
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

experienceSchema.virtual("mapLabelDisplay").get(function () {
  return getMapLabelDisplay(this.name, this.mapLabel, this.city, this.governorate);
});

// Enforce service price semantics at experience level
experienceSchema.pre("validate", function () {
  if (Array.isArray(this.stops)) {
    for (const stop of this.stops) {
      if (Array.isArray(stop.services)) {
        for (const srv of stop.services) {
          const activeOpts = Array.isArray(srv.options)
            ? srv.options.filter((opt) => opt && opt.isActive !== false)
            : [];
          if (activeOpts.length > 0) {
            srv.price = 0;
          }
        }
      }
    }
  }
});

experienceSchema.index({ category: 1, isActive: 1 });
experienceSchema.index({ price: 1, rating: -1 });
experienceSchema.index({ createdAt: -1 });
experienceSchema.index({ "coordinates.lat": 1, "coordinates.lng": 1 });

const Experience = mongoose.model("Experience", experienceSchema);
module.exports = Experience;
