// import React, { useState } from "react";
// import axios from "axios";
 //import { useNavigate } from "react-router-dom";
 //import "../styles/Auth.css";   // ✅ import CSS

// function PatientRegister() {
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     name: "",
//     aadhar: "",
//     phone: "",
//     gender: "",
//     password: "",
//   });

//   const [message, setMessage] = useState("");

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await axios.post("http://localhost:5000/auth/patient/register", form);
//       setMessage(res.data.message || "Registered successfully ✅");
//       setTimeout(() => navigate("/patient/login"), 2000); // redirect after success
//     } catch (err) {
//       setMessage(err.response?.data?.message || "Error registering");
//     }
//   };

//   return (
//     <div className="auth-container">
//       <div className="auth-card">
//         <h2>Patient Registration</h2>
//         <form onSubmit={handleSubmit}>
//           <input type="text" name="name" placeholder="Full Name" onChange={handleChange} required />
//           <input type="text" name="aadhar" placeholder="Aadhar Number" onChange={handleChange} required />
         
//           <input type="tel" name="phone" placeholder="Phone Number" onChange={handleChange} required />
//           <select name="gender" onChange={handleChange} required>
//             <option value="">Select Gender</option>
//             <option value="Male">Male</option>
//             <option value="Female">Female</option>
//             <option value="Other">Other</option>
//           </select>
          
         
          
//           <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
          
//           <button type="submit">Register</button>
//         </form>
//         <p>{message}</p>
//         <p>
//           Already have an account?{" "}
//           <span
//             style={{ color: "#5a95f5", cursor: "pointer", fontWeight: "bold" }}
//             onClick={() => navigate("/patient/login")}
//           >
//             Login
//           </span>
//         </p>
//       </div>
//     </div>
//   );
// }

// export default PatientRegister;

import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
 import "../styles/Auth.css"

export default function PatientRegister() {
  const [form, setForm] = useState({ aadhar: "", name: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/patient/register", form);
      alert("Registered! Now login.");
    } catch (err) {
      alert(err.response?.data?.error || "Error");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Patient Register</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className="border p-2 w-full" placeholder="Aadhar" onChange={e => setForm({ ...form, aadhar: e.target.value })} />
        <input className="border p-2 w-full" placeholder="Name" onChange={e => setForm({ ...form, name: e.target.value })} />
        <input type="password" className="border p-2 w-full" placeholder="Password" onChange={e => setForm({ ...form, password: e.target.value })} />
        <button className="bg-green-600 text-white px-4 py-2 rounded">Register</button>
      </form>
    </div>
  );
}
