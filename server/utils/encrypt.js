const CryptoJS = require("crypto-js");

const SECRET = "mysecurekey";

exports.encryptVote = (vote) => {
    return CryptoJS.AES.encrypt(vote, SECRET).toString();
};