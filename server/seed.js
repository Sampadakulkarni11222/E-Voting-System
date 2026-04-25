const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

async function seedAdmin() {
    await mongoose.connect("mongodb://127.0.0.1:27017/evoting");
    
    const existing = await User.findOne({ role: 'admin' });
    if (!existing) {
        const hash = await bcrypt.hash("admin123", 10);
        await new User({ username: "admin", password: hash, role: 'admin' }).save();
        console.log("Admin seeded: admin / admin123");
    } else {
        console.log("Admin already exists");
    }
    
    mongoose.connection.close();
}

seedAdmin();
