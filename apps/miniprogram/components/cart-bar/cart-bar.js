Component({
  properties: {
    count: {
      type: Number,
      value: 0
    },
    total: {
      type: Number,
      value: 0
    }
  },

  methods: {
    handleCheckout() {
      wx.navigateTo({ url: "/pages/cart/cart" });
    }
  }
});
