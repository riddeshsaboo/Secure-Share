const mysql = require("mysql2");

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error("❌ DB Error:", err.message);
    process.exit(1);
  }
  console.log("✅ MySQL Connected");

  const createChatsTable = `
    CREATE TABLE IF NOT EXISTS local_chats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sender_name VARCHAR(100) DEFAULT 'Anonymous',
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(createChatsTable, (err) => {
    if (err) console.error("❌ Error creating local_chats table:", err.message);
  });
});

module.exports = db;
