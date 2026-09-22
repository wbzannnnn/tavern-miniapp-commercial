import {
  apiState,
  health,
  getCategories,
  getProducts,
  createOrder,
  listOrders,
  listTables,
  listSessions,
  createReservation,
  myReservations,
  getProfile,
  saveProfile,
} from "./api.js";

const state = {
  view: "home",
  filter: "all",
  categories: [],
  products: [],
  cart: /** @type {Record<string, {product: any, qty: number}>} */ ({}),
  activeId: null,
  tables: [],
  sessions: [],
  selectedTable: "A01",
  selectedSession: null,
};

const $ = (sel) => document.querySelector(sel);

function bindRipple(root = document) {
  root.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn, .filter, .nav-cart, .icon-btn, .qty button, .chip, .session-item, .tab");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = `${size}px`;
    span.style.left = `${e.clientX - rect.left - size / 2}px`;
    span.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.style.overflow = "hidden";
    btn.appendChild(span);
    setTimeout(() => span.remove(), 560);
  });
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2000);
}

function money(n) {
  return `¥${Number(n) || 0}`;
}

function setApiBadge() {
  const online = apiState.online;
  const text = online ? "已连接后端" : "本地演示数据";
  $("#apiBadge").textContent = text;
  $("#footerApi").textContent = online
    ? `API · ${apiState.lastSync ? new Date(apiState.lastSync).toLocaleTimeString() : ""}`
    : "API 离线 · 使用本地数据";
  $("#apiBadge").style.color = online ? "var(--gold)" : "var(--muted)";
}

function cartCount() {
  return Object.values(state.cart).reduce((a, b) => a + b.qty, 0);
}

function cartTotal() {
  return Object.values(state.cart).reduce((s, b) => s + b.product.price * b.qty, 0);
}

function syncCartUI() {
  const count = cartCount();
  const total = cartTotal();
  $("#navCount").textContent = String(count);
  $("#barCount").textContent = String(count);
  $("#barTotal").textContent = money(total);
  $("#drawerTotal").textContent = money(total);
  $("#cartBar").classList.toggle("show", count > 0);

  const badge = $("#navCount");
  badge.classList.remove("bump");
  void badge.offsetWidth;
  if (count > 0) badge.classList.add("bump");

  renderCartList();
}

function renderCartList() {
  const box = $("#cartList");
  const entries = Object.entries(state.cart);
  if (!entries.length) {
    box.innerHTML = `<div class="cart-empty">选酒单是空的<br />去菜单挑一杯吧</div>`;
    return;
  }
  box.innerHTML = entries
    .map(([id, { product: c, qty }]) => {
      const img = c.image
        ? `<img src="${c.image}" alt="${c.name}" />`
        : `<div class="ph">${c.name.slice(0, 1)}</div>`;
      return `
        <div class="cart-item" data-id="${id}">
          <div class="cart-item-img">${img}</div>
          <div>
            <div class="cart-item-name">${c.name}</div>
            <div class="cart-item-en">${c.en || c.categoryName || ""}</div>
            <div class="cart-item-price">${money(c.price)}</div>
          </div>
          <div class="qty">
            <button type="button" data-act="dec" aria-label="减少">−</button>
            <span>${qty}</span>
            <button type="button" data-act="inc" aria-label="增加">+</button>
          </div>
        </div>`;
    })
    .join("");
}

function addToCart(product, btn) {
  if (!product) return;
  const key = String(product.id);
  if (!state.cart[key]) state.cart[key] = { product, qty: 0 };
  state.cart[key].qty += 1;
  syncCartUI();
  toast(`已加入 · ${product.name}`);
  if (btn && btn.classList.contains("btn")) {
    const old = btn.textContent;
    btn.textContent = "已加入";
    btn.classList.add("added");
    setTimeout(() => {
      btn.textContent = old;
      btn.classList.remove("added");
    }, 900);
  }
}

function changeQty(id, delta) {
  const item = state.cart[id];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) delete state.cart[id];
  syncCartUI();
}

function productCard(p, index = 0) {
  const img = p.image
    ? `<img src="${p.image}" alt="${p.name}" loading="lazy" />`
    : `<div class="ph ph-lg">${p.name.slice(0, 1)}</div>`;
  const tag = (p.tags && p.tags[0]) || p.categoryName || "";
  return `
    <article class="card" data-id="${p.id}" style="animation-delay:${index * 50}ms">
      <div class="card-media">${img}</div>
      <div class="card-body">
        <div class="card-en">${p.en || p.categoryName || ""}</div>
        <h3 class="card-name">${p.name}</h3>
        <p class="card-tag">${tag}${p.alcohol ? " · " + p.alcohol : ""}</p>
        <div class="card-foot">
          <div class="card-price">${money(p.price)}</div>
          <button class="btn btn-gold" type="button" data-add="${p.id}">加入</button>
        </div>
      </div>
    </article>`;
}

function renderFeatured() {
  const list = [...state.products]
    .sort((a, b) => Number(!!b.image) - Number(!!a.image))
    .slice(0, 4);
  $("#featuredGrid").innerHTML = list.map((p, i) => productCard(p, i)).join("");
}

function renderFilters() {
  const cats = [{ key: "all", name: "全部" }, ...state.categories];
  $("#filters").innerHTML = cats
    .map(
      (c) =>
        `<button class="filter ${state.filter === c.key ? "active" : ""}" data-filter="${c.key}" type="button">${c.name}</button>`
    )
    .join("");
}

function renderGrid() {
  const list =
    state.filter === "all"
      ? state.products
      : state.products.filter((p) => p.category === state.filter);
  $("#cocktailGrid").innerHTML = list.map((p, i) => productCard(p, i)).join("");
  $("#menuMeta").textContent = `${list.length} 款 · ${apiState.online ? "实时同步" : "本地演示"}`;
}

function openModal(id) {
  const c = state.products.find((x) => String(x.id) === String(id));
  if (!c) return;
  state.activeId = String(c.id);
  const imgEl = $("#modalImg");
  if (c.image) {
    imgEl.src = c.image;
    imgEl.alt = c.name;
    imgEl.style.display = "";
  } else {
    imgEl.removeAttribute("src");
    imgEl.alt = c.name;
    imgEl.style.display = "none";
    imgEl.parentElement.innerHTML = `<div class="ph ph-xl">${c.name.slice(0, 1)}</div><img id="modalImg" alt="${c.name}" style="display:none" />`;
  }
  $("#modalEn").textContent = (c.en || c.categoryName || "").toUpperCase();
  $("#modalName").textContent = c.name;
  $("#modalDesc").textContent = c.description || "经典配方，吧台现调。";
  $("#modalPrice").textContent = money(c.price);
  $("#modalMeta").innerHTML = `
    <li><span>品类</span><span>${c.categoryName || c.category}</span></li>
    <li><span>酒精度</span><span>${c.alcohol || "—"}</span></li>
    <li><span>标签</span><span>${(c.tags || []).join(" · ") || "—"}</span></li>
    <li><span>库存</span><span>${c.stock ?? "充足"}</span></li>`;
  $("#modalMask").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("#modalMask").classList.remove("open");
  state.activeId = null;
  if (!$("#drawer").classList.contains("open")) document.body.style.overflow = "";
}

function openDrawer() {
  const profile = getProfile();
  const form = $("#checkoutForm");
  if (profile?.nickname) form.contactName.value = profile.nickname;
  if (profile?.phone) form.phone.value = profile.phone;
  $("#drawer").classList.add("open");
  $("#drawerMask").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  $("#drawer").classList.remove("open");
  $("#drawerMask").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  if (!$("#modalMask").classList.contains("open")) document.body.style.overflow = "";
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === view);
  });
  document.querySelectorAll(".tab, .nav-links a").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === view);
  });
  if (view === "orders") loadOrders();
  if (view === "reserve") loadReserve();
  if (view === "profile") loadProfileView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function routeFromHash() {
  const hash = (location.hash || "#home").replace("#", "") || "home";
  const allowed = ["home", "menu", "reserve", "orders", "profile"];
  switchView(allowed.includes(hash) ? hash : "home");
}

async function loadCatalog() {
  const [categories, products] = await Promise.all([getCategories(), getProducts("all")]);
  state.categories = categories;
  state.products = products;
  renderFilters();
  renderFeatured();
  renderGrid();
  setApiBadge();
}

async function loadReserve() {
  const profile = getProfile();
  state.tables = await listTables();
  if (!state.tables.find((t) => t.tableNo === state.selectedTable)) {
    state.selectedTable = state.tables[0]?.tableNo || "A01";
  }
  $("#tableChips").innerHTML = state.tables
    .map(
      (t) =>
        `<button type="button" class="chip ${t.tableNo === state.selectedTable ? "active" : ""}" data-table="${t.tableNo}">${t.name}<small>${t.area || ""} · ${t.seats} 座</small></button>`
    )
    .join("");
  state.sessions = await listSessions(state.selectedTable);
  if (!state.sessions.find((s) => String(s.id) === String(state.selectedSession?.id))) {
    state.selectedSession = state.sessions[0] || null;
  }
  $("#sessionList").innerHTML = state.sessions.length
    ? state.sessions
        .map(
          (s) => `
      <button type="button" class="session-item ${String(s.id) === String(state.selectedSession?.id) ? "active" : ""}" data-session="${s.id}">
        <div>
          <div class="session-name">${s.sessionName}</div>
          <div class="session-time">${s.startTime} — ${s.endTime} · 余 ${s.availableSeats} 座</div>
        </div>
        <div class="session-price">${money(s.price)}</div>
      </button>`
        )
        .join("")
    : `<div class="cart-empty">暂无可用时段</div>`;

  const form = $("#reserveForm");
  if (profile?.nickname && !form.nickname.value) form.nickname.value = profile.nickname;
  if (profile?.phone && !form.phone.value) form.phone.value = profile.phone;
  updateReserveSummary();
  setApiBadge();
}

function updateReserveSummary() {
  const s = state.selectedSession;
  if (!s) {
    $("#reserveSummary").textContent = "请选择时段";
    return;
  }
  const table = state.tables.find((t) => t.tableNo === state.selectedTable);
  $("#reserveSummary").textContent = `${table?.name || state.selectedTable} · ${s.sessionName} · ${s.startTime}-${s.endTime} · ${money(s.price)}`;
}

async function loadOrders() {
  const orders = await listOrders();
  const box = $("#orderList");
  if (!orders.length) {
    box.innerHTML = `<div class="cart-empty">暂无订单<br />去酒单点一杯吧</div>`;
  } else {
    box.innerHTML = orders
      .map((o) => {
        const items = (o.items || [])
          .map((i) => `${i.name}×${i.quantity}`)
          .join("、");
        return `
        <article class="order-card">
          <div class="order-top">
            <div>
              <div class="order-no">${o.orderNo}</div>
              <div class="order-time">${formatTime(o.createdAt)}</div>
            </div>
            <div class="status-tag">${o.statusText || o.status}</div>
          </div>
          <div class="order-items">${items || "—"}</div>
          <div class="order-foot">
            <span>${o.tableNo ? "桌台 " + o.tableNo : "到店自取"}${o.contactName ? " · " + o.contactName : ""}</span>
            <strong>${money(o.payPrice || o.totalPrice)}</strong>
          </div>
        </article>`;
      })
      .join("");
  }
  setApiBadge();
}

async function loadProfileView() {
  const profile = getProfile() || {};
  const form = $("#profileForm");
  form.nickname.value = profile.nickname || "";
  form.phone.value = profile.phone || "";
  const list = await myReservations();
  const box = $("#myReservations");
  if (!list.length) {
    box.innerHTML = `<div class="cart-empty">暂无预约</div>`;
  } else {
    box.innerHTML = list
      .map(
        (r) => `
      <article class="order-card">
        <div class="order-top">
          <div>
            <div class="order-no">${r.seatLabel || r.seatNo + " 号座"}</div>
            <div class="order-time">${formatTime(r.createdAt)}</div>
          </div>
          <div class="status-tag">${r.status || "pending"}</div>
        </div>
        <div class="order-items">${r.nickname || ""} · ${r.phone || ""}</div>
        <div class="order-foot">
          <span>场次 #${r.sessionId}</span>
          <strong>${money(r.ticketPrice)}</strong>
        </div>
      </article>`
      )
      .join("");
  }
  setApiBadge();
}

function formatTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("zh-CN", { hour12: false });
  } catch {
    return String(iso);
  }
}

function initAgeGate() {
  const gate = $("#ageGate");
  if (sessionStorage.getItem("ageOk") === "1") {
    gate.classList.add("hidden");
    return;
  }
  $("#ageConfirm").addEventListener("click", () => {
    sessionStorage.setItem("ageOk", "1");
    gate.classList.add("hidden");
    toast("欢迎光临 · 暮色酒馆");
  });
  $("#ageLeave").addEventListener("click", () => toast("未成年人禁止饮酒"));
}

function init() {
  bindRipple();
  initAgeGate();
  loadCatalog();
  syncCartUI();
  routeFromHash();
  window.addEventListener("hashchange", routeFromHash);

  $("#topNav").addEventListener("click", (e) => {
    const a = e.target.closest("[data-view]");
    if (a) switchView(a.dataset.view);
  });
  $("#tabbar").addEventListener("click", (e) => {
    const a = e.target.closest("[data-view]");
    if (!a) return;
    e.preventDefault();
    location.hash = a.dataset.view;
    switchView(a.dataset.view);
  });

  $("#filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    state.filter = btn.dataset.filter;
    renderFilters();
    renderGrid();
  });

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      e.stopPropagation();
      const p = state.products.find((x) => String(x.id) === add.dataset.add);
      addToCart(p, add);
      return;
    }
    const card = e.target.closest(".card[data-id]");
    if (card) openModal(card.dataset.id);
  });

  $("#modalAdd").addEventListener("click", (e) => {
    const p = state.products.find((x) => String(x.id) === state.activeId);
    addToCart(p, e.currentTarget);
  });
  $("#closeModal").addEventListener("click", closeModal);
  $("#modalMask").addEventListener("click", (e) => {
    if (e.target === $("#modalMask")) closeModal();
  });

  $("#openCart").addEventListener("click", openDrawer);
  $("#openCartBar").addEventListener("click", openDrawer);
  $("#closeCart").addEventListener("click", closeDrawer);
  $("#drawerMask").addEventListener("click", closeDrawer);

  $("#cartList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.closest(".cart-item")?.dataset.id;
    if (id) changeQty(id, btn.dataset.act === "inc" ? 1 : -1);
  });

  $("#checkoutForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!cartCount()) {
      toast("请先选酒");
      return;
    }
    const fd = new FormData(e.target);
    const items = Object.values(state.cart).map(({ product, qty }) => ({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
    }));
    const payload = {
      contactName: fd.get("contactName"),
      phone: fd.get("phone"),
      tableNo: fd.get("tableNo") || "",
      remark: fd.get("remark") || "",
      items,
    };
    saveProfile({
      ...(getProfile() || {}),
      nickname: payload.contactName,
      phone: payload.phone,
    });
    const result = await createOrder(payload);
    if (result.ok) {
      state.cart = {};
      syncCartUI();
      closeDrawer();
      toast(result.remote ? `下单成功 · ${result.order.orderNo}` : `已记录 · ${result.order.orderNo}`);
      location.hash = "orders";
    }
  });

  $("#tableChips").addEventListener("click", async (e) => {
    const chip = e.target.closest("[data-table]");
    if (!chip) return;
    state.selectedTable = chip.dataset.table;
    state.selectedSession = null;
    await loadReserve();
  });

  $("#sessionList").addEventListener("click", (e) => {
    const item = e.target.closest("[data-session]");
    if (!item) return;
    state.selectedSession = state.sessions.find((s) => String(s.id) === item.dataset.session) || null;
    $("#sessionList").querySelectorAll(".session-item").forEach((el) => {
      el.classList.toggle("active", el === item);
    });
    updateReserveSummary();
  });

  $("#reserveForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.selectedSession) {
      toast("请选择时段");
      return;
    }
    const fd = new FormData(e.target);
    const payload = {
      sessionId: Number(state.selectedSession.id),
      seatNo: Number(fd.get("seatNo") || 1),
      nickname: fd.get("nickname"),
      phone: fd.get("phone"),
      ticketPrice: state.selectedSession.price,
    };
    saveProfile({ nickname: payload.nickname, phone: payload.phone, ...(getProfile() || {}) });
    const result = await createReservation(payload);
    if (result.ok) {
      toast(result.remote ? "预约成功" : "预约已记录（本地）");
      location.hash = "profile";
    }
  });

  $("#refreshOrders").addEventListener("click", async () => {
    await loadOrders();
    toast("已刷新");
  });

  $("#profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    saveProfile({
      ...(getProfile() || {}),
      nickname: fd.get("nickname"),
      phone: fd.get("phone"),
    });
    toast("已保存");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeDrawer();
    }
  });

  health().then(() => {
    setApiBadge();
    if (apiState.online) loadCatalog();
  });
}

init();
