const mongoose = require("mongoose");

const VoteSchema = new mongoose.Schema({
    encryptedVote: String
});

module.exports = mongoose.model("Vote", VoteSchema);