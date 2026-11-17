const mongoose = require("mongoose");
const chalk = require("chalk");

async function connectDB() {
    try {
        const conn = await mongoose.connect(process.env.DATABASE_URL);
        console.log(chalk.green.bold(`Connected to MongoDB: ${conn.connection.host}`));
    } catch (error) {
        console.log(chalk.red.bold(error));
        process.exit(1);
    }
}

module.exports = connectDB;
