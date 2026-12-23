/* ====== 后端 API ====== */

const API_BASE = "http://127.0.0.1:48181/api";

let authToken = localStorage.getItem("adminToken") || "";
let adminInfo = JSON.parse(localStorage.getItem("adminInfo") || "null");

function apiHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (authToken) headers["Authorization"] = "Bearer " + authToken;
  return headers;
}

async function apiGet(path) {
  const res = await fetch(API_BASE + path, { headers: apiHeaders() });
  if (res.status === 401) { doLogout(); throw new Error("登录已过期"); }
  const body = await res.json();
  if (body.code !== 0) throw new Error(body.message || "请求失败");
  return body.data;
}

async function apiPost(path, data) {
  const res = await fetch(API_BASE + path, {
    method: "POST", headers: apiHeaders(), body: JSON.stringify(data)
  });
  if (res.status === 401) { doLogout(); throw new Error("登录已过期"); }
  const body = await res.json();
  if (body.code !== 0) throw new Error(body.message || "请求失败");
  return body.data;
}

async function apiPut(path, data) {
  const res = await fetch(API_BASE + path, {
    method: "PUT", headers: apiHeaders(), body: JSON.stringify(data)
  });
  if (res.status === 401) { doLogout(); throw new Error("登录已过期"); }
  const body = await res.json();
  if (body.code !== 0) throw new Error(body.message || "请求失败");
  return body.data;
}

async function uploadImage(file) {
  var formData = new FormData();
  formData.append("file", file);
  var headers = {};
  if (authToken) headers["Authorization"] = "Bearer " + authToken;
  var res = await fetch(API_BASE + "/uploads/image", {
    method: "POST", headers: headers, body: formData
  });
  if (res.status === 401) { doLogout(); throw new Error("登录已过期"); }
  var body = await res.json();
  if (body.code !== 0) throw new Error(body.message || "上传失败");
  return body.data.url;
}

/* ====== 登录 / 退出 ====== */

function isLoggedIn() {
  return !!(authToken && adminInfo);
}

function doLogout() {
  authToken = "";
  adminInfo = null;
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminInfo");
  document.getElementById("loginOverlay").style.display = "flex";
  document.getElementById("adminShell").style.display = "none";
}

async function doLogin(username, password) {
  const data = await apiPost("/admin/auth/login", { username, password });
  authToken = data.token;
  adminInfo = data;
  localStorage.setItem("adminToken", authToken);
  localStorage.setItem("adminInfo", JSON.stringify(data));
  document.getElementById("loginOverlay").style.display = "none";
  document.getElementById("adminShell").style.display = "flex";
  document.getElementById("loggedInUser").textContent = data.displayName + " (" + data.role + ")";
  state.role = mapRole(data.role);
  state.readonly = data.readonly;
  state.permissions = data.permissions || [];
  updateRoleUI();
  state.orders=[]; state.products=[]; state.members=[]; state.accounts=[]; state.reservations=[]; state.dashboard=null;
  await loadBackendData();
  renderAll();
  showToast("登录成功");
}

function mapRole(roleCode) {
  const map = { OWNER: "owner", MANAGER: "manager", CASHIER: "cashier", BARTENDER: "bartender", SHAREHOLDER: "shareholder" };
  return map[roleCode] || "owner";
}

function updateRoleUI() {
  document.getElementById("roleSelect").value = state.role;
  document.getElementById("roleLabel").style.display = "none"; // 角色由后端 JWT 决定，不显示下拉
  document.getElementById("loggedInUser").textContent = adminInfo
    ? adminInfo.displayName + " (" + adminInfo.role + ")" : "";
}

/* ====== 本地状态 ====== */

const state = {
  role: "owner",
  readonly: false,
  permissions: [],
  orderFilter: "all",
  reservationFilter: "all",
  orderSearch: "",
  memberSearch: "",
  orders: [],
  reservations: [],
  products: [],
  activities: [],
  coupons: [],
  members: [],
  accounts: [],
  dashboard: null
};

/* ====== 从后端加载数据 ====== */

async function loadBackendData() {
  if (!isLoggedIn()) return false;
  try {
    // 并行加载
    const [ordersRes, productsRes, membersRes, dashboardRes] = await Promise.allSettled([
      apiGet("/admin/orders"),
      apiGet("/admin/catalog/products"),
      apiGet("/admin/members"),
      apiGet("/admin/dashboard")
    ]);

    if (ordersRes.status === "fulfilled") {
      state.orders = normalizeBackendOrders(ordersRes.value);
    }
    if (productsRes.status === "fulfilled") {
      state.products = normalizeBackendProducts(productsRes.value);
    }
    if (membersRes.status === "fulfilled") {
      state.members = normalizeBackendMembers(membersRes.value);
    }
    if (dashboardRes.status === "fulfilled") {
      state.dashboard = dashboardRes.value;
    }

    // 管理后台账号从后端加载
    if (isLoggedIn()) {
      try {
        const users = await apiGet("/admin/users");
        state.accounts = normalizeBackendAccounts(users);
      } catch (e) { /* ignore */ }
    }

    const success = [ordersRes, productsRes, membersRes, dashboardRes].every(r => r.status === "fulfilled");
    const status = document.getElementById("dataSourceNotice");
    if (status) status.textContent = success ? "已连接数据库 · 订单、商品、会员为实时数据" : "部分数据读取失败，请刷新重试；当前未使用演示数据";
    return success;
  } catch (e) {
    console.warn("[admin] backend load failed:", e.message);
    return false;
  }
}

async function refreshProducts() {
  try {
    const data = await apiGet("/admin/catalog/products");
    state.products = normalizeBackendProducts(data);
  } catch (e) {
    console.warn("[admin] refresh products failed:", e.message);
  }
}

function normalizeBackendOrders(list) {
  return (list || []).map(o => ({
    id: o.id,
    orderNo: o.orderNo || o.id,
    customer: o.contactName || "",
    phone: o.phone || "",
    items: (o.items || []).map(i => i.name + " x" + i.quantity).join("，") || "",
    amount: o.payPrice || o.totalPrice,
    time: formatTime(o.createdAt),
    status: o.status,
    tableNo: o.tableNo || ""
  }));
}

function normalizeBackendProducts(list) {
  return (list || []).map(normalizeBackendProduct);
}

function normalizeBackendProduct(p) {
  return {
    id: p.id,
    name: p.name,
    category: p.categoryName || p.category,
    categoryKey: p.category,
    price: p.price,
    stock: p.stock,
    status: p.enabled !== false ? "active" : "offline",
    description: p.description || "",
    image: p.image || "",
    alcohol: p.alcohol || "",
    tags: Array.isArray(p.tags) ? p.tags.join("，") : (p.tags || "")
  };
}

function normalizeBackendMembers(list) {
  return (list || []).map(m => ({
    id: m.id,
    name: m.nickname || ("会员" + m.id),
    phone: m.phone || "",
    level: memberLevel(m.points),
    points: m.points,
    spend: 0,
    lastVisit: formatDate(m.lastLoginAt)
  }));
}

function normalizeBackendAccounts(list) {
  const roleMap = { OWNER: "老板", MANAGER: "店长", CASHIER: "收银员", BARTENDER: "调酒师", SHAREHOLDER: "股东只读" };
  return (list || []).map(u => ({
    id: u.id,
    name: u.displayName,
    role: roleMap[u.role] || u.role,
    scope: u.role === "OWNER" ? "全部数据" : "门店业务",
    write: u.role === "SHAREHOLDER" ? "无，只读" : "部分可操作",
    status: u.enabled ? "启用" : "禁用"
  }));
}

function memberLevel(points) {
  if (points >= 2000) return "金樽会员";
  if (points >= 1000) return "常客会员";
  if (points >= 500) return "微醺会员";
  return "普通会员";
}

function formatTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const today = new Date();
  if (d.toDateString() === today.toDateString()) {
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  return (d.getMonth() + 1) + "/" + d.getDate();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
}

/* ====== 状态文本 ====== */

const titles = {
  dashboard: ["经营看板", "今日营业状态、待处理订单和预约"],
  orders: ["订单管理", "接单、制作、完成和退款处理"],
  reservations: ["预约管理", "确认预约、安排座位和到店核销"],
  products: ["商品管理", "维护酒水、小食和上下架状态"],
  inventory: ["库存管理", "查看库存预警并进行补货调整"],
  activities: ["活动管理", "发布演出、套餐和报名活动"],
  coupons: ["优惠券", "创建、发放和停用优惠券"],
  members: ["会员管理", "查看会员积分、消费和最近到店"],
  reserv: ["预定管理", "桌台时段配置和预定签到管理"],
  settings: ["系统设置", "门店信息、营业开关和账号权限"]
};

const statusText = {
  pending: "待处理", accepted: "已接单", making: "制作中", completed: "已完成", cancelled: "已取消",
  paid: "已支付", unpaid: "未支付",
  confirmed: "已确认", checked: "已到店",
  active: "启用", offline: "已下架", low: "库存低", readonly: "只读"
};

/* ====== 权限控制 ====== */

function canWrite() {
  if (state.readonly) return false;
  if (!isLoggedIn()) return true; // demo mode
  // 检查权限列表
  const perms = state.permissions || [];
  return perms.length > 0 && !perms.every(p => p.endsWith(":view"));
}

function money(value) {
  const num = Number(value);
  return isNaN(num) ? "¥0.00" : "¥" + num.toFixed(2);
}

function statusBadge(status, label) {
  return '<span class="badge badge-' + status + '">' + (label || statusText[status] || status) + '</span>';
}

function actionButton(label, action, id, primary) {
  const unavailable = ["refund-order", "toggle-activity", "toggle-coupon", "edit-points", "edit-account"].includes(action);
  const disabled = canWrite() && !unavailable ? "" : 'disabled title="当前不可用"';
  const cls = primary ? "primary" : "";
  return '<button class="' + cls + '" data-action="' + action + '" data-id="' + id + '" ' + disabled + '>' + label + '</button>';
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function guardWrite(message) {
  if (!isLoggedIn()) { showToast("请先登录商家账号"); return false; }
  if (!canWrite()) {
    showToast(message || "股东账号为只读权限，不能修改业务数据");
    return false;
  }
  return true;
}

/* ====== 渲染 ====== */

function renderStats() {
  let revenue, pendingOrders, tonightReservations, lowStock;

  if (state.dashboard) {
    revenue = state.dashboard.todayRevenue || 0;
    pendingOrders = state.dashboard.pendingOrderCount || 0;
    tonightReservations = state.reservations.length;
    lowStock = state.dashboard.lowStockCount || 0;
  } else {
    revenue = state.orders.reduce((sum, o) => sum + (o.amount || 0), 0);
    pendingOrders = state.orders.filter(o => o.status === "pending").length;
    tonightReservations = state.reservations.length;
    lowStock = state.products.filter(p => p.stock <= 15).length;
  }

  const stats = [
    { label: "今日营业额", value: money(revenue), trend: "已支付订单统计" },
    { label: "待接订单", value: pendingOrders, trend: "需要及时处理" },
    { label: "今晚预约", value: tonightReservations, trend: "以门店预约记录为准" },
    { label: "库存预警", value: lowStock, trend: "低库存商品" }
  ];

  document.getElementById("statsGrid").innerHTML = stats.map(item =>
    '<article class="stat-card"><div class="stat-label">' + item.label + '</div><div class="stat-value">' + item.value + '</div><div class="stat-trend">' + item.trend + '</div></article>'
  ).join("");
}

function renderDashboard() {
  document.getElementById("dashboardOrders").innerHTML = state.orders.slice(0, 4).map(o =>
    '<tr><td>' + (o.orderNo || o.id) + '</td><td>' + o.customer + '</td><td>' + money(o.amount) + '</td><td>' + statusBadge(o.status) + '</td><td><div class="row-actions">' + actionButton(o.status === "pending" ? "接单" : "推进", "advance-order", o.id, true) + '</div></td></tr>'
  ).join("");

  document.getElementById("dashboardReservations").innerHTML = state.reservations.map(r =>
    '<tr><td>' + r.time + '</td><td>' + r.customer + '</td><td>' + r.partySize + '</td><td>' + r.seatType + '</td><td>' + statusBadge(r.status) + '</td></tr>'
  ).join("");

  const warnings = state.products.filter(p => p.stock <= 15);
  document.getElementById("stockWarnings").innerHTML = warnings.map(p =>
    '<div class="warning-item"><div class="warning-title">' + p.name + '</div><div class="warning-meta">当前库存 ' + p.stock + '，请及时补货</div></div>'
  ).join("") || '<div class="warning-item"><div class="warning-title">暂无库存预警</div><div class="warning-meta">库存状态正常</div></div>';
}

function filteredOrders() {
  return state.orders.filter(o => {
    const byStatus = state.orderFilter === "all" || o.status === state.orderFilter;
    const kw = state.orderSearch.trim();
    const byKeyword = !kw || (o.id + o.customer + o.items).includes(kw);
    return byStatus && byKeyword;
  });
}

function renderOrders() {
  document.getElementById("ordersTable").innerHTML = filteredOrders().map(o =>
    '<tr><td>' + (o.orderNo || o.id) + '</td><td>' + o.customer + '<br><span class="muted">' + (o.phone || "") + '</span></td><td>' + o.items + '</td><td>' + money(o.amount) + '</td><td>' + o.time + '</td><td>' + statusBadge(o.status) + '</td><td><div class="row-actions">' + actionButton(o.status === "completed" || o.status === "cancelled" ? "查看" : "推进", "advance-order", o.id, true) + actionButton("退款", "refund-order", o.id) + '</div></td></tr>'
  ).join("");
}

function fullImageUrl(imageUrl) {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://") || imageUrl.startsWith("data:")) {
    return imageUrl;
  }
  if (/^\/?assets\//.test(imageUrl)) return "/" + imageUrl.replace(/^\//, "");
  return API_BASE + (imageUrl.startsWith("/") ? imageUrl : "/" + imageUrl);
}

function productImage(imageUrl, name) {
  var url = fullImageUrl(imageUrl);
  if (url) {
    return '<img src="' + url + '" alt="' + name + '" class="product-thumb" onerror="this.style.display=\'none\'" />';
  }
  var initial = (name || "酒").charAt(0);
  return '<span class="product-initial">' + initial + '</span>';
}

function renderProducts() {
  document.getElementById("productCount").textContent = state.products.length + " 个商品";
  document.getElementById("productsTable").innerHTML = state.products.map(function(p) {
    var meta = [p.category, p.alcohol, p.tags].filter(Boolean).join(" · ");
    return '<tr>' +
      '<td><div class="product-cell">' + productImage(p.image, p.name) + '<div><strong>' + p.name + '</strong><br><span class="muted">' + (meta || p.description || "") + '</span></div></div></td>' +
      '<td>' + (p.category || "") + '</td>' +
      '<td>' + money(p.price) + '</td>' +
      '<td>' + p.stock + '</td>' +
      '<td>' + statusBadge(p.status) + '</td>' +
      '<td><div class="row-actions">' + actionButton(p.status === "active" ? "下架" : "上架", "toggle-product", p.id) + actionButton("补货", "restock-product", p.id, true) + '</div></td>' +
    '</tr>';
  }).join("");
}

function renderInventory() {
  document.getElementById("inventoryTable").innerHTML = state.products.map(p => {
    const low = p.stock <= 15;
    return '<tr><td>' + p.name + '</td><td>' + (p.category || "") + '</td><td>' + p.stock + '</td><td>15</td><td>' + statusBadge(low ? "low" : "active", low ? "库存低" : "正常") + '</td><td><div class="row-actions">' + actionButton("入库 +10", "restock-product", p.id, true) + '</div></td></tr>';
  }).join("");
}

function renderActivities() {
  document.getElementById("activitiesTable").innerHTML = (state.activities || []).map(a =>
    '<tr><td>' + a.title + '</td><td>' + a.time + '</td><td>' + money(a.price) + '</td><td>' + a.sold + '/' + a.quota + '</td><td>' + statusBadge(a.status) + '</td><td><div class="row-actions">' + actionButton(a.status === "active" ? "停用" : "启用", "toggle-activity", a.id) + '</div></td></tr>'
  ).join("");
}

function renderCoupons() {
  document.getElementById("couponsTable").innerHTML = (state.coupons || []).map(c =>
    '<tr><td>' + c.name + '</td><td>' + money(c.amount) + '</td><td>满 ' + c.threshold + '</td><td>' + c.used + '/' + c.quantity + '</td><td>' + statusBadge(c.status) + '</td><td><div class="row-actions">' + actionButton(c.status === "active" ? "停用" : "启用", "toggle-coupon", c.id) + '</div></td></tr>'
  ).join("");
}

function renderMembers() {
  const kw = state.memberSearch.trim();
  const members = state.members.filter(m => !kw || (m.name + m.phone).includes(kw));
  document.getElementById("membersTable").innerHTML = members.map(m =>
    '<tr><td>' + m.name + '</td><td>' + (m.phone || "") + '</td><td>' + (m.level || "") + '</td><td>' + m.points + '</td><td>' + money(m.spend) + '</td><td>' + (m.lastVisit || "") + '</td><td><div class="row-actions">' + actionButton("调整积分", "edit-points", m.id, true) + '</div></td></tr>'
  ).join("");
}

function renderAccounts() {
  document.getElementById("accountsTable").innerHTML = state.accounts.map(a =>
    '<tr><td>' + a.name + '</td><td>' + a.role + '</td><td>' + a.scope + '</td><td>' + a.write + '</td><td>' + a.status + '</td><td><div class="row-actions">' + actionButton(a.role === "股东只读" ? "查看" : "编辑", "edit-account", a.id) + '</div></td></tr>'
  ).join("");
}

function renderRolePermission() {
  const readonly = !canWrite();
  document.body.classList.toggle("readonly", readonly);

  document.querySelectorAll("form input, form select, form textarea, form button, .switch-row input").forEach(el => {
    if (!el.closest("#loginOverlay")) el.disabled = readonly;
  });

  document.querySelectorAll("[data-action='add-shareholder'], [data-action='mock-reservation']").forEach(el => {
    el.disabled = readonly;
  });

  document.querySelectorAll(".readonly-banner").forEach(el => el.remove());
  if (readonly && isLoggedIn()) {
    const content = document.querySelector(".content");
    const banner = document.createElement("div");
    banner.className = "readonly-banner";
    banner.textContent = "当前为股东只读权限：可以查看经营数据、订单、预约、库存和会员数据，不能修改或删除。";
    content.prepend(banner);
  }
}

function fillEmptyTables() {
  document.querySelectorAll("tbody").forEach(body => {
    if (body.children.length) return;
    const row = body.insertRow();
    const cell = row.insertCell();
    cell.colSpan = body.closest("table").querySelectorAll("thead th").length || 1;
    cell.className = "table-empty";
    cell.textContent = "暂无记录";
  });
}

function renderAll() {
  renderStats();
  renderDashboard();
  renderOrders();

  renderProducts();
  renderInventory();
  renderActivities();
  renderCoupons();
  renderMembers();
  renderAccounts();
  renderRolePermission();
  ["activityForm", "couponForm", "settingsForm"].forEach(id => { document.getElementById(id).querySelectorAll("input,select,textarea,button").forEach(el => { el.disabled = true; }); });
  document.querySelectorAll('[data-action="export-members"]').forEach(el => { el.disabled = true; });
  fillEmptyTables();
}

function switchView(view) {
  if (view === "reservations") view = "reserv";
  document.querySelectorAll(".view").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
  document.getElementById(view + "View").classList.add("active");
  document.querySelectorAll('[data-view="' + view + '"]').forEach(el => {
    if (el.classList.contains("nav-item")) el.classList.add("active");
  });
  document.getElementById("pageTitle").textContent = titles[view][0];
  document.getElementById("pageSubtitle").textContent = titles[view][1];
  if (view === "reserv") renderReservationView();
  window.scrollTo({top:0,behavior:"auto"});
}

/* ====== 操作处理 ====== */

async function advanceOrder(id) {
  if (!guardWrite()) return;
  const order = state.orders.find(o => o.id === id);
  if (!order || order.status === "completed" || order.status === "cancelled") {
    showToast("该订单已终结，不能继续推进");
    return;
  }
  const next = { pending: "accepted", accepted: "making", making: "completed", paid: "accepted" };
  const nextStatus = next[order.status];
  if (!nextStatus) { showToast("无法推进此订单状态"); return; }

  if (isLoggedIn()) {
    try {
      await apiPut("/admin/orders/" + id + "/status", { status: nextStatus });
      showToast("订单已更新");
    } catch (e) {
      showToast("操作失败: " + e.message);
      return;
    }
  } else {
    order.status = nextStatus;
    showToast("订单 " + id + " 已更新为" + (statusText[nextStatus] || nextStatus));
  }
  await loadBackendData();

  renderAll();
}

const productWrites = new Set();
async function updateProductConfirmed(id, change, message) {
  if (!guardWrite() || productWrites.has(String(id))) return;
  productWrites.add(String(id));
  try {
    const list = await apiGet("/admin/catalog/products");
    const current = list.find(p => String(p.id) === String(id));
    if (!current) throw new Error("商品不存在，请刷新");
    const updated = await apiPut("/admin/catalog/products/" + id, Object.assign({}, current, change(current)));
    if (!updated || updated.id == null) throw new Error("未收到保存确认，请刷新查询");
    const index = state.products.findIndex(p => String(p.id) === String(id));
    if (index >= 0) state.products[index] = normalizeBackendProduct(updated);
    renderAll();
    showToast(message);
  } catch (e) { showToast("操作未确认：" + e.message); }
  finally { productWrites.delete(String(id)); }
}
function toggleStatus(collection, id) {
  if (collection !== state.products) { showToast("此功能尚未开放，未修改数据"); return; }
  return updateProductConfirmed(id, p => ({ enabled: !p.enabled }), "商品状态已保存");
}
function restockProduct(id) {
  return updateProductConfirmed(id, p => ({ stock: p.stock + 10 }), "库存已增加 10 件");
}

/* ====== 预定管理 ====== */

async function renderReservationView() {
  // load tables with sessions
  try {
    var tables = await apiGet("/app/tables");
    var html = '<option value="">选择桌台...</option>';
    tables.forEach(function(t) {
      html += '<option value="' + t.tableNo + '">' + t.name + ' (' + (t.tableType === 'poker' ? '竞技桌' : '散台') + ')</option>';
    });
    document.getElementById("reservTableSelect").innerHTML = html;
  } catch(e) {}
}

async function loadReservSessions() {
  var tableNo = document.getElementById("reservTableSelect").value;
  if (!tableNo) { showToast("请先选择桌台"); return; }
  try {
    var sessions = await apiGet("/admin/tables/" + tableNo + "/sessions");
    var html = "";
    sessions.forEach(function(s, i) {
      html += '<div class="session-row" style="padding:10px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center">'
        + '<span>' + s.startTime + '-' + s.endTime + ' | ' + money(s.price) + ' | ' + s.availableSeats + '座 | ' + s.status + '</span>'
        + '<span><button class="btn btn-sm" onclick="loadSessionReservations(' + s.id + ')" style="font-size:11px">查预定</button></span>'
        + '</div>';
    });
    document.getElementById("reservSessionsList").innerHTML = html || '<span class="muted">暂无时段，请先创建</span>';
  } catch(e) { showToast("加载失败: " + e.message); }
}

async function createReservSession() {
  var tableNo = document.getElementById("reservTableSelect").value;
  var sname = document.getElementById("sessionName").value;
  var stime = document.getElementById("sessionStart").value;
  var etime = document.getElementById("sessionEnd").value;
  var price = parseFloat(document.getElementById("sessionPrice").value) || 0;
  var seats = parseInt(document.getElementById("sessionSeats").value) || 6;
  if (!tableNo || !stime || !etime) { showToast("请填写完整"); return; }
  try {
    await apiPost("/admin/tables/" + tableNo + "/sessions", {
      sessionName: sname, startTime: stime, endTime: etime, price: price, availableSeats: seats
    });
    showToast("时段已创建");
    loadReservSessions();
  } catch(e) { showToast("创建失败: " + e.message); }
}

async function loadSessionReservations(sessionId) {
  try {
    var list = await apiGet("/admin/tables/sessions/" + sessionId + "/reservations");
    var html = "";
    list.forEach(function(r) {
      var actions = r.status === 'paid'
        ? '<button class="btn btn-sm primary" onclick="checkInReservation(' + r.id + ')" style="font-size:11px;margin-right:4px">签到</button>'
        : (r.status === 'checked'
          ? '<button class="btn btn-sm" onclick="extendReservation(' + r.id + ')" style="font-size:11px;margin-right:4px">续30分</button>'
            + '<button class="btn btn-sm primary" onclick="clearReservation(' + r.id + ')" style="font-size:11px">清台</button>'
          : '<span class="muted">' + r.status + '</span>');
      html += '<tr><td>#' + r.id + '</td><td>' + r.nickname + '</td><td>' + r.phone + '</td>'
        + '<td>' + (r.seatLabel || '-') + '</td><td>' + r.status + '</td><td>' + formatTime(r.createdAt) + '</td>'
        + '<td>' + actions + '</td></tr>';
    });
    document.getElementById("reservDetailTable").innerHTML = html || '<tr><td colspan="7" class="muted">暂无预定</td></tr>';
    document.getElementById("reservDetailTitle").textContent = "时段 #" + sessionId + " 预定列表";
  } catch(e) { showToast("加载失败: " + e.message); }
}

async function checkInReservation(id) {
  if (!guardWrite()) return;
  try { await apiPost("/admin/tables/reservations/" + id + "/check-in", {}); showToast("已签到"); }
  catch(e) { showToast("签到失败: " + e.message); }
}

async function extendReservation(id) {
  if (!guardWrite()) return;
  try { await apiPost("/admin/tables/reservations/" + id + "/extend?addMinutes=30", {}); showToast("已续30分钟"); }
  catch(e) { showToast("续时失败: " + e.message); }
}

async function clearReservation(id) {
  if (!guardWrite()) return;
  try { await apiPost("/admin/tables/reservations/" + id + "/clear", {}); showToast("已清台"); }
  catch(e) { showToast("清台失败: " + e.message); }
}

// Expose to window for onclick handlers
window.loadReservSessions = loadReservSessions;
window.createReservSession = createReservSession;
window.loadSessionReservations = loadSessionReservations;
window.checkInReservation = checkInReservation;
window.extendReservation = extendReservation;
window.clearReservation = clearReservation;

/* ====== 事件绑定 ====== */

function bindEvents() {
  // 登录表单
  document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = form.get("username");
    const password = form.get("password");
    document.getElementById("loginError").textContent = "";
    const submit = event.currentTarget.querySelector("button[type=submit]");
    if (submit.disabled) return;
    submit.disabled = true; submit.classList.add("is-loading");
    try {
      await doLogin(username, password);
    } catch (e) {
      document.getElementById("loginError").textContent = e.message || "登录失败";
    } finally { submit.disabled = false; submit.classList.remove("is-loading"); }
  });

  // 全局点击
  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-view], [data-action]");
    if (!target) return;

    if (target.dataset.view) {
      switchView(target.dataset.view);
      return;
    }

    const { action, id } = target.dataset;
    if (action === "refresh") {
      if (target.disabled) return;
      target.disabled = true;
      target.classList.add("is-loading");
      target.setAttribute("aria-busy", "true");
      loadBackendData().then((ok) => {
        renderAll();
        showToast(ok ? "数据已刷新" : "部分数据暂时无法读取，请稍后重试");
      }).finally(() => {
        target.disabled = false;
        target.classList.remove("is-loading");
        target.removeAttribute("aria-busy");
      });
    }
    if (action === "advance-order") advanceOrder(id);
    if (action === "refund-order") guardWrite("股东账号不能发起退款") && showToast("退款功能尚未接通，未发起退款");

    if (action === "toggle-product") toggleStatus(state.products, id);
    if (action === "restock-product") restockProduct(id);
    if (action === "toggle-activity") toggleStatus(state.activities || [], id);
    if (action === "toggle-coupon") toggleStatus(state.coupons || [], id);
    if (action === "edit-points") guardWrite("股东账号不能调整会员积分") && showToast("积分调整功能待接后端");
    if (action === "export-members") showToast("导出功能尚未开放，未创建导出任务");
    if (action === "mock-reservation") switchView("reserv");
    if (action === "add-shareholder") guardWrite("股东账号不能新增账号") && showToast("正式版会打开账号创建弹窗");
    if (action === "edit-account") guardWrite("股东账号不能编辑账号权限") && showToast("正式版会打开账号权限编辑");
  });

  // 角色选择器（演示模式）
  document.getElementById("roleSelect").addEventListener("change", (event) => {
    if (isLoggedIn()) return; // 正式登录后角色不可切换
    state.role = event.target.value;
    state.readonly = state.role === "shareholder";
    renderAll();
    showToast(state.role === "shareholder" ? "已切换为股东只读权限" : "已切换角色权限");
  });

  // 订单筛选
  document.getElementById("orderFilters").addEventListener("click", (event) => {
    const button = event.target.closest(".segment");
    if (!button) return;
    state.orderFilter = button.dataset.filter;
    document.querySelectorAll("#orderFilters .segment").forEach(el => el.classList.remove("active"));
    button.classList.add("active");
    renderOrders();
  });

  document.getElementById("orderSearch").addEventListener("input", (event) => {
    state.orderSearch = event.target.value;
    renderOrders();
  });

  document.getElementById("memberSearch").addEventListener("input", (event) => {
    state.memberSearch = event.target.value;
    renderMembers();
  });

  // 新增商品
  document.getElementById("productForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!guardWrite()) return;
    var form = event.currentTarget;
    var formData = new FormData(form);
    var categoryKey = formData.get("category");
    var name = formData.get("name");
    var price = parseFloat(formData.get("price")) || 0;
    var stock = parseInt(formData.get("stock")) || 0;
    var description = formData.get("description") || "";
    var alcohol = formData.get("alcohol") || "";
    var tagsStr = formData.get("tags") || "";
    var imageFile = formData.get("imageFile"); // File 对象或空

    if (isLoggedIn()) {
      try {
        // 有图片先上传
        var imageUrl = "";
        if (imageFile && imageFile.size > 0) {
          imageUrl = await uploadImage(imageFile);
        }

        var payload = {
          category: categoryKey, name: name, price: price, stock: stock,
          description: description, image: imageUrl, alcohol: alcohol,
          tags: tagsStr ? tagsStr.split(/[,，\s]+/).filter(Boolean) : [],
          enabled: true
        };
        var newProduct = await apiPost("/admin/catalog/products", payload);

        if (!newProduct || newProduct.id == null) throw new Error("未收到商品保存确认，请刷新查询");
        state.products.unshift(normalizeBackendProduct(newProduct));
        form.reset();
        showToast("商品已保存");
      } catch (e) {
        showToast("保存失败: " + e.message);
      }
      refreshProducts().catch(function(){});
    } else {
      state.products.unshift({
        id: Date.now(), name: name, category: categoryKey, categoryKey, price: price, stock: stock,
        status: "active", description: description, image: "", alcohol: alcohol
      });
      showToast("商品已保存（演示模式）");
    }
    renderAll();
  });

  ["activityForm", "couponForm", "settingsForm"].forEach(id => {
    const form = document.getElementById(id);
    form.addEventListener("submit", e => { e.preventDefault(); showToast("此功能尚未接通，未保存或发布数据"); });
    const note = document.createElement("p"); note.className = "feature-unavailable";
    note.textContent = "功能尚未开放，当前不能保存或发布。"; form.before(note);
    form.querySelectorAll("input,select,textarea,button").forEach(el => { el.disabled = true; });
  });
}

/* ====== 初始化 ====== */

async function init() {
  bindEvents();

  // 尝试使用已保存的 token 自动登录
  if (isLoggedIn()) {
    document.getElementById("loginOverlay").style.display = "none";
    document.getElementById("adminShell").style.display = "flex";
    document.getElementById("loggedInUser").textContent = adminInfo.displayName + " (" + adminInfo.role + ")";
    state.role = mapRole(adminInfo.role);
    state.readonly = adminInfo.readonly;
    state.permissions = adminInfo.permissions || [];
    updateRoleUI();

    const ok = await loadBackendData();
    if (!ok) showToast("数据加载失败，请点击刷新重试");
  } else {
    // 未登录：显示登录界面
    document.getElementById("loginOverlay").style.display = "flex";
    document.getElementById("adminShell").style.display = "none";
    // 预填充演示数据用于跳过登录场景
    // Live workspace starts empty until authenticated data arrives.
  }

  renderAll();
}

init();
