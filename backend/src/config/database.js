const mongoose = require("mongoose");
const chalk = require("chalk");

let connectionPromise = null;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (connectionPromise) {
        return connectionPromise;
    }

    const databaseUrl = process.env.MONGODB_URI || process.env.DATABASE_URL || process.env.MONGO_URI;
    if (!databaseUrl) {
        throw new Error("MONGODB_URI (or the legacy DATABASE_URL) is not set");
    }

    connectionPromise = mongoose
        .connect(databaseUrl, {
            serverSelectionTimeoutMS: 15000,
        })
        .then((conn) => {
            const isAtlas = conn.connection.host.includes("mongodb.net");
            console.log(chalk.green.bold(
                `Connected to MongoDB [${isAtlas ? "Atlas Cloud" : "Local"}]: ${conn.connection.host}/${conn.connection.name}`
            ));
            return conn;
        })
        .catch((error) => {
            connectionPromise = null;
            console.error(chalk.red.bold(
                `MongoDB connection failed (${error.name || "Error"}; code ${error.code || "unavailable"}). Check MONGODB_URI, Atlas network access, and credentials.`
            ));
            throw new Error("MongoDB connection failed. Verify the configured URI and network access.");
        });

    return connectionPromise;
}

module.exports = connectDB;
