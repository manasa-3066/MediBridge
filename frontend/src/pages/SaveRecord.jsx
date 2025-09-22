import { useState } from "react";
import axios from "axios";

export default function SaveRecord() {
  const [patientAadhar, setPatientAadhar] = useState("");
  const [termQuery, setTermQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState([]); // { ayush_term, mappings }
  const [saving, setSaving] = useState(false);

  // Autocomplete search
  const handleSearch = async (q) => {
    setTermQuery(q);
    if (!q) return setSuggestions([]);
    try {
      const res = await axios.get(`http://localhost:5000/autocomplete?q=${q}`);
      setSuggestions(res.data.results || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Select a term and fetch mapping
  const handleSelectTerm = async (ayush_term) => {
    try {
      const res = await axios.post("http://localhost:5000/translate", { ayush_term });
      const mappingData = { ayush_term, mappings: res.data.mappings };
      setSelectedTerms((prev) => [...prev, mappingData]);
      setTermQuery("");
      setSuggestions([]);
    } catch (err) {
      console.error(err);
    }
  };

  // Remove a selected term
  const removeTerm = (index) => {
    setSelectedTerms((prev) => prev.filter((_, i) => i !== index));
  };

  // Save FHIR Bundle
  const saveRecord = async () => {
    if (!patientAadhar) return alert("Enter patient Aadhar");
    if (selectedTerms.length === 0) return alert("Select at least one AYUSH term");

    // Build bundle with Aadhar as subject
    const bundle = {
      resourceType: "Bundle",
      type: "transaction",
      subject: patientAadhar, // 👈 Aadhar is the patient ID
      entry: selectedTerms.map((t, idx) => ({
        resource: {
          resourceType: "Observation",
          id: `obs-${idx + 1}`,
          code: { text: t.ayush_term },
          extension: t.mappings,
        },
        request: { method: "POST", url: "Observation" },
      })),
    };

    try {
      setSaving(true);
      const res = await axios.post("http://localhost:5000/fhir/Bundle", bundle, {
        headers: { "Content-Type": "application/fhir+json" },
      });

      alert(`✅ Record saved! Patient QR Token: ${res.data.qr_token}`);
      setPatientAadhar("");
      setSelectedTerms([]);
    } catch (err) {
      console.error(err);
      alert("❌ Error saving record");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow mt-6">
      <h2 className="text-2xl font-bold mb-4">Save Patient Record</h2>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Patient Aadhar"
          value={patientAadhar}
          onChange={(e) => setPatientAadhar(e.target.value)}
          className="border p-2 w-full rounded"
        />
      </div>

      <div className="mb-4 relative">
        <input
          type="text"
          placeholder="Search AYUSH term..."
          value={termQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="border p-2 w-full rounded"
        />
        {suggestions.length > 0 && (
          <ul className="absolute bg-white border w-full max-h-40 overflow-auto mt-1 z-10 rounded">
            {suggestions.map((s) => (
              <li
                key={s.namaste_code}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => handleSelectTerm(s.ayush_term)}
              >
                {s.ayush_term} → {s.icd_code}
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedTerms.length > 0 && (
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Selected Terms</h3>
          <ul className="space-y-2">
            {selectedTerms.map((t, idx) => (
              <li key={idx} className="flex justify-between items-center border p-2 rounded">
                <span>
                  {t.ayush_term} → {t.mappings.map((m) => m.icd_code).join(", ")}
                </span>
                <button
                  onClick={() => removeTerm(idx)}
                  className="text-red-500 px-2 py-1 border rounded"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={saveRecord}
        disabled={saving}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        {saving ? "Saving..." : "Save Record"}
      </button>
    </div>
  );
}
