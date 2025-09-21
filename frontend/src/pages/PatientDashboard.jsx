// src/pages/PatientDashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function PatientDashboard() {
  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [records, setRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load patient info from localStorage
  useEffect(() => {
    const name = localStorage.getItem("patient_name") || "Patient";
    const id = localStorage.getItem("patient_id") || "";
    setPatientName(name);
    setPatientId(id);

    if (id) fetchRecords(id);
  }, []);

  // Fetch records from backend
  const fetchRecords = async (id) => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/records/patient/${id}`);
      setRecords(res.data.records || []);
    } catch (err) {
      console.error(err);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/"; // redirect to main login page
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Welcome, {patientName}</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <h2 className="text-xl font-semibold mb-4">Your Health Records</h2>

        {loading ? (
          <p>Loading records...</p>
        ) : records.length === 0 ? (
          <p>No records found.</p>
        ) : (
          <ul className="space-y-3">
            {records.map((r, idx) => (
              <li
                key={idx}
                className="border p-3 rounded cursor-pointer hover:bg-gray-50"
                onClick={() => setSelectedRecord(r)}
              >
                <p><strong>Record ID:</strong> {r.id}</p>
                <p><strong>Created At:</strong> {r.created_at}</p>
                <p><strong>Created By:</strong> {r.created_by}</p>
              </li>
            ))}
          </ul>
        )}

        {/* Selected Record Details */}
        {selectedRecord && (
          <div className="mt-6 bg-gray-50 p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-2">Record Details</h3>
            <pre className="text-sm overflow-x-auto">
              {JSON.stringify(selectedRecord.record, null, 2)}
            </pre>
            <button
              onClick={() => setSelectedRecord(null)}
              className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
