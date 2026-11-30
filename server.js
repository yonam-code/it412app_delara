require("dotenv").config();
// Use public DNS so the mongodb+srv:// lookup works on any network
require("dns").setServers(["8.8.8.8", "1.1.1.1"]);
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 3000; // Render sets PORT automatically

app.use(express.json());           // read JSON bodies (for the API)
app.use(express.static("public")); // serve the web page

// ----- Database model -----
const Item = mongoose.model(
  "Item",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      description: { type: String, trim: true, default: "" },
    },
    { timestamps: true }
  )
);

// ----- API routes -----

// GET /api/items -> list all items (200 OK)
app.get("/api/items", async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/items -> create an item (201 Created / 400 Bad Request)
app.post("/api/items", async (req, res) => {
  const { name, description } = req.body || {};

  if (!name || typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "'name' is required" });
  }

  try {
    const item = await Item.create({ name, description });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/items/:id -> one item (200 OK / 400 / 404)
app.get("/api/items/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.status(200).json(item);
});

// ----- Start -----
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
