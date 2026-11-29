import { Router } from "express";
import * as userController from "../controllers/user.controller.js";

const userRouter = Router();

userRouter.post("/login", userController.login);
userRouter.post("/register", userController.register);
userRouter.post("/add-to-activity", userController.addToActivity);
userRouter.get("/get-all-activity", userController.getAllActivity);

export default userRouter;
