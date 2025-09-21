import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function LoginDoctor() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setMsg("Enter username and password");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/auth/login", {
        username,
        password,
      });

      const token = res.data.token;
      localStorage.setItem("token", token);

      // Decode token to check role
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.role !== "doctor") {
        setMsg("You are not authorized as a doctor");
        return;
      }

      navigate("/doctor/dashboard"); // go to doctor dashboard
    } catch (err) {
      console.error(err);
      setMsg("Invalid credentials or not verified as a doctor");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-indigo-600">
      <div className="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-2xl p-8">
        <h2 className="text-2xl font-bold mb-6 text-center">Doctor Login</h2>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border p-3 rounded mb-4"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-3 rounded mb-6"
        />

        <button
          onClick={handleLogin}
          className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700"
        >
          Login
        </button>

        {/* Show error or status messages */}
        {msg && <p className="text-red-600 text-center mt-3">{msg}</p>}

        {/* Register link */}
        <div className="text-center mt-4">
          <p className="text-sm text-gray-600">
            New doctor?{" "}
            <span
              onClick={() => navigate("/doctor/register")}
              className="text-indigo-600 font-semibold cursor-pointer hover:underline"
            >
              Register here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
