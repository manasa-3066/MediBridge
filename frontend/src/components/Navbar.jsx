// import React from "react";
// import { Link, useLocation } from "react-router-dom";

// export default function Navbar() {
//   const loc = useLocation();
//   return (
//     <nav className="bg-white shadow-sm">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
//         <div className="flex items-center gap-3">
//           <div className="text-indigo-600 font-extrabold text-xl">MediBridge</div>
//           <div className="text-gray-500 text-sm hidden sm:block">Bridging AYUSH & ICD-11</div>
//         </div>

//         <div className="flex items-center gap-4">
//           <Link
//             to="/"
//             className={`text-sm ${loc.pathname === "/" ? "text-indigo-600 font-semibold" : "text-gray-600"}`}
//           >
//             Home
//           </Link>
//           <Link
//             to="/mapper"
//             className={`text-sm ${loc.pathname === "/mapper" ? "text-indigo-600 font-semibold" : "text-gray-600"}`}
//           >
//             Mapper
//           </Link>
//           <Link
//             to="/doctor"
//             className={`text-sm ${loc.pathname === "/doctor" ? "text-indigo-600 font-semibold" : "text-gray-600"}`}
//           >
//             Doctor
//           </Link>
//           <Link
//             to="/patient"
//             className={`text-sm ${loc.pathname === "/patient" ? "text-indigo-600 font-semibold" : "text-gray-600"}`}
//           >
//             Patient
//           </Link>
//           <Link
//             to="/admin"
//             className={`text-sm ${loc.pathname === "/admin" ? "text-indigo-600 font-semibold" : "text-gray-600"}`}
//           >
//             Admin
//           </Link>
//         </div>
//       </div>
//     </nav>
//   );
// }
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-blue-600 text-white px-6 py-3 shadow-lg flex justify-between items-center">
      <h1 className="text-xl font-bold">MediBridge</h1>
      <div className="space-x-6">
        <Link to="/" className="hover:underline">Home</Link>
        <Link to="/doctor-login" className="hover:underline">Doctor</Link>
        <Link to="/patient-login" className="hover:underline">Patient</Link>
        <Link to="/admin" className="hover:underline">Admin</Link>
      </div>
    </nav>
  );
}
