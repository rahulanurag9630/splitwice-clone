import Expense from "../models/Expense";
import ExpenseMember from "../models/ExpenseMember";
import User from "../models/User";
import { Op } from "sequelize";

let balanceController = {
  getBalances: async (req, res, next) => {
    try {
      const userId = req.user.id;

      // Step 1 — expenses I paid: every other member owes me their share
      const expensesIPaid = await Expense.findAll({
        where: { paidById: userId },
        include: [
          {
            model: ExpenseMember,
            as: "members",
            where: { userId: { [Op.ne]: userId } },
            include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
          },
        ],
      });

      // Step 2 — expenses others paid: I owe the payer my share
      const myMemberships = await ExpenseMember.findAll({
        where: { userId },
        include: [
          {
            model: Expense,
            where: { paidById: { [Op.ne]: userId } },
            required: true,
            include: [{ model: User, as: "paidBy", attributes: ["id", "name", "email"] }],
          },
        ],
      });

      // balanceMap[otherUserId] = { name, net }
      // net > 0 means they owe me, net < 0 means I owe them
      const balanceMap = {};

      for (const expense of expensesIPaid) {
        for (const member of expense.members) {
          const otherId = member.userId;
          if (!balanceMap[otherId]) {
            balanceMap[otherId] = { name: member.user.name, email: member.user.email, net: 0 };
          }
          balanceMap[otherId].net += parseFloat(member.share);
        }
      }

      for (const membership of myMemberships) {
        const expense = membership.Expense;
        const payerId = expense.paidById;
        if (!balanceMap[payerId]) {
          balanceMap[payerId] = { name: expense.paidBy.name, email: expense.paidBy.email, net: 0 };
        }
        balanceMap[payerId].net -= parseFloat(membership.share);
      }

      const balances = Object.entries(balanceMap)
        .filter(([, data]) => data.net !== 0)
        .map(([otherId, data]) => ({
          userId: parseInt(otherId),
          name: data.name,
          email: data.email,
          amount: parseFloat(Math.abs(data.net).toFixed(2)),
          direction: data.net > 0 ? "owes_you" : "you_owe",
        }));

      const totalOwedToYou = balances
        .filter((b) => b.direction === "owes_you")
        .reduce((sum, b) => sum + b.amount, 0);

      const totalYouOwe = balances
        .filter((b) => b.direction === "you_owe")
        .reduce((sum, b) => sum + b.amount, 0);

      return res.status(200).json({ balances, totalOwedToYou, totalYouOwe });
    } catch (error) {
      next(error);
    }
  },
};

export default balanceController;
