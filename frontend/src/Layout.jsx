import { Link, Outlet } from "react-router-dom";

export default function Layout({ user, logout }) {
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

      {/* Page content */}
      <div className="main-content">
        <Outlet />
      </div>

    </div>
  );
}