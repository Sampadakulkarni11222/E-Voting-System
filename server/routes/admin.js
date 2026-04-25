const express = require("express");
const Candidate = require("../models/Candidate");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Middleware to check for Admin role
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: "Access denied. Admins only." });
    }
};

// Add candidate (Admin Protected)
router.post("/candidate", auth, isAdmin, async (req, res) => {
    try {
        const { name, party, age, constituency, gender } = req.body;
        if (!name || !party) return res.status(400).json({ message: "Name and party are required" });
        const candidate = new Candidate({ name, party, age, constituency, gender });
        await candidate.save();
        res.status(201).json({ message: "Candidate added successfully" });
    } catch (e) { res.status(500).json({ message: "Failed to add candidate" }); }
});

// Get results (Public for demo, but can be protected)
router.get("/results", async (req, res) => {
    const data = await Candidate.find();
    res.json(data);
});

module.exports = router;