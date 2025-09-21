import { useState } from "react";
import api from "../services/api";
import QRCode from "react-qr-code";
import Navbar from "../components/Navbar";

export default function DoctorDashboard() {
  const [term, setTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [qrValue, setQrValue] = useState("");

  const handleType = async (q) => {
    setTerm(q);
    if (!q || q.length < 2) return setSuggestions([]);
    try {
      const res = await api.get(`/autocomplete?q=${encodeURIComponent(q)}&limit=6`);
      setSuggestions(res.results || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMap = async (e) => {
    e?.preventDefault();
    if (!term) return alert("Enter AYUSH term");
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post("/translate", { ayush_term: term });
      setResult(res);
      const entry = { term, mappings: res.mappings, ts: new Date().toISOString() };
      setHistory(prev => [entry, ...prev].slice(0, 20));
    } catch (err) {
      alert("Mapping failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQR = (entry) => {
    // QR content: minimal JSON (record token will be created when saved)
    const payload = {
      ayush_term: entry.term,
      mappings: entry.mappings,
      createdAt: entry.ts
    };
    const q = JSON.stringify(payload);
    setQrValue(q);
    setShowQR(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="doctor" />
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Doctor Dashboard — AYUSH → ICD mapping</h1>

        <form onSubmit={handleMap} className="bg-white p-4 rounded shadow mb-6">
          <label className="block text-sm font-medium mb-2">Enter AYUSH term</label>
          <input
            value={term}
            onChange={(e) => handleType(e.target.value)}
            placeholder="e.g., Vata imbalance"
            className="w-full border rounded px-3 py-2 mb-2"
          />
          {suggestions.length > 0 && (
            <div className="bg-white border rounded mb-2 max-h-40 overflow-auto">
              {suggestions.map(s => (
                <div key={s.namaste_code || s.ayush_term}
                  className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => { setTerm(s.ayush_term); setSuggestions([]); }}
                >
                  <div className="font-medium">{s.ayush_term}</div>
                  <div className="text-sm text-gray-500">{s.icd_code} — {s.icd_desc}</div>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button disabled={loading} type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
              {loading ? "Mapping..." : "Map to ICD"}
            </button>
            <button type="button" onClick={() => { setTerm(''); setResult(null); }} className="px-4 py-2 rounded border">Clear</button>
          </div>
        </form>

        {result && (
          <div className="bg-white p-4 rounded shadow mb-6">
            <h3 className="font-semibold mb-2">Mapping Result</h3>
            <p><strong>AYUSH Term:</strong> {result.input?.ayush_term}</p>
            {result.mappings && result.mappings.length > 0 ? (
              result.mappings.map((m, i) => (
                <div key={i} className="mt-2 p-2 border rounded">
                  <div><strong>ICD:</strong> {m.icd_code}</div>
                  <div className="text-sm text-gray-600">{m.icd_desc}</div>
                  <div className="text-xs text-gray-500">method: {result.provenance?.method} | source: {m.source || 'seed'}</div>
                </div>
              ))
            ) : (
              <div className="text-gray-600">No mapping found</div>
            )}
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleGenerateQR({ term: result.input?.ayush_term, mappings: result.mappings, ts: new Date().toISOString() })} className="px-3 py-1 bg-green-600 text-white rounded">Generate QR</button>
            </div>
          </div>
        )}

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Session History</h3>
          {history.length === 0 && <div className="text-gray-500">No mappings this session.</div>}
          <ul className="space-y-3">
            {history.map((h, idx) => (
              <li key={idx} className="border rounded p-2 flex justify-between items-start">
                <div>
                  <div className="font-medium">{h.term}</div>
                  <div className="text-sm text-gray-500">{new Date(h.ts).toLocaleString()}</div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => handleGenerateQR(h)} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">QR</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {showQR && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowQR(false)}>
          <div className="bg-white p-6 rounded" onClick={(e)=>e.stopPropagation()}>
            <h4 className="font-semibold mb-2">Record QR</h4>
            <div className="bg-white p-4">
              <QRCode value={qrValue} />
            </div>
            <div className="mt-3 text-sm text-gray-600">Scan this QR to view the mapping (JSON payload encoded)</div>
            <button className="mt-4 px-3 py-1 bg-red-500 text-white rounded" onClick={() => setShowQR(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
