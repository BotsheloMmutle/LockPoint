import { useEffect, useState } from "react";

function SecurityLogs() {
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/security-logs", {
        method: "GET",
        headers: {
          Authorization: token,
        },
      });

      const data = await res.json();

      if (Array.isArray(data)) {
        setLogs(data);
      } else {
        setLogs([]);
        setMessage(data.message || "Failed to load logs");
      }
    } catch (err) {
      setMessage("Error loading logs: " + err.message);
    }
  }

  return (
    <div className="page-container">
      <h1>Security Logs</h1>

      {message && <p>{message}</p>}

      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Action</th>
            <th>Time</th>
          </tr>
        </thead>

        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.username}</td>
<td>{log.action}</td>
<td>{new Date(log.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SecurityLogs;