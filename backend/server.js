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
const QRCode = require("qrcode");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.json({ type: ['application/json', 'application/fhir+json'] }));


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

db.run(`CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    aadhar TEXT UNIQUE,
    name TEXT,
    password TEXT,
    qr_token TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_aadhar TEXT,
    record_json TEXT
  )`);

  db.all(`PRAGMA table_info(records)`, (err, rows) => {
    if (err) {
      console.error("Error checking columns:", err);
      return;
    }

    if (!rows || !Array.isArray(rows)) {
      console.error("PRAGMA did not return rows, got:", rows);
      return;
    }

    const columnNames = rows.map(r => r.name);

    if (!columnNames.includes("patient_aadhar")) {
      db.run(`ALTER TABLE records ADD COLUMN patient_aadhar TEXT`, (err2) => {
        if (err2) console.error("Error adding patient_aadhar:", err2);
        else console.log("✅ Added patient_aadhar column");
      });
    } else {
      console.log("patient_aadhar column already exists");
    }

    if (!columnNames.includes("record_json")) {
      db.run(`ALTER TABLE records ADD COLUMN record_json TEXT`, (err3) => {
        if (err3) console.error("Error adding record_json:", err3);
        else console.log("✅ Added record_json column");
      });
    } else {
      console.log("record_json column already exists");
    }
  });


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

// Ensure qr_token column exists
db.run(`ALTER TABLE patients ADD COLUMN qr_token TEXT`, (err) => {
  if (err && !err.message.includes("duplicate column name")) {
    console.error("Error adding qr_token column:", err.message);
  } else if (!err) {
    console.log("qr_token column added successfully");
  } else {
    console.log("qr_token column already exists");
  }
});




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


// Save FHIR Bundle
// app.post("/fhir/Bundle", authRequired, (req, res) => {
//   const bundle = req.body;
//   const createdBy = req.user ? req.user.sub : "anonymous";
//   const qr = uuidv4().slice(0, 8);
//   db.run(`INSERT INTO records (patient_id, created_by, created_at, fhir_bundle, qr_token)
//           VALUES (?, ?, ?, ?, ?)`,
//     [bundle.subject || "unknown", createdBy, new Date().toISOString(), JSON.stringify(bundle), qr],
//     function(err) {
//       if (err) return res.status(500).json({ error: err.message });
//       const recId = this.lastID;
//       db.run(`INSERT INTO audit_logs (user_id, action, details, created_at)
//               VALUES (?, ?, ?, ?)`,
//               [createdBy, "bundle_ingest", JSON.stringify({ record_id: recId }), new Date().toISOString()]);
//       res.json({ status: "accepted", record_id: recId, qr_token: qr });
//     });
// });
    
// const bundle = {
//   resourceType: "Bundle",
//   type: "transaction",
//   subject: patientAadhar,  // must match patient Aadhar
//   entry: selectedTerms.map((t, idx) => ({
//     resource: {
//       resourceType: "Observation",
//       id: `obs-${idx + 1}`,
//       code: { text: t.ayush_term },
//       extension: t.mappings,
//     },
//     request: { method: "POST", url: "Observation" },
//   })),
// };


//    app.post("/fhir/Bundle", (req, res) => {
//   const { subject, entry } = req.body;

//   console.log("Received subject:", subject);
//   console.log("Received entry:", entry);

//   if (!subject) return res.status(400).json({ error: "Patient Aadhar required" });
//   if (!entry || entry.length === 0) return res.status(400).json({ error: "No records to save" });

//   db.get(`SELECT * FROM patients WHERE aadhar=?`, [subject], (err, row) => {
//     if (err) return res.status(500).json({ error: "DB error: " + err.message });
//     if (!row) return res.status(404).json({ error: "Patient not found" });

//     const recordJson = JSON.stringify(entry);

//     db.run(
//       `INSERT INTO records (patient_aadhar, record_json) VALUES (?, ?)`,
//       [subject, recordJson],
//       function (err2) {
//         if (err2) return res.status(500).json({ error: "DB error: " + err2.message });
//         console.log("Record inserted successfully");
//         return res.json({ message: "Record saved", qr_token: row.qr_token });
//       }
//     );
//   });
// });



// Doctor saves a record for patient by aadhar (requires auth doctor)
// app.post('/records/save-by-aadhar/:aadhar', authRequired, (req, res) => {
//   const aadhar = req.params.aadhar;
//   const doctor = req.user?.sub || req.user?.username || 'doctor';
//   const { title, notes, ayush_term, icd_code } = req.body;

//   // find patient id
//   db.get('SELECT id FROM patients WHERE aadhar = ?', [aadhar], (err, p) => {
//     if (err) return res.status(500).json({ message: 'DB error' });
//     if (!p) return res.status(404).json({ message: 'Patient not found' });

//     const fhirBundle = {
//       resourceType: 'Bundle',
//       type: 'collection',
//       entry: [{
//         resource: {
//           resourceType: 'Condition',
//           code: {
//             coding: [
//               { system: 'http://example.org/namaste', code: ayush_term || 'NAM-Unk', display: ayush_term || '' },
//               { system: 'http://id.who.int/icd/entity', code: icd_code || 'UNK', display: '' }
//             ],
//             text: title || notes || ''
//           },
//           note: [{ text: notes || '' }],
//           recordedDate: new Date().toISOString()
//         }
//       }]
//     };

//     const qrToken = uuidv4().slice(0, 12);
//     db.run('INSERT INTO records (patient_id, created_by, created_at, fhir_bundle, qr_token) VALUES (?,?,?,?,?)',
//       [p.id, doctor, new Date().toISOString(), JSON.stringify(fhirBundle), qrToken],
//       function(err2) {
//         if (err2) return res.status(500).json({ message: 'Insert record error', detail: err2.message });
//         // audit log (optional)
//         db.run('INSERT INTO audit_logs (user_id, action, details, created_at) VALUES (?, ?, ?, ?)',
//           [doctor, 'save_record', JSON.stringify({ recordId: this.lastID, patient_id: p.id }), new Date().toISOString()]);
//         return res.json({ message: 'Record saved', record_id: this.lastID, qr_token: qrToken });
//       });
//   });
// });

// // fetch patient by patient qr token (patient-scoped QR)
// app.get('/patient/qr/:token', (req, res) => {
//   const token = req.params.token;
//   db.get('SELECT * FROM patients WHERE qr_token = ?', [token], (err, row) => {
//     if (err) return res.status(500).json({ message: 'DB error' });
//     if (!row) return res.status(404).json({ message: 'Patient not found' });
//     // fetch records
//     db.all('SELECT id, created_at, qr_token, fhir_bundle FROM records WHERE patient_id = ?', [row.id], (err2, recs) => {
//       if (err2) return res.status(500).json({ message: 'DB error' });
//       const records = recs.map(r => ({ id: r.id, created_at: r.created_at, qr_token: r.qr_token, fhir: JSON.parse(r.fhir_bundle) }));
//       return res.json({ patient: { id: row.id, name: row.name, aadhar: row.aadhar }, records });
//     });
//   });
// });



// // Fetch record by QR
// app.get("/records/qr/:token", (req, res) => {
//   const token = req.params.token;
//   db.get("SELECT * FROM records WHERE qr_token=?", [token], (err, row) => {
//     if (err) return res.status(500).json({ error: err.message });
//     if (!row) return res.status(404).json({ error: "Record not found" });
//     res.json({ record: JSON.parse(row.fhir_bundle), created_by: row.created_by, created_at: row.created_at });
//   });
// });

// ------------------ Patient Register ------------------
//const { v4: uuidv4 } = require("uuid");

app.post("/patient/register", (req, res) => {
  const { aadhar, name, password } = req.body;
  if (!aadhar || !name || !password)
    return res.status(400).json({ error: "Missing fields" });

  const qr_token = uuidv4();

  db.run(
    `INSERT INTO patients (aadhar, name, password, qr_token)
     VALUES (?, ?, ?, ?)`,
    [aadhar, name, password, qr_token],
    function (err) {
      if (err) return res.status(500).json({ error: "DB error: " + err.message });
      return res.json({ message: "Patient registered", qr_token });
    }
  );
});


// ------------------ Patient Login ------------------
app.post("/patient/login", (req, res) => {
  const { aadhar, password } = req.body;
  db.get(
    `SELECT * FROM patients WHERE aadhar=? AND password=?`,
    [aadhar, password],
    (err, row) => {
      if (err || !row) return res.status(401).json({ error: "Invalid login" });
      return res.json({ message: "Login successful", qr_token: row.qr_token });
    }
  );
});

// ------------------ Doctor Save Record ------------------
// app.post("/fhir/Bundle", (req, res) => {
//   const { subject, entry } = req.body; // subject = patient Aadhar

//   if (!subject) return res.status(400).json({ error: "Patient Aadhar required" });

//   db.get(`SELECT * FROM patients WHERE aadhar=?`, [subject], (err, row) => {
//     if (err || !row) return res.status(404).json({ error: "Patient not found" });

//     const recordJson = JSON.stringify(entry);

//     db.run(
//       `INSERT INTO records (patient_aadhar, record_json) VALUES (?, ?)`,
//       [subject, recordJson],
//       function (err2) {
//         if (err2) return res.status(500).json({ error: "DB error" });
//         return res.json({ message: "Record saved", qr_token: row.qr_token });
//       }
//     );
//   });
// });

// ------------------ Save FHIR Bundle for Patient ------------------
// ===== Ensure records table exists (safe to run multiple times) =====
db.run(`CREATE TABLE IF NOT EXISTS records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_aadhar TEXT,
  record_json TEXT
)`);

// ===== Debug endpoint: list patients (use in browser to verify aadhar exists) =====
app.get("/debug/patients", (req, res) => {
  db.all("SELECT id, aadhar, name, qr_token FROM patients", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ===== Robust Save FHIR Bundle endpoint =====
app.post("/fhir/Bundle", (req, res) => {
  try {
    console.log("----- /fhir/Bundle called -----");
    console.log("Headers:", req.headers);
    // Print body (truncate if very large)
    let bodyPreview;
    try { bodyPreview = JSON.stringify(req.body).slice(0, 2000); } catch(e){ bodyPreview = "[unserializable]"; }
    console.log("Body preview:", bodyPreview);

    const { subject, entry } = req.body; // subject = patient Aadhar

    if (!subject || typeof subject !== "string" || subject.trim() === "") {
      return res.status(400).json({ error: "Patient Aadhar required in `subject` (string)" });
    }
    if (!entry || !Array.isArray(entry) || entry.length === 0) {
      return res.status(400).json({ error: "No records to save — `entry` must be a non-empty array" });
    }

    const aadhar = subject.trim();

    // Check patient exists
    db.get(`SELECT * FROM patients WHERE aadhar = ?`, [aadhar], (err, patientRow) => {
      if (err) {
        console.error("DB SELECT patients error:", err);
        return res.status(500).json({ error: "DB error: " + err.message });
      }
      if (!patientRow) {
        console.warn("Patient not found for aadhar:", aadhar);
        return res.status(404).json({ error: "Patient not found for aadhar: " + aadhar });
      }

      // Save record JSON
      let recordJson;
      try {
        recordJson = JSON.stringify(entry);
      } catch (e) {
        console.error("Failed to stringify entry:", e);
        return res.status(400).json({ error: "Invalid entry format — must be JSON-serializable" });
      }

      db.run(
        `INSERT INTO records (patient_aadhar, record_json) VALUES (?, ?)`,
        [aadhar, recordJson],
        function (err2) {
          if (err2) {
            console.error("DB INSERT records error:", err2);
            return res.status(500).json({ error: "DB error: " + err2.message });
          }

          console.log("Record inserted successfully (id):", this.lastID, "for patient:", aadhar);

          // optional: write a quick audit log (non-blocking)
          db.run(
            `INSERT INTO audit_logs (user_id, action, details, created_at) VALUES (?, ?, ?, ?)`,
            [aadhar, "bundle_save", JSON.stringify({ record_id: this.lastID }).slice(0,2000), new Date().toISOString()],
            (logErr) => {
              if (logErr) console.error("Audit log insert error:", logErr);
            }
          );

          return res.json({
            message: "Record saved",
            record_id: this.lastID,
            qr_token: patientRow.qr_token || null
          });
        }
      );
    });
  } catch (ex) {
    console.error("Unexpected error in /fhir/Bundle:", ex);
    return res.status(500).json({ error: "Server error: " + ex.message });
  }
});

// ------------------ Fetch Patient QR ------------------
app.get("/patient/qr/:qr_token", (req, res) => {
  const { qr_token } = req.params;
  db.get(`SELECT * FROM patients WHERE qr_token=?`, [qr_token], (err, row) => {
    if (err || !row) return res.status(404).json({ error: "Patient not found" });

    db.all(`SELECT * FROM records WHERE patient_aadhar=?`, [row.aadhar], (err2, records) => {
      if (err2) return res.status(500).json({ error: "DB error" });

      const patientData = {
        aadhar: row.aadhar,
        name: row.name,
        records: records.map(r => JSON.parse(r.record_json))
      };

      return res.json(patientData);
    });
  });
});

// ------------------ Generate QR as Image ------------------
app.get("/patient/qrimg/:qr_token", async (req, res) => {
  const { qr_token } = req.params;
  try {
    const qrUrl = `http://localhost:5000/patient/qr/${qr_token}`;
    const qrPng = await QRCode.toDataURL(qrUrl);
    res.json({ qr: qrPng });
  } catch (err) {
    res.status(500).json({ error: "QR generation failed" });
  }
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

// =======================
// Patient Auth Endpoints
// =======================
const bcrypt = require("bcryptjs");

// app.post('/auth/patient/register', async (req, res) => {
//   try {
//     const { name, aadhar,  phone,  gender,  password } = req.body;
//     if (!name || !aadhar || !password) return res.status(400).json({ message: 'name, aadhar and password required' });

//     // check existing
//     db.get('SELECT id FROM patients WHERE aadhar = ?', [aadhar], (err, row) => {
//       if (err) return res.status(500).json({ message: 'DB error' });
//       if (row) return res.status(400).json({ message: 'Aadhar already registered' });

//       const hashed = bcrypt.hashSync(password, 10);
//       const qrToken = uuidv4().slice(0, 12); // short token
//       const stmt = `INSERT INTO patients (name,aadhar,phone,gender,password,qr_token) VALUES (?,?,?,?,?,?)`;
//       db.run(stmt, [name,aadhar,phone,gender,hashed,qrToken], function(err2) {
//         if (err2) return res.status(500).json({ message: 'DB insert error', detail: err2.message });
//         return res.json({ message: 'Registered', patientId: this.lastID });
//       });
//     });
//   } catch (e) {
//     return res.status(500).json({ message: 'Server error', detail: e.message });
//   }
// });

// // ---------- Patient login ----------
// app.post('/auth/patient/login', (req, res) => {
//   const { aadhar, password } = req.body;
//   if (!aadhar || !password) return res.status(400).json({ message: 'aadhar and password required' });

//   db.get('SELECT * FROM patients WHERE aadhar = ?', [aadhar], (err, patient) => {
//     if (err) return res.status(500).json({ message: 'DB error' });
//     if (!patient) return res.status(400).json({ message: 'Invalid credentials' });

//     const match = bcrypt.compareSync(password, patient.password || '');
//     if (!match) return res.status(400).json({ message: 'Invalid credentials' });

//     // create token for patient (reuse your JWT secret)
//     const token = jwt.sign({ id: patient.id, role: 'patient', aadhar: patient.aadhar }, JWT_SECRET || 'demo_secret_key', { expiresIn: '8h' });

//     return res.json({
//       message: 'Login success',
//       token,
//       patient: { id: patient.id, name: patient.name, aadhar: patient.aadhar, qr_token: patient.qr_token }
//     });
//   });
// });



// ------------------- START SERVER -------------------
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

