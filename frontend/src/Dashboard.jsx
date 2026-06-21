import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "./Dashboard.css";

function Dashboard() {
  const [user, setUser] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/";
      return;
    }

    fetch("http://localhost:5000/dashboard", {
      method: "GET",
      headers: {
        Authorization: token,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);

        if (data.user) {
          setUser(data.user.username);
        } else {
          setMessage(data.message || "Error loading dashboard");
        }
      });
  }, []);

  function logout() {
    localStorage.removeItem("token");
    window.location.href = "/";
  }

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>LockPoint</h2>

        <ul>
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/users">Users</Link></li>
          <li><Link to="/tickets">Tickets</Link></li>
          <li><Link to="/security-logs">Security Logs</Link></li>
          <li><Link to="/reports">Reports</Link></li>
          <li><Link to="/settings">Settings</Link></li>
        </ul>

        <button onClick={logout}>Logout</button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <h1>Welcome, {user}</h1>

        <div className="cards">

          <div className="card">
            <h3>Active Users</h3>
            <p>24</p>
          </div>

          <div className="card">
            <h3>Security Alerts</h3>
            <p>5</p>
          </div>

          <div className="card">
            <h3>System Status</h3>
            <p>Secure</p>
          </div>

        </div>

        {message && <p className="ticket-message">{message}</p>}

      </div>
    </div>
  );
}

export default Dashboard;