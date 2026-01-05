const mongoose = require("mongoose");

const tarsRideSchema = new mongoose.Schema(
  {
    pickup: {
      type: String,
      required: true,
      trim: true,
    },
    dropoff: {
      type: String,
      required: true,
      trim: true,
    },
    customerName: {
      type: String,
      trim: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "assigned", "enroute", "completed", "cancelled"],
      default: "pending",
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TarsDriver",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TarsRide", tarsRideSchema);
