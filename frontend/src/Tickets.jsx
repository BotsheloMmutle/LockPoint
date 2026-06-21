import { useEffect, useState } from "react";

function Tickets() {
  const [ticket, setTicket] = useState("");
  const [tickets, setTickets] = useState([]);
  const [message, setMessage] = useState("");

  // Load tickets
  useEffect(() => {
    fetchTickets();
  }, []);

  async function fetchTickets() {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/tickets", {
        method: "GET",
        headers: {
          Authorization: token,
        },
      });

      const data = await res.json();

      if (Array.isArray(data)) {
        setTickets(data);
      } else {
        setTickets([]);
        setMessage(data.message || "Failed to load tickets");
      }
    } catch (err) {
      setMessage("Error loading tickets: " + err.message);
    }
  }

  async function submitTicket() {
    if (!ticket) {
      setMessage("Please enter a ticket description");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ description: ticket }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Failed to create ticket");
        return;
      }

      setMessage("Ticket created successfully ");
      setTicket("");

      fetchTickets(); // refresh list
    } catch (err) {
      setMessage("Error: " + err.message);
    }
  }

  return (
    <div className="page-container">

      <h1>Ticket Management</h1>

      {/* CREATE TICKET */}
      <div className="card">
        <h3>Create Ticket</h3>

        <textarea
          placeholder="Describe issue..."
          value={ticket}
          onChange={(e) => setTicket(e.target.value)}
        />

        <button onClick={submitTicket}>Submit Ticket</button>

        {message && <p>{message}</p>}
      </div>

      {/* TICKETS TABLE */}
      <div className="card">
        <h3>All Tickets</h3>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Description</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Department</th>
              <th>Assigned To</th>
              <th>Created At</th>
              <th>Closed At</th>
            </tr>
          </thead>

          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.description}</td>
                <td>{t.status}</td>
                <td>{t.priority}</td>
                <td>{t.department || "-"}</td>
                <td>{t.assigned_to || "-"}</td>
                <td>{new Date(t.created_at).toLocaleString()}</td>
                <td>{t.closed_at ? new Date(t.closed_at).toLocaleString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </div>
  );
}

export default Tickets;