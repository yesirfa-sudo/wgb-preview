(function () {
  var cfg = window.WGB_CONFIG;
  var CART_KEY = "wgb_cart_v1";
  var active = null;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function currentCurrency() {
    var list = cfg.currencies || [{ code: cfg.currency || "USD", rate: 1 }];
    var code = cfg.currency || "USD";
    try { code = localStorage.getItem("wgb_currency") || code; } catch (err) { /* ignore */ }
    return list.find(function (item) { return item.code === code; }) || list[0];
  }

  function money(amount) {
    var cur = currentCurrency();
    var value = (Number(amount) || 0) * (Number(cur.rate) || 1);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: cur.code || "USD"
    }).format(value);
  }

  function loadCart() {
    try {
      var parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function productById(id) {
    return cfg.products.find(function (item) { return item.id === id; }) || null;
  }

  function imageOf(product) {
    return product && product.image ? product.image : "assets/placeholder.svg";
  }

  function thumb(product) {
    return '<a class="line-thumb" href="product.html?id=' + encodeURIComponent(product.id) + '"><img src="' +
      esc(imageOf(product)) + '" alt="' + esc(product.imageAlt || product.name) + '" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'"></a>';
  }

  function optionOf(product, optionId) {
    if (!product) return null;
    return product.options.find(function (item) { return item.id === optionId; }) || null;
  }

  function cartCount(items) {
    return items.reduce(function (sum, line) { return sum + Number(line.qty || 0); }, 0);
  }

  function cartTotal(items) {
    return items.reduce(function (sum, line) {
      var product = productById(line.productId);
      var option = optionOf(product, line.optionId);
      return sum + (option ? option.price * line.qty : 0);
    }, 0);
  }

  function ext(href) {
    return /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
  }

  function iconSearch() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  }

  function iconBag() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></svg>';
  }

  function iconMenu() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }

  function logo() {
    var src = cfg.logo || "assets/brand/whb-logo.png";
    return '<img class="logo-img" src="' + esc(src) + '" alt="' + esc(cfg.brand) + '"><span class="visually-hidden">' + esc(cfg.brand) + "</span>";
  }

  function headerHtml() {
    var page = document.body.getAttribute("data-page");
    var nav = cfg.nav.map(function (item) {
      var current = item.page === page ? ' aria-current="page"' : "";
      return '<a href="' + esc(item.href) + '"' + current + ">" + esc(item.label) + "</a>";
    }).join("");
    return (
      '<a class="skip-link" href="#main-content">Skip to content</a>' +
      '<div class="sticky-bar">' +
        '<div class="announce" id="announce"><span>' + esc(cfg.announcement) + '</span>' +
          '<button type="button" data-action="dismiss-announce" aria-label="Dismiss announcement">×</button></div>' +
        '<header class="site-header"><div class="container header-inner">' +
          '<a class="logo" href="index.html">' + logo() + "</a>" +
          '<nav class="desktop-nav" aria-label="Primary">' + nav + "</nav>" +
          '<div class="header-tools">' +
            '<button class="icon-btn search-btn" type="button" data-action="open-search" aria-label="Search services">' + iconSearch() + "</button>" +
            currencySelect() +
            '<a class="btn btn-ghost tg-link" href="' + esc(cfg.telegram.url) + '"' + ext(cfg.telegram.url) + ">Telegram</a>" +
            '<button class="icon-btn account-btn" type="button" data-action="open-login" aria-label="Account">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="3"/><path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19"/></svg></button>' +
            '<button class="icon-btn" type="button" data-action="open-cart" aria-label="Open cart">' +
              iconBag() + '<span class="count" id="cart-count" hidden>0</span></button>' +
            '<button class="menu-btn" type="button" data-action="open-menu" aria-label="Open menu">' + iconMenu() + "</button>" +
          "</div></div></header></div>"
    );
  }

  function currencySelect() {
    var list = cfg.currencies || [{ code: "USD", label: "US Dollar", rate: 1 }];
    var current = currentCurrency().code;
    return '<label class="currency"><span class="visually-hidden">Display currency</span><select id="currency-select" aria-label="Display currency">' +
      list.map(function (item) {
        return '<option value="' + esc(item.code) + '"' + (item.code === current ? " selected" : "") + ">" + esc(item.code) + "</option>";
      }).join("") +
      "</select></label>";
  }

  function footerHtml() {
    var cols = cfg.footer.map(function (col) {
      var links = col.links.map(function (link) {
        return '<a href="' + esc(link.href) + '"' + ext(link.href) + ">" + esc(link.label) + "</a>";
      }).join("");
      return "<div><h3>" + esc(col.title) + "</h3>" + links + "</div>";
    }).join("");
    return (
      '<footer class="site-footer"><div class="container footer-grid">' +
        "<div><a class=\"logo\" href=\"index.html\">" + logo() + "</a>" +
        "<p class=\"muted\">Call of Duty Mobile services, coordinated on Telegram. Domain " + esc(cfg.domain) + ".</p></div>" +
        cols +
      "</div><div class=\"container fine\">" +
        "<p>© " + new Date().getFullYear() + " " + esc(cfg.brand) + " · " + esc(cfg.domain) + "</p>" +
        '<p class="todo-note">' + esc(cfg.emailTodo) + " " + esc(cfg.email) + "</p>" +
        "<p>Template shop. Edit js/config.js. No payment is captured in this build.</p>" +
      "</div></footer>"
    );
  }

  function overlaysHtml() {
    var page = document.body.getAttribute("data-page");
    var links = cfg.nav.concat([{ href: "checkout.html", label: "Checkout", page: "checkout" }]);
    cfg.footer.forEach(function (col) {
      col.links.forEach(function (link) {
        links.push({ href: link.href, label: link.label, page: "" });
      });
    });
    links.push({ href: cfg.telegram.url, label: "Telegram " + cfg.telegram.handle, page: "" });
    var seen = {};
    var menu = links.filter(function (item) {
      if (seen[item.href]) return false;
      seen[item.href] = true;
      return true;
    }).map(function (item) {
      var current = item.page && item.page === page ? ' aria-current="page"' : "";
      return '<a href="' + esc(item.href) + '"' + ext(item.href) + current + ">" + esc(item.label) + "</a>";
    }).join("");

    return (
      '<div class="backdrop" id="backdrop" data-action="close-layer"></div>' +
      '<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile">' +
        '<header><h2>Menu</h2><button class="icon-btn" type="button" id="menu-close" data-action="close-layer" aria-label="Close menu">×</button></header>' +
        '<div class="body">' + menu + "</div></nav>" +
      '<aside class="drawer" id="cart-drawer" aria-label="Cart">' +
        '<header><h2>Cart</h2><button class="icon-btn" type="button" id="cart-close" data-action="close-layer" aria-label="Close cart">×</button></header>' +
        '<div class="body" id="cart-body"></div></aside>' +
      '<div class="modal" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-title">' +
        '<header><h2 id="search-title">Search</h2><button class="icon-btn" type="button" data-action="close-layer" aria-label="Close search">×</button></header>' +
        '<div class="search-body"><input id="search-input" type="search" placeholder="Search the template catalog" aria-label="Search services">' +
        '<div id="search-results"></div></div></div>' +
      '<div class="modal" id="quick-modal" role="dialog" aria-modal="true" aria-labelledby="quick-title">' +
        '<header><h2 id="quick-title">Options</h2><button class="icon-btn" type="button" id="quick-close" data-action="close-layer" aria-label="Close options">×</button></header>' +
        '<div class="body" id="quick-body"></div></div>' +
      '<div class="modal" id="login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">' +
        '<header><h2 id="login-title">Desk sign-in</h2><button class="icon-btn" type="button" id="login-close" data-action="close-layer" aria-label="Close sign-in">×</button></header>' +
        '<form class="body" id="login-form"><p class="muted">This template does not email a code or create an account. Orders stay in this browser until a payment provider is connected.</p>' +
        '<label class="field">Email<input type="email" name="email" placeholder="name@domain.com" autocomplete="email"></label>' +
        '<button class="btn btn-primary" type="submit">Continue</button></form></div>' +
      '<div class="modal" id="pay-modal" role="dialog" aria-modal="true" aria-labelledby="pay-title">' +
        '<header><p class="eyebrow">Payment</p><h2 id="pay-title">No charge yet</h2><button class="icon-btn" type="button" id="pay-close" data-action="close-layer" aria-label="Close payment note">×</button></header>' +
        '<div class="body"><p class="muted">Card, wallet, and balance buttons are placeholders. Checkout calls payments.start in js/config.js and does not take money until you connect Tebex.</p>' +
        '<div class="pay-grid"><button type="button" data-action="pay-stub">Card</button><button type="button" data-action="pay-stub">Wallet</button><button type="button" data-action="pay-stub">Balance</button></div>' +
        '<div class="buy-row"><button class="btn btn-ghost" type="button" data-action="close-layer">Got it</button><a class="btn btn-primary" href="checkout.html">Review cart</a></div></div></div>' +
      '<div class="toasts" id="toasts" aria-live="polite"></div>'
    );
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCart();
    updateCount();
    if (window.WGB_PAGE && typeof window.WGB_PAGE.cartChanged === "function") {
      window.WGB_PAGE.cartChanged();
    }
  }

  function updateCount() {
    var badge = document.getElementById("cart-count");
    if (!badge) return;
    var count = cartCount(loadCart());
    badge.hidden = count === 0;
    badge.textContent = String(count);
  }

  function renderCart() {
    var mount = document.getElementById("cart-body");
    if (!mount) return;
    var items = loadCart();
    if (!items.length) {
      mount.innerHTML = '<div class="empty"><p>Your cart is empty.</p><p>Add a CODM service from the shop, or browse sold accounts for proof of past sales.</p><a class="btn btn-primary" href="index.html#catalog">Browse services</a></div>';
      return;
    }
    var rows = items.map(function (line) {
      var product = productById(line.productId);
      var option = optionOf(product, line.optionId);
      if (!product || !option) return "";
      return (
        '<article class="line">' + thumb(product) + '<div><strong>' + esc(product.name) + "</strong><br><span class=\"muted\">" +
        esc(option.name) + " · " + money(option.price) + '</span></div><div><div class="qty">' +
        '<button type="button" data-action="dec" data-line="' + esc(line.lineId) + '" aria-label="Decrease quantity">−</button>' +
        "<span>" + esc(line.qty) + "</span>" +
        '<button type="button" data-action="inc" data-line="' + esc(line.lineId) + '" aria-label="Increase quantity">+</button>' +
        '</div><button type="button" data-action="remove" data-line="' + esc(line.lineId) + '">Remove</button></div></article>'
      );
    }).join("");
    mount.innerHTML = rows +
      '<p class="spread"><span>Subtotal</span><strong>' + money(cartTotal(items)) + "</strong></p>" +
      '<p class="muted">No tax or shipping is calculated in this template.</p>' +
      '<a class="btn btn-primary" href="checkout.html">Checkout</a>';
  }

  function changeQty(lineId, delta) {
    var items = loadCart().map(function (line) {
      if (line.lineId !== lineId) return line;
      var qty = Math.max(0, Math.min(5, line.qty + delta));
      return { lineId: line.lineId, productId: line.productId, optionId: line.optionId, qty: qty };
    }).filter(function (line) { return line.qty > 0; });
    saveCart(items);
  }

  function addLine(productId, optionId, qty, opts) {
    var product = productById(productId);
    var option = optionOf(product, optionId);
    if (product && product.sold) {
      toast("That account is sold.");
      return;
    }
    var amount = Math.max(1, Math.min(5, Number(qty) || 1));
    if (!product || !option) {
      toast("That tier is missing from config.js.");
      return;
    }
    var items = loadCart();
    var lineId = productId + "::" + optionId;
    var found = items.find(function (line) { return line.lineId === lineId; });
    if (found) found.qty = Math.min(5, found.qty + amount);
    else items.push({ lineId: lineId, productId: productId, optionId: optionId, qty: amount });
    saveCart(items);
    if (!opts || opts.toast !== false) toast("Added " + product.name);
  }

  function toast(message) {
    var stack = document.getElementById("toasts");
    if (!stack) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-out");
      setTimeout(function () { el.remove(); }, 200);
    }, 3200);
  }

  function layerEl(name) {
    if (name === "cart") return document.getElementById("cart-drawer");
    if (name === "menu") return document.getElementById("mobile-nav");
    if (name === "search") return document.getElementById("search-modal");
    if (name === "quick") return document.getElementById("quick-modal");
    if (name === "login") return document.getElementById("login-modal");
    if (name === "pay") return document.getElementById("pay-modal");
    return null;
  }

  function openLayer(name) {
    active = name;
    document.getElementById("backdrop").classList.add("is-open");
    document.body.classList.add("is-locked");
    ["cart", "menu", "search", "quick", "login", "pay"].forEach(function (key) {
      var el = layerEl(key);
      if (el) el.classList.toggle("is-open", key === name);
    });
    var focusId = { search: "search-input", cart: "cart-close", menu: "menu-close", quick: "quick-close", login: "login-close", pay: "pay-close" }[name];
    var focus = document.getElementById(focusId);
    if (focus) setTimeout(function () { focus.focus(); }, 30);
    if (name === "search" && window.WGB_PAGE && window.WGB_PAGE.fillSearch) {
      window.WGB_PAGE.fillSearch(document.getElementById("search-input").value || "");
    }
  }

  function closeLayer() {
    active = null;
    var backdrop = document.getElementById("backdrop");
    if (backdrop) backdrop.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    ["cart", "menu", "search", "quick", "login", "pay"].forEach(function (key) {
      var el = layerEl(key);
      if (el) el.classList.remove("is-open");
    });
  }

  function selectedOptionFrom(button) {
    if (button.dataset.option) return button.dataset.option;
    var holder = document.querySelector("[data-selected-option]");
    return holder ? holder.getAttribute("data-selected-option") : "";
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-action]");
    if (!button) return;
    var action = button.getAttribute("data-action");
    if (action === "close-layer") closeLayer();
    else if (action === "open-cart") openLayer("cart");
    else if (action === "open-menu") openLayer("menu");
    else if (action === "open-search") openLayer("search");
    else if (action === "open-login") openLayer("login");
    else if (action === "open-pay") openLayer("pay");
    else if (action === "pay-stub") toast("No charge. Connect payments.start in js/config.js.");
    else if (action === "dismiss-announce") {
      var bar = document.getElementById("announce");
      if (bar) bar.remove();
      try { sessionStorage.setItem("wgb_announce_closed", "1"); } catch (err) { /* ignore */ }
    } else if (action === "inc") changeQty(button.getAttribute("data-line"), 1);
    else if (action === "dec") changeQty(button.getAttribute("data-line"), -1);
    else if (action === "remove") {
      saveCart(loadCart().filter(function (line) { return line.lineId !== button.getAttribute("data-line"); }));
      toast("Removed from cart");
    } else if (action === "add" || action === "buy") {
      var qtyEl = document.getElementById(button.getAttribute("data-qty-input") || "");
      var qty = qtyEl ? qtyEl.value : button.getAttribute("data-qty") || 1;
      addLine(button.getAttribute("data-product"), selectedOptionFrom(button), qty, { toast: action !== "buy" });
      if (action === "buy") location.href = "checkout.html";
    }
  });

  document.addEventListener("keydown", function (event) {
    var tag = event.target && event.target.tagName;
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (event.key === "/" && !typing) {
      event.preventDefault();
      openLayer("search");
    }
    if (event.key === "Escape") closeLayer();
  });

  window.addEventListener("scroll", function () {
    document.body.classList.toggle("is-scrolled", window.scrollY > 8);
  }, { passive: true });

  var headerMount = document.getElementById("chrome-header");
  var footerMount = document.getElementById("chrome-footer");
  var overlayMount = document.getElementById("chrome-overlays");
  if (headerMount) headerMount.innerHTML = headerHtml();
  if (footerMount) footerMount.innerHTML = footerHtml();
  if (overlayMount) overlayMount.innerHTML = overlaysHtml();
  try {
    if (sessionStorage.getItem("wgb_announce_closed") === "1") {
      var announce = document.getElementById("announce");
      if (announce) announce.remove();
    }
  } catch (err) { /* ignore */ }
  renderCart();
  updateCount();
  var currency = document.getElementById("currency-select");
  if (currency) {
    currency.addEventListener("change", function () {
      try { localStorage.setItem("wgb_currency", currency.value); } catch (err) { /* ignore */ }
      renderCart();
      if (window.WGB_PAGE && window.WGB_PAGE.refresh) window.WGB_PAGE.refresh();
      toast("Prices shown in " + currency.value + ". Rates in config are placeholders.");
    });
  }
  var loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      toast("This template does not send a login code.");
      closeLayer();
    });
  }

  window.WGB = {
    config: cfg,
    esc: esc,
    money: money,
    loadCart: loadCart,
    saveCart: saveCart,
    addLine: addLine,
    productById: productById,
    imageOf: imageOf,
    optionOf: optionOf,
    cartTotal: cartTotal,
    toast: toast,
    openLayer: openLayer,
    closeLayer: closeLayer
  };
})();
