import { Router } from "express";
import userController from "../controllers/user.controller";
import identifyMiddleware from "../middlewares/identify.middleware";

const userRoutes = Router();

userRoutes.post("/user", userController.add);
userRoutes.get("/user/:id", identifyMiddleware, userController.find);
userRoutes.put("/user", identifyMiddleware, userController.update);
userRoutes.delete("/user", identifyMiddleware, userController.delete);

export { userRoutes };
