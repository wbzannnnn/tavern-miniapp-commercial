Component({
  properties: {
    product: {
      type: Object,
      value: {}
    },
    index: {
      type: Number,
      value: 0
    }
  },
  data: {
    pressed: false,
    added: false
  },
  methods: {
    handlePressIn() {
      this.setData({ pressed: true });
    },
    handlePressOut() {
      this.setData({ pressed: false });
    },
    handleOpen() {
      this.triggerEvent("open", { product: this.data.product });
    },
    handleAdd() {
      const app = getApp();
      const current = app.globalData.cart.find(item => item.id === this.data.product.id);
      if (this.data.product.preview || this.data.product.stock <= (current ? current.quantity : 0)) { wx.showToast({ title: "暂时不可加购", icon: "none" }); return; }
      this.setData({ added: true });
      try {
        wx.vibrateShort({ type: "light" });
      } catch (e) {}
      setTimeout(() => this.setData({ added: false }), 900);
      this.triggerEvent("add", { product: this.data.product });
    }
  }
});
