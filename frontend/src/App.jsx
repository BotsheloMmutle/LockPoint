import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import Dashboard from "./Dashboard";
import Users from "./Users";
import "./App.css";
import Layout from "./Layout";
import Settings from "./Settings";
import Tickets from "./Tickets";
import SecurityLogs from "./SecurityLogs";
import Reports from "./Reports";


function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function login() {
    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);

      navigate("/dashboard"); // ✅ go to dashboard
    } catch (err) {
      console.error(err);
      setMessage("Server error");
    }
  }

  return (
    <div className="container">
      <div className="login-card">
        <h1>LockPoint</h1>
        <p>Security Dashboard Login</p>

        <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

        <button onClick={login}>Login</button>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}

export default function App() {
  return (
    
        <Routes>

      {/* Login page (NO sidebar) */}
      <Route path="/" element={<Login />} />

      {/* ALL pages with sidebar */}
      <Route element={<Layout />}>

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<Users />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/security-logs" element={<SecurityLogs />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />

      </Route>

      <Route path="*" element={<Login />} />
    </Routes>
  );
}

