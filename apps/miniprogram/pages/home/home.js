const api = require("../../services/api");

Page({
  data: {
    featuredProducts: [],
    activities: [],
    cartCount: 0,
    cartTotal: 0,
    tableNo: "",
    btnPressed: ""
  },

  onShow() {
    this.loadFeatured();
    this.refreshCart();
    this.setData({ tableNo: getApp().globalData.tableNo });
  },

  onBtnPress(e) {
    this.setData({ btnPressed: e.currentTarget.dataset.key || "" });
  },

  onBtnRelease() {
    this.setData({ btnPressed: "" });
  },

  async loadFeatured() {
    try {
      const products = await api.getProducts("all");
      const activities = api.getActivities ? await api.getActivities() : [];
      this.setData({
        featuredProducts: (products || []).filter((p) => p.image).slice(0, 4),
        activities: activities || []
      });
    } catch (e) {
      // keep last data
    }
  },

  refreshCart() {
    try {
      const cart = wx.getStorageSync("cart") || [];
      const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
      const cartTotal = cart.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
      this.setData({ cartCount, cartTotal });
    } catch (e) {
      // ignore
    }
  },

  goMenu() {
    wx.switchTab({ url: "/pages/menu/menu" });
  },

  goReservation() {
    wx.switchTab({ url: "/pages/reservation/reservation" });
  },

  goActivities() {
    wx.navigateTo({ url: "/pages/activities/activities" });
  },

  scanTable() {
    wx.scanCode({
      success: (res) => {
        wx.showToast({ title: "已识别桌台", icon: "success" });
        const match = String(res.result || "").match(/(?:tableNo=)?([AB]\d{2})/);
        if (!match) { wx.showToast({ title: "未识别到桌台号", icon: "none" }); return; }
        getApp().setTableNo(match[1]);
        this.setData({ tableNo: match[1] });
      },
      fail: () => {
        wx.showToast({ title: "可先手动点单", icon: "none" });
      }
    });
  },

  openProduct(e) {
    const product = e.detail && e.detail.product;
    const id = product ? product.id : "";
    wx.navigateTo({ url: `/pages/product-detail/product-detail?id=${id}` });
  },

  addToCart(e) {
    const product = e.detail && e.detail.product;
    if (!product) return;
    try {
      const app = getApp();
      if (typeof app.addToCart === "function") {
        if (!app.addToCart(product, 1)) return;
      }
      this.refreshCart();
      wx.vibrateShort({ type: "light" });
      wx.showToast({ title: `已加入 ${product.name}`, icon: "none" });
    } catch (err) {
      wx.showToast({ title: "加入失败", icon: "none" });
    }
  },

  openActivity(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/activity-detail/activity-detail?id=${id}` });
  }
});
