import { v4 as uuidv4 } from "uuid";
import db from "../models/index";
import paypal from "paypal-rest-sdk";
const { Op } = require("sequelize");
var querystring = require("qs");
var crypto = require("crypto");
var dateFormat = require("dateformat");
require("dotenv").config();
import moment from "moment";
import localization from "moment/locale/vi";
import { EXCHANGE_RATES } from "../utils/constants";
moment.updateLocale("vi", localization);
paypal.configure({
  mode: "sandbox",
  client_id:
    "AaeuRt8WCq9SBliEVfEyXXQMosfJD-U9emlCflqe8Blz_KWZ3lnXh1piEMcXuo78MvWj0hBKgLN-FamT",
  client_secret:
    "ENWZDMzk17X3mHFJli7sFlS9RT1Vi_aocaLsrftWZ2tjHtBVFMzr4kPf5_9iIcsbFWsHf95vXVi6EADv",
});

let createNewOrder = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.addressUserId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
      } else {
        // Convert deliveryDate string to Date object if provided
        let deliveryDateValue = null;
        if (data.deliveryDate) {
          deliveryDateValue = new Date(data.deliveryDate);
        }

        let product = await db.OrderProduct.create({
          addressUserId: data.addressUserId,
          isPaymentOnlien: data.isPaymentOnlien,
          // Dùng code trạng thái mới
          orderstatus: "PENDING",
          voucherId: data.voucherId,
          note: data.note,
          deliveryDate: deliveryDateValue,
          deliveryTimeFrom: data.deliveryTimeFrom || null,
          deliveryTimeTo: data.deliveryTimeTo || null,
        });

        data.arrDataShopCart = data.arrDataShopCart.map((item, index) => {
          item.orderId = product.dataValues.id;
          return item;
        });

        await db.OrderDetail.bulkCreate(data.arrDataShopCart);

        // Nếu là buy-now thì không đụng tới giỏ hàng hiện có
        if (!data.fromBuyNow) {
          let res = await db.ShopCart.findOne({
            where: { userId: data.userId, statusId: 0 },
          });
          if (res) {
            await db.ShopCart.destroy({
              where: { userId: data.userId },
            });
            for (let i = 0; i < data.arrDataShopCart.length; i++) {
              let productDetailSize = await db.ProductDetailSize.findOne({
                where: { id: data.arrDataShopCart[i].productId },
                raw: false,
              });
              //  productDetailSize.stock = productDetailSize.stock - data.arrDataShopCart[i].quantity
              await productDetailSize.save();
            }
          }
        }
        if (data.voucherId && data.userId) {
          let voucherUses = await db.VoucherUser.findOne({
            where: {
              voucherId: data.voucherId,
              userId: data.userId,
            },
            raw: false,
          });
          voucherUses.status = 1;
          await voucherUses.save();
        }
        resolve({
          errCode: 0,
          errMessage: "ok",
        });
      }
    } catch (error) {
      reject(error);
    }
  });
};
let getAllOrders = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      let objectFilter = {
        include: [
          { model: db.Voucher, as: "voucherData" },
          {
            model: db.Allcode,
            as: "statusOrderData",
            attributes: ["type", "value", "code"],
          },
        ],
        order: [["createdAt", "DESC"]],
        raw: true,
        nest: true,
      };

      // Helper: tính tổng tiền đơn hàng kèm voucher (nếu có)
      const calculateOrderTotal = async (orderRow) => {
        const details = await db.OrderDetail.findAll({
          where: { orderId: orderRow.id },
          raw: true,
        });

        let subTotal = 0;
        for (let idx = 0; idx < details.length; idx++) {
          const d = details[idx];
          let price = d.realPrice || 0;

          // Fallback: nếu realPrice trống, lấy giá từ ProductDetail thông qua ProductDetailSize
          if (!price && d.productId) {
            try {
              const size = await db.ProductDetailSize.findOne({
                where: { id: d.productId },
                raw: true,
              });
              if (size?.productdetailId) {
                const pd = await db.ProductDetail.findOne({
                  where: { id: size.productdetailId },
                  raw: true,
                });
                price =
                  pd?.discountPrice || pd?.originalPrice || pd?.price || 0;
              }
            } catch (priceErr) {
              console.error("Calc price fallback error:", priceErr);
            }
          }

          details[idx].realPrice = price; // enrich để FE có thể dùng lại
          const qty = d.quantity || 0;
          subTotal += price * qty;
        }

        let discount = 0;
        if (orderRow.voucherId && orderRow.voucherData) {
          const voucherType = await db.TypeVoucher.findOne({
            where: { id: orderRow.voucherData.typeVoucherId },
            raw: true,
          });
          // Lưu type voucher để FE sử dụng lại (tránh call thêm)
          orderRow.voucherData.typeVoucherOfVoucherData = voucherType;

          if (voucherType) {
            const value = voucherType.value || 0;
            const maxValue =
              typeof voucherType.maxValue === "number"
                ? voucherType.maxValue
                : Infinity;

            if (voucherType.typeVoucher === "percent") {
              discount = Math.min((subTotal * value) / 100, maxValue);
            } else {
              discount = maxValue;
            }
          }
        }

        const totalPayment = Math.max(0, subTotal - discount);
        return { totalPayment, details };
      };

      // Xây dựng where clause
      let whereClause = {};

      // Lọc theo trạng thái
      const filterStatus = data.orderstatus || data.statusId;
      if (filterStatus && filterStatus !== "ALL") {
        // Nếu chọn "Đã thanh toán" (PAID), lọc theo isPaymentOnlien = 1
        if (filterStatus === "PAID") {
          whereClause.isPaymentOnlien = 1;
        } else {
          // Các trạng thái khác lọc theo orderstatus (Allcode)
          whereClause.orderstatus = filterStatus;
        }
      }

      // Lọc theo thời gian
      if (data.fromDate && data.toDate) {
        whereClause.createdAt = {
          [Op.between]: [new Date(data.fromDate), new Date(data.toDate)],
        };
      } else if (data.fromDate) {
        whereClause.createdAt = {
          [Op.gte]: new Date(data.fromDate),
        };
      } else if (data.toDate) {
        whereClause.createdAt = {
          [Op.lte]: new Date(data.toDate),
        };
      }

      // Tìm kiếm theo mã đơn (nếu là số)
      if (data.search && data.search.trim() !== "") {
        const searchTerm = data.search.trim();
        if (!isNaN(searchTerm)) {
          whereClause.id = parseInt(searchTerm);
        }
      }

      if (Object.keys(whereClause).length > 0) {
        objectFilter.where = whereClause;
      }

      if (data.limit && data.offset) {
        objectFilter.limit = +data.limit;
        objectFilter.offset = +data.offset;
      }

      let res = await db.OrderProduct.findAndCountAll(objectFilter);

      console.log(`Found ${res.rows.length} orders (total: ${res.count})`);

      // Lấy thông tin user và address
      for (let i = 0; i < res.rows.length; i++) {
        try {
          if (res.rows[i].addressUserId) {
            let addressUser = await db.AddressUser.findOne({
              where: { id: res.rows[i].addressUserId },
            });

            if (addressUser) {
              let user = await db.User.findOne({
                where: {
                  id: addressUser.userId,
                },
              });

              // Chuẩn hóa ảnh user (base64 -> binary string)
              if (user?.image) {
                user.image = new Buffer(user.image, "base64").toString("binary");
              }

              res.rows[i].userData = user || null;
              res.rows[i].addressUser = addressUser;
            }
          }

          // Shipper field removed from model; set placeholder
          res.rows[i].shipperData = null;

          // Bổ sung statusOrderData fallback nếu dữ liệu allcode thiếu
          if (!res.rows[i].statusOrderData || !res.rows[i].statusOrderData.value) {
            const STATUS_FALLBACK = {
              PENDING: "Chờ xác nhận",
              CONFIRMED: "Đã xác nhận",
              SHIPPING: "Đang vận chuyển",
              COMPLETED: "Hoàn thành",
              PAID: "Đã thanh toán",
              CANCELLED: "Đã hủy",
              REJECTED: "Từ chối",
              S3: "Chờ xác nhận",
              S4: "Đã xác nhận",
              S5: "Đang vận chuyển",
              S6: "Hoàn thành",
              S7: "Đã hủy",
            };
            const codeFallback =
              res.rows[i].isPaymentOnlien == 1
                ? "PAID"
                : res.rows[i].orderstatus || res.rows[i].statusId || "PENDING";
            res.rows[i].statusOrderData = {
              code: codeFallback,
              value: STATUS_FALLBACK[codeFallback] || "Chờ xác nhận",
              type: "STATUS",
            };
          }

          // Tính tổng thanh toán và gắn orderDetail cho FE hiển thị
          try {
            const { totalPayment, details } = await calculateOrderTotal(
              res.rows[i]
            );
            res.rows[i].orderDetail = details;
            res.rows[i].totalPayment = totalPayment;
          } catch (calcError) {
            console.error(
              `Error calculating total for order ${res.rows[i]?.id}:`,
              calcError
            );
            res.rows[i].orderDetail = [];
            res.rows[i].totalPayment = 0;
          }
        } catch (userError) {
          console.error(
            `Error loading user data for order ${
              res.rows[i]?.id || "unknown"
            }:`,
            userError
          );
        }
      }

      // Lọc theo tên khách hàng và số điện thoại nếu có search term (và không phải là số)
      let filteredRows = res.rows;
      let isNumericSearch = false;

      if (data.search && data.search.trim() !== "") {
        const searchTerm = data.search.toLowerCase().trim();
        isNumericSearch = !isNaN(searchTerm) && searchTerm !== "";

        filteredRows = res.rows.filter((order) => {
          // Nếu là số và đã match id ở trên thì giữ lại
          if (isNumericSearch && order.id === parseInt(searchTerm)) {
            return true;
          }
          // Nếu không phải số, tìm theo tên và số điện thoại
          if (!isNumericSearch && order.userData) {
            const firstName = (order.userData.firstName || "").toLowerCase();
            const lastName = (order.userData.lastName || "").toLowerCase();
            const fullName = `${firstName} ${lastName}`.trim();
            const phoneNumber = (
              order.userData.phonenumber || ""
            ).toLowerCase();

            return (
              fullName.includes(searchTerm) || phoneNumber.includes(searchTerm)
            );
          }
          // Nếu là số nhưng không match id, loại bỏ
          if (isNumericSearch) {
            return false;
          }
          return false;
        });
      }

      resolve({
        errCode: 0,
        data: filteredRows,
        count:
          data.search && data.search.trim() !== "" && !isNumericSearch
            ? filteredRows.length
            : res.count,
      });
    } catch (error) {
      console.error("Error in getAllOrders:", error);
      console.error("Error message:", error.message);
      console.error("Stack trace:", error.stack);
      console.error("Request data:", data);
      reject(error);
    }
  });
};
let getDetailOrderById = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!id) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
      } else {
        let order = await db.OrderProduct.findOne({
          where: { id: id },
          include: [
            { model: db.Voucher, as: "voucherData" },
            {
              model: db.Allcode,
              as: "statusOrderData",
              attributes: ["type", "value", "code"],
            },
          ],
          raw: true,
          nest: true,
        });

        if (!order) {
          resolve({
            errCode: 2,
            errMessage: "Order not found",
          });
          return;
        }

        if (order.image) {
          order.image = new Buffer(order.image, "base64").toString("binary");
        }

        // Voucher (optional)
        if (order.voucherData && order.voucherData.typeVoucherId) {
          order.voucherData.typeVoucherOfVoucherData =
            await db.TypeVoucher.findOne({
              where: { id: order.voucherData.typeVoucherId },
            });
        }

        // Address (optional)
        let addressUser = null;
        if (order.addressUserId) {
          addressUser = await db.AddressUser.findOne({
            where: { id: order.addressUserId },
          });
        }
        order.addressUser = addressUser;

        // User (optional, derived from address)
        if (addressUser && addressUser.userId) {
          const user = await db.User.findOne({
            where: { id: addressUser.userId },
            attributes: {
              exclude: ["password"],
            },
            raw: true,
            nest: true,
          });
          // Convert user image if exists
          if (user && user.image) {
            user.image = new Buffer(user.image, "base64").toString("binary");
          }
          order.userData = user;
        }

        // Order details + product refs
        const orderDetail = await db.OrderDetail.findAll({
          where: { orderId: id },
          raw: true,
          nest: true,
        });

        for (let i = 0; i < orderDetail.length; i++) {
          const detail = orderDetail[i];
          try {
            // productId ở OrderDetail tham chiếu Product.id
            detail.product = await db.Product.findOne({
              where: { id: detail.productId },
              attributes: {
              },
              raw: true,
              nest: true,
            });

            // Convert product image nếu có - trả về base64 string cho frontend
            if (detail.product && detail.product.image) {
              try {
                if (Buffer.isBuffer(detail.product.image)) {
                  // Convert Buffer sang base64 string
                  detail.product.image = detail.product.image.toString('base64');
                } else if (typeof detail.product.image === "string") {
                  // Nếu đã là string base64, giữ nguyên
                  if (detail.product.image.startsWith("data:")) {
                    // Đã có data URI prefix, giữ nguyên
                  } else {
                    // Nếu là base64 string thô, giữ nguyên (không cần convert)
                    // Frontend sẽ tự thêm prefix data:image/jpeg;base64,
                  }
                }
              } catch (imgErr) {
                console.error("Error converting product image:", imgErr);
              }
            }

            // Nếu có size id trùng productId (trường hợp cũ), cố gắng lấy size
            detail.productDetailSize = await db.ProductDetailSize.findOne({
              where: { id: detail.productId },
              include: [{ model: db.Allcode, as: "sizeData" }],
              raw: true,
              nest: true,
            });

            // Xác định productDetailId: ưu tiên từ ProductDetailSize, nếu không có thì lấy theo productId
            const productDetailId = detail.productDetailSize?.productdetailId;

            if (productDetailId) {
              detail.productDetail = await db.ProductDetail.findOne({
                where: { id: productDetailId },
                raw: true,
                nest: true,
              });
            } else {
              detail.productDetail = await db.ProductDetail.findOne({
                where: { productId: detail.productId },
                raw: true,
                nest: true,
              });
            }

            if (detail.productDetail?.id) {
              detail.productImage = await db.ProductImage.findAll({
                where: { productdetailId: detail.productDetail.id },
                raw: true,
                nest: true,
              });

              for (let j = 0; j < detail.productImage.length; j++) {
                if (detail.productImage[j].image) {
                  try {
                    if (Buffer.isBuffer(detail.productImage[j].image)) {
                      // Convert Buffer sang base64 string
                      detail.productImage[j].image = detail.productImage[j].image.toString('base64');
                    } else if (typeof detail.productImage[j].image === "string") {
                      // Đã là string, giữ nguyên (có thể là base64 hoặc data URI)
                      if (!detail.productImage[j].image.startsWith("data:")) {
                        // Nếu là base64 string thô, giữ nguyên
                      }
                    }
                  } catch (imgErr) {
                    console.error("Error converting productImage:", imgErr);
                  }
                }
              }
            }

            // Chuẩn hóa tên sản phẩm và ảnh hiển thị
            // Ưu tiên tên từ bảng Product
            detail.productName =
              detail.product?.name ||
              detail.productDetail?.nameDetail ||
              detail.name ||
              null;
            
            // Ưu tiên ảnh: productImage[0] > product.image > productDetail.image
            detail.displayImage =
              detail.productImage?.[0]?.image ||
              detail.product?.image ||
              detail.productDetail?.image ||
              null;
            
            // Đảm bảo product được trả về để frontend có thể sử dụng
            // (đã được set ở trên)
          } catch (innerErr) {
            console.error("Error building order detail item", {
              orderId: id,
              detailId: detail.id,
              productId: detail.productId,
              error: innerErr?.message,
            });
          }
        }

        order.orderDetail = orderDetail;

        resolve({
          errCode: 0,
          data: order,
        });
      }
    } catch (error) {
      console.error("getDetailOrderById error", error);
      resolve({
        errCode: -1,
        errMessage: "Error from server",
        error: error.message,
      });
    }
  });
};
let updateStatusOrder = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const nextStatus = data.orderstatus || data.statusId;
      if (!data.id || !nextStatus) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
      } else {
        let order = await db.OrderProduct.findOne({
          where: { id: data.id },
          raw: false,
        });
        order.orderstatus = nextStatus;
        await order.save();
        // cong lai stock khi huy don
        if (
          (nextStatus === "CANCELLED" || nextStatus === "S7") &&
          data.dataOrder.orderDetail &&
          data.dataOrder.orderDetail.length > 0
        ) {
          for (let i = 0; i < data.dataOrder.orderDetail.length; i++) {
            let productDetailSize = await db.ProductDetailSize.findOne({
              where: { id: data.dataOrder.orderDetail[i].productDetailSize.id },
              raw: false,
            });
            productDetailSize.stock =
              productDetailSize.stock + data.dataOrder.orderDetail[i].quantity;
            await productDetailSize.save();
          }
        }

        resolve({
          errCode: 0,
          errMessage: "ok",
        });
      }
    } catch (error) {
      reject(error);
    }
  });
};
let getAllOrdersByUser = (userId) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!userId) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
        return;
      }

      console.log("Getting orders for user:", userId);

      let addressUser = await db.AddressUser.findAll({
        where: { userId: userId },
      });

      console.log(`Found ${addressUser.length} addresses for user ${userId}`);

      for (let i = 0; i < addressUser.length; i++) {
        try {
          addressUser[i].order = await db.OrderProduct.findAll({
            where: { addressUserId: addressUser[i].id },
            include: [
              { model: db.Voucher, as: "voucherData" },
              {
                model: db.Allcode,
                as: "statusOrderData",
                attributes: ["type", "value", "code"],
              },
            ],
            raw: true,
            nest: true,
            order: [["createdAt", "DESC"]],
          });

          console.log(
            `Found ${addressUser[i].order.length} orders for address ${addressUser[i].id}`
          );

          for (let j = 0; j < addressUser[i].order.length; j++) {
            try {
              // Lấy thông tin voucher nếu có
              if (
                addressUser[i].order[j].voucherData &&
                addressUser[i].order[j].voucherData.typeVoucherId
              ) {
                try {
                  addressUser[i].order[j].voucherData.typeVoucherOfVoucherData =
                    await db.TypeVoucher.findOne({
                      where: {
                        id: addressUser[i].order[j].voucherData.typeVoucherId,
                      },
                    });
                } catch (voucherError) {
                  console.error("Error fetching voucher:", voucherError);
                  addressUser[i].order[j].voucherData.typeVoucherOfVoucherData =
                    null;
                }
              }

              // Lấy chi tiết đơn hàng
              let orderDetail = await db.OrderDetail.findAll({
                where: { orderId: addressUser[i].order[j].id },
              });
              for (let k = 0; k < orderDetail.length; k++) {
                try {
                  // Lấy thông tin sản phẩm trực tiếp từ productId (vì productId trong OrderDetail tham chiếu Product.id)
                  if (orderDetail[k].productId) {
                    orderDetail[k].product = await db.Product.findOne({
                      where: { id: orderDetail[k].productId },
                      attributes: {
                      },
                      raw: true,
                    });

                    // Chuẩn hóa ảnh sản phẩm (nếu có)
                    if (orderDetail[k].product && orderDetail[k].product.image) {
                      try {
                        const img = orderDetail[k].product.image;
                        const base64 =
                          Buffer.isBuffer(img) && typeof img !== "string"
                            ? img.toString("base64")
                            : img;
                        orderDetail[k].product.image = base64?.startsWith("data:")
                          ? base64
                          : `data:image/jpeg;base64,${base64}`;
                      } catch (pImgErr) {
                        console.error("Error converting product image:", pImgErr);
                      }
                    }

                    // Set displayImage từ product.image
                    if (orderDetail[k].product?.image) {
                      orderDetail[k].displayImage = orderDetail[k].product.image;
                    }

                    // Set productName từ product.name
                    orderDetail[k].productName = orderDetail[k].product?.name || null;

                    // Thiết lập giá cho FE
                    orderDetail[k].unitPrice =
                      orderDetail[k].realPrice ??
                      orderDetail[k].product?.discountPrice ??
                      orderDetail[k].product?.originalPrice ??
                      orderDetail[k].product?.price ??
                      0;
                  }

                  // Lấy thông tin size sản phẩm (nếu có - cho tương thích với cấu trúc cũ)
                  try {
                    orderDetail[k].productDetailSize =
                      await db.ProductDetailSize.findOne({
                        where: { id: orderDetail[k].productId },
                        include: [{ model: db.Allcode, as: "sizeData" }],
                        raw: true,
                        nest: true,
                      });

                    if (
                      orderDetail[k].productDetailSize &&
                      orderDetail[k].productDetailSize.productdetailId
                    ) {
                      // Lấy thông tin chi tiết sản phẩm
                      orderDetail[k].productDetail =
                        await db.ProductDetail.findOne({
                          where: {
                            id: orderDetail[k].productDetailSize.productdetailId,
                          },
                        });

                      // Lấy hình ảnh sản phẩm từ ProductImage (nếu có)
                      if (orderDetail[k].productDetail) {
                        orderDetail[k].productImage =
                          await db.ProductImage.findAll({
                            where: {
                              productdetailId: orderDetail[k].productDetail.id,
                            },
                            raw: true,
                          });

                        // Đảm bảo ảnh ở dạng base64 data URI để FE hiển thị
                        for (
                          let f = 0;
                          f < orderDetail[k].productImage.length;
                          f++
                        ) {
                          const img = orderDetail[k].productImage[f]?.image;
                          if (img) {
                            try {
                              let base64String;
                              if (Buffer.isBuffer(img)) {
                                base64String = img.toString("base64");
                              } else if (typeof img === "string") {
                                base64String = img;
                              } else {
                                base64String = "";
                              }

                              if (base64String) {
                                orderDetail[k].productImage[f].image = base64String.startsWith(
                                  "data:"
                                )
                                  ? base64String
                                  : `data:image/jpeg;base64,${base64String}`;
                              }
                            } catch (imgError) {
                              console.error("Error converting image:", imgError);
                            }
                          }
                        }

                        // Gắn ảnh hiển thị ưu tiên: ảnh chi tiết trước, fallback ảnh sản phẩm
                        if (
                          orderDetail[k].productImage &&
                          orderDetail[k].productImage.length > 0
                        ) {
                          orderDetail[k].displayImage = orderDetail[k].productImage[0].image;
                        } else if (orderDetail[k].product?.image && !orderDetail[k].displayImage) {
                          orderDetail[k].displayImage = orderDetail[k].product.image;
                        }

                        // Cập nhật productName nếu có nameDetail (ưu tiên nameDetail nếu có)
                        if (orderDetail[k].productDetail?.nameDetail) {
                          orderDetail[k].productName = orderDetail[k].productDetail.nameDetail;
                        }
                      }
                    }
                  } catch (detailSizeError) {
                    // Bỏ qua lỗi nếu không tìm thấy ProductDetailSize (cấu trúc mới không cần)
                    console.log(`No ProductDetailSize found for productId ${orderDetail[k].productId}, using direct product data`);
                  }
                } catch (detailError) {
                  console.error(
                    `Error loading order detail ${k}:`,
                    detailError
                  );
                }
              }

              addressUser[i].order[j].orderDetail = orderDetail;
            } catch (orderError) {
              console.error(
                `Error processing order ${
                  addressUser[i].order[j]?.id || "unknown"
                }:`,
                orderError
              );
              console.error("Order error stack:", orderError.stack);
              addressUser[i].order[j].orderDetail = [];
            }
          }
        } catch (addressError) {
          console.error(
            `Error processing address ${addressUser[i]?.id || "unknown"}:`,
            addressError
          );
          console.error("Address error stack:", addressError.stack);
          addressUser[i].order = [];
        }
      }

      console.log(`Successfully loaded orders for user ${userId}`);

      resolve({
        errCode: 0,
        data: addressUser,
      });
    } catch (error) {
      console.error("Error in getAllOrdersByUser:", error);
      console.error("Error message:", error.message);
      console.error("Stack trace:", error.stack);
      reject(error);
    }
  });
};
let getAllOrdersByShipper = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      let objectFilter = {
        include: [
          { model: db.Voucher, as: "voucherData" },
          {
            model: db.Allcode,
            as: "statusOrderData",
            attributes: ["type", "value", "code"],
          },
        ],
        order: [["createdAt", "DESC"]],
        raw: true,
        nest: true,
      };

      if (data.status && data.status == "working")
        objectFilter.where = { ...objectFilter.where, orderstatus: "S5" };
      if (data.status && data.status == "done")
        objectFilter.where = { ...objectFilter.where, orderstatus: "S6" };

      let res = await db.OrderProduct.findAll(objectFilter);

      for (let i = 0; i < res.length; i++) {
        let addressUser = await db.AddressUser.findOne({
          where: { id: res[i].addressUserId },
        });
        if (addressUser) {
          let user = await db.User.findOne({
            where: { id: addressUser.userId },
          });
          res[i].userData = user;
          res[i].addressUser = addressUser;
        }
      }

      resolve({
        errCode: 0,
        data: res,
      });

      resolve({
        errCode: 0,
        data: addressUser,
      });
    } catch (error) {
      reject(error);
    }
  });
};
let paymentOrder = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      let listItem = [];
      let totalPriceProduct = 0;
      for (let i = 0; i < data.result.length; i++) {
        data.result[i].productDetailSize = await db.ProductDetailSize.findOne({
          where: { id: data.result[i].productId },
          include: [{ model: db.Allcode, as: "sizeData" }],
          raw: true,
          nest: true,
        });
        data.result[i].productDetail = await db.ProductDetail.findOne({
          where: { id: data.result[i].productDetailSize.productdetailId },
        });
        data.result[i].product = await db.Product.findOne({
          where: { id: data.result[i].productDetail.productId },
          attributes: {
            exclude: ['brand'] // Loại trừ cột brand vì không tồn tại trong database
          },
        });
        data.result[i].realPrice = parseFloat(
          (data.result[i].realPrice / EXCHANGE_RATES.USD).toFixed(2)
        );

        console.log(data.result[i].realPrice);
        console.log(data.total);
        listItem.push({
          name:
            data.result[i].product.name +
            " | " +
            data.result[i].productDetail.nameDetail +
            " | " +
            data.result[i].productDetailSize.sizeData.value,
          sku: data.result[i].productId + "",
          price: data.result[i].realPrice + "",
          currency: "USD",
          quantity: data.result[i].quantity,
        });
        totalPriceProduct += data.result[i].realPrice * data.result[i].quantity;
        console.log(data.total - totalPriceProduct);
      }
      listItem.push({
        name: "Phi ship + Voucher",
        sku: "1",
        price: parseFloat(data.total - totalPriceProduct).toFixed(2) + "",
        currency: "USD",
        quantity: 1,
      });

      var create_payment_json = {
        intent: "sale",
        payer: {
          payment_method: "paypal",
        },
        redirect_urls: {
          return_url: `http://localhost:5000/payment/success`,
          cancel_url: "http://localhost:5000/payment/cancel",
        },
        transactions: [
          {
            item_list: {
              items: listItem,
            },
            amount: {
              currency: "USD",
              total: data.total,
            },
            description: "This is the payment description.",
          },
        ],
      };

      paypal.payment.create(create_payment_json, function (error, payment) {
        if (error) {
          resolve({
            errCode: -1,
            errMessage: error,
          });
        } else {
          resolve({
            errCode: 0,
            errMessage: "ok",
            link: payment.links[1].href,
          });
        }
      });
    } catch (error) {
      reject(error);
    }
  });
};
let paymentOrderSuccess = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.PayerID || !data.paymentId || !data.token) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
      } else {
        var execute_payment_json = {
          payer_id: data.PayerID,
          transactions: [
            {
              amount: {
                currency: "USD",
                total: data.total,
              },
            },
          ],
        };

        var paymentId = data.paymentId;

        paypal.payment.execute(
          paymentId,
          execute_payment_json,
          async function (error, payment) {
            if (error) {
              resolve({
                errCode: 0,
                errMessage: error,
              });
            } else {
              // Convert deliveryDate string to Date object if provided
              let deliveryDateValue = null;
              if (data.deliveryDate) {
                deliveryDateValue = new Date(data.deliveryDate);
              }

              let product = await db.OrderProduct.create({
                addressUserId: data.addressUserId,
                isPaymentOnlien: data.isPaymentOnlien,
                orderstatus: "S3",
                voucherId: data.voucherId,
                note: data.note,
                deliveryDate: deliveryDateValue,
                deliveryTimeFrom: data.deliveryTimeFrom || null,
                deliveryTimeTo: data.deliveryTimeTo || null,
              });

              data.arrDataShopCart = data.arrDataShopCart.map((item, index) => {
                item.orderId = product.dataValues.id;
                return item;
              });

              await db.OrderDetail.bulkCreate(data.arrDataShopCart);
              let res = await db.ShopCart.findOne({
                where: { userId: data.userId, statusId: 0 },
              });
              if (res) {
                await db.ShopCart.destroy({
                  where: { userId: data.userId },
                });
                for (let i = 0; i < data.arrDataShopCart.length; i++) {
                  let productDetailSize = await db.ProductDetailSize.findOne({
                    where: { id: data.arrDataShopCart[i].productId },
                    raw: false,
                  });
                  productDetailSize.stock =
                    productDetailSize.stock - data.arrDataShopCart[i].quantity;
                  await productDetailSize.save();
                }
              }
              if (data.voucherId && data.userId) {
                let voucherUses = await db.VoucherUser.findOne({
                  where: {
                    voucherId: data.voucherId,
                    userId: data.userId,
                  },
                  raw: false,
                });
                voucherUses.status = 1;
                await voucherUses.save();
              }
              resolve({
                errCode: 0,
                errMessage: "ok",
              });
            }
          }
        );
      }
    } catch (error) {
      reject(error);
    }
  });
};
let paymentOrderVnpaySuccess = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Convert deliveryDate string to Date object if provided
      let deliveryDateValue = null;
      if (data.deliveryDate) {
        deliveryDateValue = new Date(data.deliveryDate);
      }

      let product = await db.OrderProduct.create({
        addressUserId: data.addressUserId,
        isPaymentOnlien: data.isPaymentOnlien,
        orderstatus: "S3",
        voucherId: data.voucherId,
        note: data.note,
        deliveryDate: deliveryDateValue,
        deliveryTimeFrom: data.deliveryTimeFrom || null,
        deliveryTimeTo: data.deliveryTimeTo || null,
      });

      data.arrDataShopCart = data.arrDataShopCart.map((item, index) => {
        item.orderId = product.dataValues.id;
        return item;
      });

      await db.OrderDetail.bulkCreate(data.arrDataShopCart);
      let res = await db.ShopCart.findOne({
        where: { userId: data.userId, statusId: 0 },
      });
      if (res) {
        await db.ShopCart.destroy({
          where: { userId: data.userId },
        });
        for (let i = 0; i < data.arrDataShopCart.length; i++) {
          let productDetailSize = await db.ProductDetailSize.findOne({
            where: { id: data.arrDataShopCart[i].productId },
            raw: false,
          });
          productDetailSize.stock =
            productDetailSize.stock - data.arrDataShopCart[i].quantity;
          await productDetailSize.save();
        }
      }
      if (data.voucherId && data.userId) {
        let voucherUses = await db.VoucherUsed.findOne({
          where: {
            voucherId: data.voucherId,
            userId: data.userId,
          },
          raw: false,
        });
        voucherUses.status = 1;
        await voucherUses.save();
      }
      resolve({
        errCode: 0,
        errMessage: "ok",
      });
    } catch (error) {
      reject(error);
    }
  });
};
let confirmOrder = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const nextStatus = data.orderstatus || data.statusId;
      if (!data.orderId || !nextStatus) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
      } else {
        let orderProduct = await db.OrderProduct.findOne({
          where: { id: data.orderId },
          raw: false,
        });
        orderProduct.orderstatus = nextStatus;
        await orderProduct.save();

        resolve({
          errCode: 0,
          errMessage: "ok",
        });
      }
    } catch (error) {
      reject(error);
    }
  });
};
let paymentOrderVnpay = (req) => {
  return new Promise(async (resolve, reject) => {
    try {
      var ipAddr =
        req.headers["x-forwarded-for"] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.connection.socket.remoteAddress;

      var tmnCode = process.env.VNP_TMNCODE;
      var secretKey = process.env.VNP_HASHSECRET;
      var vnpUrl = process.env.VNP_URL;
      var returnUrl = process.env.VNP_RETURNURL;

      // Auto-generate createDate in format: yyyyMMddHHmmss
      var now = new Date();
      var createDate = dateFormat(now, "yyyymmddHHMMss");
      var orderId = uuidv4();

      var amount = req.body.amount;
      var bankCode = req.body.bankCode;

      var orderInfo = req.body.orderDescription;
      var orderType = req.body.orderType;
      var locale = req.body.language;
      if (locale === null || locale === "") {
        locale = "vn";
      }
      var currCode = "VND";
      var vnp_Params = {};
      vnp_Params["vnp_Version"] = "2.1.0";
      vnp_Params["vnp_Command"] = "pay";
      vnp_Params["vnp_TmnCode"] = tmnCode;
      // vnp_Params['vnp_Merchant'] = ''
      vnp_Params["vnp_Locale"] = locale;
      vnp_Params["vnp_CurrCode"] = currCode;
      vnp_Params["vnp_TxnRef"] = orderId;
      vnp_Params["vnp_OrderInfo"] = orderInfo;
      vnp_Params["vnp_OrderType"] = orderType;
      vnp_Params["vnp_Amount"] = amount * 100;
      vnp_Params["vnp_ReturnUrl"] = returnUrl;
      vnp_Params["vnp_IpAddr"] = ipAddr;
      vnp_Params["vnp_CreateDate"] = createDate;
      if (bankCode !== null && bankCode !== "") {
        vnp_Params["vnp_BankCode"] = bankCode;
      }

      vnp_Params = sortObject(vnp_Params);

      var signData = querystring.stringify(vnp_Params, { encode: false });

      var hmac = crypto.createHmac("sha512", secretKey);
      var signed = hmac.update(new Buffer(signData, "utf-8")).digest("hex");
      vnp_Params["vnp_SecureHash"] = signed;

      vnpUrl += "?" + querystring.stringify(vnp_Params, { encode: false });
      resolve({
        errCode: 200,
        link: vnpUrl,
      });
    } catch (error) {
      reject(error);
    }
  });
};
let confirmOrderVnpay = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      var vnp_Params = data;

      var secureHash = vnp_Params["vnp_SecureHash"];

      delete vnp_Params["vnp_SecureHash"];
      delete vnp_Params["vnp_SecureHashType"];

      vnp_Params = sortObject(vnp_Params);

      var tmnCode = process.env.VNP_TMNCODE;
      var secretKey = process.env.VNP_HASHSECRET;

      var signData = querystring.stringify(vnp_Params, { encode: false });

      var hmac = crypto.createHmac("sha512", secretKey);
      var signed = hmac.update(new Buffer(signData, "utf-8")).digest("hex");

      if (secureHash === signed) {
        resolve({
          errCode: 0,
          errMessage: "Success",
        });
      } else {
        resolve({
          errCode: 1,
          errMessage: "failed",
        });
      }
    } catch (error) {
      reject(error);
    }
  });
};
function sortObject(obj) {
  var sorted = {};
  var str = [];
  var key;
  for (key in obj) {
    if (obj.hasOwnProperty(key)) {
      str.push(encodeURIComponent(key));
    }
  }
  str.sort();
  for (key = 0; key < str.length; key++) {
    sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
  }
  return sorted;
}
let updateImageOrder = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.id || !data.image) {
        resolve({
          errCode: 1,
          errMessage: "Missing required parameter !",
        });
      } else {
        let order = await db.OrderProduct.findOne({
          where: { id: data.id },
          raw: false,
        });
        order.image = data.image;
        await order.save();

        resolve({
          errCode: 0,
          errMessage: "ok",
        });
      }
    } catch (error) {
      reject(error);
    }
  });
};
module.exports = {
  createNewOrder: createNewOrder,
  getAllOrders: getAllOrders,
  getDetailOrderById: getDetailOrderById,
  updateStatusOrder: updateStatusOrder,
  getAllOrdersByUser: getAllOrdersByUser,
  paymentOrder: paymentOrder,
  paymentOrderSuccess: paymentOrderSuccess,
  confirmOrder: confirmOrder,
  getAllOrdersByShipper: getAllOrdersByShipper,
  paymentOrderVnpay: paymentOrderVnpay,
  confirmOrderVnpay: confirmOrderVnpay,
  paymentOrderVnpaySuccess: paymentOrderVnpaySuccess,
  updateImageOrder: updateImageOrder,
};
