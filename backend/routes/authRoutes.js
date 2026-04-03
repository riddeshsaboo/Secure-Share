const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (email, password) VALUES (?, ?)",
      [email, hashed],
      (err) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
             return res.status(400).json({ message: "User already exists" });
          }
          return res.status(500).json({ message: "Database registration error" });
        }

        res.status(201).json({ message: "User registered successfully ✅" });
      }
    );
  } catch (error) {
    res.status(500).json({ message: "Server error during registration" });
  }
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ message: "Database error during login" });

    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = result[0];

    try {
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Wrong password" });
      }

      // 'secret123' should be moved to .env in production, keeping it same for now to not break existing behavior if they aren't using .env for JWT
      const token = jwt.sign({ id: user.id }, "secret123", { expiresIn: "7d" });

      res.json({ token, message: "Login successful" });
    } catch (error) {
      res.status(500).json({ message: "Server error during login" });
    }
  });
});

module.exports = router;
