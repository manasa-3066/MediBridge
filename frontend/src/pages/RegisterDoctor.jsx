import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function RegisterDoctor() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    license_number: "",
  });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("Submitting...");
    try {
      const res = await axios.post(
        "http://localhost:5000/auth/register-doctor",
        form
      );
      setMsg(
        `Registered successfully! Waiting for admin verification. ID: ${res.data.doctor_id}`
      );
      // optionally redirect after a delay
      setTimeout(() => navigate("/doctor/login"), 3000);
    } catch (err) {
      setMsg(err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-indigo-600">
      <div className="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-2xl p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
          Doctor Registration
        </h2>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            name="username"
            placeholder="Full Name"
            value={form.username}
            onChange={handleChange}
            required
            className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            name="email"
            type="email"
            placeholder="Email (optional)"
            value={form.email}
            onChange={handleChange}
            className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            name="license_number"
            placeholder="License Number"
            value={form.license_number}
            onChange={handleChange}
            required
            className="p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="submit"
            className="py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Register
          </button>
        </form>

        {msg && <p className="mt-4 text-center text-gray-700">{msg}</p>}

        <p className="mt-6 text-center text-sm text-gray-600">
          Already registered?{" "}
          <span
            onClick={() => navigate("/doctor/login")}
            className="text-indigo-600 font-semibold cursor-pointer hover:underline"
          >
            Login here
          </span>
        </p>
      </div>
    </div>
  );
}
