const app = getApp();
const api = require("../../services/api");

Page({
  data: {
    product: null,
    loading: true,
    quantity: 1,
    totalPrice: 0,
    added: false
  },

  async onLoad(options) {
    const id = options.id;
    const product = await api.getProductById(id);
    if (!product) {
      this.setData({ loading: false });
      wx.showToast({ title: "商品不存在或已下架", icon: "none" });
      return;
    }
    this.setData({
      product,
      loading: false,
      totalPrice: product.price
    });
  },

  goMenu() { wx.switchTab({url:"/pages/menu/menu"}); },
  decrease() {
    const quantity = Math.max(1, this.data.quantity - 1);
    this.setData({
      quantity,
      totalPrice: quantity * this.data.product.price
    });
  },

  increase() {
    const quantity = Math.min(this.data.quantity + 1, this.data.product.stock);
    this.setData({
      quantity,
      totalPrice: quantity * this.data.product.price
    });
  },

  addToCart() {
    if (!this.data.product || !app.addToCart(this.data.product, this.data.quantity)) return;
    this.setData({ added: true });
    setTimeout(() => this.setData({ added: false }), 900);
    if (typeof app.addToCart === "function") {
      // Added above only after inventory validation.
    }
    wx.vibrateShort({ type: "light" });
    wx.showToast({ title: "已加入选酒", icon: "none" });
  }
});
