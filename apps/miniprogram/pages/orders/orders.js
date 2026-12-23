var app = getApp();
var api = require("../../services/api");

Page({
  data: {
    orders: [],
    error: "",
    loading: true
  },

  async onShow() {
    await this.refreshOrders();
  },

  async onPullDownRefresh() {
    await this.refreshOrders();
    wx.stopPullDownRefresh();
  },

  async refreshOrders() {
    this.setData({ loading: true });
    try {
      // getOrders 兼容 globalData.orders 与 localOrders
      var orders = await api.getOrders();
      if (Array.isArray(orders) && orders.length >= 0) {
        app.globalData.orders = orders;
      }
    } catch (e) {
      this.setData({ error: e.message || "无法获取订单", orders: [], loading: false });
      return;
    }
    this.setData({ error: "" });
    var rawOrders = app.globalData.orders || [];
    this.setData({ orders: enrichOrders(rawOrders), loading: false });
  },

  goMenu() { wx.switchTab({url:"/pages/menu/menu"}); },
  openOrder(event) {
    wx.navigateTo({
      url: "/pages/order-detail/order-detail?id=" + event.currentTarget.dataset.id
    });
  }
});

function enrichOrders(list) {
  return list.map(function (order) {
    var items = (order.items || []).map(function (item) {
      return {
        productId: item.productId || item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      };
    });
    return {
      id: order.id,
      displayId: order.orderNo || order.id,
      status: order.status,
      statusText: order.statusText,
      createdAt: order.createdAt,
      tableLabel: order.tableNo ? (order.tableNo + "桌") : "未绑桌",
      totalPrice: order.totalPrice,
      payPrice: order.payPrice,
      showPrice: order.payPrice || order.totalPrice || 0,
      items: items
    };
  });
}
