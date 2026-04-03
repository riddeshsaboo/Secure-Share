const express = require("express");
const multer = require("multer");
const db = require("../config/db");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Upload (Protected)
router.post("/api/upload", verifyToken, upload.single("file"), (req, res) => {
  const { expiryMinutes = 60, maxDownloads = 5 } = req.body;
  const userId = req.userId;

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const shortCode = Math.random().toString(36).substring(2, 8);
  const expiryTime = new Date(Date.now() + expiryMinutes * 60000);

  db.query(
    `INSERT INTO files 
    (original_filename, stored_filename, short_code, expiry_time, max_download_limit, user_id)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [
      req.file.originalname,
      req.file.filename,
      shortCode,
      expiryTime,
      maxDownloads,
      userId
    ],
    (err) => {
      if (err) return res.status(500).json({ message: "Database info saving failed", error: err });

      const host = req.headers.host;
      const baseUrl = host.includes("localhost")
          ? (process.env.BASE_URL || host) // fallback
          : host;

      res.status(201).json({
        shortUrl: `http://${baseUrl}/f/${shortCode}`,
        message: "File uploaded successfully"
      });
    }
  );
});

// Download
router.get("/f/:code", (req, res) => {
  const code = req.params.code;

  db.query("SELECT * FROM files WHERE short_code = ?", [code], (err, result) => {
    if (err || result.length === 0) {
      return res.status(404).send("File not found");
    }

    const file = result[0];

    // Expiry check
    if (new Date() > new Date(file.expiry_time)) {
      return res.status(410).send("Link expired");
    }

    // Download limit check
    if (file.download_count >= file.max_download_limit) {
      return res.status(403).send("Download limit reached");
    }

    // Increment count
    db.query(
      "UPDATE files SET download_count = download_count + 1 WHERE id = ?",
      [file.id]
    );

    res.download(`uploads/${file.stored_filename}`, file.original_filename);
  });
});

// Get user's files (Drive)
router.get("/api/myfiles", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM files WHERE user_id = ?",
    [req.userId],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Error fetching user files" });
      res.json(result);
    }
  );
});

module.exports = router;
