import server from "./src/app.js";
import connectDB from "./src/config/database.js";
import config from "./src/config/config.js";

connectDB();

server.listen(config.PORT, () => {
  console.log(`Server is listening on port ${config.PORT}.`);
});
