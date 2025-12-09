"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert("Allcodes", [
      {
        code: "PAID",
        value: "Đã thanh toán",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: "COMPLETED",
        value: "Hoàn thành",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: "CONFIRMED",
        value: "Đã xác nhận",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: "SHIPPING",
        value: "Đang vận chuyển",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: "PENDING",
        value: "Chờ xác nhận",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: "CANCELLED",
        value: "Đã hủy",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        code: "REJECTED",
        value: "Từ chối",
        type: "ORDER_STATUS",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("Allcodes", {
      type: "ORDER_STATUS",
    });
  },
};
