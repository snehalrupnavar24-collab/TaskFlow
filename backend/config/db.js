const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const mongoose = require("mongoose");

const isValidMongoUri = (uri) =>
  typeof uri === "string" &&
  (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"));

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!isValidMongoUri(uri)) {
    console.warn(
      "MongoDB URI is missing or still a placeholder in backend/.env. Starting in local demo mode (in-memory store with sample tasks)."
    );
    return { connected: false, mode: "demo" };
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
    return { connected: true, mode: "mongodb" };
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
module.exports.isValidMongoUri = isValidMongoUri;
