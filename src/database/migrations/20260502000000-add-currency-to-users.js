"use strict";

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn("Users", "currency", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "INR",
    }),

  down: (queryInterface) =>
    queryInterface.removeColumn("Users", "currency"),
};
