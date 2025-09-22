// src/pages/PatientDashboard.jsx
// import { useEffect, useState } from "react";
// import axios from "axios";

// export default function PatientDashboard() {
//   const [qr, setQr] = useState("");
//   const [records, setRecords] = useState([]);

//   useEffect(() => {
//     const qr_token = localStorage.getItem("patient_qr");
//     if (!qr_token) return;

//     // fetch QR as image
//     axios.get(`http://localhost:5000/patient/qrimg/${qr_token}`)
//       .then(res => setQr(res.data.qr));

//     // fetch records
//     axios.get(`http://localhost:5000/patient/qr/${qr_token}`)
//       .then(res => setRecords(res.data.records));
//   }, []);

//   return (
//     <div className="p-6 max-w-xl mx-auto">
//       <h2 className="text-xl font-bold mb-4">My Records</h2>
//       {qr && <img src={qr} alt="Patient QR" className="mb-4" />}
//       <ul className="space-y-2">
//         {records.map((r, idx) => (
//           <li key={idx} className="border p-2 rounded">
//             {JSON.stringify(r)}
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import axios from "axios";

export default function PatientDashboard() {
  const [qr, setQr] = useState("");
  const [records, setRecords] = useState([]);

  useEffect(() => {
    const qr_token = localStorage.getItem("patient_qr");
    if (!qr_token) return;

    // fetch QR as image
    axios.get(`http://localhost:5000/patient/qrimg/${qr_token}`)
      .then(res => setQr(res.data.qr));

    // fetch records
    axios.get(`http://localhost:5000/patient/qr/${qr_token}`)
      .then(res => setRecords(res.data.records));
  }, []);

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-xl font-bold mb-4">My Records</h2>
      {qr && <img src={qr} alt="Patient QR" className="mb-4" />}
      <ul className="space-y-2">
        {records.map((r, idx) => (
          <li key={idx} className="border p-2 rounded">
            {JSON.stringify(r)}
          </li>
        ))}
      </ul>
    </div>
  );
}
