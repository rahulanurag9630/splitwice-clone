import { Router } from "express";
import expenseController from "../controllers/expense.controller";
import identifyMiddleware from "../middlewares/identify.middleware";

const expenseRoutes = Router();

expenseRoutes.post("/expense", identifyMiddleware, expenseController.add);
expenseRoutes.get("/expenses", identifyMiddleware, expenseController.getAll);
expenseRoutes.get("/expense/:id", identifyMiddleware, expenseController.find);
expenseRoutes.put("/expense/:id", identifyMiddleware, expenseController.update);
expenseRoutes.delete("/expense/:id", identifyMiddleware, expenseController.delete);

export { expenseRoutes };
