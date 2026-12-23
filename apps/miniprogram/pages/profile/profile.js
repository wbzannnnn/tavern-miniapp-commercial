const app = getApp();

Page({
  data: {
    userInfo: null,
    loading: false,
    avatarText: "未",
    nickname: "未登录用户",
    phone: "",
    profileDesc: "登录后可同步订单、预约和会员积分。"
  },

  onShow() {
    this.syncUser();
    this.loadOrdersFromBackend();
  },

  syncUser() {
    var u = app.globalData.userInfo;
    if (!u) {
      u = wx.getStorageSync("userInfo");
    }
    if (u) {
      this.setData({
        userInfo: u,
        avatarText: (u.nickname || "酒")[0],
        nickname: u.nickname || "酒馆会员",
        phone: u.phone || "",
        profileDesc: u.phone ? ("已绑定 " + u.phone) : "登录后可同步订单、预约和会员积分。"
      });
    } else {
      this.setData({
        userInfo: null,
        avatarText: "未",
        nickname: "未登录用户",
        phone: "",
        profileDesc: "登录后可同步订单、预约和会员积分。"
      });
    }
  },

  async loadOrdersFromBackend() {
    try {
      await app.loadOrders();
    } catch (e) {
      // ignore
    }
  },

  async login() {
    if (this.data.loading) return;
    this.setData({ loading: true });
    try {
      var res = await new Promise(function (resolve, reject) {
        wx.login({ success: resolve, fail: reject });
      });
      var user = await app.doLogin(res.code);
      this.syncUser();
      wx.showToast({ title: user.newMember ? "欢迎新用户" : "登录成功", icon: "success" });
      await this.loadOrdersFromBackend();
    } catch (e) {
      console.warn("[profile] backend login failed:", e.message || e);
      wx.showToast({ title: e.message || "暂时无法登录，请稍后重试", icon: "none" });
    } finally {
      this.setData({ loading: false });
    }
  },

  async bindPhone(event) {
    if (!event.detail.code) {
      wx.showToast({ title: "获取手机号失败", icon: "none" });
      return;
    }
    try {
      var user = await app.doBindPhone(event.detail.code);
      this.syncUser();
      wx.showToast({ title: "手机号已绑定", icon: "success" });
    } catch (e) {
      wx.showToast({ title: "绑定失败", icon: "none" });
    }
  },

  logout() {
    var self = this;
    wx.showModal({
      title: "退出登录",
      content: "确定要退出登录吗？",
      success: function (res) {
        if (res.confirm) {
          app.doLogout();
          self.syncUser();
        }
      }
    });
  },

  goOrders() {
    wx.switchTab({ url: "/pages/orders/orders" });
  },

  goReservation() {
    wx.navigateTo({ url: "/pages/my-reservations/my-reservations" });
  },

  goCoupons() {
    wx.navigateTo({ url: "/pages/coupons/coupons" });
  },

  goMember() {
    wx.navigateTo({ url: "/pages/member/member" });
  }
});
