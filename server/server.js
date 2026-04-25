const express = require("express");
const cors = require("cors");
const path = require("path");
require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/vote", require("./routes/vote"));
app.use("/api/admin", require("./routes/admin"));

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, "../client")));

// Fallback to index.html for unknown routes (optional for SPA feel)
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log("Press Ctrl+C to stop the server");
    
    // Auto-seed admin to ensure it always exists
    const User = require("./models/User");
    const bcrypt = require("bcrypt");
    try {
        const existing = await User.findOne({ role: 'admin' });
        if (!existing) {
            const hash = await bcrypt.hash("admin123", 10);
            await new User({ username: "admin", password: hash, role: 'admin' }).save();
            console.log("Admin auto-seeded: admin / admin123");
        }
    } catch (e) {
        console.error("Failed to seed admin:", e);
    }
});