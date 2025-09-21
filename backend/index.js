// backend/index.js
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// --- Database setup ---
const DB_FOLDER = path.join(__dirname, "data");
const DB_FILE = path.join(DB_FOLDER, "contacts.db");

if (!fs.existsSync(DB_FOLDER)) {
  fs.mkdirSync(DB_FOLDER, { recursive: true });
}

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error("❌ Error opening DB:", err.message);
    process.exit(1);
  } else {
    console.log("✅ SQLite DB connected.");
    db.run(
      `CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    );
  }
});

// --- Validation helpers ---
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPhone = (phone) => /^\d{10}$/.test(phone);

//
// POST /contacts → Add new contact
//
app.post("/contacts", (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: "Phone must be 10 digits" });
    }

    const sql =
      "INSERT INTO contacts (name, email, phone) VALUES (?, ?, ?)";
    db.run(sql, [name.trim(), email.trim(), phone.trim()], function (err) {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      const newId = this.lastID;
      db.get("SELECT * FROM contacts WHERE id = ?", [newId], (err2, row) => {
        if (err2) return res.status(500).json({ error: "Database error" });
        res.status(201).json(row); // return newly added contact
      });
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

//
// GET /contacts?page=1&limit=10 → Paginated fetch
//
app.get("/contacts", (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.max(1, parseInt(req.query.limit || "10", 10));
    const offset = (page - 1) * limit;

    db.get("SELECT COUNT(*) as count FROM contacts", [], (err, result) => {
      if (err) return res.status(500).json({ error: "Database error" });

      const total = result.count;
      const totalPages = Math.ceil(total / limit);

      db.all(
        "SELECT * FROM contacts ORDER BY created_at DESC LIMIT ? OFFSET ?",
        [limit, offset],
        (err2, rows) => {
          if (err2) return res.status(500).json({ error: "Database error" });
          res.json({ total, totalPages, page, contacts: rows });
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

//
// DELETE /contacts/:id → Remove a contact
//
app.delete("/contacts/:id", (req, res) => {
  try {
    const { id } = req.params;
    db.run("DELETE FROM contacts WHERE id = ?", [id], function (err) {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.sendStatus(204); // No content
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Health check route
app.get("/", (req, res) => {
  res.json({ status: "Contact Book API running", endpoints: ["/contacts"] });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
