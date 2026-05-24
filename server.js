require("dotenv").config();
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken");
const express = require("express");
const app = express();
const pool = require("./config/db");
app.use(express.json());


app.get("/", (req, res) => {
    res.send("SecureDesk API is running 🚀");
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

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
}); 

const cors = require("cors");
app.use(cors());