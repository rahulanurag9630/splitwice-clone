import { Router } from "express";
import balanceController from "../controllers/balance.controller";
import identifyMiddleware from "../middlewares/identify.middleware";

const balanceRoutes = Router();

balanceRoutes.get("/balances", identifyMiddleware, balanceController.getBalances);

export { balanceRoutes };
