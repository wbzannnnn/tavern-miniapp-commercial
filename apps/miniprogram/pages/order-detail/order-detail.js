var app = getApp();
var api = require("../../services/api");

Page({
  data: {
    order: null,
    error: "",
    loading: true,
    orderDisplayId: "",
    tableNoText: "",
    contactText: "",
    phoneText: "",
    remarkText: "",
    paymentText: "",
    showPrice: ""
  },

  retry() { this.onLoad(this._query); },
  async onLoad(query) {
    this._query = query;
    this.setData({ loading: true, error: "" });
    var order = null;

    try {
      order = await api.getOrderById(query.id);
    } catch (e) {
      wx.showToast({ title: e.message || "无法获取订单，请稍后重试", icon: "none" });
      this.setData({ loading: false, error: e.message || "无法获取订单" });
      return;
    }


    if (!order) {
      wx.showToast({ title: "订单不存在", icon: "none" });
      this.setData({ loading: false });
      return;
    }

    // enrich order items with computed display values
    var items = (order.items || []).map(function (item) {
      return {
        productId: item.productId || item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        itemPrice: "¥" + (item.price * item.quantity).toFixed(2)
      };
    });

    this.setData({
      order: order,
      loading: false,
      orderDisplayId: order.orderNo || order.id,
      tableNoText: order.tableNo || "未绑定",
      contactText: order.contactName || "未填写",
      phoneText: order.phone || "未填写",
      remarkText: order.remark || "无",
      paymentText: order.paymentStatus === "paid" ? "已支付" : "未支付",
      showPrice: "¥" + (order.payPrice || order.totalPrice || 0),
      "order.items": items
    });
  }
});
