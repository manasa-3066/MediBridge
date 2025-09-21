// const express = require("express");
// const bodyParser = require("body-parser");
// const cors = require("cors");
// const fs = require("fs");
// const path = require("path");
// const {parse}= require("csv-parse/sync");
// const jwt = require("jsonwebtoken");
// const sqlite3 = require("sqlite3").verbose();
// const { v4: uuidv4 } = require("uuid");

// const app = express();
// app.use(cors());
// app.use(bodyParser.json());

// const PORT = process.env.PORT || 5000;
// const JWT_SECRET = process.env.JWT_SECRET || "demo_secret_key";
// const DB_FILE = path.join(__dirname, "db.sqlite");


// // ------------------- DATABASE -------------------
// const db = new sqlite3.Database("./medibridge.db", (err) => {
//   if (err) console.error(err.message);
//   else console.log("Connected to SQLite database");
// });

// // Create doctors table if not exists

// db.run(`CREATE TABLE IF NOT EXISTS mappings (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     ayush_term TEXT,
//     namaste_code TEXT,
//     icd_code TEXT,
//     icd_desc TEXT,
//     map_type TEXT,
//     source TEXT,
//     confidence REAL
//   )`);
//   db.run(`CREATE TABLE IF NOT EXISTS records (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     patient_id TEXT,
//     created_by TEXT,
//     created_at TEXT,
//     fhir_bundle TEXT,
//     qr_token TEXT
//   )`);
//   db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     user_id TEXT,
//     action TEXT,
//     details TEXT,
//     created_at TEXT
//   )`);
// db.run(`
//   CREATE TABLE IF NOT EXISTS doctors (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     username TEXT,
//     email TEXT,
//     password TEXT,
//     license_number TEXT,
//     verified INTEGER DEFAULT 0
//   )
// `);

// // ------------------- ROUTES -------------------

// // Doctor Registration
// app.post("/auth/register-doctor", (req, res) => {
//   const { username, email, password, license_number } = req.body;
//   const sql = `INSERT INTO doctors (username, email, password, license_number, verified)
//                VALUES (?, ?, ?, ?, 0)`;
//   db.run(sql, [username, email, password, license_number], function (err) {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json({ doctor_id: this.lastID });
//   });
// });

// // Doctor Login
// app.post("/auth/login", (req, res) => {
//   const { username, password } = req.body;
//   const sql = "SELECT * FROM doctors WHERE username=? AND password=?";
//   db.get(sql, [username, password], (err, row) => {
//     if (err) return res.status(500).json({ error: err.message });
//     if (!row) return res.status(401).json({ error: "Invalid credentials" });
//     if (row.verified === 0)
//       return res.status(403).json({ error: "Doctor not verified by admin" });

//     const token = jwt.sign(
//       { id: row.id, username: row.username, role: "doctor" },
//       SECRET,
//       { expiresIn: "1h" }
//     );
//     res.json({ token });
//   });
// });

// // Admin: List unverified doctors
// app.get("/admin/list-doctors", (req, res) => {
//   const sql = "SELECT id, username, email, license_number, verified FROM doctors WHERE verified=0";
//   db.all(sql, [], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json(rows);
//   });
// });

// // Admin: Verify a doctor
// app.post("/admin/verify-doctor/:id", (req, res) => {
//   const { id } = req.params;
//   const sql = "UPDATE doctors SET verified=1 WHERE id=?";
//   db.run(sql, [id], function (err) {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json({ success: true });
//   });
// });

// function loadCSVtoDB() {
//   const csvPath = path.join(__dirname, "data", "mappings.csv");
//   if (!fs.existsSync(csvPath)) return;
//   const raw = fs.readFileSync(csvPath, "utf8");
//   const rows = parse(raw, { columns: true, skip_empty_lines: true });

//   const insert = db.prepare(`INSERT INTO mappings (ayush_term, namaste_code, icd_code, icd_desc, map_type, source, confidence)
//     VALUES (?, ?, ?, ?, ?, ?, ?)`);
//   db.run("DELETE FROM mappings", () => {
//     rows.forEach(r => {
//       insert.run(
//         (r.ayush_term || "").trim(),
//         (r.namaste_code || "").trim(),
//         (r.icd_code || "").trim(),
//         (r.icd_desc || "").trim(),
//         r.mapping_type || "equivalent",
//         r.source || "NAMASTE",
//         parseFloat(r.confidence || 0.9)
//       );
//     });
//     insert.finalize();
//     console.log("Mappings loaded:", rows.length);
//   });
// }
// loadCSVtoDB();

// // Auth middleware
// function authRequired(req, res, next) {
//   const auth = req.headers["authorization"];
//   if (!auth) return res.status(401).json({ error: "Missing Authorization" });
//   const token = (auth.split(" ")[1] || "");
//   try {
//     const payload = jwt.verify(token, JWT_SECRET);
//     req.user = payload;
//     return next();
//   } catch (e) {
//     return res.status(401).json({ error: "Invalid token" });
//   }
// }

// app.get('/', (req, res) => res.send('AYUSH → ICD Mapping Backend Running'));

// // Simple login (doctor)
// app.post("/auth/login", (req, res) => {
//   const { username, role } = req.body;
//   if (!username) return res.status(400).json({ error: "username required" });
//   const token = jwt.sign({ sub: username, role }, JWT_SECRET, { expiresIn: "8h" });
//   res.json({ token });
// });

// // Patient login with OTP
// app.post("/auth/login-patient", (req, res) => {
//   const { name, patient_id, phone } = req.body;
//   if (!name || !patient_id || !phone) return res.status(400).json({ error: "Missing fields" });

//   // OTP verification can be added later
//   const qr_token = uuidv4().slice(0, 8); // unique token for patient
//   const token = jwt.sign({ sub: patient_id, name, qr_token }, JWT_SECRET, { expiresIn: "8h" });

//   res.json({ token, qr_token });
// });

// // Save FHIR bundle
// app.post("/fhir/Bundle", authRequired, (req, res) => {
//   const bundle = req.body;
//   const createdBy = req.user ? req.user.sub : "anonymous";
//   const qr = uuidv4().slice(0, 8);
//   db.run(`INSERT INTO records (patient_id, created_by, created_at, fhir_bundle, qr_token)
//     VALUES (?, ?, ?, ?, ?)`,
//     [bundle.subject || "unknown", createdBy, new Date().toISOString(), JSON.stringify(bundle), qr],
//     function(err) {
//       if (err) return res.status(500).json({ error: err.message });
//       const recId = this.lastID;
//       db.run(`INSERT INTO audit_logs (user_id, action, details, created_at)
//         VALUES (?, ?, ?, ?)`,
//         [createdBy, "bundle_ingest", JSON.stringify({ record_id: recId }), new Date().toISOString()]
//       );
//       res.json({ status: "accepted", record_id: recId, qr_token: qr });
//     });
// });

// // Fetch record via QR
// app.get("/records/qr/:token", (req, res) => {
//   const token = req.params.token;
//   db.get("SELECT * FROM records WHERE qr_token=?", [token], (err, row) => {
//     if (err) return res.status(500).json({ error: err.message });
//     if (!row) return res.status(404).json({ error: "Record not found" });
//     res.json({ record: JSON.parse(row.fhir_bundle), created_by: row.created_by, created_at: row.created_at });
//   });
// });

// // Mapper endpoints
// app.get("/autocomplete", (req, res) => {
//   const q = (req.query.q || "").trim().toLowerCase();
//   const limit = parseInt(req.query.limit || 10, 10);
//   if (!q) return res.json({ results: [] });
//   db.all(`SELECT * FROM mappings WHERE lower(ayush_term) LIKE ? LIMIT ?`, [`%${q}%`, limit], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json({ results: rows });
//   });
// });

// db.all(`SELECT * FROM mappings WHERE lower(ayush_term) LIKE ? LIMIT ?`, [`%${q}%`, limit], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     const results = rows.map(r => ({
//       ayush_term: r.ayush_term,
//       namaste_code: r.namaste_code,
//       icd_code: r.icd_code,
//       icd_desc: r.icd_desc
//     }));
//     res.json({ results });
//   });

//   // Translate AYUSH term → ICD

// app.post("/translate", (req, res) => {
//   const { ayush_term } = req.body;
//   if (!ayush_term) return res.status(400).json({ error: "ayush_term required" });
//   const term = ayush_term.trim().toLowerCase();
//   db.all(`SELECT * FROM mappings WHERE lower(ayush_term)=?`, [term], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     if (!rows.length) return res.json({ input: { ayush_term }, mappings: [] });
//     const mappings = rows.map(r => ({
//       icd_code: r.icd_code,
//       icd_desc: r.icd_desc,
//       map_type: r.map_type,
//       confidence: r.confidence,
//       source: r.source
//     }));
//     res.json({ input: { ayush_term }, mappings, provenance: { method: "exact", mapped_at: new Date().toISOString() } });
//   });
// });

// db.all(`SELECT * FROM mappings WHERE lower(ayush_term) LIKE ? LIMIT 5`, [`%${searchTerm}%`], (err2, rows2) => {
//       if (err2) return res.status(500).json({ error: err2.message });
//       if (rows2 && rows2.length > 0) {
//         return res.json({
//           input: { ayush_term },
//           mappings: rows2.map(r => ({
//             icd_code: r.icd_code,
//             icd_desc: r.icd_desc,
//             map_type: r.map_type,
//             confidence: r.confidence,
//             source: r.source
//           })),
//           provenance: { method: 'fuzzy', mapped_at: new Date().toISOString() }
//         });
//       }
//       return res.json({
//         input: { ayush_term },
//         mappings: [],
//         provenance: { method: 'none', mapped_at: new Date().toISOString() }
//       });
//     }); 

// // ------------------- START SERVER -------------------
// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));


const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const jwt = require("jsonwebtoken");
const sqlite3 = require("sqlite3").verbose();
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "demo_secret_key";

// ------------------- DATABASE -------------------
const db = new sqlite3.Database("./medibridge.db", (err) => {
  if (err) console.error(err.message);
  else console.log("Connected to SQLite database");
});

// Create tables
db.serialize(() => {
db.run(`CREATE TABLE IF NOT EXISTS mappings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ayush_term TEXT,
  namaste_code TEXT,
  icd_code TEXT,
  icd_desc TEXT,
  map_type TEXT,
  source TEXT,
  confidence REAL
)`);

db.run(`CREATE TABLE IF NOT EXISTS records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id TEXT,
  created_by TEXT,
  created_at TEXT,
  fhir_bundle TEXT,
  qr_token TEXT
)`);

db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  action TEXT,
  details TEXT,
  created_at TEXT
)`);

db.run(`CREATE TABLE IF NOT EXISTS doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  email TEXT,
  password TEXT,
  license_number TEXT,
  verified INTEGER DEFAULT 0
)`);

// ------------------- LOAD CSV -------------------
function loadCSVtoDB() {
  const csvPath = path.join(__dirname, "data", "mappings.csv");
  if (!fs.existsSync(csvPath)) return;
  const raw = fs.readFileSync(csvPath, "utf8");
  const rows = parse(raw, { columns: true, skip_empty_lines: true });

  const insert = db.prepare(`INSERT INTO mappings 
    (ayush_term, namaste_code, icd_code, icd_desc, map_type, source, confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?)`);

  db.run("DELETE FROM mappings", () => {
    rows.forEach(r => {
      insert.run(
        (r.ayush_term || "").trim(),
        (r.namaste_code || "").trim(),
        (r.icd_code || "").trim(),
        (r.icd_desc || "").trim(),
        r.mapping_type || "equivalent",
        r.source || "NAMASTE",
        parseFloat(r.confidence || 0.9)
      );
    });
    insert.finalize();
    console.log("Mappings loaded:", rows.length);
  });
}
loadCSVtoDB();

});

// ------------------- AUTH -------------------
function authRequired(req, res, next) {
  const auth = req.headers["authorization"];
  if (!auth) return res.status(401).json({ error: "Missing Authorization" });
  const token = (auth.split(" ")[1] || "");
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: "Invalid token" });
  }
}

// ------------------- ROUTES -------------------
// Doctor Registration
app.post("/auth/register-doctor", (req, res) => {
  const { username, email, password, license_number } = req.body;
  const sql = `INSERT INTO doctors (username, email, password, license_number, verified)
               VALUES (?, ?, ?, ?, 0)`;
  db.run(sql, [username, email, password, license_number], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ doctor_id: this.lastID });
  });
});

// Doctor Login
app.post("/auth/login", (req, res) => {
  const { username, password } = req.body;
  const sql = "SELECT * FROM doctors WHERE username=? AND password=?";
  db.get(sql, [username, password], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(401).json({ error: "Invalid credentials" });
    if (row.verified === 0) return res.status(403).json({ error: "Doctor not verified" });

    const token = jwt.sign({ id: row.id, username: row.username, role: "doctor" }, JWT_SECRET, { expiresIn: "8h" });
    res.json({ token });
  });
});

// Patient Login (name + id + phone)
app.post("/auth/login-patient", (req, res) => {
  const { name, patient_id, phone } = req.body;
  if (!name || !patient_id || !phone) return res.status(400).json({ error: "Missing fields" });

  const qr_token = uuidv4().slice(0, 8);
  const token = jwt.sign({ sub: patient_id, name, qr_token }, JWT_SECRET, { expiresIn: "8h" });
  res.json({ token, qr_token });
});

// Save FHIR Bundle
app.post("/fhir/Bundle", authRequired, (req, res) => {
  const bundle = req.body;
  const createdBy = req.user ? req.user.sub : "anonymous";
  const qr = uuidv4().slice(0, 8);
  db.run(`INSERT INTO records (patient_id, created_by, created_at, fhir_bundle, qr_token)
          VALUES (?, ?, ?, ?, ?)`,
    [bundle.subject || "unknown", createdBy, new Date().toISOString(), JSON.stringify(bundle), qr],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      const recId = this.lastID;
      db.run(`INSERT INTO audit_logs (user_id, action, details, created_at)
              VALUES (?, ?, ?, ?)`,
              [createdBy, "bundle_ingest", JSON.stringify({ record_id: recId }), new Date().toISOString()]);
      res.json({ status: "accepted", record_id: recId, qr_token: qr });
    });
});

// Fetch record by QR
app.get("/records/qr/:token", (req, res) => {
  const token = req.params.token;
  db.get("SELECT * FROM records WHERE qr_token=?", [token], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Record not found" });
    res.json({ record: JSON.parse(row.fhir_bundle), created_by: row.created_by, created_at: row.created_at });
  });
});

// Mapper: autocomplete
app.get("/autocomplete", (req, res) => {
  const q = (req.query.q || "").trim().toLowerCase();
  const limit = parseInt(req.query.limit || 10, 10);
  if (!q) return res.json({ results: [] });

  db.all(`SELECT * FROM mappings WHERE lower(ayush_term) LIKE ? LIMIT ?`, [`%${q}%`, limit], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const results = rows.map(r => ({
      ayush_term: r.ayush_term,
      namaste_code: r.namaste_code,
      icd_code: r.icd_code,
      icd_desc: r.icd_desc
    }));
    res.json({ results });
  });
});

// Mapper: translate exact
app.post("/translate", (req, res) => {
  const { ayush_term } = req.body;
  if (!ayush_term) return res.status(400).json({ error: "ayush_term required" });

  const term = ayush_term.trim().toLowerCase();
  db.all(`SELECT * FROM mappings WHERE lower(ayush_term)=?`, [term], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.json({ input: { ayush_term }, mappings: [] });

    const mappings = rows.map(r => ({
      icd_code: r.icd_code,
      icd_desc: r.icd_desc,
      map_type: r.map_type,
      confidence: r.confidence,
      source: r.source
    }));

    res.json({ input: { ayush_term }, mappings, provenance: { method: "exact", mapped_at: new Date().toISOString() } });
  });
});

// ------------------- ADMIN ROUTES -------------------

// List all pending doctors
app.get("/admin/list-doctors", (req, res) => {
  db.all("SELECT * FROM doctors WHERE verified=0", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Verify a doctor
app.post("/admin/verify-doctor/:id", (req, res) => {
  const { id } = req.params;
  db.run("UPDATE doctors SET verified=1 WHERE id=?", [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });

    if (this.changes === 0) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    res.json({ success: true, id });
  });
});


// ------------------- START SERVER -------------------
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

