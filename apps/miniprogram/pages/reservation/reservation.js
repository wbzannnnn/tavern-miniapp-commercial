var app = getApp();
var http = require("../../services/request");
var env = require("../../config/env");

var seatTimer = null;  // 座位刷新定时器

Page({
  data: {
    tables: [],
    sessions: [],
    seats: [],
    activeTable: null,
    activeSession: null,
    selectedSeat: 0,
    nickname: "",
    phone: "",
    step: "tables",
    submitting: false,
    loadError: "",
    backendOnline: false
  },

  onShow() {
    this.loadTables();
    if (this.data.activeSession) { this.loadSeats(this.data.activeSession.id); this.startSeatPolling(this.data.activeSession.id); }
  },

  onHide() { this.stopSeatPolling(); },
  onUnload() { this.stopSeatPolling(); },

  stopSeatPolling() {
    if (seatTimer) { clearInterval(seatTimer); seatTimer = null; }
  },

  // ============ Step 1: 桌台 ============

  async loadTables() {
    this.setData({ loadError: "" });
    if (!env.useBackend) { this.showTableLoadError(); return; }
    try {
      var list = await http.get("/app/tables");
      if (Array.isArray(list)) { this.setData({ tables: list, backendOnline: true }); return; }
    } catch (e) { console.warn("[reservation] tables:", e.message || e); }
    this.showTableLoadError();
  },

  showTableLoadError() { this.setData({ tables: [], backendOnline: false, loadError: "暂时无法获取桌台，请稍后重试" }); },

  async selectTable(e) {
    var tableNo = e.currentTarget.dataset.tableNo;
    this.setData({ activeTable: tableNo, step: "sessions", sessions: [], activeSession: null });

    if (!this.data.backendOnline) { this.setData({ sessions: [] }); return; }
    try {
      var sessions = await http.get("/app/tables/" + tableNo + "/sessions");
      this.setData({ sessions: sessions || [] });
    } catch (e) {
      wx.showToast({ title: "加载时段失败", icon: "none" });
    }
  },

  // ============ Step 2: 选时段 ============

  selectSession(e) {
    var idx = e.currentTarget.dataset.index;
    var session = this.data.sessions[idx];
    if (session && (session.status !== "open" || session.availableSeats <= 0)) { wx.showToast({title:"该时段已满或暂停预约",icon:"none"}); return; }
    if (!session) { wx.showToast({ title: "请选择时段", icon: "none" }); return; }
    this.setData({ activeSession: session, step: "form", selectedSeat: 0, nickname: "", phone: "" });
    this.loadSeats(session.id);
    this.startSeatPolling(session.id);
  },

  // ============ Step 3: 座位 ============

  async loadSeats(sessionId) {
    if (!this.data.backendOnline) { this.setData({ seats: [] }); return; }
    try {
      var data = await http.get("/app/tables/sessions/" + sessionId + "/seats");
      if (!this.data.activeSession || this.data.activeSession.id !== sessionId) return;
      const seats = data.seats || [];
      const chosen = seats.find(s => s.seatNo === this.data.selectedSeat && s.status === "free");
      this.setData({ seats, selectedSeat: chosen ? this.data.selectedSeat : 0 });
    } catch (e) {
      console.warn("[reservation] seats:", e.message || e);
      this.setData({ seats: [], selectedSeat: 0 });
    }
  },

  startSeatPolling(sessionId) {
    this.stopSeatPolling();
    var self = this;
    seatTimer = setInterval(function () {
      self.loadSeats(sessionId);
    }, 3000);
  },

  refreshSeats() {
    if (this.data.activeSession) this.loadSeats(this.data.activeSession.id);
  },

  pickSeat(e) {
    var seatNo = e.currentTarget.dataset.seat;
    var item = this.data.seats.find(function (s) { return s.seatNo === seatNo; });
    if (!item) return;
    if (item.status === "taken") {
      wx.showToast({ title: "该座位已被" + item.nickname + "预定", icon: "none" });
      return;
    }
    this.setData({ selectedSeat: seatNo });
  },

  // ============ 表单 ============

  onNicknameInput(e) { this.setData({ nickname: e.detail.value }); },
  onPhoneInput(e) { this.setData({ phone: e.detail.value }); },

  async submit() {
    if (!app.isLoggedIn()) { wx.showToast({title:"请先登录后预约",icon:"none"}); wx.switchTab({url:"/pages/profile/profile"}); return; }
    if (this.data.submitting) return;
    var nickname = this.data.nickname.trim();
    var phone = this.data.phone.trim();
    if (!nickname || !phone) { wx.showToast({ title: "请填写昵称和手机号", icon: "none" }); return; }
    if (this.data.selectedSeat <= 0) { wx.showToast({ title: "请先选择座位", icon: "none" }); return; }

    if (!this.data.backendOnline) {
      wx.showModal({ title: "演示模式", content: "后端未连接，请确认后端服务已启动。", showCancel: false });
      return;
    }

    if (!/^1\d{10}$/.test(phone)) { wx.showToast({title:"请输入11位手机号",icon:"none"}); return; }
    this.setData({ submitting: true });
    wx.showLoading({ title: "预定中..." });
    try {
      var result = await http.post("/app/tables/reservations", {
        sessionId: this.data.activeSession.id,
        seatNo: this.data.selectedSeat,
        nickname: nickname,
        phone: phone
      });
      wx.hideLoading();
      this.stopSeatPolling();
      wx.showModal({
        title: "预定成功",
        content: "S" + this.data.selectedSeat + " 号座 · ¥" + (result.ticketPrice || 0) + " · 到店找服务员签到",
        showCancel: false,
        success: function () { wx.navigateTo({ url: "/pages/my-reservations/my-reservations" }); }
      });
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: "预定失败: " + (e.message || "网络错误"), icon: "none", duration: 3000 });
    } finally { this.setData({ submitting: false }); }
  },

  backToTables() { this.stopSeatPolling(); this.setData({ step: "tables", activeTable: null, sessions: [], activeSession: null }); },
  backToSessions() { this.stopSeatPolling(); this.setData({ step: "sessions", activeSession: null, selectedSeat: 0 }); }
});
