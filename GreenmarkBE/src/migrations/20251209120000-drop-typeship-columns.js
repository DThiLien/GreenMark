"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove columns if they exist
    const tableName = "Orderproducts";
    const tableDesc = await queryInterface
      .describeTable(tableName)
      .catch(() => null);
    if (!tableDesc) return;

    if (tableDesc.typeShipId) {
      await queryInterface.removeColumn(tableName, "typeShipId");
    }
    if (tableDesc.shipperId) {
      await queryInterface.removeColumn(tableName, "shipperId");
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Add columns back (nullable integer)
    const tableName = "Orderproducts";
    const tableDesc = await queryInterface
      .describeTable(tableName)
      .catch(() => null);
    if (!tableDesc) return;

    if (!tableDesc.typeShipId) {
      await queryInterface.addColumn(tableName, "typeShipId", {
        type: Sequelize.INTEGER,
        allowNull: true,
      });
    }
    if (!tableDesc.shipperId) {
      await queryInterface.addColumn(tableName, "shipperId", {
        type: Sequelize.INTEGER,
        allowNull: true,
      });
    }
  },
};
