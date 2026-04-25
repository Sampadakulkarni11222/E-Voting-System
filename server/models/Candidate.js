const mongoose = require("mongoose");

const CandidateSchema = new mongoose.Schema({
    name: { type: String, required: true },
    party: { type: String, default: "Independent" },
    age: { type: Number, default: 25 },
    constituency: { type: String, default: "General" },
    gender: { type: String, default: "Other" },
    votes: { type: Number, default: 0 }
});

module.exports = mongoose.model("Candidate", CandidateSchema);