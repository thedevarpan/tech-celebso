const mongoose = require("mongoose");

const connectToDB = async () => {
    try {
        // Connect to MongoDB
        const connection = await mongoose.connect(process.env.MONGO_URI, {
            // Uncomment if needed (Mongoose 7+ me required nahi)
            // useNewUrlParser: true,
            // useUnifiedTopology: true,
            autoIndex: process.env.NODE_ENV !== "production", // indexes dev me enable
            serverSelectionTimeoutMS: 5000, // 5 sec me fail hoga agar server reachable na ho
        });

        console.log(`✅ MongoDB Connected: ${connection.connection.host}`);

        // Handle connection errors after initial connection
        mongoose.connection.on("error", (err) => {
            console.error(`❌ MongoDB Runtime Error: ${err.message}`);
        });

        mongoose.connection.on("disconnected", () => {
            console.error("⚠️ MongoDB Disconnected!");
        });

    } catch (error) {
        console.error("❌ Initial MongoDB Connection Error");
        console.error(error.message);

        // Retry mechanism (optional)
        setTimeout(connectToDB, 5000); // 5 sec baad dobara try karega

        // Or exit process in production
        // process.exit(1);
    }
};

// Global error handlers for unhandled issues
process.on("unhandledRejection", (reason, promise) => {
    console.error("🚨 Unhandled Rejection:", reason);
    // Close app safely
    process.exit(1);
});

process.on("uncaughtException", (err) => {
    console.error("🚨 Uncaught Exception:", err);
    process.exit(1);
});

module.exports = connectToDB;
