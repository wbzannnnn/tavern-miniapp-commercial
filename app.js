(function () {
  var API = window.TavernAPI;
  var state = {
    view: "home",
    filter: "all",
    categories: [],
    products: [],
    cart: {},
    activeId: null,
    tables: [],
    sessions: [],
    selectedTable: "A01",
    selectedSession: null,
  };

  function $(sel) {
    return document.querySelector(sel);
  }

  function bindRipple() {
    document.addEventListener("pointerdown", function (e) {
      var btn = e.target.closest(".btn, .filter, .nav-cart, .icon-btn, .qty button, .chip, .session-item, .tab");
      if (!btn || btn.disabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var span = document.createElement("span");
      span.className = "ripple";
      span.style.width = span.style.height = size + "px";
      span.style.left = e.clientX - rect.left - size / 2 + "px";
      span.style.top = e.clientY - rect.top - size / 2 + "px";
      btn.style.overflow = "hidden";
      btn.appendChild(span);
      setTimeout(function () { span.remove(); }, 560);
    });
  }

  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 2000);
  }

  function money(n) {
    return "¥" + (Number(n) || 0);
  }

  function setApiBadge() {
    var online = API.apiState.online;
    var badge = $("#apiBadge");
    var footer = $("#footerApi");
    if (badge) {
      badge.textContent = online ? "酒单已更新" : "暂离线 · 仅供浏览";
      badge.style.color = online ? "var(--gold)" : "var(--muted)";
    }
    if (footer) {
      footer.textContent = online
        ? "酒单更新于 " + (API.apiState.lastSync ? new Date(API.apiState.lastSync).toLocaleTimeString() : "")
        : "暂时无法连接门店";
    }
  }

  function cartCount() {
    var n = 0;
    Object.keys(state.cart).forEach(function (k) { n += state.cart[k].qty; });
    return n;
  }

  function cartTotal() {
    var n = 0;
    Object.keys(state.cart).forEach(function (k) {
      n += state.cart[k].product.price * state.cart[k].qty;
    });
    return n;
  }

  function syncCartUI() {
    var count = cartCount();
    var total = cartTotal();
    if ($("#navCount")) $("#navCount").textContent = String(count);
    if ($("#barCount")) $("#barCount").textContent = String(count);
    if ($("#barTotal")) $("#barTotal").textContent = money(total);
    if ($("#drawerTotal")) $("#drawerTotal").textContent = money(total);
    if ($("#cartBar")) $("#cartBar").classList.toggle("show", count > 0);

    var badge = $("#navCount");
    if (badge) {
      badge.classList.remove("bump");
      void badge.offsetWidth;
      if (count > 0) badge.classList.add("bump");
    }
    renderCartList();
  }

  function renderCartList() {
    var box = $("#cartList");
    if (!box) return;
    var entries = Object.keys(state.cart);
    if (!entries.length) {
      box.innerHTML = '<div class="cart-empty">选酒单是空的<br />去菜单挑一杯吧</div>';
      return;
    }
    box.innerHTML = entries.map(function (id) {
      var item = state.cart[id];
      var c = item.product;
      var img = c.image
        ? '<img src="' + c.image + '" alt="' + c.name + '" />'
        : '<div class="ph">' + c.name.slice(0, 1) + "</div>";
      return (
        '<div class="cart-item" data-id="' + id + '">' +
        '<div class="cart-item-img">' + img + "</div>" +
        "<div>" +
        '<div class="cart-item-name">' + c.name + "</div>" +
        '<div class="cart-item-en">' + (c.en || c.categoryName || "") + "</div>" +
        '<div class="cart-item-price">' + money(c.price) + "</div>" +
        "</div>" +
        '<div class="qty">' +
        '<button type="button" data-act="dec">−</button>' +
        "<span>" + item.qty + "</span>" +
        '<button type="button" data-act="inc">+</button>' +
        "</div></div>"
      );
    }).join("");
  }

  function addToCart(product, btn) {
    if (!product || state.submitting) return;
    if (String(product.id).startsWith("preview-")) { toast("暂时无法连接门店，请刷新酒单后再下单"); return; }
    if (product.stock <= (state.cart[String(product.id)]?.qty || 0)) { toast("库存不足，请选择其他酒饮"); return; }
    var key = String(product.id);
    if (!state.cart[key]) state.cart[key] = { product: product, qty: 0 };
    state.cart[key].qty += 1;
    syncCartUI();
    toast("已加入 · " + product.name);
    if (btn && btn.classList.contains("btn")) {
      var old = btn.textContent;
      btn.textContent = "已加入";
      btn.classList.add("added");
      setTimeout(function () {
        btn.textContent = old;
        btn.classList.remove("added");
      }, 900);
    }
  }

  function changeQty(id, delta) {
    var item = state.cart[id];
    if (!item || state.submitting) return;
    if (delta > 0 && item.qty >= item.product.stock) { toast("已达到可选数量"); return; }
    item.qty += delta;
    if (item.qty <= 0) delete state.cart[id];
    syncCartUI();
  }

  function productCard(p, index) {
    index = index || 0;
    var img = p.image
      ? '<img src="' + p.image + '" alt="' + p.name + '" loading="lazy" />'
      : '<div class="ph ph-lg">' + p.name.slice(0, 1) + "</div>";
    var tag = (p.tags && p.tags[0]) || p.categoryName || "";
    return (
      '<article class="card" data-id="' + p.id + '" style="animation-delay:' + index * 50 + 'ms">' +
      '<div class="card-media">' + img + "</div>" +
      '<div class="card-body">' +
      '<div class="card-en">' + (p.en || p.categoryName || "") + "</div>" +
      '<h3 class="card-name">' + p.name + "</h3>" +
      '<p class="card-tag">' + tag + (p.alcohol ? " · " + p.alcohol : "") + "</p>" +
      '<div class="card-foot">' +
      '<div class="card-price">' + money(p.price) + "</div>" +
      '<button class="btn btn-gold" type="button" data-add="' + p.id + '">加入</button>' +
      "</div></div></article>"
    );
  }

  function renderFeatured() {
    var el = $("#featuredGrid");
    if (!el) return;
    var list = state.products.slice().sort(function (a, b) {
      return Number(!!b.image) - Number(!!a.image);
    }).slice(0, 4);
    el.innerHTML = list.map(function (p, i) { return productCard(p, i); }).join("");
  }

  function renderFilters() {
    var el = $("#filters");
    if (!el) return;
    var cats = [{ key: "all", name: "全部" }].concat(state.categories);
    el.innerHTML = cats.map(function (c) {
      return (
        '<button class="filter ' + (state.filter === c.key ? "active" : "") +
        '" data-filter="' + c.key + '" type="button">' + c.name + "</button>"
      );
    }).join("");
  }

  function renderGrid() {
    var el = $("#cocktailGrid");
    if (!el) return;
    var list = state.filter === "all"
      ? state.products
      : state.products.filter(function (p) { return p.category === state.filter; });
    el.innerHTML = list.map(function (p, i) { return productCard(p, i); }).join("");
    if ($("#menuMeta")) {
      $("#menuMeta").textContent = list.length + " 款 · " + (API.apiState.online ? "实时同步" : "本地演示");
    }
  }

  function openModal(id) {
    var c = state.products.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!c) return;
    state.activeId = String(c.id);
    var media = document.querySelector(".modal-media");
    if (media) {
      media.innerHTML = c.image
        ? '<img id="modalImg" src="' + c.image + '" alt="' + c.name + '" />'
        : '<div class="ph ph-xl">' + c.name.slice(0, 1) + "</div>";
    }
    if ($("#modalEn")) $("#modalEn").textContent = (c.en || c.categoryName || "").toUpperCase();
    if ($("#modalName")) $("#modalName").textContent = c.name;
    if ($("#modalDesc")) $("#modalDesc").textContent = c.description || "经典配方，吧台现调。";
    if ($("#modalPrice")) $("#modalPrice").textContent = money(c.price);
    if ($("#modalMeta")) {
      $("#modalMeta").innerHTML =
        "<li><span>品类</span><span>" + (c.categoryName || c.category) + "</span></li>" +
        "<li><span>酒精度</span><span>" + (c.alcohol || "—") + "</span></li>" +
        "<li><span>标签</span><span>" + ((c.tags || []).join(" · ") || "—") + "</span></li>" +
        "<li><span>库存</span><span>" + (c.stock == null ? "充足" : c.stock) + "</span></li>";
    }
    $("#modalMask").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    $("#modalMask").classList.remove("open");
    state.activeId = null;
    if (!$("#drawer").classList.contains("open")) document.body.style.overflow = "";
  }

  function openDrawer() {
    var profile = API.getProfile();
    var form = $("#checkoutForm");
    if (form && profile) {
      if (profile.nickname) form.contactName.value = profile.nickname;
      if (profile.phone) form.phone.value = profile.phone;
    }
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
    document.querySelectorAll(".view").forEach(function (el) {
      el.classList.toggle("active", el.dataset.view === view);
    });
    document.querySelectorAll(".tab, .nav-links a").forEach(function (el) {
      el.classList.toggle("active", el.dataset.view === view);
    });
    if (view === "orders") loadOrders();
    if (view === "reserve") loadReserve();
    if (view === "profile") loadProfileView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function routeFromHash() {
    var hash = (location.hash || "#home").replace("#", "") || "home";
    var allowed = ["home", "menu", "reserve", "orders", "profile"];
    switchView(allowed.indexOf(hash) >= 0 ? hash : "home");
  }

  function loadCatalog() {
    return Promise.all([API.getCategories(), API.getProducts("all")]).then(function (pair) {
      state.categories = pair[0];
      state.products = pair[1];
      renderFilters();
      renderFeatured();
      renderGrid();
      setApiBadge();
    });
  }

  function updateReserveSummary() {
    var s = state.selectedSession;
    if (!s) {
      if ($("#reserveSummary")) $("#reserveSummary").textContent = "请选择时段";
      return;
    }
    var table = state.tables.filter(function (t) { return t.tableNo === state.selectedTable; })[0];
    if ($("#reserveSummary")) {
      $("#reserveSummary").textContent =
        (table ? table.name : state.selectedTable) + " · " + s.sessionName +
        " · " + s.startTime + "-" + s.endTime + " · " + money(s.price);
    }
  }

  function loadReserve() {
    var profile = API.getProfile();
    return API.listTables().then(function (tables) {
      state.tables = tables;
      if (!tables.filter(function (t) { return t.tableNo === state.selectedTable; })[0]) {
        state.selectedTable = tables[0] ? tables[0].tableNo : "A01";
      }
      if ($("#tableChips")) {
        $("#tableChips").innerHTML = tables.map(function (t) {
          return (
            '<button type="button" class="chip ' + (t.tableNo === state.selectedTable ? "active" : "") +
            '" data-table="' + t.tableNo + '">' + t.name +
            "<small>" + (t.area || "") + " · " + t.seats + " 座</small></button>"
          );
        }).join("");
      }
      return API.listSessions(state.selectedTable);
    }).then(function (sessions) {
      state.sessions = sessions;
      if (!sessions.filter(function (s) { return String(s.id) === String(state.selectedSession && state.selectedSession.id); })[0]) {
        state.selectedSession = sessions[0] || null;
      }
      if ($("#sessionList")) {
        $("#sessionList").innerHTML = sessions.length
          ? sessions.map(function (s) {
              return (
                '<button type="button" class="session-item ' +
                (String(s.id) === String(state.selectedSession && state.selectedSession.id) ? "active" : "") +
                '" data-session="' + s.id + '">' +
                "<div><div class=\"session-name\">" + s.sessionName + "</div>" +
                '<div class="session-time">' + s.startTime + " — " + s.endTime + " · 余 " + s.availableSeats + " 座</div></div>" +
                '<div class="session-price">' + money(s.price) + "</div></button>"
              );
            }).join("")
          : '<div class="cart-empty">暂无可用时段</div>';
      }
      var form = $("#reserveForm");
      if (form && profile) {
        if (profile.nickname && !form.nickname.value) form.nickname.value = profile.nickname;
        if (profile.phone && !form.phone.value) form.phone.value = profile.phone;
      }
      updateReserveSummary();
      setApiBadge();
    });
  }

  function formatTime(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString("zh-CN", { hour12: false });
    } catch (e) {
      return String(iso);
    }
  }

  function loadOrders() {
    $("#orderList").innerHTML = '<div class="cart-empty" role="status">正在查询订单…</div>';
    return API.listOrders().then(function (orders) {
      var box = $("#orderList");
      if (!box) return;
      if (!orders.length) {
        box.innerHTML = '<div class="cart-empty">暂无订单<br />去酒单点一杯吧</div>';
      } else {
        box.innerHTML = orders.map(function (o) {
          var items = (o.items || []).map(function (i) { return i.name + "×" + i.quantity; }).join("、");
          return (
            '<article class="order-card" data-order-id="' + o.id + '">' +
            '<div class="order-top"><div>' +
            '<div class="order-no">' + o.orderNo + "</div>" +
            '<div class="order-time">' + formatTime(o.createdAt) + "</div></div>" +
            '<div class="status-tag">' + (o.statusText || o.status) + "</div></div>" +
            '<div class="order-items">' + (items || "—") + "</div>" +
            '<div class="order-foot"><span>' +
            (o.tableNo ? "桌台 " + o.tableNo : "到店自取") +
            (o.contactName ? " · " + o.contactName : "") +
            " · 点击查看详情</span><strong>" + money(o.payPrice || o.totalPrice) + "</strong></div>" +
            '<div class="order-detail" id="order-detail-' + o.id + '" hidden>' +
            (o.items || []).map(function (i) {
              return '<div class="order-detail-row"><span>' + i.name + " × " + i.quantity + "</span><span>" + money(i.price * i.quantity) + "</span></div>";
            }).join("") +
            (o.remark ? '<div class="order-detail-row"><span>备注</span><span>' + o.remark + "</span></div>" : "") +
            (o.phone ? '<div class="order-detail-row"><span>电话</span><span>' + o.phone + "</span></div>" : "") +
            "</div></article>"
          );
        }).join("");
      }
      setApiBadge();
      return true;
    }).catch(function (error) {
      $("#orderList").textContent = error.message || "暂时无法获取订单，请点击刷新重试。";
      return false;
    });
  }

  function loadProfileView() {
    var profile = API.getProfile() || {};
    var form = $("#profileForm");
    if (form) {
      form.nickname.value = profile.nickname || "";
      form.phone.value = profile.phone || "";
    }
    return API.myReservations().then(function (list) {
      var box = $("#myReservations");
      if (!box) return;
      if (!list.length) {
        box.innerHTML = '<div class="cart-empty">暂无预约</div>';
      } else {
        box.innerHTML = list.map(function (r) {
          return (
            '<article class="order-card">' +
            '<div class="order-top"><div>' +
            '<div class="order-no">' + (r.seatLabel || r.seatNo + " 号座") + "</div>" +
            '<div class="order-time">' + formatTime(r.createdAt) + "</div></div>" +
            '<div class="status-tag">' + (r.status || "pending") + "</div></div>" +
            '<div class="order-items">' + (r.nickname || "") + " · " + (r.phone || "") + "</div>" +
            '<div class="order-foot"><span>场次 #' + r.sessionId + "</span><strong>" +
            money(r.ticketPrice) + "</strong></div></article>"
          );
        }).join("");
      }
      setApiBadge();
    }).catch(function() { $("#myReservations").textContent = "预约暂时无法读取，请稍后重试"; });
  }

  function initAgeGate() {
    if (window.TavernAgeGate) window.TavernAgeGate.hideIfAccepted();
    var confirmBtn = $("#ageConfirm");
    var leaveBtn = $("#ageLeave");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", function () {
        if (window.TavernAgeGate) window.TavernAgeGate.accept();
        else {
          sessionStorage.setItem("ageOk", "1");
          $("#ageGate").classList.add("hidden");
          $("#ageGate").style.display = "none";
        }
        toast("欢迎光临 · 暮色酒馆");
      });
    }
    if (leaveBtn) {
      leaveBtn.addEventListener("click", function () {
        toast("未成年人禁止饮酒");
      });
    }
  }

  function init() {
    bindRipple();
    initAgeGate();
    loadCatalog();
    syncCartUI();
    routeFromHash();
    window.addEventListener("hashchange", routeFromHash);

    $("#topNav").addEventListener("click", function (e) {
      var a = e.target.closest("[data-view]");
      if (a) { e.preventDefault(); location.hash = a.dataset.view; }
    });
    $("#tabbar").addEventListener("click", function (e) {
      var a = e.target.closest("[data-view]");
      if (!a) return;
      e.preventDefault();
      location.hash = a.dataset.view;

    });

    $("#filters").addEventListener("click", function (e) {
      var btn = e.target.closest(".filter");
      if (!btn) return;
      state.filter = btn.dataset.filter;
      renderFilters();
      renderGrid();
    });

    document.addEventListener("click", function (e) {
      var add = e.target.closest("[data-add]");
      if (add) {
        e.stopPropagation();
        var p = state.products.filter(function (x) { return String(x.id) === add.dataset.add; })[0];
        addToCart(p, add);
        return;
      }
      var card = e.target.closest(".card[data-id]");
      if (card) openModal(card.dataset.id);
    });

    $("#modalAdd").addEventListener("click", function (e) {
      var p = state.products.filter(function (x) { return String(x.id) === state.activeId; })[0];
      addToCart(p, e.currentTarget);
    });
    $("#closeModal").addEventListener("click", closeModal);
    $("#modalMask").addEventListener("click", function (e) {
      if (e.target === $("#modalMask")) closeModal();
    });

    $("#openCart").addEventListener("click", openDrawer);
    $("#openCartBar").addEventListener("click", openDrawer);
    $("#closeCart").addEventListener("click", closeDrawer);
    $("#drawerMask").addEventListener("click", closeDrawer);

    $("#cartList").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-act]");
      if (!btn) return;
      var id = btn.closest(".cart-item") && btn.closest(".cart-item").dataset.id;
      if (id) changeQty(id, btn.dataset.act === "inc" ? 1 : -1);
    });

    $("#checkoutForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (state.submitting) return;
      if (!cartCount()) {
        toast("请先选酒");
        return;
      }
      var fd = new FormData(e.target);
      var items = Object.keys(state.cart).map(function (k) {
        var it = state.cart[k];
        return { productId: it.product.id, name: it.product.name, price: it.product.price, quantity: it.qty };
      });
      var payload = {
        contactName: fd.get("contactName"),
        phone: fd.get("phone"),
        tableNo: fd.get("tableNo") || "",
        remark: fd.get("remark") || "",
        items: items,
      };
      var prev = API.getProfile() || {};
      API.saveProfile(Object.assign({}, prev, { nickname: payload.contactName, phone: payload.phone }));
      state.submitting = true;
      var submit = e.target.querySelector('[type="submit"]');
      submit.disabled = true;
      submit.classList.add("is-loading");
      submit.textContent = "正在提交订单";
      $("#checkoutError").textContent = "";
      API.createOrder(payload).then(function (result) {
        if (result.ok) {
          state.cart = {};
          syncCartUI();
          closeDrawer();
          toast("下单成功 · " + result.order.orderNo);
          loadCatalog();
          location.hash = "orders";
          if (state.view === "orders") loadOrders();
        }
      }).catch(function (error) {
        $("#checkoutError").textContent = error.message === "Failed to fetch" ? "暂时无法连接门店，选酒已保留，请稍后重试。" : error.message;
        toast("订单未确认，请查看提示");
      }).finally(function () {
        state.submitting = false;
        submit.disabled = false;
        submit.classList.remove("is-loading");
        submit.textContent = "确认下单";
      });
    });

    $("#tableChips").addEventListener("click", function (e) {
      var chip = e.target.closest("[data-table]");
      if (!chip) return;
      state.selectedTable = chip.dataset.table;
      state.selectedSession = null;
      loadReserve();
    });

    $("#sessionList").addEventListener("click", function (e) {
      var item = e.target.closest("[data-session]");
      if (!item) return;
      state.selectedSession = state.sessions.filter(function (s) {
        return String(s.id) === item.dataset.session;
      })[0] || null;
      Array.prototype.forEach.call($("#sessionList").querySelectorAll(".session-item"), function (el) {
        el.classList.toggle("active", el === item);
      });
      updateReserveSummary();
    });

    $("#reserveForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!state.selectedSession) {
        toast("请选择时段");
        return;
      }
      var fd = new FormData(e.target);
      var payload = {
        sessionId: Number(state.selectedSession.id),
        seatNo: Number(fd.get("seatNo") || 1),
        nickname: fd.get("nickname"),
        phone: fd.get("phone"),
        ticketPrice: state.selectedSession.price,
      };
      var prev = API.getProfile() || {};
      API.saveProfile(Object.assign({}, prev, { nickname: payload.nickname, phone: payload.phone }));
      var button = e.target.querySelector("[type=submit]");
      if (button.disabled) return;
      button.disabled = true; button.classList.add("is-loading");
      API.createReservation(payload).then(function (result) {
        if (result.ok) {
          toast("预约成功");
          location.hash = "profile";
        }
      }).catch(function(error) { toast(error.message || "预约失败，请重试"); }).finally(function() { button.disabled = false; button.classList.remove("is-loading"); });
    });

    $("#refreshOrders").addEventListener("click", function () {
      var btn = this; btn.disabled = true; btn.classList.add("is-loading");
      loadOrders().then(function (ok) { if (ok) toast("已刷新"); }).finally(function () { btn.disabled = false; btn.classList.remove("is-loading"); });
    });

    $("#orderList").addEventListener("click", function (e) {
      var card = e.target.closest(".order-card[data-order-id]");
      if (!card) return;
      var detail = card.querySelector(".order-detail");
      if (detail) detail.hidden = !detail.hidden;
    });

    $("#profileForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var prev = API.getProfile() || {};
      API.saveProfile(Object.assign({}, prev, { nickname: fd.get("nickname"), phone: fd.get("phone") }));
      toast("已保存");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeModal();
        closeDrawer();
      }
    });

    API.health().then(function () {
      setApiBadge();
      if (API.apiState.online) loadCatalog();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
