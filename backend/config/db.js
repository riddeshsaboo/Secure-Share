const mysql = require("mysql2");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 4000,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verify connection and initialize tables on startup
db.getConnection((err, connection) => {
  if (err) {
    console.error("DB Error:", err.message);
    process.exit(1);
  }
  console.log("TiDB / MySQL Connected");

  const createChatsTable = `
    CREATE TABLE IF NOT EXISTS local_chats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sender_name VARCHAR(100) DEFAULT 'Anonymous',
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  connection.query(createChatsTable, (tableErr) => {
    connection.release(); // Always release connection back to the pool
    if (tableErr) {
      console.error("Error creating local_chats table:", tableErr.message);
    }
  });
});

module.exports = db;
