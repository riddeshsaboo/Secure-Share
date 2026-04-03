const express = require("express");
const multer = require("multer");
const os = require("os");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();
const uploadDir = path.join(__dirname, "../uploads");
const upload = multer({ dest: uploadDir });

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

// Anonymous Local Upload (No token required)
router.post("/api/local-upload", upload.single("file"), (req, res) => {
  const { expiryMinutes = 60, maxDownloads = 100 } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const shortCode = Math.random().toString(36).substring(2, 8);
  const expiryTime = new Date(Date.now() + expiryMinutes * 60000);

  db.query(
    `INSERT INTO files 
    (original_filename, stored_filename, short_code, expiry_time, max_download_limit, user_id)
    VALUES (?, ?, ?, ?, ?, NULL)`,
    [
      req.file.originalname,
      req.file.filename,
      shortCode,
      expiryTime,
      maxDownloads
    ],
    (err) => {
      if (err) return res.status(500).json({ message: "Database info saving failed", error: err });

      res.status(201).json({ message: "File dropped locally successfully" });
    }
  );
});

// Fetch Anonymous Local Files
router.get("/api/local-files", (req, res) => {
  // Return all files where user_id IS NULL (anonymous local network files)
  db.query(
    "SELECT id, original_filename, short_code, expiry_time, download_count, max_download_limit FROM files WHERE user_id IS NULL ORDER BY id DESC LIMIT 50",
    (err, result) => {
      if (err) return res.status(500).json({ message: "Error fetching local files" });
      res.json(result);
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

    res.download(path.join(uploadDir, file.stored_filename), file.original_filename);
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

// Delete user's file (Drive)
router.delete("/api/files/:id", verifyToken, (req, res) => {
  db.query("SELECT * FROM files WHERE id = ? AND user_id = ?", [req.params.id, req.userId], (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ message: "File not found or unauthorized" });
    const file = result[0];
    db.query("DELETE FROM files WHERE id = ?", [file.id], (err2) => {
       if (err2) return res.status(500).json({ message: "Failed to delete from DB" });
       fs.unlink(path.join(uploadDir, file.stored_filename), () => {});
       res.json({ message: "File deleted successfully" });
    });
  });
});

// Delete anonymous local file
router.delete("/api/local-files/:id", (req, res) => {
  db.query("SELECT * FROM files WHERE id = ? AND user_id IS NULL", [req.params.id], (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ message: "File not found" });
    const file = result[0];
    db.query("DELETE FROM files WHERE id = ?", [file.id], (err2) => {
       if (err2) return res.status(500).json({ message: "Failed to delete from DB" });
       fs.unlink(path.join(uploadDir, file.stored_filename), () => {});
       res.json({ message: "File deleted successfully" });
    });
  });
});

// Get local IP address for Local Share
router.get("/api/local-ip", (req, res) => {
  const interfaces = os.networkInterfaces();
  let localIps = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Find a non-internal IPv4 address
      if (iface.family === "IPv4" && !iface.internal) {
        // filter out common virtual/VPN interfaces
        if (!name.includes("docker") && !name.includes("utun") && !name.includes("vboxnet") && !name.includes("vmnet")) {
            localIps.push({ name, address: iface.address });
        }
      }
    }
  }
  
  let localIp = "localhost";
  if (localIps.length > 0) {
    // Prefer en (Mac Wi-Fi) or wlan / eth
    const priority = localIps.find(i => i.name.startsWith("en") || i.name.startsWith("wlan") || i.name.startsWith("eth") || i.name.includes("Wi-Fi"));
    if (priority) {
      localIp = priority.address;
    } else {
      localIp = localIps[0].address;
    }
  }
  
  res.json({ localIp });
});

module.exports = router;
