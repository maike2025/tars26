const TarsRide = require("../models/tars-ride.model");
const TarsDriver = require("../models/tars-driver.model");

const ALLOWED_STATUSES = ["pending", "assigned", "enroute", "completed", "cancelled"];

const handleError = (res, status, message) => {
  return res.status(status).json({ message });
};

module.exports.listRides = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ALLOWED_STATUSES.includes(status)) {
      filter.status = status;
    }
    const rides = await TarsRide.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ rides });
  } catch (error) {
    return handleError(res, 500, "Failed to fetch rides.");
  }
};

module.exports.createRide = async (req, res) => {
  try {
    const { pickup, dropoff, customerName, customerPhone } = req.body;
    if (!pickup || !pickup.trim() || !dropoff || !dropoff.trim()) {
      return handleError(res, 400, "Pickup and dropoff are required.");
    }
    const ride = await TarsRide.create({
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      customerName: customerName?.trim(),
      customerPhone: customerPhone?.trim(),
    });
    return res.status(201).json({ ride });
  } catch (error) {
    return handleError(res, 500, "Failed to create ride.");
  }
};

module.exports.assignDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { driverId } = req.body;
    if (!driverId) {
      return handleError(res, 400, "Driver id is required.");
    }
    const driver = await TarsDriver.findById(driverId);
    if (!driver) {
      return handleError(res, 404, "Driver not found.");
    }
    const ride = await TarsRide.findByIdAndUpdate(
      id,
      { driverId, status: "assigned" },
      { new: true }
    );
    if (!ride) {
      return handleError(res, 404, "Ride not found.");
    }
    return res.status(200).json({ ride });
  } catch (error) {
    return handleError(res, 500, "Failed to assign driver.");
  }
};

module.exports.updateRideStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return handleError(res, 400, "Invalid status.");
    }
    const ride = await TarsRide.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!ride) {
      return handleError(res, 404, "Ride not found.");
    }
    return res.status(200).json({ ride });
  } catch (error) {
    return handleError(res, 500, "Failed to update ride status.");
  }
};

module.exports.listDrivers = async (req, res) => {
  try {
    const drivers = await TarsDriver.find().sort({ createdAt: -1 });
    return res.status(200).json({ drivers });
  } catch (error) {
    return handleError(res, 500, "Failed to fetch drivers.");
  }
};
