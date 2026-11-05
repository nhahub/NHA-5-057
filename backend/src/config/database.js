const mongoose = require("mongoose");
const chalk = require("chalk");

async function connectDB() {
    try {
        if (!process.env.DATABASE_URL) {
            throw new Error("DATABASE_URL is not set");
        }
        const conn = await mongoose.connect(process.env.DATABASE_URL);
        console.log(chalk.green.bold(`Connected to MongoDB: ${conn.connection.host}`));
        return conn;
    } catch (error) {
        console.log(chalk.red.bold(error));
        throw error;
    }
}

module.exports = connectDB;
