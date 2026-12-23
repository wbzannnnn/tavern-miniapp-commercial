const api = require("../../services/api");

Page({
  data: {
    activities: []
  },

  onLoad() {
    this.loadActivities();
  },

  async loadActivities() {
    const activities = await api.getActivities();
    this.setData({ activities });
  },

  goReserve() { wx.switchTab({ url: "/pages/reservation/reservation" }); },
  openActivity(event) {
    wx.navigateTo({
      url: `/pages/activity-detail/activity-detail?id=${event.currentTarget.dataset.id}`
    });
  }
});
