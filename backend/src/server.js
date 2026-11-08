const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const chalk = require("chalk");
const app = require("./app");
const connectDB = require("./config/database");
const { assertCloudinaryConfigured } = require("./services/cloudinary.service");

async function startServer() {
    assertCloudinaryConfigured();
    await connectDB();
    const port = process.env.PORT || 5000;
    return app.listen(port, () => {
        console.log(chalk.bgGreen(`Server is running at: http://localhost:${port}`));
    });
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error(chalk.red.bold(`Server startup failed: ${error.message}`));
        process.exitCode = 1;
    });
}

module.exports = app;
