const app = getApp();
const api = require("../../services/api");

Page({
  data: {
    cart: [],
    cartCount: 0,
    cartTotal: 0,
    tableNo: "",
    contactName: "",
    phone: "",
    remark: "",
    error: "",
    submitting: false
  },

  onShow() {
    var summary = app.getCartSummary();
    this.setData({
      cart: app.globalData.cart,
      cartCount: summary.count,
      cartTotal: summary.total,
      tableNo: app.globalData.tableNo
    });
  },

  onTableInput(event) {
    var tableNo = event.detail.value;
    app.setTableNo(tableNo);
    this.setData({ tableNo: tableNo });
  },

  onNameInput(event) {
    this.setData({ contactName: event.detail.value });
  },

  onPhoneInput(event) {
    this.setData({ phone: event.detail.value });
  },

  onRemarkInput(event) {
    this.setData({ remark: event.detail.value });
  },

  async submitOrder() {
    if (!app.isLoggedIn()) { wx.showToast({title:"请先到我的页面登录",icon:"none"}); wx.switchTab({url:"/pages/profile/profile"}); return; }
    if (this.data.cart.length === 0) {
      wx.showToast({ title: "购物车为空", icon: "none" });
      return;
    }
    if (!this.data.contactName || !this.data.phone) {
      wx.showToast({ title: "请填写联系人和手机号", icon: "none" });
      return;
    }
    if (this.data.submitting) return;

    if (!/^1\d{10}$/.test(this.data.phone.trim())) { wx.showToast({ title: "请输入11位手机号", icon: "none" }); return; }
    this.setData({ submitting: true, error: "" });
    wx.showLoading({ title: "提交中..." });

    try {
      // 创建订单（app.createOrder 内部调 api.createOrder → POST /app/orders）
      var order = await app.createOrder({
        contactName: this.data.contactName,
        phone: this.data.phone,
        tableNo: this.data.tableNo,
        remark: this.data.remark
      });

      wx.hideLoading();

      // 尝试发起微信支付
      try {
        var prepayResult = await api.prepay(order.id);
        if (prepayResult && prepayResult.paySign) {
          // 调起微信支付
          wx.requestPayment({
            timeStamp: prepayResult.timeStamp,
            nonceStr: prepayResult.nonceStr,
            package: prepayResult.packageValue,
            signType: prepayResult.signType || "RSA",
            paySign: prepayResult.paySign,
            success: function () {
              // Payment status is confirmed by the backend callback.
              wx.redirectTo({ url: "/pages/order-detail/order-detail?id=" + order.id });
            },
            fail: function () {
              wx.showModal({
                title: "支付取消",
                content: "可在订单列表继续支付",
                showCancel: false,
                success: function () {
                  wx.redirectTo({ url: "/pages/order-detail/order-detail?id=" + order.id });
                }
              });
            }
          });
        } else {
          // prepay 返回空（微信支付未配置或后端不可用）— 模拟支付
          wx.showModal({
            title: "下单成功",
            content: "订单 " + (order.orderNo || order.id) + "，请到前台支付。",
            showCancel: false,
            success: function () {
              wx.redirectTo({ url: "/pages/order-detail/order-detail?id=" + order.id });
            }
          });
        }
      } catch (payErr) {
        // 支付接口不可用 — 仍算下单成功
        console.warn("[checkout] prepay failed:", payErr.message);
        wx.showModal({
          title: "下单成功",
          content: "订单 " + (order.orderNo || order.id) + " 已生成，请到前台支付。",
          showCancel: false,
          success: function () {
            wx.redirectTo({ url: "/pages/order-detail/order-detail?id=" + order.id });
          }
        });
      }
    } catch (e) {
      wx.hideLoading();
      this.setData({ error: (e.message || "暂时无法下单") + "，选酒已保留。" });
      wx.showToast({ title: "订单未确认，请查看提示", icon: "none" });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
