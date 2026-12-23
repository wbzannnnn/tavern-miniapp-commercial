const app = getApp();

Page({
  data: {
    cart: [],
    cartCount: 0,
    cartTotal: 0
  },

  onShow() {
    this.refreshCart();
  },

  refreshCart() {
    const summary = app.getCartSummary();
    this.setData({
      cart: app.globalData.cart,
      cartCount: summary.count,
      cartTotal: summary.total
    });
  },

  changeQuantity(event) {
    const { id, quantity } = event.currentTarget.dataset;
    app.updateCartItem(Number(id), Number(quantity));
    this.refreshCart();
  },

  goCheckout() {
    wx.navigateTo({ url: "/pages/checkout/checkout" });
  },

  goMenu() {
    wx.switchTab({ url: "/pages/menu/menu" });
  }
});
