const mongoose = require('mongoose');

// Load environment variables (dotenv is handled in server.js, but good to have here too if testing independently)
const MONGODB_URI = process.env.MONGODB_URI;

const connectDB = async () => {
    if (!MONGODB_URI) {
        console.error("FATAL ERROR: MONGODB_URI is not defined in .env file.");
        process.exit(1);
    }
    try {
        const conn = await mongoose.connect(MONGODB_URI, {
            // Options for Mongoose 6+ are mostly handled internally, but connect options can be passed.
            // For older Mongoose versions, options like useNewUrlParser: true were common.
        });
        console.log(`\n\t✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
        console.error(`\n\t❌ Error connecting to MongoDB: ${err.message}`);
        process.exit(1); // Exit process with failure
    }
};

module.exports = connectDB;