import { useEffect, useState } from "react";
import "./Users.css";
function Users() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    email: "",
    department: "",
    role: ""
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    const res = await fetch("http://localhost:5000/users");
    const data = await res.json();
    setUsers(data);
  }

  async function createUser() {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(newUser),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.message || "Failed to create user");
      return;
    }

    setMessage("User created successfully ");

    setNewUser({
      username: "",
      password: "",
      email: "",
      department: "",
      role: ""
    });

    fetchUsers(); // refresh table
  } catch (err) {
    setMessage("Error: " + err.message);
  }
}

  async function resetPassword(username) {
  const newPassword = prompt("Enter new password:");

  if (!newPassword) return;

  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/users/reset-password", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ username, newPassword }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.message || "Reset failed");
      return;
    }

    setMessage("Password reset ");
  } catch (err) {
    setMessage("Error: " + err.message);
  }
}

  async function updateRole(id) {
  const newRole = prompt("Enter new role:");

  if (!newRole) return;

  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`http://localhost:5000/users/${id}/role`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ role: newRole }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.message || "Update failed");
      return;
    }

    setMessage("Role updated ");

    fetchUsers();
  } catch (err) {
    setMessage("Error: " + err.message);
  }
}

  async function deleteUser(id) {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`http://localhost:5000/users/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: token,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage(data.message || "Delete failed");
      return;
    }

    setMessage("User deleted ");

    fetchUsers();
  } catch (err) {
    setMessage("Error: " + err.message);
  }
}

  return (
    <div className="users-page">
      <h1>All Users</h1>

      {/* Create User Form */}
      <div className="create-user-form">
        <h2>Create New User</h2>
        <input placeholder="Username" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} />
        <input type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
        <input placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} />
        <input placeholder="Department" value={newUser.department} onChange={e => setNewUser({ ...newUser, department: e.target.value })} />
        <input placeholder="Role" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })} />
        <button onClick={createUser}>Add User</button>
      </div>

      {message && <p>{message}</p>}

      {/* Users Table */}
      <table>
        <thead>
          <tr>
            <th>ID</th><th>Username</th><th>Email</th><th>Department</th><th>Role</th><th>Created At</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.department || "-"}</td>
              <td>{u.role || "-"}</td>
              <td>{new Date(u.created_at).toLocaleString()}</td>
              <td>
                <button onClick={() => resetPassword(u.username)}>Reset Password</button>
                <button onClick={() => updateRole(u.id)}>Edit Role</button>
                <button onClick={() => deleteUser(u.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Users;



