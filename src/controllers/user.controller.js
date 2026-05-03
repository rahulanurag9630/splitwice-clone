import * as Yup from "yup";
import User from "../models/User";
import { BadRequestError, ValidationError, NotFoundError } from "../utils/ApiError";

let userController = {
  add: async (req, res, next) => {
    try {
      const schema = Yup.object().shape({
        name: Yup.string().required(),
        email: Yup.string().email().required(),
        password: Yup.string().required().min(6),
        status: Yup.string().oneOf(["active", "inactive"]).default("active"),
      });

      try {
        await schema.validate(req.body, { abortEarly: false });
      } catch (err) {
        throw new ValidationError(err.errors.join(", "));
      }

      const { email } = req.body;
      const userExists = await User.findOne({ where: { email } });
      if (userExists) throw new BadRequestError("Email already in use");

      const user = await User.create(req.body);
      return res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  },

  find: async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id, {
        attributes: { exclude: ["password_hash"] },
      });
      if (!user) throw new NotFoundError("User not found");
      return res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
      const { email, currency } = req.body;
      const user = await User.findByPk(req.user.id);
      if (!user) throw new NotFoundError("User not found");

      if (email && email !== user.email) {
        const emailExists = await User.findOne({ where: { email } });
        if (emailExists) throw new BadRequestError("Email already in use");
      }

      user.email = email || user.email;
      user.currency = currency || user.currency;
      await user.save();

      return res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  },

  delete: async (req, res, next) => {
    try {
      const user = await User.findByPk(req.user.id);
      if (!user) throw new NotFoundError("User not found");
      await user.destroy();
      return res.status(200).json({ message: "Account deleted" });
    } catch (error) {
      next(error);
    }
  },
};

export default userController;
