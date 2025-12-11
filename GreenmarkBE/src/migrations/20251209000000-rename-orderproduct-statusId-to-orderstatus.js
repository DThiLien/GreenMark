"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Đổi tên cột statusId -> orderstatus ở bảng orderproducts
    const table = "orderproducts";
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Kiểm tra tồn tại cột cũ, mới
      const tableDesc = await queryInterface.describeTable(table);
      if (tableDesc.statusId && !tableDesc.orderstatus) {
        await queryInterface.renameColumn(
          table,
          "statusId",
          "orderstatus",
          { transaction }
        );
      }
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    const table = "orderproducts";
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const tableDesc = await queryInterface.describeTable(table);
      if (tableDesc.orderstatus && !tableDesc.statusId) {
        await queryInterface.renameColumn(
          table,
          "orderstatus",
          "statusId",
          { transaction }
        );
      }
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },
};

