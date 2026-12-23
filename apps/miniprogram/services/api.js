const env = require("../config/env");
const http = require("./request");

/* ====== 本地 mock 数据（后端不可用时回退） ====== */

const mockProducts = [
  {
    id: 7, name: "内格罗尼", en: "Negroni", category: "cocktail", categoryName: "鸡尾酒",
    price: 88, stock: 30, image: "/assets/cocktails/negroni.jpg", tags: ["经典", "苦甜"], alcohol: "24%",
    description: "1919 年诞生于佛罗伦萨。等比三味，苦甜对峙，橙皮点睛。"
  },
  {
    id: 8, name: "古典", en: "Old Fashioned", category: "cocktail", categoryName: "鸡尾酒",
    price: 88, stock: 30, image: "/assets/cocktails/old-fashioned.jpg", tags: ["经典", "醇厚"], alcohol: "32%",
    description: "鸡尾酒的原型。方糖化开，苦精入酒，大块透明冰缓释。"
  },
  {
    id: 9, name: "玛格丽特", en: "Margarita", category: "cocktail", categoryName: "鸡尾酒",
    price: 78, stock: 30, image: "/assets/cocktails/margarita.jpg", tags: ["清爽", "酸爽"], alcohol: "18%",
    description: "盐边托住酸度，龙舌兰的草本与青柠的锋利对撞。"
  },
  {
    id: 10, name: "浓缩咖啡马天尼", en: "Espresso Martini", category: "cocktail", categoryName: "鸡尾酒",
    price: 82, stock: 30, image: "/assets/cocktails/espresso-martini.jpg", tags: ["咖啡", "提神"], alcohol: "16%",
    description: "现萃浓缩摇出细密泡沫，三颗咖啡豆压住苦香。"
  },
  {
    id: 11, name: "阿佩罗橙光", en: "Aperol Spritz", category: "cocktail", categoryName: "鸡尾酒",
    price: 78, stock: 30, image: "/assets/cocktails/aperol-spritz.jpg", tags: ["清爽", "气泡"], alcohol: "8%",
    description: "威尼斯黄昏的颜色。低度数、高气泡，橙香轻盈。"
  },
  {
    id: 12, name: "威士忌酸", en: "Whiskey Sour", category: "cocktail", categoryName: "鸡尾酒",
    price: 82, stock: 30, image: "/assets/cocktails/whiskey-sour.jpg", tags: ["浓郁", "酸甜"], alcohol: "20%",
    description: "干摇出丝绒泡沫，酸甜托住波本的焦糖与香草。"
  },
  {
    id: 13, name: "莫吉托", en: "Mojito", category: "cocktail", categoryName: "鸡尾酒",
    price: 68, stock: 30, image: "/assets/cocktails/mojito.jpg", tags: ["清爽", "薄荷"], alcohol: "10%",
    description: "薄荷轻捣不碾碎，碎冰与苏打抬起香气。"
  },
  {
    id: 14, name: "曼哈顿", en: "Manhattan", category: "cocktail", categoryName: "鸡尾酒",
    price: 88, stock: 30, image: "/assets/cocktails/manhattan.jpg", tags: ["经典", "深邃"], alcohol: "28%",
    description: "比马天尼更暖，比古典更利落。樱桃沉在杯底。"
  },
  {
    id: 3, name: "精酿 IPA", en: "Craft IPA", category: "beer", categoryName: "啤酒",
    price: 48, stock: 60, image: "", tags: ["花香", "微苦"], alcohol: "6.2%",
    description: "西海岸风格，酒花香气明显。"
  },
  {
    id: 4, name: "单一麦芽威士忌", en: "Single Malt", category: "whisky", categoryName: "威士忌",
    price: 118, stock: 12, image: "", tags: ["泥煤", "纯饮"], alcohol: "43%",
    description: "适合慢饮的单一麦芽，烟熏和坚果尾韵。"
  },
  {
    id: 5, name: "烟熏牛肉粒", en: "Smoked Beef", category: "snack", categoryName: "小食",
    price: 52, stock: 28, image: "", tags: ["下酒", "热食"], alcohol: "0%",
    description: "黑椒和烟熏风味，适合搭配啤酒。"
  },
  {
    id: 6, name: "无酒精莫吉托", en: "Virgin Mojito", category: "soft", categoryName: "无酒精",
    price: 38, stock: 40, image: "/assets/cocktails/mojito.jpg", tags: ["薄荷", "无酒精"], alcohol: "0%",
    description: "薄荷、青柠与苏打水，清爽无酒精。"
  }
];

const mockCategories = [
  { key: "all", name: "全部" },
  { key: "cocktail", name: "鸡尾酒" },
  { key: "beer", name: "啤酒" },
  { key: "whisky", name: "威士忌" },
  { key: "snack", name: "小食" },
  { key: "soft", name: "无酒精" }
];

const activities = [
  { id: 1, title: "周五爵士现场", initial: "爵", date: "每周五 21:00", price: 88, cover: "", description: "含一杯指定鸡尾酒，现场座位有限。" },
  { id: 2, title: "双人微醺套餐", initial: "套", date: "每日 18:00-22:00", price: 198, cover: "", description: "两杯鸡尾酒、一份小食，可预约卡座。" }
];

let catalogCache = null;
const catalogState = { online: false };

/* ====== 工具函数 ====== */

function delay(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), 120);
  });
}

function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

const IMAGE_MAP = {
"招牌金汤力": "/assets/cocktails/gin-tonic.jpg",
"暮色威士忌酸": "/assets/cocktails/whiskey-sour.jpg",
"精酿 IPA": "/assets/cocktails/craft-ipa.jpg",
"单一麦芽威士忌": "/assets/cocktails/single-malt.jpg",
"烟熏牛肉粒": "/assets/cocktails/smoked-beef.jpg",
"无酒精莫吉托": "/assets/cocktails/mojito.jpg",
  内格罗尼: "/assets/cocktails/negroni.jpg",
  古典: "/assets/cocktails/old-fashioned.jpg",
  玛格丽特: "/assets/cocktails/margarita.jpg",
  浓缩咖啡马天尼: "/assets/cocktails/espresso-martini.jpg",
  阿佩罗橙光: "/assets/cocktails/aperol-spritz.jpg",
  威士忌酸: "/assets/cocktails/whiskey-sour.jpg",
  莫吉托: "/assets/cocktails/mojito.jpg",
  曼哈顿: "/assets/cocktails/manhattan.jpg",
  无酒精莫吉托: "/assets/cocktails/mojito.jpg"
};

const EN_MAP = {
"暮色威士忌酸":"Twilight Whiskey Sour", "招牌金汤力":"Signature Gin & Tonic",
  内格罗尼: "Negroni",
  古典: "Old Fashioned",
  玛格丽特: "Margarita",
  浓缩咖啡马天尼: "Espresso Martini",
  阿佩罗橙光: "Aperol Spritz",
  威士忌酸: "Whiskey Sour",
  莫吉托: "Mojito",
  曼哈顿: "Manhattan",
  无酒精莫吉托: "Virgin Mojito",
  精酿IPA: "Craft IPA",
  "精酿 IPA": "Craft IPA",
  单一麦芽威士忌: "Single Malt",
  烟熏牛肉粒: "Smoked Beef"
};

function normalizeImage(name, image) {
  if (image) {
    if (/^https?:\/\//.test(image)) return image;
    if (image.charAt(0) === "/") return image;
    return "/" + image.replace(/^\.?\//, "");
  }
  return IMAGE_MAP[name] || "";
}

function normalizeProduct(p) {
  const name = p.name || "";
  return Object.assign({}, p, {
    id: p.id,
    name,
    en: p.en || EN_MAP[name] || p.initial || "",
    price: toNumber(p.price, 0),
    stock: toNumber(p.stock, 0),
    tags: Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(",").filter(Boolean),
    alcohol: p.alcohol || "",
    description: p.description || "",
    categoryName: p.categoryName || p.category || "",
    image: normalizeImage(name, p.image || p.imageUrl || p.image_url || "")
  });
}

/* ====== 后端 API 调用（直接映射后端端点） ====== */

// --- 商品分类 ---
async function fetchCategories() {
  if (!env.useBackend) return null;
  try {
    const data = await http.get("/app/catalog/categories");
    // 后端返回 [{key: "cocktail", name: "鸡尾酒"}, ...]，首项已是 "all"/"全部"
    return data;
  } catch (error) {
    console.warn("[api] categories fetch failed:", error.message || error);
    return null;
  }
}

// --- 商品列表 ---
async function fetchProducts(category) {
  if (!env.useBackend) return null;
  try {
    const data = await http.get("/app/catalog/products", { category: category || "all" });
    return Array.isArray(data) ? data.map(normalizeProduct) : [];
  } catch (error) {
    console.warn("[api] products fetch failed:", error.message || error);
    return null;
  }
}

// --- 商品详情 ---
async function fetchProductById(id) {
  if (!env.useBackend) return null;
  try {
    const data = await http.get(`/app/catalog/products/${id}`);
    return data ? normalizeProduct(data) : null;
  } catch (error) {
    console.warn("[api] product detail fetch failed:", error.message || error);
    return null;
  }
}

/* ====== 公开 API（供页面调用，自动回退 mock） ====== */

async function getCategories() {
  const data = await fetchCategories();
  if (data && data.length > 0) {
    return data;
  }
  return delay(mockCategories);
}

async function getProducts(category) {
  const data = await fetchProducts(category);
  catalogState.online = data !== null;
  if (data !== null) {
    // 有图的酒款优先展示
    return delay(data.sort((a, b) => Number(!!b.image) - Number(!!a.image)));
  }
  const list = category === "all" || !category
    ? mockProducts
    : mockProducts.filter((item) => item.category === category);
  return delay(list.map(p => normalizeProduct(Object.assign({}, p, { preview: true }))));
}

async function getProductById(id) {
  const data = await fetchProductById(id);
  if (data) {
    return data;
  }
  const found = mockProducts.find((item) => String(item.id) === String(id));
  return delay(found ? normalizeProduct(Object.assign({}, found, { preview: true })) : null);
}

// --- 活动（暂用 mock，后端尚未实现） ---
function getActivities() {
  return delay([]);
}

function getActivityById(id) {
  return delay(null);
}

/* ====== 登录 ====== */

async function login(code) {
  if (!env.useBackend) throw new Error("离线模式不能登录，请连接门店服务");
  const data = await http.post("/app/auth/login", { code });
  // 保存 token
  wx.setStorageSync("accessToken", data.token);
  wx.setStorageSync("userInfo", data);
  wx.setStorageSync("memberId", data.memberId);
  return data;
}

async function bindPhone(code) {
  const data = await http.post("/app/auth/bind-phone", { code });
  wx.setStorageSync("accessToken", data.token);
  wx.setStorageSync("userInfo", data);
  return data;
}

/* ====== 订单 ====== */

function collectLocalOrders() {
  let globalOrders = [];
  try {
    const app = getApp();
    if (app && app.globalData) {
      globalOrders = app.globalData.orders || [];
    }
  } catch (e) {
    globalOrders = [];
  }
  let stored = [];
  try {
    stored = wx.getStorageSync("localOrders") || [];
  } catch (e) {
    stored = [];
  }
  const map = new Map();
  stored.concat(globalOrders).forEach((order) => {
    if (order && order.id != null) map.set(String(order.id), order);
  });
  return Array.from(map.values());
}

function saveLocalOrder(order) {
  if (!order || order.id == null) return;
  try {
    const stored = wx.getStorageSync("localOrders") || [];
    const idx = stored.findIndex((item) => String(item.id) === String(order.id));
    if (idx >= 0) stored[idx] = order;
    else stored.unshift(order);
    wx.setStorageSync("localOrders", stored);
  } catch (e) {
    // storage unavailable — globalData still holds the order
  }
}

// Reuse the same key while retrying an unconfirmed submission in this session.
let pendingOrder;
async function createOrder(payload) {
  const items = (payload.items || []).map((item) => ({
    productId: item.productId || item.id,
    name: item.name,
    en: item.en || "",
    price: item.price,
    quantity: item.quantity
  }));
  if (!env.useBackend) throw new Error("仅浏览模式不可下单，请连接门店服务");

  const body = {
    contactName: payload.contactName || "",
    phone: payload.phone || "",
    tableNo: payload.tableNo || "",
    remark: payload.remark || "",
    items
  };
  const fingerprint = JSON.stringify([wx.getStorageSync("memberId"), body]);
  if (!pendingOrder || pendingOrder.fingerprint !== fingerprint) {
    pendingOrder = { fingerprint, key: "mini-" + Date.now() + "-" + Math.random().toString(36).slice(2) };
  }
  const attempt = pendingOrder;
  const data = await http.request({
    method: "POST", url: "/app/orders", data: body,
    header: { "Idempotency-Key": attempt.key }
  });
  if (data && data.id && pendingOrder === attempt) pendingOrder = null;
  return data;
}

async function getOrders() {
  if (!env.useBackend) throw new Error("请连接门店后查询订单");
  return (await http.get("/app/orders")) || [];
}
async function getOrderById(id) {
  if (!env.useBackend) throw new Error("请连接门店后查询订单");
  return http.get("/app/orders/" + encodeURIComponent(id));
}

/* ====== 支付 ====== */

async function prepay(orderId) {
  if (!env.useBackend) throw new Error("未连接支付服务");
  return await http.post("/app/payments/wechat/prepay", { orderId });
}

/* ====== 缓存管理 ====== */

function clearCatalogCache() {
  catalogCache = null;
}

module.exports = {
  catalogState,
  // 分类 & 商品
  getProducts,
  getProductById,
  getCategories,
  // 活动
  getActivities,
  getActivityById,
  // 登录
  login,
  bindPhone,
  // 订单
  createOrder,
  getOrders,
  getOrderById,
  // 支付
  prepay,
  // 缓存
  clearCatalogCache,
  // 本地订单
  saveLocalOrder
};
