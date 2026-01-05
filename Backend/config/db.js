const mongoose = require("mongoose");

const MONGO_DB = {
  production: { url: process.env.MONGODB_PROD_URL, type: "Atlas" },
  development: { url: process.env.MONGODB_DEV_URL, type: "Compass" },
};

const environment = process.env.ENVIRONMENT === "production" ? "production" : "development";
const config = MONGO_DB[environment];

if (!config?.url) {
  console.error(
    `Missing ${environment === "production" ? "MONGODB_PROD_URL" : "MONGODB_DEV_URL"} for ${environment} environment.`
  );
  process.exit(1);
}

mongoose
  .connect(config.url)
  .then(() => {
    console.log("Connected to Mongo DB", config.type);
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err?.message || err);
  });

module.exports = mongoose.connection;
