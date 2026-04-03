const express = require("express");
const db = require("../config/db");

const router = express.Router();

// Get recent local chat messages
router.get("/local-chat", (req, res) => {
  db.query(
    "SELECT * FROM local_chats ORDER BY created_at DESC LIMIT 50",
    (err, result) => {
      if (err) return res.status(500).json({ message: "Error fetching chats" });
      res.json(result.reverse()); // Reverse to put oldest first / newest at bottom
    }
  );
});

// Post a new local chat message
router.post("/local-chat", (req, res) => {
  const { sender_name, message } = req.body;
  if (!message || message.trim() === "") {
    return res.status(400).json({ message: "Message is required" });
  }

  const name = sender_name && sender_name.trim() !== "" ? sender_name.trim() : "Anonymous";

  db.query(
    "INSERT INTO local_chats (sender_name, message) VALUES (?, ?)",
    [name, message.trim()],
    (err) => {
      if (err) return res.status(500).json({ message: "Failed to send message" });
      res.status(201).json({ message: "Message sent" });
    }
  );
});

module.exports = router;
