import Expense from "../models/Expense";
import ExpenseMember from "../models/ExpenseMember";
import User from "../models/User";
import { BadRequestError, ValidationError, NotFoundError, ForbiddenError } from "../utils/ApiError";
import { Op } from "sequelize";
import * as Yup from "yup";

let expenseController = {
  add: async (req, res, next) => {
    try {
      const schema = Yup.object().shape({
        name: Yup.string().required(),
        value: Yup.number().required().positive(),
        currency: Yup.string().length(3).required(),
        date: Yup.date().required(),
        members: Yup.array()
          .of(
            Yup.object().shape({
              userId: Yup.number().required(),
              // share: Yup.number().required().positive(),
            })
          )
          .min(1)
          .required(),
      });

      try {
        await schema.validate(req.body, { abortEarly: false });
      } catch (err) {
        throw new ValidationError(err.errors.join(', '));
      }
      const { name, value, currency, date, members } = req.body;

      const expense = await Expense.create({
        name,
        value,
        currency,
        date,
        paidById: req.user.id,
      });



      const expenseMembers = members.map((m,i) => ({
        expenseId: expense.id,
        userId: m.userId,
        share: Math.floor(value/members.length) + (i === 0 ? value % members.length : 0), // add remainder to first member
      }));

      await ExpenseMember.bulkCreate(expenseMembers);

      const createdExpense = await Expense.findByPk(expense.id, {
        include: [
          { model: User, as: "paidBy", attributes: ["id", "name", "email"] },
          {
            model: ExpenseMember,
            as: "members",
            include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
          },
        ],
      });

      return res.status(201).json(createdExpense);

    } catch (error) {
      next(error);
    }
  },

  getAll: async (req, res, next) => {
    try {
      const { id } = req.user;

      const memberOf = await ExpenseMember.findAll({
        where: { userId: id },
        attributes: ["expenseId"],
      });
      const memberExpenseIds = memberOf.map((m) => m.expenseId);

      const whereClause = memberExpenseIds.length
        ? { [Op.or]: [{ paidById: id }, { id: { [Op.in]: memberExpenseIds } }] }
        : { paidById: id };

      const expenses = await Expense.findAll({
        where: whereClause,
        include: [
          { model: User, as: "paidBy", attributes: ["id", "name", "email"] },
          {
            model: ExpenseMember,
            as: "members",
            include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
          },
        ],
      });
      return res.status(200).json(expenses);
    } catch (error) {
      next(error);
    }
  },

  find: async (req, res, next) => {
    try {
      const { id } = req.params;
      const expense = await Expense.findByPk(id, {
        include: [
          { model: User, as: "paidBy", attributes: ["id", "name", "email"] },
          {
            model: ExpenseMember,
            as: "members",
            include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
          },
        ],
      });
      if (!expense) throw new NotFoundError();
      return res.status(200).json(expense); 
    } catch (error) {
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
        const { id } = req.params;
     const expense = await Expense.findByPk(id);
     if (!expense) throw new NotFoundError();
     if (expense.paidById !== req.user.id) throw new ForbiddenError();

     const schema = Yup.object().shape({
      name: Yup.string(),
      value: Yup.number().positive(),
      currency: Yup.string().length(3),
      date: Yup.date(),
     });

     try {
       await schema.validate(req.body, { abortEarly: false });
     } catch (err) {
       throw new ValidationError(err.errors.join(', '));
     }

     const { name, value, currency, date } = req.body;
     expense.name = name || expense.name;
     expense.value = value || expense.value;
     expense.currency = currency || expense.currency;
     expense.date = date || expense.date;

     await expense.save();

     return res.status(200).json(expense);
    } catch (error) {
      next(error);
    }
  },

  delete: async (req, res, next) => {
    try {
     const { id } = req.params;
     const expense = await Expense.findByPk(id);
     if (!expense) throw new NotFoundError();
     if (expense.paidById !== req.user.id) throw new ForbiddenError();

     await expense.destroy();
     return res.status(200).json({ message: "Expense deleted" });
    } catch (error) {
      next(error);
    }
  },
};

export default expenseController;
