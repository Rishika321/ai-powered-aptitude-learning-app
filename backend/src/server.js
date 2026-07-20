const path = require("path");
const dotenv = require("dotenv");

const result = dotenv.config({
  path: path.join(__dirname, "../.env"),
});


const app = require("./app");
const connectDB = require("./config/db");

(async () => {
  await connectDB();

  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
})();