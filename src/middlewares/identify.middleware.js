import User from "../models/User";
import { UnauthorizedError, NotFoundError } from "../utils/ApiError";

const identifyMiddleware = async (req, res, next) => {
  try {
    const userId = req.headers["x-user-id"];

   if(userId) {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new NotFoundError("User not found");
      }
      req.user = user;
    } else {
      throw new UnauthorizedError("User ID header is missing");
    }
    next();
  } catch (error) {
    next(error);
  }
};

export default identifyMiddleware;
