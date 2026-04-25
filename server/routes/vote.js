const express = require("express");
const Vote = require("../models/Vote");
const Candidate = require("../models/Candidate");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");
const { encryptVote } = require("../utils/encrypt");

const router = express.Router();

router.post("/", auth, async (req, res) => {
    if (req.user.role === 'admin') {
        return res.status(403).json({ message: "Admins are not allowed to vote" });
    }

    const user = await User.findById(req.user.id);

    if (user.hasVoted) return res.status(400).json({ message: "Already voted" });

    const encrypted = encryptVote(req.body.candidateId);

    await new Vote({ encryptedVote: encrypted }).save();

    await Candidate.findByIdAndUpdate(req.body.candidateId, {
        $inc: { votes: 1 }
    });

    user.hasVoted = true;
    await user.save();

    res.json({ message: "Vote casted successfully" });
});

module.exports = router;