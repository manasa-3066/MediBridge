import { useState } from "react";
import axios from "axios";

export default function FetchRecord() {
  const [qr, setQr] = useState("");
  const [record, setRecord] = useState(null);
  const [msg, setMsg] = useState("");

  const handleFetch = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/records/qr/${qr}`);
      setRecord(res.data);
      setMsg("");
    } catch (err) {
      setRecord(null);
      setMsg(err.response?.data?.error || err.message);
    }
  };

  return (
    <div>
      <h2>Fetch Patient Record</h2>
      <input placeholder="QR Token" value={qr} onChange={e=>setQr(e.target.value)} />
      <button onClick={handleFetch}>Fetch</button>
      {msg && <p>{msg}</p>}
      {record && <pre>{JSON.stringify(record, null, 2)}</pre>}
    </div>
  );
}
