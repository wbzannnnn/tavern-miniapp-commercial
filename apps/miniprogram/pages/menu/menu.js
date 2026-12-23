const api = require("../../services/api");

const app = getApp();

Page({
  data: {
    categories: [],
    activeCategory: "all",
    products: [],
    tableNo: "",
    cartCount: 0,
    cartTotal: 0,
    dataSource: ""
  },

  onLoad(query = {}) {
    if (query.tableNo) {
      app.setTableNo(query.tableNo);
    }
    this.loadCategories();

  },

  onShow() {
    this.loadProducts(this.data.activeCategory);
    this.refreshCart();
    this.setData({ tableNo: app.globalData.tableNo });
  },

  async loadCategories() {
    var categories = await api.getCategories();
    this.setData({ categories: categories });
  },

  async loadProducts(category) {
    category = category || "all";
    const requestId = this._catalogRequest = (this._catalogRequest || 0) + 1;
    var products = await api.getProducts(category);
    if (requestId !== this._catalogRequest) return;
    this.setData({ products: products, dataSource: api.catalogState.online ? "后端" : "mock" });
  },

  changeCategory(event) {
    const key = event.currentTarget.dataset.key;
    this.setData({ activeCategory: key });
    this.loadProducts(key);
  },

  openProduct(event) {
    const product = event.detail && event.detail.product;
    const id = product ? product.id : (event.detail && event.detail.id);
    if (id == null) return;
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    });
  },

  addToCart(event) {
    if (!app.addToCart(event.detail.product)) return;
    this.refreshCart();
    wx.showToast({
      title: "已加入购物车",
      icon: "success"
    });
  },

  goCart() {
    wx.navigateTo({ url: "/pages/cart/cart" });
  },

  clearTable() {
    app.clearTableNo();
    this.setData({ tableNo: "" });
  },

  scanTable() {
    wx.scanCode({
      onlyFromCamera: false,
      success: (result) => {
        const raw = result.result || "";
        const matched = raw.match(/tableNo=([^&]+)/);
        const tableNo = matched ? decodeURIComponent(matched[1]) : raw.trim();
        if (!tableNo) {
          wx.showToast({ title: "未识别到桌号", icon: "none" });
          return;
        }
        app.setTableNo(tableNo);
        this.setData({ tableNo: app.globalData.tableNo });
      }
    });
  },

  refreshCart() {
    const summary = app.getCartSummary();
    this.setData({
      cartCount: summary.count,
      cartTotal: summary.total
    });
  }
});
