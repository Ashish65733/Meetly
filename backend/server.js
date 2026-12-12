import server from "./src/app.js";
import connectDB from "./src/config/database.js";
import config from "./src/config/config.js";
import { endStaleLiveRooms } from "./src/services/roomService.js";

// Nothing can be live right after a boot, so close rooms the last run left open.
connectDB()
  .then(endStaleLiveRooms)
  .catch((err) => console.error("Startup failed:", err));

server.listen(config.PORT, () => {
  console.log(`Server is listening on port ${config.PORT}.`);
});
