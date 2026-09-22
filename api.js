/**
 * Tavern API client — 真实后端 http://127.0.0.1:48181/api
 * 经典脚本，避免 module 加载失败导致整页按钮失效。
 */
(function (global) {
  const API_BASE = "http://127.0.0.1:48181/api";

  const FALLBACK_CATEGORIES = [
    { key: "cocktail", name: "鸡尾酒" },
    { key: "beer", name: "啤酒" },
    { key: "whisky", name: "威士忌" },
    { key: "snack", name: "小食" },
    { key: "soft", name: "无酒精" },
  ];

  const IMAGE_MAP = {
    "内格罗尼": "assets/cocktails/negroni.jpg",
    "古典": "assets/cocktails/old-fashioned.jpg",
    "玛格丽特": "assets/cocktails/margarita.jpg",
    "浓缩咖啡马天尼": "assets/cocktails/espresso-martini.jpg",
    "阿佩罗橙光": "assets/cocktails/aperol-spritz.jpg",
    "威士忌酸": "assets/cocktails/whiskey-sour.jpg",
    "莫吉托": "assets/cocktails/mojito.jpg",
    "曼哈顿": "assets/cocktails/manhattan.jpg",
    "无酒精莫吉托": "assets/cocktails/mojito.jpg",
  };

  const EN_MAP = {
    "内格罗尼": "Negroni",
    "古典": "Old Fashioned",
    "玛格丽特": "Margarita",
    "浓缩咖啡马天尼": "Espresso Martini",
    "阿佩罗橙光": "Aperol Spritz",
    "威士忌酸": "Whiskey Sour",
    "莫吉托": "Mojito",
    "曼哈顿": "Manhattan",
    "无酒精莫吉托": "Virgin Mojito",
    "精酿 IPA": "Craft IPA",
    "单一麦芽威士忌": "Single Malt",
    "烟熏牛肉粒": "Smoked Beef",
  };

  const FALLBACK_PRODUCTS = [
    { id: 1, name: "内格罗尼", category: "cocktail", categoryName: "鸡尾酒", price: 88, stock: 30, tags: ["经典", "苦甜"], alcohol: "24%", description: "1919 年诞生于佛罗伦萨。等比三味，苦甜对峙，橙皮点睛。", image: IMAGE_MAP["内格罗尼"] },
    { id: 2, name: "古典", category: "cocktail", categoryName: "鸡尾酒", price: 88, stock: 30, tags: ["经典", "醇厚"], alcohol: "32%", description: "鸡尾酒的原型。方糖化开，苦精入酒，大块透明冰缓释。", image: IMAGE_MAP["古典"] },
    { id: 3, name: "玛格丽特", category: "cocktail", categoryName: "鸡尾酒", price: 78, stock: 30, tags: ["清爽", "酸爽"], alcohol: "18%", description: "盐边托住酸度，龙舌兰的草本与青柠的锋利对撞。", image: IMAGE_MAP["玛格丽特"] },
    { id: 4, name: "浓缩咖啡马天尼", category: "cocktail", categoryName: "鸡尾酒", price: 82, stock: 30, tags: ["咖啡", "提神"], alcohol: "16%", description: "现萃浓缩摇出细密泡沫，三颗咖啡豆压住苦香。", image: IMAGE_MAP["浓缩咖啡马天尼"] },
    { id: 5, name: "阿佩罗橙光", category: "cocktail", categoryName: "鸡尾酒", price: 78, stock: 30, tags: ["清爽", "气泡"], alcohol: "8%", description: "威尼斯黄昏的颜色。低度数、高气泡，橙香轻盈。", image: IMAGE_MAP["阿佩罗橙光"] },
    { id: 6, name: "威士忌酸", category: "cocktail", categoryName: "鸡尾酒", price: 82, stock: 30, tags: ["浓郁", "酸甜"], alcohol: "20%", description: "干摇出丝绒泡沫，酸甜托住波本的焦糖与香草。", image: IMAGE_MAP["威士忌酸"] },
    { id: 7, name: "莫吉托", category: "cocktail", categoryName: "鸡尾酒", price: 68, stock: 30, tags: ["清爽", "薄荷"], alcohol: "10%", description: "薄荷轻捣不碾碎，碎冰与苏打抬起香气。", image: IMAGE_MAP["莫吉托"] },
    { id: 8, name: "曼哈顿", category: "cocktail", categoryName: "鸡尾酒", price: 88, stock: 30, tags: ["经典", "深邃"], alcohol: "28%", description: "比马天尼更暖，比古典更利落。樱桃沉在杯底。", image: IMAGE_MAP["曼哈顿"] },
    { id: 9, name: "精酿 IPA", category: "beer", categoryName: "啤酒", price: 48, stock: 60, tags: ["花香", "微苦"], alcohol: "6.2%", description: "西海岸风格，酒花香气明显。", image: "" },
    { id: 10, name: "单一麦芽威士忌", category: "whisky", categoryName: "威士忌", price: 118, stock: 12, tags: ["泥煤", "纯饮"], alcohol: "43%", description: "适合慢饮的单一麦芽，烟熏和坚果尾韵。", image: "" },
    { id: 11, name: "烟熏牛肉粒", category: "snack", categoryName: "小食", price: 52, stock: 28, tags: ["下酒", "热食"], alcohol: "0%", description: "黑椒和烟熏风味，适合搭配啤酒。", image: "" },
    { id: 12, name: "无酒精莫吉托", category: "soft", categoryName: "无酒精", price: 38, stock: 40, tags: ["薄荷", "无酒精"], alcohol: "0%", description: "薄荷、青柠与苏打水，清爽无酒精。", image: IMAGE_MAP["莫吉托"] },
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

  const apiState = { online: false, lastSync: null, source: "local" };

  function request(path, options) {
    options = options || {};
    return fetch(API_BASE + path, {
      method: options.method || "GET",
      headers: Object.assign({ "Content-Type": "application/json" }, options.headers || {}),
      body: options.body,
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (body) {
      if (body && typeof body.code === "number" && body.code !== 0) {
        throw new Error(body.message || "接口错误");
      }
      return body && typeof body.code === "number" ? body.data : body;
    });
  }

  function normalizeProduct(p) {
    p = p || {};
    var name = p.name || "";
    var image = p.image || p.imageUrl || p.image_url || IMAGE_MAP[name] || "";
    return {
      id: p.id,
      sku: p.sku || "",
      name: name,
      en: p.en || EN_MAP[name] || "",
      category: p.category || p.categoryKey || "cocktail",
      categoryName: p.categoryName || p.category_name || "",
      price: Number(p.price) || 0,
      stock: p.stock == null ? 99 : p.stock,
      tags: Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(",").filter(Boolean),
      alcohol: p.alcohol || "",
      description: p.description || "",
      image: image,
    };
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
      items: (o.items || []).map(function (it) {
        return {
          productId: it.productId,
          name: it.name,
          price: Number(it.price) || 0,
          quantity: it.quantity || 1,
        };
      }),
    };
  }

  function saveLocalOrder(order) {
    var list = loadLocalOrders();
    list.unshift(order);
    localStorage.setItem("tavern.orders", JSON.stringify(list.slice(0, 50)));
  }

  function loadLocalOrders() {
    try {
      return JSON.parse(localStorage.getItem("tavern.orders") || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveLocalReservation(reservation) {
    var list = loadLocalReservations();
    list.unshift(reservation);
    localStorage.setItem("tavern.reservations", JSON.stringify(list.slice(0, 50)));
  }

  function loadLocalReservations() {
    try {
      return JSON.parse(localStorage.getItem("tavern.reservations") || "[]");
    } catch (e) {
      return [];
    }
  }

  function health() {
    return request("/health").then(function () {
      apiState.online = true;
      apiState.source = "server";
      apiState.lastSync = new Date().toISOString();
      return true;
    }).catch(function () {
      apiState.online = false;
      apiState.source = "local";
      return false;
    });
  }

  function getCategories() {
    return request("/app/catalog/categories").then(function (data) {
      apiState.online = true;
      return (data || []).map(function (c) {
        return { key: c.categoryKey || c.key || c.id, name: c.name, sortNo: c.sortNo || 0 };
      }).filter(function (c) {
        return c.key && c.key !== "all";
      });
    }).catch(function () {
      apiState.online = false;
      return FALLBACK_CATEGORIES;
    });
  }

  function getProducts(category) {
    var qs = category && category !== "all" ? "?category=" + encodeURIComponent(category) : "";
    return request("/app/catalog/products" + qs).then(function (data) {
      apiState.online = true;
      apiState.source = "server";
      apiState.lastSync = new Date().toISOString();
      return (data || []).map(normalizeProduct);
    }).catch(function () {
      apiState.online = false;
      apiState.source = "local";
      var list = FALLBACK_PRODUCTS.map(normalizeProduct);
      return category === "all" || !category ? list : list.filter(function (p) { return p.category === category; });
    });
  }

  function createOrder(payload) {
    return request("/app/orders", { method: "POST", body: JSON.stringify(payload) }).then(function (data) {
      var order = normalizeOrder(data);
      saveLocalOrder(order);
      apiState.online = true;
      return { ok: true, order: order, remote: true };
    }).catch(function (e) {
      var total = payload.items.reduce(function (s, i) { return s + Number(i.price) * i.quantity; }, 0);
      var order = {
        id: "local-" + Date.now(),
        orderNo: "T" + Date.now(),
        status: "created",
        statusText: "已下单",
        totalPrice: total,
        payPrice: total,
        createdAt: new Date().toISOString(),
        contactName: payload.contactName,
        phone: payload.phone,
        tableNo: payload.tableNo || "",
        remark: payload.remark || "",
        items: payload.items,
      };
      saveLocalOrder(order);
      apiState.online = false;
      return { ok: true, order: order, remote: false, error: e.message };
    });
  }

  function listOrders() {
    return request("/app/orders").then(function (data) {
      apiState.online = true;
      return data || [];
    }).catch(function () {
      apiState.online = false;
      return [];
    }).then(function (remote) {
      var local = loadLocalOrders();
      var map = {};
      local.concat((remote || []).map(normalizeOrder)).forEach(function (o) { map[o.id] = o; });
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
    });
  }

  function listTables() {
    return request("/app/tables").then(function (data) {
      return (data || []).map(function (t) {
        return { tableNo: t.tableNo || t.table_no, name: t.name, seats: t.seats, area: t.area };
      });
    }).catch(function () {
      return FALLBACK_TABLES;
    });
  }

  function listSessions(tableNo) {
    tableNo = tableNo || "A01";
    return request("/app/tables/" + encodeURIComponent(tableNo) + "/sessions").then(function (data) {
      return (data || []).map(function (s) {
        return {
          id: s.id,
          tableId: s.tableId,
          tableName: s.tableName || tableNo,
          sessionName: s.sessionName,
          startTime: s.startTime,
          endTime: s.endTime,
          price: Number(s.price) || 0,
          availableSeats: s.availableSeats == null ? 0 : s.availableSeats,
          status: s.status || "open",
        };
      });
    }).catch(function () {
      return FALLBACK_SESSIONS.filter(function (s) { return s.tableName.indexOf(tableNo) === 0; });
    });
  }

  function createReservation(payload) {
    return request("/app/tables/reservations", { method: "POST", body: JSON.stringify(payload) }).then(function (data) {
      saveLocalReservation(data);
      apiState.online = true;
      return { ok: true, reservation: data, remote: true };
    }).catch(function (e) {
      var reservation = {
        id: Date.now(),
        sessionId: payload.sessionId,
        seatNo: payload.seatNo,
        seatLabel: payload.seatNo + " 号座",
        nickname: payload.nickname,
        phone: payload.phone,
        status: "pending",
        ticketPrice: payload.ticketPrice || 0,
        createdAt: new Date().toISOString(),
      };
      saveLocalReservation(reservation);
      apiState.online = false;
      return { ok: true, reservation: reservation, remote: false, error: e.message };
    });
  }

  function myReservations() {
    return request("/app/tables/reservations/my").then(function (data) {
      apiState.online = true;
      return data || [];
    }).catch(function () {
      apiState.online = false;
      return [];
    }).then(function (remote) {
      var local = loadLocalReservations();
      var map = {};
      local.concat(remote || []).forEach(function (r) { map[String(r.id)] = r; });
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
        return String(b.createdAt).localeCompare(String(a.createdAt));
      });
    });
  }

  function getProfile() {
    try {
      return JSON.parse(localStorage.getItem("tavern.profile") || "null");
    } catch (e) {
      return null;
    }
  }

  function saveProfile(profile) {
    localStorage.setItem("tavern.profile", JSON.stringify(profile));
    return profile;
  }

  function acceptAge() {
    try {
      sessionStorage.setItem("ageOk", "1");
    } catch (e) {}
    var gate = document.getElementById("ageGate");
    if (gate) {
      gate.classList.add("hidden");
      gate.style.display = "none";
    }
    var toastEl = document.getElementById("toast");
    if (toastEl) {
      toastEl.textContent = "欢迎光临 · 暮色酒馆";
      toastEl.classList.add("show");
      setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
    }
  }

  function rejectAge() {
    var toastEl = document.getElementById("toast");
    if (toastEl) {
      toastEl.textContent = "未成年人禁止饮酒";
      toastEl.classList.add("show");
      setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
    }
  }

  global.TavernAPI = {
    apiState: apiState,
    health: health,
    getCategories: getCategories,
    getProducts: getProducts,
    createOrder: createOrder,
    listOrders: listOrders,
    listTables: listTables,
    listSessions: listSessions,
    createReservation: createReservation,
    myReservations: myReservations,
    getProfile: getProfile,
    saveProfile: saveProfile,
  };

  global.TavernAgeGate = {
    accept: acceptAge,
    reject: rejectAge,
    hideIfAccepted: function () {
      try {
        if (sessionStorage.getItem("ageOk") === "1") {
          var gate = document.getElementById("ageGate");
          if (gate) {
            gate.classList.add("hidden");
            gate.style.display = "none";
          }
        }
      } catch (e) {}
    },
  };
})(window);
