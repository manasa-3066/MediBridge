// import React from "react";
// import Navbar from "../components/Navbar";

// export default function AdminDashboard() {
//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar />
//       <div className="max-w-6xl mx-auto p-6">
//         <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//           <div className="p-4 bg-white rounded shadow">Manage Doctors</div>
//           <div className="p-4 bg-white rounded shadow">Manage Patients</div>
//           <div className="p-4 bg-white rounded shadow">Analytics</div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import axios from "axios";

export default function AdminVerify() {
  const [doctors, setDoctors] = useState([]);

  useEffect(()=>{
    axios.get("http://localhost:5000/admin/list-doctors")
      .then(res=>setDoctors(res.data))
      .catch(err=>console.error(err));
  },[]);

  const verifyDoctor = (id)=>{
    axios.post(`http://localhost:5000/admin/verify-doctor/${id}`)
      .then(()=>setDoctors(doctors.map(d=>d.id===id ? {...d, verified:1} : d)))
      .catch(err=>console.error(err));
  };

  return (
    <div>
      <h2>Admin Verify Doctors</h2>
      <ul>
       {doctors.map((doc) => (
  <li key={doc.id} className="flex items-center justify-between p-4 bg-white shadow rounded-lg">
    <div>
      <p><strong>Username:</strong> {doc.username}</p>
      <p><strong>Email:</strong> {doc.email}</p>
      <p><strong>License:</strong> {doc.license_number}</p>
    </div>
    <button
      onClick={() => verifyDoctor(doc.id)}
      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
    >
      Verify
    </button>
  </li>
))}

      </ul>
    </div>
  );
}
