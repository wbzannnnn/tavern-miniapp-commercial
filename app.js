const COCKTAILS = [
  {
    id: "negroni",
    name: "内格罗尼",
    en: "Negroni",
    category: "classic",
    tag: "苦甜平衡 · 开胃",
    price: 88,
    abv: "24%",
    base: "金酒 / 金巴利 / 甜味美思",
    desc: "1919 年诞生于佛罗伦萨。等比三味，苦甜对峙，橙皮点睛。餐前一杯，唤醒味蕾。",
    img: "assets/cocktails/negroni.jpg",
  },
  {
    id: "old-fashioned",
    name: "古典",
    en: "Old Fashioned",
    category: "classic",
    tag: "威士忌经典 · 醇厚",
    price: 88,
    abv: "32%",
    base: "波本 / 糖 / 苦精",
    desc: "鸡尾酒的原型。方糖化开，苦精入酒，大块透明冰缓释。橙皮油脂香收尾。",
    img: "assets/cocktails/old-fashioned.jpg",
  },
  {
    id: "margarita",
    name: "玛格丽特",
    en: "Margarita",
    category: "fresh",
    tag: "酸爽盐边 · 清冽",
    price: 78,
    abv: "18%",
    base: "龙舌兰 / 橙酒 / 青柠",
    desc: "盐边托住酸度，龙舌兰的草本与青柠的锋利对撞。夏日与夜色皆宜。",
    img: "assets/cocktails/margarita.jpg",
  },
  {
    id: "espresso-martini",
    name: "浓缩咖啡马天尼",
    en: "Espresso Martini",
    category: "coffee",
    tag: "咖啡泡沫 · 提神",
    price: 82,
    abv: "16%",
    base: "伏特加 / 咖啡利口酒 / 浓缩",
    desc: "现萃浓缩摇出细密泡沫，三颗咖啡豆压住苦香。续摊前的第一杯，或最后一杯。",
    img: "assets/cocktails/espresso-martini.jpg",
  },
  {
    id: "aperol-spritz",
    name: "阿佩罗橙光",
    en: "Aperol Spritz",
    category: "fresh",
    tag: "气泡橙香 · 轻盈",
    price: 78,
    abv: "8%",
    base: "阿佩罗 / 普罗塞克 / 苏打",
    desc: "威尼斯黄昏的颜色。低度数、高气泡，橙片在杯口慢慢沉底。最易入口的开场。",
    img: "assets/cocktails/aperol-spritz.jpg",
  },
  {
    id: "whiskey-sour",
    name: "威士忌酸",
    en: "Whiskey Sour",
    category: "bold",
    tag: "绵密泡沫 · 酸甜",
    price: 82,
    abv: "20%",
    base: "波本 / 青柠 / 糖 / 蛋白",
    desc: "干摇出丝绒泡沫，酸甜托住波本的焦糖与香草。苦精在泡沫上点出星图。",
    img: "assets/cocktails/whiskey-sour.jpg",
  },
  {
    id: "mojito",
    name: "莫吉托",
    en: "Mojito",
    category: "fresh",
    tag: "薄荷青柠 · 清凉",
    price: 68,
    abv: "10%",
    base: "白朗姆 / 青柠 / 薄荷 / 苏打",
    desc: "薄荷轻捣不碾碎，青柠与糖在杯底化开，碎冰与苏打抬起香气。哈瓦那的风。",
    img: "assets/cocktails/mojito.jpg",
  },
  {
    id: "manhattan",
    name: "曼哈顿",
    en: "Manhattan",
    category: "classic",
    tag: "黑麦辛辣 · 深邃",
    price: 88,
    abv: "28%",
    base: "黑麦威士忌 / 甜味美思 / 苦精",
    desc: "比马天尼更暖，比古典更利落。樱桃沉在杯底，像夜色沉进河里。",
    img: "assets/cocktails/manhattan.jpg",
  },
];

const state = {
  filter: "all",
  cart: /** @type {Record<string, number>} */ ({}),
  activeId: null,
};

const $ = (sel) => document.querySelector(sel);

/* —— 波纹反馈 —— */
function bindRipple(root = document) {
  root.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn, .filter, .nav-cart, .icon-btn, .qty button");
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
  toast._t = setTimeout(() => el.classList.remove("show"), 1800);
}

function cartCount() {
  return Object.values(state.cart).reduce((a, b) => a + b, 0);
}

function cartTotal() {
  return Object.entries(state.cart).reduce((sum, [id, qty]) => {
    const item = COCKTAILS.find((c) => c.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);
}

function syncCartUI() {
  const count = cartCount();
  const total = cartTotal();
  $("#navCount").textContent = String(count);
  $("#barCount").textContent = String(count);
  $("#barTotal").textContent = `¥${total}`;
  $("#drawerTotal").textContent = `¥${total}`;

  const bar = $("#cartBar");
  bar.classList.toggle("show", count > 0);

  const badge = $("#navCount");
  badge.classList.remove("bump");
  void badge.offsetWidth;
  if (count > 0) badge.classList.add("bump");

  renderCartList();
}

function renderCartList() {
  const box = $("#cartList");
  const entries = Object.entries(state.cart).filter(([, q]) => q > 0);
  if (!entries.length) {
    box.innerHTML = `<div class="cart-empty">选酒单是空的<br />去菜单挑一杯吧</div>`;
    return;
  }
  box.innerHTML = entries
    .map(([id, qty]) => {
      const c = COCKTAILS.find((x) => x.id === id);
      return `
        <div class="cart-item" data-id="${c.id}">
          <div class="cart-item-img"><img src="${c.img}" alt="${c.name}" /></div>
          <div>
            <div class="cart-item-name">${c.name}</div>
            <div class="cart-item-en">${c.en}</div>
            <div class="cart-item-price">¥${c.price}</div>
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

function addToCart(id, btn) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  const item = COCKTAILS.find((c) => c.id === id);
  syncCartUI();
  toast(`已加入 · ${item.name}`);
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
  const next = (state.cart[id] || 0) + delta;
  if (next <= 0) delete state.cart[id];
  else state.cart[id] = next;
  syncCartUI();
}

function renderGrid() {
  const grid = $("#cocktailGrid");
  const list =
    state.filter === "all"
      ? COCKTAILS
      : COCKTAILS.filter((c) => c.category === state.filter);

  grid.innerHTML = list
    .map(
      (c, i) => `
    <article class="card" data-id="${c.id}" style="animation-delay:${i * 60}ms">
      <div class="card-media"><img src="${c.img}" alt="${c.name}" loading="lazy" /></div>
      <div class="card-body">
        <div class="card-en">${c.en}</div>
        <h3 class="card-name">${c.name}</h3>
        <p class="card-tag">${c.tag}</p>
        <div class="card-foot">
          <div class="card-price">¥${c.price}</div>
          <button class="btn btn-gold" type="button" data-add="${c.id}">加入</button>
        </div>
      </div>
    </article>`
    )
    .join("");
}

function openModal(id) {
  const c = COCKTAILS.find((x) => x.id === id);
  if (!c) return;
  state.activeId = id;
  $("#modalImg").src = c.img;
  $("#modalImg").alt = c.name;
  $("#modalEn").textContent = c.en.toUpperCase();
  $("#modalName").textContent = c.name;
  $("#modalDesc").textContent = c.desc;
  $("#modalPrice").textContent = `¥${c.price}`;
  $("#modalMeta").innerHTML = `
    <li><span>基酒 / 配方</span><span>${c.base}</span></li>
    <li><span>酒精度</span><span>${c.abv}</span></li>
    <li><span>风格</span><span>${c.tag}</span></li>`;
  $("#modalMask").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("#modalMask").classList.remove("open");
  state.activeId = null;
  if (!$("#drawer").classList.contains("open")) {
    document.body.style.overflow = "";
  }
}

function openDrawer() {
  $("#drawer").classList.add("open");
  $("#drawerMask").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  $("#drawer").classList.remove("open");
  $("#drawerMask").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  if (!$("#modalMask").classList.contains("open")) {
    document.body.style.overflow = "";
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
  $("#ageLeave").addEventListener("click", () => {
    toast("未成年人禁止饮酒");
  });
}

function init() {
  bindRipple();
  initAgeGate();
  renderGrid();
  syncCartUI();

  $("#filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    state.filter = btn.dataset.filter;
    document.querySelectorAll(".filter").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    renderGrid();
  });

  $("#cocktailGrid").addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      e.stopPropagation();
      addToCart(add.dataset.add, add);
      return;
    }
    const card = e.target.closest(".card");
    if (card) openModal(card.dataset.id);
  });

  $("#modalAdd").addEventListener("click", (e) => {
    if (state.activeId) addToCart(state.activeId, e.currentTarget);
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
    if (!id) return;
    changeQty(id, btn.dataset.act === "inc" ? 1 : -1);
  });

  $("#checkoutBtn").addEventListener("click", (e) => {
    if (!cartCount()) {
      toast("请先选酒");
      return;
    }
    state.cart = {};
    syncCartUI();
    closeDrawer();
    toast("下单成功 · 请在吧台取酒");
  });

  $("#reserveBtn").addEventListener("click", (e) => {
    toast("预约请求已记录 · 稍后确认");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeDrawer();
    }
  });
}

init();
