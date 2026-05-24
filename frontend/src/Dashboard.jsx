import { useEffect, useState } from "react";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:5000/dashboard", {
      method: "GET",
      headers: {
        Authorization: token,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        setMessage(data.message);
      })
      .catch(() => {
        setMessage("Error loading dashboard");
      });
  }, []);

  function logout() {
    localStorage.removeItem("token");
    window.location.href = "/";
  }

  return (
    <div style={{ padding: "30px" }}>
      <h1>SecureDesk Dashboard</h1>

      <p>{message}</p>

      {user && (
        <div>
          <h2>Welcome, {user.username} 👋</h2>
        </div>
      )}

      <br />

      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default Dashboard;