 import React, { useState } from "react";
 import { useNavigate } from "react-router-dom";
 import Navbar from "../components/Navbar";
 import { FaUserMd, FaUser, FaUserShield } from "react-icons/fa";

 export default function Login() {
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  const roles = [
    { value: "doctor", label: "Doctor", icon: <FaUserMd /> },
    { value: "patient", label: "Patient", icon: <FaUser /> },
    { value: "admin", label: "Admin", icon: <FaUserShield /> },
  ];

  const onContinue = () => {
   if (!role) return alert("Select a role to continue");


  if (role === "doctor") navigate("/doctor/login");
 else if (role === "patient") navigate("/patient/login"); 
 else if (role === "admin") navigate("/admin/verify");
   };


   return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-600">
      <Navbar />
       <div className="flex items-center justify-center px-4 py-12">
         <div className="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-2xl p-8">
                    <h1 className="text-2xl font-extrabold text-center text-gray-800 mb-2">MediBridge</h1>
           <p className="text-center text-sm text-gray-600 mb-6">Bridge AYUSH terms to ICD-11 and create portable FHIR records.</p>

           <div className="grid gap-3">
            {roles.map((r) => (
               <button
                 key={r.value}
                 onClick={() => setRole(r.value)}
                 className={`flex items-center gap-3 p-3 rounded-xl border transition-colors duration-150
                 ${role === r.value ? "bg-indigo-600 text-white border-indigo-600 shadow" : "bg-white text-gray-700 border-gray-200 hover:bg-indigo-50"}`}
              >
                 <span className="text-lg">{r.icon}</span>
                <span className="font-medium">{r.label}</span>
              </button>
            ))}
          </div>

         <button
           onClick={onContinue}
             className="w-full mt-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
           >
            Continue
          </button>
        </div>
      </div>
     </div>
   );
 }

       
