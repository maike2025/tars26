const express = require("express");
const tarsController = require("../controllers/tars.controller");

const router = express.Router();

router.get("/rides", tarsController.listRides);
router.post("/rides", tarsController.createRide);
router.post("/rides/:id/assign", tarsController.assignDriver);
router.post("/rides/:id/status", tarsController.updateRideStatus);
router.get("/drivers", tarsController.listDrivers);

module.exports = router;
