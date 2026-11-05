const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const chalk = require("chalk");
const app = require("./app");
const connectDB = require("./config/database");

connectDB();
const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(chalk.bgGreen(`Server is running at: http://localhost:${port}`));
});
module.exports = app;
