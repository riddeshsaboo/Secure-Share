const express = require("express");
const multer = require("multer");
const os = require("os");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();
const uploadDir = path.join(__dirname, "../uploads");

// Ensure uploads directory exists on Render / cloud environments
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });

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
      userId,
    ],
    (err) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Database info saving failed", error: err });
      }

      const protocol = req.headers["x-forwarded-proto"] || req.protocol;
      const host = req.headers.host;
      const cleanBaseUrl = process.env.BASE_URL
        ? process.env.BASE_URL.replace(/\/$/, "")
        : `${protocol}://${host}`;

      res.status(201).json({
        shortUrl: `${cleanBaseUrl}/f/${shortCode}`,
        message: "File uploaded successfully",
      });
    }
  );
});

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
      maxDownloads,
    ],
    (err) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Database info saving failed", error: err });
      }
      res.status(201).json({ message: "File dropped locally successfully" });
    }
  );
});

router.get("/api/local-files", (req, res) => {
  db.query(
    "SELECT id, original_filename, short_code, expiry_time, download_count, max_download_limit FROM files WHERE user_id IS NULL ORDER BY id DESC LIMIT 50",
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Error fetching local files" });
      }
      res.json(result);
    }
  );
});

router.get("/f/:code", (req, res) => {
  const code = req.params.code;

  db.query("SELECT * FROM files WHERE short_code = ?", [code], (err, result) => {
    if (err || result.length === 0) {
      return res.status(404).send("File not found");
    }

    const file = result[0];

    if (new Date() > new Date(file.expiry_time)) {
      return res.status(410).send("Link expired");
    }

    if (file.download_count >= file.max_download_limit) {
      return res.status(403).send("Download limit reached");
    }

    const filePath = path.join(uploadDir, file.stored_filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send("File no longer exists on server storage");
    }

    db.query(
      "UPDATE files SET download_count = download_count + 1 WHERE id = ?",
      [file.id]
    );

    res.download(filePath, file.original_filename);
  });
});

router.get("/api/myfiles", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM files WHERE user_id = ?",
    [req.userId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Error fetching user files" });
      }
      res.json(result);
    }
  );
});

router.delete("/api/files/:id", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM files WHERE id = ? AND user_id = ?",
    [req.params.id, req.userId],
    (err, result) => {
      if (err || result.length === 0) {
        return res
          .status(404)
          .json({ message: "File not found or unauthorized" });
      }
      const file = result[0];
      db.query("DELETE FROM files WHERE id = ?", [file.id], (err2) => {
        if (err2) {
          return res.status(500).json({ message: "Failed to delete from DB" });
        }
        fs.unlink(path.join(uploadDir, file.stored_filename), () => {});
        res.json({ message: "File deleted successfully" });
      });
    }
  );
});

router.delete("/api/local-files/:id", (req, res) => {
  db.query(
    "SELECT * FROM files WHERE id = ? AND user_id IS NULL",
    [req.params.id],
    (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ message: "File not found" });
      }
      const file = result[0];
      db.query("DELETE FROM files WHERE id = ?", [file.id], (err2) => {
        if (err2) {
          return res.status(500).json({ message: "Failed to delete from DB" });
        }
        fs.unlink(path.join(uploadDir, file.stored_filename), () => {});
        res.json({ message: "File deleted successfully" });
      });
    }
  );
});

router.get("/api/local-ip", (req, res) => {
  const interfaces = os.networkInterfaces();
  let localIps = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        if (
          !name.includes("docker") &&
          !name.includes("utun") &&
          !name.includes("vboxnet") &&
          !name.includes("vmnet")
        ) {
          localIps.push({ name, address: iface.address });
        }
      }
    }
  }

  let localIp = "localhost";
  if (localIps.length > 0) {
    const priority = localIps.find(
      (i) =>
        i.name.startsWith("en") ||
        i.name.startsWith("wlan") ||
        i.name.startsWith("eth") ||
        i.name.includes("Wi-Fi")
    );
    if (priority) {
      localIp = priority.address;
    } else {
      localIp = localIps[0].address;
    }
  }

  res.json({ localIp });
});

module.exports = router;
