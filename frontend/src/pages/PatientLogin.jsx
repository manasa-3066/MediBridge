import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function PatientLogin() {
  const [name, setName] = useState("");
  const [patientId, setPatientId] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!name || !patientId || !phone) {
      setMsg("All fields are required");
      return;
    }
    try {
      const res = await axios.post("http://localhost:5000/auth/login-patient", {
        name,
        patient_id: patientId,
        phone
      });
      localStorage.setItem("token", res.data.token);
      navigate("/patient/dashboard");
    } catch (err) {
      console.error(err);
      setMsg("Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 to-blue-500">
      <div className="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-2xl p-8">
        <h2 className="text-2xl font-bold mb-6 text-center">Patient Login</h2>
        <input type="text" placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} className="w-full border p-3 rounded mb-4"/>
        <input type="text" placeholder="Health ID" value={patientId} onChange={(e)=>setPatientId(e.target.value)} className="w-full border p-3 rounded mb-4"/>
        <input type="text" placeholder="Phone" value={phone} onChange={(e)=>setPhone(e.target.value)} className="w-full border p-3 rounded mb-6"/>
        <button onClick={handleLogin} className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700">Login</button>
        {msg && <p className="text-red-600 text-center mt-3">{msg}</p>}
      </div>
    </div>
  );
}
