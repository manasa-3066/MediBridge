// import React from "react";
// import Navbar from "../components/Navbar";

// export default function DoctorDashboard() {
//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar />
//       <div className="max-w-6xl mx-auto p-6">
//         <div className="flex items-center justify-between mb-6">
//           <h1 className="text-2xl font-bold">Doctor Dashboard</h1>
//           <div className="text-sm text-gray-500">Demo mode — no auth</div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
//           <div className="p-4 bg-white rounded shadow">Patient Search (placeholder)</div>
//           <div className="p-4 bg-white rounded shadow">Recent Mappings (placeholder)</div>
//           <div className="p-4 bg-white rounded shadow">QR Scanner (placeholder)</div>
//         </div>

//         <div className="p-4 bg-white rounded shadow">
//           <h2 className="font-semibold mb-2">Work area</h2>
//           <p className="text-sm text-gray-600">Use the Mapper page to map AYUSH conditions to ICD-11 and then save to patient records (backend required).</p>
//         </div>
//       </div>
//     </div>
//   );
// }


// import { useState } from "react";

// export default function DoctorDashboard() {
//   const [ayushTerm, setAyushTerm] = useState("");
//   const [result, setResult] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");
//     setResult(null);

//     try {
//       const response = await fetch("http://localhost:5000/map", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ ayush_term: ayushTerm }),
//       });

//       if (!response.ok) {
//         throw new Error("Failed to fetch mapping");
//       }

//       const data = await response.json();
//       setResult(data);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
//       <h1 className="text-2xl font-bold mb-4">Doctor Dashboard</h1>

//       <form
//         onSubmit={handleSubmit}
//         className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md"
//       >
//         <label className="block mb-2 font-medium">Enter AYUSH Term</label>
//         <input
//           type="text"
//           value={ayushTerm}
//           onChange={(e) => setAyushTerm(e.target.value)}
//           placeholder="e.g., Vata imbalance"
//           className="w-full border rounded-lg px-3 py-2 mb-4"
//         />

//         <button
//           type="submit"
//           className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
//           disabled={loading}
//         >
//           {loading ? "Mapping..." : "Map to ICD"}
//         </button>
//       </form>

//       {error && <p className="text-red-500 mt-4">{error}</p>}

//       {result && (
//         <div className="mt-6 bg-green-50 border border-green-300 rounded-lg p-4 w-full max-w-md">
//           <h2 className="font-semibold mb-2">Mapping Result</h2>
//           <p>
//             <strong>AYUSH Term:</strong> {result.ayush_term}
//           </p>
//           <p>
//             <strong>ICD Code:</strong> {result.icd_code}
//           </p>
//           <p>
//             <strong>Description:</strong> {result.icd_description}
//           </p>
//         </div>
//       )}
//     </div>
//   );
// }
 
// import { useState } from "react";
// import api from "../services/api";
// import QRCode from "react-qr-code";
// import Navbar from "../components/Navbar";

// export default function DoctorDashboard() {
//   const [term, setTerm] = useState("");
//   const [suggestions, setSuggestions] = useState([]);
//   const [result, setResult] = useState(null);
//   const [history, setHistory] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [showQR, setShowQR] = useState(false);
//   const [qrValue, setQrValue] = useState("");

//   const handleType = async (q) => {
//     setTerm(q);
//     if (!q || q.length < 2) return setSuggestions([]);
//     try {
//       const res = await api.get(`/autocomplete?q=${encodeURIComponent(q)}&limit=6`);
//       setSuggestions(res.results || []);
//     } catch (e) {
//       console.error(e);
//     }
//   };

//   const handleMap = async (e) => {
//     e?.preventDefault();
//     if (!term) return alert("Enter AYUSH term");
//     setLoading(true);
//     setResult(null);
//     try {
//       const res = await api.post("/translate", { ayush_term: term });
//       setResult(res);
//       const entry = { term, mappings: res.mappings, ts: new Date().toISOString() };
//       setHistory(prev => [entry, ...prev].slice(0, 20));
//     } catch (err) {
//       alert("Mapping failed: " + err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleGenerateQR = (entry) => {
//     // QR content: minimal JSON (record token will be created when saved)
//     const payload = {
//       ayush_term: entry.term,
//       mappings: entry.mappings,
//       createdAt: entry.ts
//     };
//     const q = JSON.stringify(payload);
//     setQrValue(q);
//     setShowQR(true);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar role="doctor" />
//       <div className="max-w-3xl mx-auto p-6">
//         <h1 className="text-2xl font-bold mb-4">Doctor Dashboard — AYUSH → ICD mapping</h1>

//         <form onSubmit={handleMap} className="bg-white p-4 rounded shadow mb-6">
//           <label className="block text-sm font-medium mb-2">Enter AYUSH term</label>
//           <input
//             value={term}
//             onChange={(e) => handleType(e.target.value)}
//             placeholder="e.g., Vata imbalance"
//             className="w-full border rounded px-3 py-2 mb-2"
//           />
//           {suggestions.length > 0 && (
//             <div className="bg-white border rounded mb-2 max-h-40 overflow-auto">
//               {suggestions.map(s => (
//                 <div key={s.namaste_code || s.ayush_term}
//                   className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
//                   onClick={() => { setTerm(s.ayush_term); setSuggestions([]); }}
//                 >
//                   <div className="font-medium">{s.ayush_term}</div>
//                   <div className="text-sm text-gray-500">{s.icd_code} — {s.icd_desc}</div>
//                 </div>
//               ))}
//             </div>
//           )}
//           <div className="flex gap-2">
//             <button disabled={loading} type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
//               {loading ? "Mapping..." : "Map to ICD"}
//             </button>
//             <button type="button" onClick={() => { setTerm(''); setResult(null); }} className="px-4 py-2 rounded border">Clear</button>
//           </div>
//         </form>

//         {result && (
//           <div className="bg-white p-4 rounded shadow mb-6">
//             <h3 className="font-semibold mb-2">Mapping Result</h3>
//             <p><strong>AYUSH Term:</strong> {result.input?.ayush_term}</p>
//             {result.mappings && result.mappings.length > 0 ? (
//               result.mappings.map((m, i) => (
//                 <div key={i} className="mt-2 p-2 border rounded">
//                   <div><strong>ICD:</strong> {m.icd_code}</div>
//                   <div className="text-sm text-gray-600">{m.icd_desc}</div>
//                   <div className="text-xs text-gray-500">method: {result.provenance?.method} | source: {m.source || 'seed'}</div>
//                 </div>
//               ))
//             ) : (
//               <div className="text-gray-600">No mapping found</div>
//             )}
//             <div className="mt-3 flex gap-2">
//               <button onClick={() => handleGenerateQR({ term: result.input?.ayush_term, mappings: result.mappings, ts: new Date().toISOString() })} className="px-3 py-1 bg-green-600 text-white rounded">Generate QR</button>
//             </div>
//           </div>
//         )}

//         <div className="bg-white p-4 rounded shadow">
//           <h3 className="font-semibold mb-2">Session History</h3>
//           {history.length === 0 && <div className="text-gray-500">No mappings this session.</div>}
//           <ul className="space-y-3">
//             {history.map((h, idx) => (
//               <li key={idx} className="border rounded p-2 flex justify-between items-start">
//                 <div>
//                   <div className="font-medium">{h.term}</div>
//                   <div className="text-sm text-gray-500">{new Date(h.ts).toLocaleString()}</div>
//                 </div>
//                 <div className="flex flex-col gap-2">
//                   <button onClick={() => handleGenerateQR(h)} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">QR</button>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>

//       {showQR && (
//         <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowQR(false)}>
//           <div className="bg-white p-6 rounded" onClick={(e)=>e.stopPropagation()}>
//             <h4 className="font-semibold mb-2">Record QR</h4>
//             <div className="bg-white p-4">
//               <QRCode value={qrValue} />
//             </div>
//             <div className="mt-3 text-sm text-gray-600">Scan this QR to view the mapping (JSON payload encoded)</div>
//             <button className="mt-4 px-3 py-1 bg-red-500 text-white rounded" onClick={() => setShowQR(false)}>Close</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
// import { useState } from "react";
// import axios from "axios";

// export default function DoctorDashboard() {
//   const [activeTab, setActiveTab] = useState("mapper"); // tabs: mapper, saveRecord
//   const [termQuery, setTermQuery] = useState("");
//   const [suggestions, setSuggestions] = useState([]);
//   const [selectedTerms, setSelectedTerms] = useState([]);
//   const [patientId, setPatientId] = useState("");
//   const [saving, setSaving] = useState(false);

//   const token = localStorage.getItem("token");

//   // Autocomplete search
//   const handleSearch = async (q) => {
//     setTermQuery(q);
//     if (!q) return setSuggestions([]);
//     try {
//       const res = await axios.get(`http://localhost:5000/autocomplete?q=${q}`);
//       setSuggestions(res.data.results || []);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   // Select a term and fetch mapping
//   const handleSelectTerm = async (ayush_term) => {
//     try {
//       const res = await axios.post(
//         "http://localhost:5000/translate",
//         { ayush_term }
//       );
//       const mappingData = { ayush_term, mappings: res.data.mappings };
//       setSelectedTerms((prev) => [...prev, mappingData]);
//       setTermQuery("");
//       setSuggestions([]);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   // Remove a selected term
//   const removeTerm = (index) => {
//     setSelectedTerms((prev) => prev.filter((_, i) => i !== index));
//   };

//   // Save FHIR Bundle
//   const saveRecord = async () => {
//     if (!patientId) return alert("Enter patient ID");
//     if (selectedTerms.length === 0) return alert("Select at least one AYUSH term");

//     const bundle = {
//       resourceType: "Bundle",
//       type: "transaction",
//       subject: patientId,
//       entry: selectedTerms.map((t, idx) => ({
//         resource: {
//           resourceType: "Observation",
//           id: `obs-${idx + 1}`,
//           code: { text: t.ayush_term },
//           extension: t.mappings,
//         },
//         request: { method: "POST", url: "Observation" },
//       })),
//     };

//     try {
//       setSaving(true);
//       const res = await axios.post(
//         "http://localhost:5000/fhir/Bundle",
//         bundle,
//         { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/fhir+json" } }
//       );
//       alert(`Record saved! QR Token: ${res.data.qr_token}`);
//       setPatientId("");
//       setSelectedTerms([]);
//     } catch (err) {
//       console.error(err);
//       alert("Error saving record");
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
//       <h1 className="text-3xl font-bold mb-6">Doctor Dashboard</h1>

//       {/* Tabs */}
//       <div className="flex gap-4 mb-6">
//         <button
//           onClick={() => setActiveTab("mapper")}
//           className={`px-4 py-2 rounded ${activeTab === "mapper" ? "bg-blue-600 text-white" : "bg-white border"}`}
//         >
//           AYUSH → ICD Mapper
//         </button>
//         <button
//           onClick={() => setActiveTab("saveRecord")}
//           className={`px-4 py-2 rounded ${activeTab === "saveRecord" ? "bg-blue-600 text-white" : "bg-white border"}`}
//         >
//           Save Patient Record
//         </button>
//       </div>

//       {/* Mapper Tab */}
//       {activeTab === "mapper" && (
//         <div>
//           <h2 className="text-2xl font-semibold mb-4">AYUSH → ICD Mapping</h2>
//           <input
//             type="text"
//             placeholder="Search AYUSH term..."
//             value={termQuery}
//             onChange={(e) => handleSearch(e.target.value)}
//             className="border p-2 w-full rounded mb-2"
//           />
//           {suggestions.length > 0 && (
//             <ul className="border bg-white max-h-40 overflow-auto rounded">
//               {suggestions.map((s) => (
//                 <li
//                   key={s.namaste_code}
//                   className="p-2 hover:bg-gray-100 cursor-pointer"
//                   onClick={() => handleSelectTerm(s.ayush_term)}
//                 >
//                   {s.ayush_term} → {s.icd_code}
//                 </li>
//               ))}
//             </ul>
//           )}

//           {selectedTerms.length > 0 && (
//             <div className="mt-4">
//               <h3 className="font-semibold mb-2">Selected Terms</h3>
//               <ul className="space-y-2">
//                 {selectedTerms.map((t, idx) => (
//                   <li key={idx} className="flex justify-between items-center border p-2 rounded">
//                     <span>{t.ayush_term} → {t.mappings.map(m => m.icd_code).join(", ")}</span>
//                     <button
//                       onClick={() => removeTerm(idx)}
//                       className="text-red-500 px-2 py-1 border rounded"
//                     >
//                       Remove
//                     </button>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           )}
//         </div>
//       )}

//       {/* Save Record Tab */}
//       {activeTab === "saveRecord" && (
//         <div className="mt-4">
//           <h2 className="text-2xl font-semibold mb-4">Save Patient Record</h2>
//           <input
//             type="text"
//             placeholder="Patient ID"
//             value={patientId}
//             onChange={(e) => setPatientId(e.target.value)}
//             className="border p-2 w-full rounded mb-4"
//           />
//           <button
//             onClick={saveRecord}
//             disabled={saving || selectedTerms.length === 0 || !patientId}
//             className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//           >
//             {saving ? "Saving..." : "Save Record"}
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }
import { useState } from "react";
import SaveRecord from "./SaveRecord";
import FetchRecord from "./FetchRecord";
import Mapper from "./MapperPage";

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("save"); // save / fetch / mapper

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Doctor Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("save")}
            className={`px-4 py-2 rounded ${activeTab === "save" ? "bg-blue-600 text-white" : "bg-white border"}`}
          >
            Save Record
          </button>
          <button
            onClick={() => setActiveTab("fetch")}
            className={`px-4 py-2 rounded ${activeTab === "fetch" ? "bg-blue-600 text-white" : "bg-white border"}`}
          >
            Fetch Record
          </button>
          <button
            onClick={() => setActiveTab("mapper")}
            className={`px-4 py-2 rounded ${activeTab === "mapper" ? "bg-blue-600 text-white" : "bg-white border"}`}
          >
            Mapper
          </button>
        </div>

        {/* Active Tab */}
        <div>
          {activeTab === "save" && <SaveRecord />}
          {activeTab === "fetch" && <FetchRecord />}
          {activeTab === "mapper" && <Mapper />}
        </div>
      </div>
    </div>
  );
}
