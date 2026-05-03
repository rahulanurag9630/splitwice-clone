"use strict";

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn("Users", "status", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "active",
    }),

  down: (queryInterface) =>
    queryInterface.removeColumn("Users", "status"),
};
