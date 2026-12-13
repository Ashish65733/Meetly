import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const userRouter = Router();

userRouter.post("/login", userController.login);
userRouter.post("/register", userController.register);
userRouter.get("/me", requireAuth, userController.me);
userRouter.patch("/me", requireAuth, userController.updateProfile);
userRouter.delete("/me", requireAuth, userController.deleteAccount);
userRouter.post("/change-password", requireAuth, userController.changePassword);
userRouter.post("/logout", requireAuth, userController.logout);
userRouter.post("/add-to-activity", requireAuth, userController.addToActivity);
userRouter.get("/get-all-activity", requireAuth, userController.getAllActivity);

export default userRouter;
