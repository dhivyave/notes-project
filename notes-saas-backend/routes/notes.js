const express = require("express");
const jwt = require("jsonwebtoken");
const Note = require("../models/note");

const router = express.Router();

// Middleware for JWT auth
function auth(req, res, next) {
  const tokenHeader = req.headers["authorization"];
  if (!tokenHeader) return res.status(401).json({ msg: "No token provided" });

  try {
    const token = tokenHeader.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    console.error("JWT verify error:", err.message);
    res.status(401).json({ msg: "Invalid token" });
  }
}

// CREATE note
router.post("/", auth, async (req, res) => {
  const { title, content } = req.body;
  const { userId, planType } = req.user;

  try {
    if (planType === "free") {
      const count = await Note.countDocuments({ createdBy: userId });
      if (count >= 10) return res.status(403).json({ msg: "Free plan limit reached" });
    }

    const note = await Note.create({ title, content, createdBy: userId });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// GET all notes
router.get("/", auth, async (req, res) => {
  const { userId } = req.user;
  try {
    const notes = await Note.find({ createdBy: userId });
    res.json({ notes });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// DELETE note
router.delete("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;

  try {
    await Note.findOneAndDelete({ _id: id, createdBy: userId });
    res.json({ msg: "Note deleted" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;
