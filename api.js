/**
 * Tavern API client — 真实后端 http://127.0.0.1:48181/api
 * 离线时自动回退到本地演示数据，保证页面可浏览。
 */
const API_BASE = "http://127.0.0.1:48181/api";

const FALLBACK_CATEGORIES = [
  { key: "cocktail", name: "鸡尾酒" },
  { key: "beer", name: "啤酒" },
  { key: "whisky", name: "威士忌" },
  { key: "snack", name: "小食" },
  { key: "soft", name: "无酒精" },
];

const IMAGE_MAP = {
  内格罗尼: "assets/cocktails/negroni.jpg",
  古典: "assets/cocktails/old-fashioned.jpg",
  玛格丽特: "assets/cocktails/margarita.jpg",
  浓缩咖啡马天尼: "assets/cocktails/espresso-martini.jpg",
  阿佩罗橙光: "assets/cocktails/aperol-spritz.jpg",
  威士忌酸: "assets/cocktails/whiskey-sour.jpg",
  莫吉托: "assets/cocktails/mojito.jpg",
  曼哈顿: "assets/cocktails/manhattan.jpg",
  无酒精莫吉托: "assets/cocktails/mojito.jpg",
};

const EN_MAP = {
  内格罗尼: "Negroni",
  古典: "Old Fashioned",
  玛格丽特: "Margarita",
  浓缩咖啡马天尼: "Espresso Martini",
  阿佩罗橙光: "Aperol Spritz",
  威士忌酸: "Whiskey Sour",
  莫吉托: "Mojito",
  曼哈顿: "Manhattan",
  无酒精莫吉托: "Virgin Mojito",
  精酿 IPA: "Craft IPA",
  单一麦芽威士忌: "Single Malt",
  烟熏牛肉粒: "Smoked Beef",
};

const FALLBACK_PRODUCTS = [
  { id: 1, name: "内格罗尼", en: "Negroni", category: "cocktail", categoryName: "鸡尾酒", price: 88, stock: 30, tags: ["经典", "苦甜"], alcohol: "24%", description: "1919 年诞生于佛罗伦萨。等比三味，苦甜对峙，橙皮点睛。", image: IMAGE_MAP["内格罗尼"] },
  { id: 2, name: "古典", en: "Old Fashioned", category: "cocktail", categoryName: "鸡尾酒", price: 88, stock: 30, tags: ["经典", "醇厚"], alcohol: "32%", description: "鸡尾酒的原型。方糖化开，苦精入酒，大块透明冰缓释。", image: IMAGE_MAP["古典"] },
  { id: 3, name: "玛格丽特", en: "Margarita", category: "cocktail", categoryName: "鸡尾酒", price: 78, stock: 30, tags: ["清爽", "酸爽"], alcohol: "18%", description: "盐边托住酸度，龙舌兰的草本与青柠的锋利对撞。", image: IMAGE_MAP["玛格丽特"] },
  { id: 4, name: "浓缩咖啡马天尼", en: "Espresso Martini", category: "cocktail", categoryName: "鸡尾酒", price: 82, stock: 30, tags: ["咖啡", "提神"], alcohol: "16%", description: "现萃浓缩摇出细密泡沫，三颗咖啡豆压住苦香。", image: IMAGE_MAP["浓缩咖啡马天尼"] },
  { id: 5, name: "阿佩罗橙光", en: "Aperol Spritz", category: "cocktail", categoryName: "鸡尾酒", price: 78, stock: 30, tags: ["清爽", "气泡"], alcohol: "8%", description: "威尼斯黄昏的颜色。低度数、高气泡，橙香轻盈。", image: IMAGE_MAP["阿佩罗橙光"] },
  { id: 6, name: "威士忌酸", en: "Whiskey Sour", category: "cocktail", categoryName: "鸡尾酒", price: 82, stock: 30, tags: ["浓郁", "酸甜"], alcohol: "20%", description: "干摇出丝绒泡沫，酸甜托住波本的焦糖与香草。", image: IMAGE_MAP["威士忌酸"] },
  { id: 7, name: "莫吉托", en: "Mojito", category: "cocktail", categoryName: "鸡尾酒", price: 68, stock: 30, tags: ["清爽", "薄荷"], alcohol: "10%", description: "薄荷轻捣不碾碎，碎冰与苏打抬起香气。", image: IMAGE_MAP["莫吉托"] },
  { id: 8, name: "曼哈顿", en: "Manhattan", category: "cocktail", categoryName: "鸡尾酒", price: 88, stock: 30, tags: ["经典", "深邃"], alcohol: "28%", description: "比马天尼更暖，比古典更利落。樱桃沉在杯底。", image: IMAGE_MAP["曼哈顿"] },
  { id: 9, name: "精酿 IPA", en: "Craft IPA", category: "beer", categoryName: "啤酒", price: 48, stock: 60, tags: ["花香", "微苦"], alcohol: "6.2%", description: "西海岸风格，酒花香气明显。", image: "" },
  { id: 10, name: "单一麦芽威士忌", en: "Single Malt", category: "whisky", categoryName: "威士忌", price: 118, stock: 12, tags: ["泥煤", "纯饮"], alcohol: "43%", description: "适合慢饮的单一麦芽，烟熏和坚果尾韵。", image: "" },
  { id: 11, name: "烟熏牛肉粒", en: "Smoked Beef", category: "snack", categoryName: "小食", price: 52, stock: 28, tags: ["下酒", "热食"], alcohol: "0%", description: "黑椒和烟熏风味，适合搭配啤酒。", image: "" },
  { id: 12, name: "无酒精莫吉托", en: "Virgin Mojito", category: "soft", categoryName: "无酒精", price: 38, stock: 40, tags: ["薄荷", "无酒精"], alcohol: "0%", description: "薄荷、青柠与苏打水，清爽无酒精。", image: IMAGE_MAP["莫吉托"] },
];

const FALLBACK_TABLES = [
  { tableNo: "A01", name: "A01 桌", seats: 2, area: "大厅" },
  { tableNo: "A02", name: "A02 桌", seats: 4, area: "大厅" },
  { tableNo: "A03", name: "A03 桌", seats: 4, area: "大厅" },
  { tableNo: "B01", name: "B01 卡座", seats: 6, area: "卡座区" },
];

const FALLBACK_SESSIONS = [
  { id: 1, tableId: 1, tableName: "A01 桌", sessionName: "今晚 · 第一场", startTime: "18:00", endTime: "21:00", price: 50, availableSeats: 2, status: "open" },
  { id: 2, tableId: 1, tableName: "A01 桌", sessionName: "今晚 · 第二场", startTime: "21:30", endTime: "00:30", price: 80, availableSeats: 2, status: "open" },
  { id: 3, tableId: 2, tableName: "A02 桌", sessionName: "今晚 · 第一场", startTime: "18:00", endTime: "21:00", price: 60, availableSeats: 4, status: "open" },
  { id: 4, tableId: 2, tableName: "A02 桌", sessionName: "今晚 · 第二场", startTime: "21:30", endTime: "00:30", price: 100, availableSeats: 4, status: "open" },
  { id: 5, tableId: 4, tableName: "B01 卡座", sessionName: "卡座专场", startTime: "20:00", endTime: "23:59", price: 200, availableSeats: 6, status: "open" },
];

export const apiState = {
  online: false,
  lastSync: null,
  source: "local",
};

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (body && typeof body.code === "number" && body.code !== 0) {
    throw new Error(body.message || "接口错误");
  }
  return body && typeof body.code === "number" ? body.data : body;
}

function normalizeProduct(p) {
  const name = p.name || p.productName || "";
  const image =
    p.image ||
    p.imageUrl ||
    p.image_url ||
    IMAGE_MAP[name] ||
    "";
  return {
    id: p.id ?? p.productId,
    sku: p.sku || "",
    name,
    en: p.initial && EN_MAP[name] ? EN_MAP[name] : p.en || EN_MAP[name] || "",
    category: p.category || p.categoryKey || "cocktail",
    categoryName: p.categoryName || p.category_name || "",
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice) || 0,
    unit: p.unit || "杯",
    stock: p.stock ?? 99,
    tags: Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(",").filter(Boolean),
    alcohol: p.alcohol || "",
    description: p.description || "",
    image,
  };
}

export async function health() {
  try {
    await request("/health");
    apiState.online = true;
    apiState.source = "server";
    apiState.lastSync = new Date().toISOString();
    return true;
  } catch {
    apiState.online = false;
    apiState.source = "local";
    return false;
  }
}

export async function getCategories() {
  try {
    const data = await request("/app/catalog/categories");
    apiState.online = true;
    return (data || [])
      .map((c) => ({
        key: c.categoryKey || c.key || c.id,
        name: c.name,
        sortNo: c.sortNo ?? 0,
      }))
      .filter((c) => c.key && c.key !== "all");
  } catch {
    apiState.online = false;
    return FALLBACK_CATEGORIES;
  }
}

export async function getProducts(category = "all") {
  try {
    const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
    const data = await request(`/app/catalog/products${qs}`);
    apiState.online = true;
    apiState.source = "server";
    apiState.lastSync = new Date().toISOString();
    return (data || []).map(normalizeProduct);
  } catch {
    apiState.online = false;
    apiState.source = "local";
    const list = FALLBACK_PRODUCTS.map(normalizeProduct);
    return category === "all" ? list : list.filter((p) => p.category === category);
  }
}

export async function getProduct(id) {
  try {
    const data = await request(`/app/catalog/products/${id}`);
    return normalizeProduct(data);
  } catch {
    return FALLBACK_PRODUCTS.map(normalizeProduct).find((p) => String(p.id) === String(id)) || null;
  }
}

export async function createOrder(payload) {
  try {
    const data = await request("/app/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const order = normalizeOrder(data);
    saveLocalOrder(order);
    apiState.online = true;
    return { ok: true, order, remote: true };
  } catch (e) {
    // 后端不可用时写入本地，保证流程可走通
    const order = {
      id: `local-${Date.now()}`,
      orderNo: `T${Date.now()}`,
      status: "created",
      statusText: "已下单",
      totalPrice: payload.items.reduce((s, i) => s + Number(i.price) * i.quantity, 0),
      payPrice: payload.items.reduce((s, i) => s + Number(i.price) * i.quantity, 0),
      createdAt: new Date().toISOString(),
      contactName: payload.contactName,
      phone: payload.phone,
      tableNo: payload.tableNo || "",
      remark: payload.remark || "",
      items: payload.items,
    };
    saveLocalOrder(order);
    apiState.online = false;
    return { ok: true, order, remote: false, error: e.message };
  }
}

export async function listOrders() {
  let remote = [];
  try {
    remote = (await request("/app/orders")) || [];
    apiState.online = true;
  } catch {
    apiState.online = false;
  }
  const local = loadLocalOrders();
  const map = new Map();
  [...local, ...remote.map(normalizeOrder)].forEach((o) => map.set(o.id, o));
  return [...map.values()].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function getOrder(id) {
  try {
    return normalizeOrder(await request(`/app/orders/${id}`));
  } catch {
    return loadLocalOrders().find((o) => o.id === id) || null;
  }
}

export async function listTables() {
  try {
    const data = await request("/app/tables");
    return (data || []).map((t) => ({
      tableNo: t.tableNo || t.table_no,
      name: t.name,
      seats: t.seats,
      area: t.area,
    }));
  } catch {
    return FALLBACK_TABLES;
  }
}

export async function listSessions(tableNo = "A01") {
  try {
    const data = await request(`/app/tables/${encodeURIComponent(tableNo)}/sessions`);
    return (data || []).map((s) => ({
      id: s.id,
      tableId: s.tableId,
      tableName: s.tableName || tableNo,
      sessionName: s.sessionName,
      startTime: s.startTime,
      endTime: s.endTime,
      price: Number(s.price) || 0,
      availableSeats: s.availableSeats ?? 0,
      status: s.status || "open",
    }));
  } catch {
    return FALLBACK_SESSIONS.filter((s) => s.tableName.startsWith(tableNo));
  }
}

export async function createReservation(payload) {
  try {
    const data = await request("/app/tables/reservations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    saveLocalReservation(data);
    apiState.online = true;
    return { ok: true, reservation: data, remote: true };
  } catch (e) {
    const reservation = {
      id: Date.now(),
      sessionId: payload.sessionId,
      seatNo: payload.seatNo,
      seatLabel: `${payload.seatNo} 号座`,
      nickname: payload.nickname,
      phone: payload.phone,
      status: "pending",
      ticketPrice: payload.ticketPrice || 0,
      createdAt: new Date().toISOString(),
    };
    saveLocalReservation(reservation);
    apiState.online = false;
    return { ok: true, reservation, remote: false, error: e.message };
  }
}

export async function myReservations() {
  let remote = [];
  try {
    remote = (await request("/app/tables/reservations/my")) || [];
    apiState.online = true;
  } catch {
    apiState.online = false;
  }
  const local = loadLocalReservations();
  const map = new Map();
  [...local, ...remote].forEach((r) => map.set(String(r.id), r));
  return [...map.values()].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function normalizeOrder(o) {
  return {
    id: o.id,
    orderNo: o.orderNo || o.id,
    status: o.status || "created",
    statusText: o.statusText || o.status || "已下单",
    totalPrice: Number(o.totalPrice) || 0,
    payPrice: Number(o.payPrice) || Number(o.totalPrice) || 0,
    createdAt: o.createdAt,
    contactName: o.contactName || "",
    phone: o.phone || "",
    tableNo: o.tableNo || "",
    remark: o.remark || "",
    items: (o.items || []).map((it) => ({
      productId: it.productId,
      name: it.name,
      price: Number(it.price) || 0,
      quantity: it.quantity || 1,
    })),
  };
}

function saveLocalOrder(order) {
  const list = loadLocalOrders();
  list.unshift(order);
  localStorage.setItem("tavern.orders", JSON.stringify(list.slice(0, 50)));
}

function loadLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem("tavern.orders") || "[]");
  } catch {
    return [];
  }
}

function saveLocalReservation(reservation) {
  const list = loadLocalReservations();
  list.unshift(reservation);
  localStorage.setItem("tavern.reservations", JSON.stringify(list.slice(0, 50)));
}

function loadLocalReservations() {
  try {
    return JSON.parse(localStorage.getItem("tavern.reservations") || "[]");
  } catch {
    return [];
  }
}

export function getProfile() {
  try {
    return JSON.parse(localStorage.getItem("tavern.profile") || "null");
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  localStorage.setItem("tavern.profile", JSON.stringify(profile));
  return profile;
}
