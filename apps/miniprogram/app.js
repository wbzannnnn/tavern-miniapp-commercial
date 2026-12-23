App({
  globalData: {
    userInfo: null,
    tableNo: "",
    cart: [],
    orders: [],
    reservations: []
  },

  onLaunch() {
    const cart = wx.getStorageSync("cart") || [];
    const userInfo = wx.getStorageSync("userInfo") || null;
    const tableNo = wx.getStorageSync("tableNo") || "";
    this.globalData.cart = cart;
    this.globalData.userInfo = userInfo;
    this.globalData.tableNo = tableNo;
  },

  /* ----- 登录 / 退出 ----- */

  isLoggedIn() {
    const token = wx.getStorageSync("accessToken");
    const userInfo = wx.getStorageSync("userInfo");
    return !!(token && userInfo);
  },

  /**
   * 通过 wx.login() 获取 code，调后端完成登录。
   * 调用方负责先 wx.login() 拿到 code。
   */
  async doLogin(code) {
    const api = require("./services/api");
    const user = await api.login(code);
    this.globalData.userInfo = user;
    wx.setStorageSync("userInfo", user);
    return user;
  },

  /**
   * 绑定微信手机号。调用方负责先通过 open-type="getPhoneNumber"
   * 拿到 code 再传入。
   */
  async doBindPhone(code) {
    const api = require("./services/api");
    const user = await api.bindPhone(code);
    this.globalData.userInfo = user;
    wx.setStorageSync("userInfo", user);
    return user;
  },

  doLogout() {
    this.globalData.userInfo = null;
    wx.removeStorageSync("accessToken");
    wx.removeStorageSync("userInfo");
    wx.removeStorageSync("memberId");
  },

  /* ----- 桌台 ----- */

  setTableNo(tableNo) {
    const value = String(tableNo || "").trim();
    this.globalData.tableNo = value;
    wx.setStorageSync("tableNo", value);
  },

  clearTableNo() {
    this.globalData.tableNo = "";
    wx.removeStorageSync("tableNo");
  },

  /* ----- 购物车 ----- */

  addToCart(product, quantity = 1) {
    if (product.preview) { wx.showToast({ title: "当前仅供浏览，请刷新酒单", icon: "none" }); return false; }
    const cart = this.globalData.cart;
    const existing = cart.find((item) => item.id === product.id);

    if (product.stock < (existing ? existing.quantity : 0) + quantity) { wx.showToast({ title: "库存不足", icon: "none" }); return false; }
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        en: product.en || "",
        price: product.price,
        image: product.image || "",
        category: product.category,
        alcohol: product.alcohol || "",
        stock: product.stock,
        quantity
      });
    }
    this.persistCart();
    return true;
  },

  updateCartItem(productId, quantity) {
    const cart = this.globalData.cart;
    const index = cart.findIndex((item) => item.id === productId);
    if (index === -1) return;
    if (quantity > cart[index].stock) { wx.showToast({ title: "库存不足", icon: "none" }); return; }
    if (quantity <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = quantity;
    }
    this.persistCart();
  },

  clearCart() {
    this.globalData.cart = [];
    this.persistCart();
  },

  persistCart() {
    wx.setStorageSync("cart", this.globalData.cart);
  },

  getCartSummary() {
    return this.globalData.cart.reduce(
      (summary, item) => {
        summary.count += item.quantity;
        summary.total += item.price * item.quantity;
        return summary;
      },
      { count: 0, total: 0 }
    );
  },

  /* ----- 订单（调用后端） ----- */

  async createOrder(payload = {}) {
    const api = require("./services/api");
    const cartItems = this.globalData.cart.map((item) => ({
      productId: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    const order = await api.createOrder({
      contactName: payload.contactName || "",
      phone: payload.phone || "",
      tableNo: payload.tableNo || this.globalData.tableNo || "",
      remark: payload.remark || "",
      items: cartItems
    });

    if (!order || !order.id) throw new Error("未收到订单确认，请先查询订单");
    // 后端返回的 OrderDto 可能字段名不同，做一次归一化
    const normalized = {
      id: order.id,
      orderNo: order.orderNo,
      status: order.status,
      statusText: order.statusText,
      totalPrice: order.totalPrice,
      payPrice: order.payPrice,
      createdAt: order.createdAt,
      contactName: order.contactName,
      phone: order.phone,
      tableNo: order.tableNo,
      remark: order.remark,
      items: (order.items || []).map((item) => ({
        id: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    };

    this.globalData.orders.unshift(normalized);
    this.clearCart();
    try {
      const apiMod = require("./services/api");
      if (typeof apiMod.saveLocalOrder === "function") {
        apiMod.saveLocalOrder(normalized);
      }
    } catch (e) {
      // ignore
    }
    return normalized;
  },

  async loadOrders() {
    const api = require("./services/api");
    const orders = await api.getOrders();
    this.globalData.orders = orders || [];
    return this.globalData.orders;
  },

  /* ----- 工具 ----- */

  formatNow() {
    const date = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
});
