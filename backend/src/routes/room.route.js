import { Router } from "express";
import * as roomController from "../controllers/room.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.middleware.js";

const roomRouter = Router();

roomRouter.post("/", requireAuth, roomController.create);
// must come before "/:code" or "scheduled" would be read as a meeting code
roomRouter.get("/scheduled", requireAuth, roomController.upcoming);
roomRouter.get("/:code", optionalAuth, roomController.status);
roomRouter.patch("/:code", requireAuth, roomController.update);
roomRouter.delete("/:code", requireAuth, roomController.cancel);

export default roomRouter;
