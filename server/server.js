const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "SpendSmart API is running!" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});
app.use("/api/transactions", require("./routes/transactions"));
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
    app.listen(process.env.PORT || 5000, () => {
      console.log("SpendSmart server running");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });