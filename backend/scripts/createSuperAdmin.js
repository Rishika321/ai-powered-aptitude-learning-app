const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");
require("dotenv").config();

const DB_URI = process.env.MONGO_URI;

mongoose.connect(DB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch(err => {
        console.error("MongoDB connection error:", err.message);
        process.exit(1);
    });

async function createSuperAdmin() {
    try {
        const email = process.env.SUPER_ADMIN_EMAIL;
        const rawPassword = process.env.SUPER_ADMIN_PASSWORD;

        if (!email || !rawPassword) {
            console.error("SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD missing");
            process.exit(1);
        }

        
        const existingSuperAdmin = await User.findOne({ role: "superadmin" });
        if (existingSuperAdmin) {
            console.log("Super-admin already exists");
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(rawPassword, 10);

        await User.create({
            name: "Super Admin",
            email,
            password: hashedPassword,
            role: "superadmin",
        });

        console.log("Super-admin created successfully");
        process.exit(0);
    } catch (err) {
        console.error("Error creating super-admin:", err.message);
        process.exit(1);
    }
}

createSuperAdmin();
