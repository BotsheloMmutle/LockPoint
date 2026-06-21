require("dotenv").config();
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken");
const express = require("express");
const cors = require("cors");
const app = express();
const pool = require("./config/db");
app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.send("SecureDesk API is running ");
});

const SECRET_KEY = process.env.SECRET_KEY;
app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    try {
        // check if user exists
        const userCheck = await pool.query(
            "SELECT * FROM users WHERE username = $1",
            [username]
        );

        if (userCheck.rows.length > 0) {
            return res.status(400).json({ message: "User already exists" });
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // insert user
        await pool.query(
            "INSERT INTO users (username, password) VALUES ($1, $2)",
            [username, hashedPassword]
        );

        res.json({ message: "User registered successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        // find user
        const result = await pool.query(
            "SELECT * FROM users WHERE username = $1",
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ message: "User not found" });
        }

        const user = result.rows[0];

        // check password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Invalid password" });
        }

        // create JWT
        const token = jwt.sign(
            { username: user.username },
            SECRET_KEY,
            { expiresIn: "1h" }
        );

        res.json({ message: "Login successful", token });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});
app.get("/dashboard", verifyToken, (req, res) => {
    res.json({
        message: "Welcome to SecureDesk Dashboard",
        user: req.user
    });
});
function verifyToken(req, res, next) {
    const token = req.headers["authorization"];

    if (!token) {
        return res.status(403).json({ message: "No token provided" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

app.post("/tickets", async (req, res) => {
  const { description } = req.body;
  if (!description) {
    return res.status(400).json({ message: "Description required" });
  }
  try {
    const result = await pool.query(
      "INSERT INTO tickets (description, created_at) VALUES ($1, NOW()) RETURNING *",
      [description]
    );
    
    res.json({ message: "Ticket submitted successfully", ticket: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error saving ticket" });
  }
});

app.get("/tickets", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tickets ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching tickets" });
  }
});
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, username, email, department, role, created_at FROM users ORDER BY id"
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching users" });
  }
});
// Reset password by username/email
app.put("/users/reset-password", async (req, res) => {
  const { username, email, newPassword } = req.body;
  if (!newPassword || (!username && !email)) {
    return res.status(400).json({ message: "Username or email and new password required" });
  }
  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const result = await pool.query(
      "UPDATE users SET password = $1 WHERE username = $2 OR email = $3 RETURNING id, username, email, department, role",
      [hashedPassword, username, email]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Password updated successfully", user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: "Error updating password" });
  }
});

// Update role
app.put("/users/:id/role", async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    const result = await pool.query(
      "UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, email, department, role",
      [role, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Role updated successfully", user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: "Error updating role" });
  }
});

// Delete user
app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user" });
  }
});

// POST route: create new user/employee
app.post("/users", async (req, res) => {
  const { username, password, email, department, role } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({ message: "Username, password, and email are required" });
  }

  try {
    // Check if username exists
    const userCheck = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const result = await pool.query(
      "INSERT INTO users (username, password, email, department, role, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, username, email, department, role, created_at",
      [username, hashedPassword, email, department, role]
    );

    res.json({ message: "User created successfully", user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating user" });
  }
});

app.get("/security-logs", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, username, action, created_at FROM security_logs ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching security logs" });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
}); 


