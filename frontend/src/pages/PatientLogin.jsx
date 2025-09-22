
// import React, { useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
 import "../styles/Auth.css";   // ✅ import CSS

// function PatientLogin() {
//   const navigate = useNavigate();
//   const [form, setForm] = useState({ aadhar: "", password: "" });
//   const [message, setMessage] = useState("");

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await axios.post("http://localhost:5000/auth/patient/login", form);
//       localStorage.setItem("token", res.data.token);
//       localStorage.setItem("patient", JSON.stringify(res.data.patient));
//       setMessage("Login successful ✅");
//       setTimeout(() => navigate("/patient/dashboard"), 2000);
//     } catch (err) {
//       setMessage(err.response?.data?.message || "Error logging in");
//     }
//   };

//   return (
//     <div className="auth-container">
//       <div className="auth-card">
//         <h2>Patient Login</h2>
//         <form onSubmit={handleSubmit}>
//           <input type="text" name="aadhar" placeholder="Aadhar Number" onChange={handleChange} required />
//           <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
//           <button type="submit">Login</button>
//         </form>
//         <p>{message}</p>
//         <p>
//           New patient?{" "}
//           <span
//             style={{ color: "#5a95f5", cursor: "pointer", fontWeight: "bold" }}
//             onClick={() => navigate("/patient/register")}
//           >
//             Register
//           </span>
//         </p>
//       </div>
//     </div>
//   );
// }

// export default PatientLogin;

import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // if using react-router

export default function PatientLogin() {
  const [form, setForm] = useState({ aadhar: "", password: "" });
  const navigate = useNavigate(); // for redirect

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/patient/login", form);
      localStorage.setItem("patient_qr", res.data.qr_token);
      alert("Login successful!");
      navigate("/patient/dashboard"); // redirect to dashboard
    } catch (err) {
      alert("Invalid login");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Patient Login</h2>
      <form onSubmit={handleLogin} className="space-y-3">
        <input
          className="border p-2 w-full"
          placeholder="Aadhar"
          value={form.aadhar}
          onChange={(e) => setForm({ ...form, aadhar: e.target.value })}
        />
        <input
          type="password"
          className="border p-2 w-full"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">
          Login
        </button>
      </form>

      <p className="mt-4 text-center text-sm">
        New patient?{" "}
        <button
          className="text-blue-500 underline"
          onClick={() => navigate("/patient/register")} // redirect to register page
        >
          Register
        </button>
      </p>
    </div>
  );
}
