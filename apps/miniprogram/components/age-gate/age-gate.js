Component({
  data: {
    visible: false
  },

  lifetimes: {
    attached() {
      this.setData({
        visible: !wx.getStorageSync("adultConfirmed")
      });
    }
  },

  methods: {
    handleConfirm() {
      wx.setStorageSync("adultConfirmed", true);
      this.setData({ visible: false });
      this.triggerEvent("confirm");
      wx.showToast({ title: "欢迎光临", icon: "none" });
    },

    handleReject() {
      wx.showToast({
        title: "需成年后使用",
        icon: "none"
      });
    }
  }
});
