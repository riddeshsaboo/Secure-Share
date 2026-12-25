# SecureShare

A self-hosted, browser-based file sharing system for local networks. Users can upload files, share them through expiring links and QR codes, and exchange files with other devices on the same Wi-Fi, all without third-party cloud storage.

> Built as a team project for the Full Stack Development Lab at MGM's Jawaharlal Nehru Engineering College (2025-26).

## Features

- **Authentication:** registration and login with bcrypt-hashed passwords and JWT-based sessions
- **Secure upload and download:** Multer file uploads with UUID-based stored filenames
- **Access tokens:** every file gets a random token (`crypto.randomBytes`), so share links never expose internal database IDs
- **Expiring links:** share links expire after a set time or download count (e.g. 60 minutes or 5 downloads)
- **QR code sharing:** a QR code is generated for each uploaded file so a phone can download it by scanning
- **Local network sharing:** the server binds to the host's LAN IP, so any device on the same Wi-Fi can open the app in a browser, with no installation
- **Network Dropzone and Local Chat:** drop files and chat with other devices on the network, with no account needed
- **Dashboard:** view your files with name, type, size, upload date and download count, and delete files you own
- **Ownership checks:** users can only view and delete their own files

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js, Vite, React Router, Axios, CSS |
| Backend | Node.js, Express.js |
| Database | MySQL (`mysql2`) |
| Auth and security | JWT (`jsonwebtoken`), bcryptjs, CORS, dotenv |
| File handling | Multer, `qrcode` |
| Tools | nodemon, Postman |

## Architecture

Three-tier design:

```
React (Vite)  ->  Express REST API  ->  MySQL
  (client)        (JWT, Multer, QR)     (users, files, local_chats)
```

### Backend structure

```
server/
├── server.js                  # entry point
├── routes/
│   ├── auth.js                # register, login
│   └── files.js               # upload, list, download, delete, QR
├── middleware/
│   └── authMiddleware.js      # JWT verification
├── config/
│   ├── db.js                  # MySQL connection pool
│   └── multer.js              # upload config (UUID names, size limit)
├── utils/
│   ├── qrGenerator.js
│   └── tokenUtils.js
└── .env                       # not committed
```

### Database tables

- `users`: id, username/email, password_hash, created_at
- `files`: id, original_name, stored_name, mime_type, file_size, uploader_id, download_count, upload_timestamp, access_token [, short_code, expiry_time, max_download_limit]
- `local_chats`: id, sender_name, message, created_at



## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and receive a JWT |
| GET | `/api/files` | Yes | List the user's files |
| POST | `/api/files/upload` | Yes | Upload a file (multipart/form-data) |
| GET | `/api/files/download/:token` | Optional | Download a file by access token |
| DELETE | `/api/files/:id` | Yes | Delete a file |
| GET | `/api/files/qr/:id` | Yes | Get the QR code for a file |
| GET | `/api/user/profile` | Yes | Get the user's profile |



## Getting Started

### Prerequisites

- Node.js 20+
- MySQL 8+

### Setup

```bash
git clone https://github.com/riddeshsaboo/secureshare.git
cd secureshare

cd server && npm install
cd ../client && npm install
```

Create `server/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=secureshare
JWT_SECRET=a_long_random_string
UPLOAD_DIR=uploads
```

Create the database and tables (`users`, `files`, `local_chats`):

```bash
mysql -u your_mysql_user -p < schema.sql   # [add schema.sql to the repo]
```

### Run

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Open `http://localhost:5173`. To use it from another device on the same Wi-Fi, open `http://<your-LAN-IP>:5173`.


## Testing

14 manual functional test cases cover registration, login, upload, download, token tampering, QR generation, ownership checks and LAN access from a second device. See the project report for the full table.

## Limitations

- Built for trusted local networks, not hardened for the public internet
- Files are **not encrypted at rest**
- No cloud storage integration
- No rate limiting or brute-force protection on login and upload endpoints
- No admin dashboard

## Future Work

Rate limiting, 2FA, encryption at rest, cloud storage backend (S3/R2), user-to-user sharing, folder support, an admin panel.

