// import React from "react";
// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Login from "../pages/Login";
// import DoctorDashboard from "../pages/DoctorDashboard";
// import PatientDashboard from "../pages/PatientDashboard";
// import AdminDashboard from "../pages/AdminDashboard";
// import MapperPage from "../pages/MapperPage";
// import LoginDoctor from "../pages/LoginDoctor";

// export default function AppRoutes() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<Login />} />
//         <Route path="/mapper" element={<MapperPage />} />
//         <Route path="/doctor/login" element={<LoginDoctor />} />
//         <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
//         <Route path="/patient" element={<PatientDashboard />} />
//         <Route path="/admin" element={<AdminDashboard />} />
//         {/* add protected routes later */}
//       </Routes>
//     </Router>
//   );
// }

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "../components/Layout";
import RegisterDoctor from "../pages/RegisterDoctor";
import LoginDoctor from "../pages/LoginDoctor";
import DoctorDashboard from "../pages/DoctorDashboard";
import PatientRegister from "../pages/PatientRegister"; 
import PatientLogin from "../pages/PatientLogin";
import PatientDashboard from "../pages/PatientDashboard";
import SaveRecord from "../pages/SaveRecord";
import FetchRecord from "../pages/FetchRecord";
import AdminVerify from "../pages/AdminVerify";
import Login from "../pages/Login";

function App() {
  return (
    <Router>
      <Routes>
        {/* Default landing page */}
        <Route path="/" element={<Login />} />

        {/* Doctor routes */}
        <Route path="/doctor/register" element={<RegisterDoctor />} />
        <Route path="/doctor/login" element={<LoginDoctor />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />

        {/* Patient routes */}
        <Route path="/patient/login" element={<PatientLogin />} />
        <Route path="/patient/register" element={<PatientRegister />} />  
        <Route path="/patient/dashboard" element={<PatientDashboard />} />

        {/* Records */}
        <Route path="/records/save" element={<SaveRecord />} />
        <Route path="/records/fetch" element={<FetchRecord />} />

        {/* Admin */}
        <Route path="/admin/verify" element={<AdminVerify />} />
      </Routes>
    </Router>
  );
}

export default App;
