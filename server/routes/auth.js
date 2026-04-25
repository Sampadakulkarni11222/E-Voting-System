const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");

const router = express.Router();

// Helper for validation errors
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    next();
};

// 1. Voter Register with Validation
router.post("/register", [
    body("username").isLength({ min: 3 }).withMessage("Username must be at least 3 chars"),
    body("password").isLength({ min: 5 }).withMessage("Password must be at least 5 chars")
], validate, async (req, res) => {
    try {
        const existing = await User.findOne({ username: req.body.username });
        if (existing) return res.status(400).json({ message: "User already exists" });

        const { name, email, mobile, age, nationality, voterId, username } = req.body;
        
        if (age < 18) {
            return res.status(400).json({ message: "You must be at least 18 years old to register" });
        }

        const hash = await bcrypt.hash(req.body.password, 10);
        const user = new User({ 
            username, 
            password: hash, 
            role: 'voter',
            name, email, mobile, age, nationality, voterId
        });
        await user.save();
        res.status(201).json({ message: "Registered Successfully" });
    } catch (e) { res.status(500).json({ message: "Registration failed" }); }
});

// 2. Voter Login
router.post("/login", async (req, res) => {
    const user = await User.findOne({ username: req.body.username, role: 'voter' });
    if (!user) return res.status(404).json({ message: "Voter not found" });

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.status(401).json({ message: "Wrong password" });

    const token = jwt.sign({ id: user._id, role: user.role }, "secret");
    res.json({ token, role: user.role });
});

// 3. Admin Login (Separate Route)
router.post("/admin/login", async (req, res) => {
    const user = await User.findOne({ username: req.body.username, role: 'admin' });
    if (!user) return res.status(404).json({ message: "Admin not found" });

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.status(401).json({ message: "Unauthorized" });

    const token = jwt.sign({ id: user._id, role: user.role }, "secret");
    res.json({ token, role: user.role });
});

// 4. Reset Password
router.post("/reset-password", async (req, res) => {
    try {
        const { email, voterId, newPassword } = req.body;
        
        // Find the user with matching email and voterId
        const user = await User.findOne({ email: email, voterId: voterId });
        if (!user) {
            return res.status(404).json({ message: "Error: Voter ID and Email do not match our records" });
        }
        
        // Hash the new password and update the user
        const hash = await bcrypt.hash(newPassword, 10);
        user.password = hash;
        await user.save();
        
        res.json({ message: "Password Reset Successfully! You can now login with your new password." });
    } catch (e) { 
        res.status(500).json({ message: "Failed to reset password" });
    }
});

module.exports = router;