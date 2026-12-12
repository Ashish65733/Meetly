import { Router } from "express";
import * as roomController from "../controllers/room.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.middleware.js";

const roomRouter = Router();

roomRouter.post("/", requireAuth, roomController.create);
roomRouter.get("/:code", optionalAuth, roomController.status);

export default roomRouter;
