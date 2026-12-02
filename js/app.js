(function () {
  var W = window.WGB;
  var cfg = W.config;
  var page = document.body.getAttribute("data-page");
  var state = { cat: "all", q: "", sort: "featured", stock: "all", letter: "ALL" };

  function categoryLabel(id) {
    var found = cfg.categories.find(function (item) { return item.id === id; });
    return found ? found.label : id;
  }

  function minPrice(product) {
    return Math.min.apply(null, product.options.map(function (option) { return Number(option.price); }));
  }

  function imageOf(product) {
    return product.image || "assets/placeholder.svg";
  }

  function setupReveal() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("wait");
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    nodes.forEach(function (node) {
      var rect = node.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        node.classList.add("wait");
        observer.observe(node);
      }
    });
  }

  function setupHero() {
    var word = document.getElementById("hero-word");
    var sub = document.getElementById("hero-sub");
    var line = document.getElementById("hero-line");
    var chips = document.getElementById("hero-chips");
    var stats = document.getElementById("stats");
    if (word) word.textContent = cfg.hero.words[0];
    if (line) line.textContent = cfg.hero.line;
    if (sub) sub.textContent = cfg.hero.subtitle;
    if (chips) {
      chips.innerHTML = cfg.hero.chips.map(function (chip) {
        return '<span class="chip">' + W.esc(chip) + "</span>";
      }).join("");
    }
    if (stats) {
      stats.innerHTML = cfg.stats.map(function (item) {
        return "<div><strong>" + W.esc(item.value) + "</strong><span>" + W.esc(item.label) + "</span></div>";
      }).join("");
    }
    if (!word || cfg.hero.words.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var index = 0;
    setInterval(function () {
      word.classList.add("is-out");
      setTimeout(function () {
        index = (index + 1) % cfg.hero.words.length;
        word.textContent = cfg.hero.words[index];
        word.classList.remove("is-out");
      }, 220);
    }, 2400);
  }

  function filtered() {
    var query = state.q.trim().toLowerCase();
    var list = cfg.products.slice();
    if (state.cat !== "all") list = list.filter(function (product) { return product.category === state.cat; });
    if (state.stock === "available") {
      list = list.filter(function (product) { return product.stockStatus === "available"; });
    }
    if (state.letter !== "ALL") {
      list = list.filter(function (product) { return product.name.toUpperCase().charAt(0) === state.letter; });
    }
    if (query) {
      list = list.filter(function (product) {
        var blob = [product.name, product.blurb, product.badge, categoryLabel(product.category)]
          .concat(product.options.map(function (option) { return option.name; }))
          .join(" ")
          .toLowerCase();
        return blob.indexOf(query) !== -1;
      });
    }
    function price(product) { return minPrice(product); }
    if (state.sort === "price-asc") list.sort(function (a, b) { return price(a) - price(b); });
    else if (state.sort === "price-desc") list.sort(function (a, b) { return price(b) - price(a); });
    else if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
    else list.sort(function (a, b) { return Number(Boolean(a.sold)) - Number(Boolean(b.sold)) || Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, undefined, { numeric: true }); });
    return list;
  }

  function cardHtml(product) {
    var href = "product.html?id=" + encodeURIComponent(product.id);
    return (
      '<article class="card' + (product.sold ? " is-sold" : "") + '">' +
        '<a class="card-media" href="' + href + '">' + (product.sold ? '<span class="sold-ribbon">SOLD</span>' : "") +
          '<img src="' + W.esc(imageOf(product)) + '" alt="' + W.esc(product.imageAlt || product.name) + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'">' +
          '<span class="card-view">' + (product.sold ? "View sold account" : "View service") + '</span></a>' +
        '<div class="card-body"><div class="card-top"><span class="badge">' + W.esc(product.badge || "Service") +
          '</span><span class="stock">' + W.esc(product.stockLabel || "") + "</span></div>" +
          '<h3><a href="' + href + '">' + W.esc(product.name) + "</a></h3>" +
          '<p class="muted">' + W.esc(product.blurb) + "</p>" +
          (product.sold
            ? '<div class="card-foot"><span class="price">Sold for ' + W.money(minPrice(product)) + "</span>" +
              '<button class="btn btn-ghost btn-small" type="button" disabled aria-disabled="true">Sold out</button></div></div></article>'
            : '<div class="card-foot"><span class="price">From ' + W.money(minPrice(product)) + "</span>" +
              '<button class="btn btn-ghost btn-small" type="button" data-action="quick" data-product="' + W.esc(product.id) + '">Options</button>' +
              "</div></div></article>")
    );
  }

  function renderGrid() {
    var grid = document.getElementById("product-grid");
    var empty = document.getElementById("catalog-empty");
    var count = document.getElementById("catalog-count");
    if (!grid) return;
    var list = filtered();
    grid.innerHTML = list.map(cardHtml).join("");
    if (empty) empty.hidden = list.length !== 0;
    if (count) {
      var noun = list.length === 1 ? "service" : "services";
      count.textContent = "Showing " + list.length + " " + noun;
    }
    Array.prototype.forEach.call(document.querySelectorAll("#category-tabs [data-cat]"), function (tab) {
      tab.setAttribute("aria-selected", tab.getAttribute("data-cat") === state.cat ? "true" : "false");
    });
  }

  function renderAlpha() {
    var mount = document.getElementById("alpha-filter");
    if (!mount) return;
    var letters = ["ALL"].concat("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
    mount.innerHTML = letters.map(function (letter) {
      return '<button type="button" data-letter="' + letter + '" aria-selected="' +
        (state.letter === letter ? "true" : "false") + '">' + letter + "</button>";
    }).join("");
  }

  function renderRail() {
    var mount = document.getElementById("category-rail");
    if (!mount) return;
    mount.innerHTML = cfg.categories.map(function (cat) {
      var sample = cfg.products.find(function (product) { return product.category === cat.id; });
      var count = cfg.products.filter(function (product) { return product.category === cat.id; }).length;
      var src = sample ? imageOf(sample) : "assets/placeholder.svg";
      return '<button type="button" class="rail-card" data-cat-jump="' + W.esc(cat.id) + '">' +
        '<img src="' + W.esc(src) + '" alt="">' +
        "<span><strong>" + W.esc(cat.label) + "</strong><small>" + count + " in this group</small></span></button>";
    }).join("");
  }

  function renderTabs() {
    var mount = document.getElementById("category-tabs");
    if (!mount) return;
    var tabs = [{ id: "all", label: "All services" }].concat(cfg.categories);
    mount.innerHTML = tabs.map(function (tab) {
      var total = tab.id === "all"
        ? cfg.products.length
        : cfg.products.filter(function (product) { return product.category === tab.id; }).length;
      return '<button type="button" role="tab" data-cat="' + W.esc(tab.id) + '" aria-selected="' +
        (tab.id === "all" ? "true" : "false") + '">' + W.esc(tab.label) + " · " + total + "</button>";
    }).join("");
  }

  function fillSearch(query) {
    var mount = document.getElementById("search-results");
    if (!mount) return;
    var q = String(query || "").trim().toLowerCase();
    var list = cfg.products.filter(function (product) {
      if (!q) return true;
      return (product.name + " " + product.blurb).toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) {
      mount.innerHTML = '<p class="empty">No services match that search. The shop currently has one template listing.</p>';
      return;
    }
    mount.innerHTML = list.map(function (product) {
      var href = "product.html?id=" + encodeURIComponent(product.id);
      return '<a class="search-hit" href="' + href + '"><strong>' + W.esc(product.name) +
        "</strong><span class=\"muted\">" + W.esc(categoryLabel(product.category)) + " · From " +
        W.money(minPrice(product)) + "</span></a>";
    }).join("");
  }

  function faqHtml(items, prefix) {
    return items.map(function (item, index) {
      var id = prefix + "-" + index;
      return '<div class="acc"><button class="acc-btn" type="button" aria-expanded="false" aria-controls="' + id +
        '" id="' + id + '-btn"><span>' + W.esc(item.q) + '</span><span class="acc-icon" aria-hidden="true"></span></button>' +
        '<div class="acc-panel" id="' + id + '" role="region"><p>' + W.esc(item.a) + "</p></div></div>";
    }).join("");
  }

  function renderFaqs(mountId, items, prefix) {
    var mount = document.getElementById(mountId);
    if (mount) mount.innerHTML = faqHtml(items, prefix);
  }

  function renderReviews(mountId) {
    var mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = cfg.vouches.map(function (item) {
      return '<article class="review"><span class="sample-tag">Sample</span><p>' + W.esc(item.text) +
        "</p><p class=\"muted\">" + W.esc(item.name) + " · " + W.esc(item.service) + "</p></article>";
    }).join("");
  }

  function openQuick(productId) {
    var product = W.productById(productId);
    var mount = document.getElementById("quick-body");
    if (!product || !mount) return;
    var title = document.getElementById("quick-title");
    if (title) title.textContent = product.name;
    mount.innerHTML =
      '<div class="quick-media"><img src="' + W.esc(imageOf(product)) + '" alt="' + W.esc(product.imageAlt || product.name) + '" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'"></div>' +
      '<p class="muted">' + W.esc(product.blurb) + "</p>" +
      (product.sold ? '<p class="sold-note"><span class="badge sold-badge">SOLD</span> ' + W.esc(product.stockLabel) + " for " + W.money(minPrice(product)) + ". Not available.</p>" : product.options.map(function (option) {
        return '<button class="option" type="button" data-action="add" data-product="' + W.esc(product.id) +
          '" data-option="' + W.esc(option.id) + '" data-qty="1"><span class="spread"><strong>' +
          W.esc(option.name) + "</strong><span>" + W.money(option.price) + "</span></span><small>" +
          W.esc(option.note) + "</small></button>";
      }).join("")) +
      '<a class="btn btn-ghost" href="product.html?id=' + encodeURIComponent(product.id) + '">Open the full page</a>';
    W.openLayer("quick");
  }

  function bindCatalog() {
    renderTabs();
    renderGrid();
    var search = document.getElementById("catalog-search");
    var sort = document.getElementById("catalog-sort");
    var stock = document.getElementById("catalog-stock");
    if (search) search.addEventListener("input", function () { state.q = search.value; renderGrid(); });
    if (sort) sort.addEventListener("change", function () { state.sort = sort.value; renderGrid(); });
    if (stock) stock.addEventListener("change", function () { state.stock = stock.value; renderGrid(); });
    renderAlpha();
    renderRail();
    document.addEventListener("click", function (event) {
      var letter = event.target.closest("#alpha-filter [data-letter]");
      if (letter) {
        state.letter = letter.getAttribute("data-letter");
        renderGrid();
        renderAlpha();
      }
      var jump = event.target.closest("[data-cat-jump]");
      if (jump) {
        state.cat = jump.getAttribute("data-cat-jump");
        state.letter = "ALL";
        renderGrid();
        renderAlpha();
        var catalog = document.getElementById("catalog");
        if (catalog) catalog.scrollIntoView({ behavior: "smooth" });
      }
    });
    document.addEventListener("click", function (event) {
      var tab = event.target.closest("#category-tabs [data-cat]");
      if (!tab) return;
      state.cat = tab.getAttribute("data-cat");
      renderGrid();
    });
    document.addEventListener("keydown", function (event) {
      var tab = event.target.closest("#category-tabs [data-cat]");
      if (!tab) return;
      var tabs = Array.prototype.slice.call(document.querySelectorAll("#category-tabs [data-cat]"));
      var index = tabs.indexOf(tab);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        var next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        next.click();
      }
    });
  }


  function telegramIcon() {
    return '<svg class="tg-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M21.43 2.62 1.88 10.16c-1.33.52-1.32 1.25-.24 1.56l5.03 1.57 11.65-7.35c.55-.33 1.05-.15.64.21L8.3 14.9l-.33 5.01c.48 0 .69-.22.95-.48l2.28-2.22 4.73 3.49c.87.48 1.5.23 1.71-.81l3.1-14.62c.32-1.27-.49-1.84-1.31-1.65z"/></svg>';
  }

  function closeLightbox() {
    var root = document.getElementById("media-lightbox");
    if (root) root.classList.remove("is-open");
    document.body.classList.remove("is-locked");
  }

  function openLightbox(src, alt) {
    var root = document.getElementById("media-lightbox");
    if (!root) {
      root = document.createElement("div");
      root.id = "media-lightbox";
      root.className = "media-lightbox";
      root.innerHTML = '<button type="button" class="media-lightbox__close" aria-label="Close">×</button><img alt="">';
      document.body.appendChild(root);
      root.addEventListener("click", function (event) {
        if (event.target === root || event.target.closest(".media-lightbox__close")) closeLightbox();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLightbox();
      });
    }
    var img = root.querySelector("img");
    img.src = src;
    img.alt = alt || "";
    root.classList.add("is-open");
    document.body.classList.add("is-locked");
  }

  function bindZoom(mount) {
    if (!mount || mount.dataset.zoomBound) return;
    mount.dataset.zoomBound = "1";
    mount.addEventListener("click", function (event) {
      var zoom = event.target.closest("[data-zoom]");
      if (!zoom) return;
      event.preventDefault();
      openLightbox(zoom.getAttribute("data-zoom"), zoom.getAttribute("data-alt") || "");
    });
  }

  function soldSpecList(product, option) {
    var rows = [["Price", W.money(option.price)]];
    if (product.soldDate) rows.push(["Sold on", product.soldDate]);
    (product.blurb || "").split(" · ").forEach(function (part) {
      if (part) rows.push(["Detail", part]);
    });
    return '<dl class="spec-list">' + rows.map(function (row) {
      return "<div><dt>" + W.esc(row[0]) + "</dt><dd>" + W.esc(row[1]) + "</dd></div>";
    }).join("") + "</dl>";
  }

  function relatedSold(product) {
    var sold = cfg.products.filter(function (item) { return item.sold; });
    var index = 0;
    sold.forEach(function (item, i) { if (item.id === product.id) index = i; });
    var out = [];
    var i;
    for (i = 1; i < sold.length && out.length < 4; i += 1) {
      out.push(sold[(index + i) % sold.length]);
    }
    return out;
  }

  function telegramProofBtn(product, className) {
    if (!product.telegramPost) return "";
    return '<a class="' + className + ' telegram-cta" href="' + W.esc(product.telegramPost) +
      '" target="_blank" rel="noopener noreferrer">' + telegramIcon() + "Sold proof on Telegram</a>";
  }

  function renderSoldProduct(mount, product) {
    var option = product.options[0];
    document.title = product.name + " · Sold · WHB";
    var album = imageOf(product);
    var related = relatedSold(product);
    var proof = product.proof
      ? '<section class="sold-proof-block"><h2>Payment proof</h2>' +
        '<button type="button" class="gallery-zoom" data-zoom="' + W.esc(product.proof) + '" data-alt="' +
        W.esc(product.proofAlt || (product.name + " payment proof")) + '">' +
        '<img src="' + W.esc(product.proof) + '" alt="' + W.esc(product.proofAlt || "Payment proof") +
        '" loading="lazy" decoding="async"></button></section>'
      : "";
    var relatedHtml = related.length
      ? '<section class="sold-related"><h2>More sold accounts</h2><div class="sold-related-grid">' +
        related.map(function (item) {
          return '<a class="sold-mini" href="product.html?id=' + encodeURIComponent(item.id) + '">' +
            '<img src="' + W.esc(imageOf(item)) + '" alt="' + W.esc(item.name) + '" loading="lazy" decoding="async">' +
            "<div><strong>" + W.esc(item.name) + '</strong><span class="muted">Sold for ' +
            W.money(minPrice(item)) + "</span></div></a>";
        }).join("") +
        '</div><p class="muted" style="margin-top:12px"><a href="sold.html">See all sold accounts</a></p></section>'
      : "";
    mount.innerHTML =
      '<p class="crumbs"><a href="index.html">Home</a> / <a href="sold.html">Sold accounts</a> / ' +
      W.esc(product.name) + "</p>" +
      '<div class="product-layout sold-product">' +
        '<div class="sold-hero-gallery"><button type="button" class="gallery-zoom" data-zoom="' +
        W.esc(album) + '" data-alt="' + W.esc(product.imageAlt || product.name) + '">' +
        '<img src="' + W.esc(album) + '" alt="' + W.esc(product.imageAlt || product.name) +
        '" decoding="async" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'">' +
        '<span class="gallery-zoom-hint">Tap to enlarge</span></button></div>' +
        '<div class="sold-product__info">' +
          '<span class="sold-badge-lg">SOLD</span>' +
          "<h1>" + W.esc(product.name) + "</h1>" +
          soldSpecList(product, option) +
          '<div class="buy-row">' +
            telegramProofBtn(product, "btn btn-primary") +
            '<a class="btn btn-ghost" href="index.html#catalog">Browse in-stock items</a>' +
            '<a class="btn btn-light" href="' + W.esc(cfg.telegram.url) + '" target="_blank" rel="noopener noreferrer">' +
            telegramIcon() + "Open @WHBCodm</a></div>" +
        "</div></div>" +
      proof +
      '<div class="split" style="margin-top:28px"><section class="prose"><h2>About this account</h2>' +
      product.paragraphs.map(function (para) { return "<p>" + W.esc(para) + "</p>"; }).join("") +
      "</section><section class=\"panel\"><h2>Included</h2><ul>" +
      product.includes.map(function (item) { return "<li>" + W.esc(item) + "</li>"; }).join("") +
      "</ul><h2>Delivery</h2><ul>" +
      product.delivery.map(function (item) { return "<li>" + W.esc(item) + "</li>"; }).join("") +
      "</ul></section></div>" +
      relatedHtml +
      '<section class="sold-buy-cta"><h2>Looking for an account?</h2>' +
      "<p>This listing is sold. Message the desk on Telegram or browse what is in stock now.</p>" +
      '<div class="buy-row"><a class="btn btn-primary telegram-cta" href="' + W.esc(cfg.telegram.url) +
      '" target="_blank" rel="noopener noreferrer">' + telegramIcon() + "Open @WHBCodm</a>" +
      '<a class="btn btn-ghost" href="index.html#catalog">Browse in-stock items</a></div></section>';
    bindZoom(mount);
  }

  function renderSoldGrid() {
    var mount = document.getElementById("sold-root");
    if (!mount) return;
    var sold = cfg.products.filter(function (product) { return product.sold; });
    var total = sold.reduce(function (sum, product) { return sum + minPrice(product); }, 0);
    mount.innerHTML =
      '<p class="crumbs"><a href="index.html">Home</a> / Sold accounts</p>' +
      '<div class="sold-page-head"><div><p class="eyebrow">Proof board</p>' +
      "<h1>Sold CODM NFA accounts</h1>" +
      '<p class="lede">Each listing is sold. Open one for screenshots and its Telegram proof post.</p></div>' +
      '<div class="sold-count"><span><strong>' + sold.length + "</strong><small>Accounts sold</small></span>" +
      "<span><strong>" + W.money(total) + "</strong><small>Total sold</small></span></div></div>" +
      '<div class="product-grid" id="sold-grid">' + sold.map(cardHtml).join("") + "</div>" +
      '<section class="sold-buy-cta" style="margin-top:28px"><h2>Want one like these?</h2>' +
      "<p>Message @WHBCodm or browse the in-stock services on the shop.</p>" +
      '<div class="buy-row"><a class="btn btn-primary telegram-cta" href="' + W.esc(cfg.telegram.url) +
      '" target="_blank" rel="noopener noreferrer">' + telegramIcon() + "Open @WHBCodm</a>" +
      '<a class="btn btn-ghost" href="index.html#catalog">Browse in-stock items</a></div></section>';
  }

  function renderProduct() {
    var mount = document.getElementById("product-root");
    if (!mount) return;
    var params = new URLSearchParams(location.search);
    var product = W.productById(params.get("id") || cfg.products[0].id);
    if (!product) {
      mount.innerHTML = '<div class="empty"><p>That service is not in js/config.js.</p><a class="btn btn-primary" href="index.html">Back home</a></div>';
      return;
    }
    if (product.sold) {
      renderSoldProduct(mount, product);
      injectLd({
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.blurb,
        brand: cfg.brand,
        offers: product.options.map(function (option) {
          return { "@type": "Offer", price: option.price, priceCurrency: cfg.currency, name: option.name,
            availability: "https://schema.org/SoldOut" };
        })
      });
      return;
    }
    var selected = product.options[0].id;
    function optionButtons() {
      return product.options.map(function (option) {
        var on = option.id === selected;
        return '<button class="option' + (on ? " is-selected" : "") + '" type="button" data-action="select-option" data-option="' +
          W.esc(option.id) + '"><span class="spread"><strong>' + W.esc(option.name) + "</strong><span>" +
          W.money(option.price) + "</span></span><small>" + W.esc(option.note) + "</small></button>";
      }).join("");
    }
    function selectedOption() {
      return product.options.find(function (option) { return option.id === selected; });
    }
    function paint() {
      var option = selectedOption();
      mount.innerHTML =
        '<p class="crumbs"><a href="index.html">Home</a> / <a href="index.html#catalog">' + W.esc(categoryLabel(product.category)) +
        "</a> / " + W.esc(product.name) + "</p>" +
        '<div class="product-layout"><div class="gallery' + (product.sold ? " is-sold sold-gallery" : "") + '">' +
        (product.sold
          ? '<figure><img src="' + W.esc(imageOf(product)) + '" alt="' + W.esc(product.imageAlt || product.name) + '" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'"><figcaption>Account screenshots</figcaption></figure>' +
            (product.proof ? '<figure><img src="' + W.esc(product.proof) + '" alt="' + W.esc(product.proofAlt || (product.name + " payment proof")) + '"><figcaption>Payment proof</figcaption></figure>' : "")
          : '<img src="' + W.esc(imageOf(product)) + '" alt="' + W.esc(product.imageAlt || product.name) + '" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'">') +
        '</div><div data-selected-option="' + W.esc(selected) + '">' +
        '<span class="badge' + (product.sold ? " sold-badge" : "") + '">' + W.esc(product.badge || "Service") + "</span>" +
        "<h1 class=\"page-hero\" style=\"padding:8px 0 0\">" + W.esc(product.name) + "</h1>" +
        '<p class="price" style="font-size:28px;margin:8px 0">' + (product.sold ? "Sold for " : "") + W.money(option.price) + "</p>" +
        '<p class="muted">' + W.esc(product.stockLabel || "") + (product.sold ? "" : " · " + W.esc(option.note)) + "</p>" +
        (product.sold
          ? '<div class="sold-panel"><strong>SOLD</strong><span>Sold for ' + W.money(option.price) + " on " + W.esc(product.soldDate) +
            '. This account is no longer available.</span></div>' +
            '<div class="buy-row"><button class="btn btn-primary" type="button" disabled aria-disabled="true">Sold out</button>' +
            '<a class="btn btn-ghost" href="index.html#catalog">Browse more</a>' +
            (product.telegramPost
              ? '<a class="btn btn-light" href="' + W.esc(product.telegramPost) + '" target="_blank" rel="noopener noreferrer">Sold proof on Telegram</a>'
              : '') +
            '<a class="btn btn-ghost" href="' + W.esc(cfg.support.url) + '" rel="noopener">Ask on Telegram</a></div></div></div>'
          : '<div id="option-list">' + optionButtons() + "</div>" +
        '<label class="field" for="qty">Quantity<input id="qty" type="number" min="1" max="5" value="1"></label>' +
        '<div class="buy-row"><button class="btn btn-primary" type="button" data-action="add" data-product="' +
        W.esc(product.id) + '" data-qty-input="qty">Add to cart</button>' +
        '<button class="btn btn-light" type="button" data-action="buy" data-product="' + W.esc(product.id) +
        '" data-qty-input="qty">Buy now</button>' +
        '<button class="btn btn-ghost" type="button" data-action="open-pay">Payment methods</button></div></div></div>') +
        '<div class="split" style="margin-top:22px"><section class="prose"><h2>' + (product.sold ? "About this account" : "About this service") + '</h2>' +
        product.paragraphs.map(function (para) { return "<p>" + W.esc(para) + "</p>"; }).join("") +
        "</section><section class=\"panel\"><h2>Included</h2><ul>" +
        product.includes.map(function (item) { return "<li>" + W.esc(item) + "</li>"; }).join("") +
        "</ul><h2>Delivery</h2><ul>" +
        product.delivery.map(function (item) { return "<li>" + W.esc(item) + "</li>"; }).join("") +
        "</ul></section></div>" +
        (product.sold ? "" : '<p class="editor-note">Edit this service’s name, price, and description in js/config.js. The photo is ' + W.esc(product.image) + '.</p>');
      var list = document.getElementById("option-list");
      if (list) {
        list.addEventListener("click", function (event) {
          var button = event.target.closest("[data-action='select-option']");
          if (!button) return;
          selected = button.getAttribute("data-option");
          paint();
        });
      }
    }
    paint();
    var data = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.blurb,
      brand: cfg.brand,
      offers: product.options.map(function (option) {
        return { "@type": "Offer", price: option.price, priceCurrency: cfg.currency, name: option.name,
          availability: product.sold ? "https://schema.org/SoldOut" : "https://schema.org/InStock" };
      })
    };
    injectLd(data);
  }

  function lineRows(items) {
    if (!items.length) return '<div class="empty"><p>Nothing to check out.</p><a class="btn btn-primary" href="index.html#catalog">Browse services</a></div>';
    return items.map(function (line) {
      var product = W.productById(line.productId);
      var option = W.optionOf(product, line.optionId);
      if (!product || !option) return "";
      return '<article class="line"><a class="line-thumb" href="product.html?id=' + encodeURIComponent(product.id) +
        '"><img src="' + W.esc(imageOf(product)) + '" alt="' + W.esc(product.imageAlt || product.name) +
        '" onerror="this.onerror=null;this.src=\'assets/placeholder.svg\'"></a><div><strong>' + W.esc(product.name) + '</strong><br><span class="muted">' +
        W.esc(option.name) + "</span></div><div><div class=\"qty\">" +
        '<button type="button" data-action="dec" data-line="' + W.esc(line.lineId) + '" aria-label="Decrease">−</button><span>' +
        W.esc(line.qty) + '</span><button type="button" data-action="inc" data-line="' + W.esc(line.lineId) +
        '" aria-label="Increase">+</button></div><strong>' + W.money(option.price * line.qty) + "</strong></div></article>";
    }).join("");
  }

  function renderCheckout(preserved) {
    var mount = document.getElementById("checkout-root");
    if (!mount) return;
    var items = W.loadCart();
    var contact = preserved || { player: "", telegram: cfg.telegram.handle, notes: "", agree: false };
    if (!items.length) {
      mount.innerHTML = '<header class="page-hero"><p class="eyebrow">Checkout</p><h1>Your cart is empty</h1>' +
        '<p class="lede">Add a CODM service before rehearsing payment.</p></header>' +
        '<a class="btn btn-primary" href="index.html#catalog">Browse services</a>';
      return;
    }
    mount.innerHTML =
      '<header class="page-hero"><p class="eyebrow">Checkout</p><h1>Rehearse the order</h1>' +
      '<p class="lede">This form stays in your browser. The pay button calls the hook in js/config.js and does not charge a card.</p></header>' +
      '<div class="checkout-grid"><form id="checkout-form" class="panel"><h2>Player details</h2>' +
      '<label class="field">In-game name<input id="player" name="player" required value="' + W.esc(contact.player) + '" autocomplete="nickname"></label>' +
      '<p class="field-error" id="err-player" hidden>Add the in-game name.</p>' +
      '<label class="field">Telegram<input id="telegram" name="telegram" required value="' + W.esc(contact.telegram) + '"></label>' +
      '<p class="field-error" id="err-telegram" hidden>Add a Telegram handle.</p>' +
      '<label class="field">Notes<textarea id="notes" maxlength="500">' + W.esc(contact.notes) + "</textarea></label>" +
      '<label class="check"><input id="agree" type="checkbox"' + (contact.agree ? " checked" : "") +
      "> I understand this template does not take payment until Tebex (or another provider) is connected.</label>" +
      '<p class="field-error" id="err-agree" hidden>Confirm the payment note before continuing.</p>' +
      '<button class="btn btn-primary" type="submit">Place rehearsal order</button></form>' +
      '<aside class="summary"><h2>Summary</h2><div id="checkout-lines">' + lineRows(items) + "</div>" +
      '<p class="spread"><span>Total</span><strong>' + W.money(W.cartTotal(items)) + "</strong></p>" +
      '<p class="todo-note">Hook: payments.start in js/config.js. Provider is “' + W.esc(cfg.payments.provider) + "”.</p></aside></div>";
    var form = document.getElementById("checkout-form");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitOrder();
    });
  }

  function readContact() {
    return {
      player: (document.getElementById("player") || {}).value || "",
      telegram: (document.getElementById("telegram") || {}).value || "",
      notes: (document.getElementById("notes") || {}).value || "",
      agree: Boolean(document.getElementById("agree") && document.getElementById("agree").checked)
    };
  }

  function submitOrder() {
    var contact = readContact();
    var player = document.getElementById("player");
    var telegram = document.getElementById("telegram");
    var ok = true;
    function flag(id, input, bad) {
      var note = document.getElementById(id);
      if (note) note.hidden = !bad;
      if (input) input.classList.toggle("is-invalid", bad);
      if (bad) ok = false;
    }
    flag("err-player", player, contact.player.trim().length < 2);
    flag("err-telegram", telegram, contact.telegram.trim().length < 2);
    flag("err-agree", null, !contact.agree);
    if (!ok) return;
    var items = W.loadCart();
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var id = "WHB-";
    for (var i = 0; i < 5; i += 1) id += alphabet[Math.floor(Math.random() * alphabet.length)];
    var order = {
      id: id,
      createdAt: new Date().toISOString(),
      currency: cfg.currency,
      lines: items.map(function (line) {
        var product = W.productById(line.productId);
        var option = W.optionOf(product, line.optionId);
        return {
          name: product ? product.name : line.productId,
          option: option ? option.name : line.optionId,
          qty: line.qty,
          unitPrice: option ? option.price : 0
        };
      }),
      contact: contact,
      total: W.cartTotal(items)
    };
    Promise.resolve()
      .then(function () { return cfg.payments.start(order); })
      .catch(function () {
        return { connected: false, message: "The payment hook threw an error. No charge was made." };
      })
      .then(function (result) {
        var payNote = result && result.connected
          ? (result.message || "The payment hook accepted this order. Confirm it in the provider dashboard.")
          : ((result && result.message) || "No charge was made.");
        try { localStorage.setItem("wgb_last_order_v1", JSON.stringify({ order: order, payment: result || null })); } catch (err) { /* ignore */ }
        W.saveCart([]);
        var mount = document.getElementById("checkout-root");
        var rows = order.lines.map(function (line) {
          return "<li>" + W.esc(line.qty) + " × " + W.esc(line.name) + " — " + W.esc(line.option) + "</li>";
        }).join("");
        var support = cfg.support || cfg.telegram;
        mount.innerHTML =
          '<header class="page-hero"><p class="eyebrow">Order received</p><h1>Thank you for shopping with ' + W.esc(cfg.brand) + "</h1>" +
          "<p class=\"lede\">Order " + W.esc(order.id) + ". " + W.esc(payNote) + "</p></header>" +
          '<article class="receipt"><ul>' + rows + "</ul><p class=\"spread\"><span>Total</span><strong>" +
          W.money(order.total) + "</strong></p><p class=\"muted\">Contact " + W.esc(order.contact.telegram) +
          " · " + W.esc(order.contact.player) + "</p></article>" +
          '<div class="buy-row"><button class="btn btn-ghost" type="button" id="copy-order">Copy order id</button>' +
          '<a class="btn btn-primary" href="' + W.esc(support.url) + '" target="_blank" rel="noopener noreferrer">Message ' +
          W.esc(support.handle) + "</a></div>";
        document.getElementById("copy-order").addEventListener("click", function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(order.id).then(function () { W.toast("Order id copied"); }, function () {
              W.toast(order.id);
            });
          } else W.toast(order.id);
        });
      });
  }

  function injectLd(data) {
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
  }

  document.addEventListener("click", function (event) {
    var quick = event.target.closest("[data-action='quick']");
    if (quick) openQuick(quick.getAttribute("data-product"));
    var acc = event.target.closest(".acc-btn");
    if (acc) {
      var open = acc.getAttribute("aria-expanded") === "true";
      acc.setAttribute("aria-expanded", open ? "false" : "true");
    }
  });

  var searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", function () { fillSearch(searchInput.value); });
  }

  window.WGB_PAGE = window.WGB_PAGE || {};
  window.WGB_PAGE.fillSearch = fillSearch;
  window.WGB_PAGE.openQuick = openQuick;
  window.WGB_PAGE.refresh = function () {
    renderGrid();
    if (page === "product") renderProduct();
  if (page === "sold") renderSoldGrid();
    if (page === "checkout" && document.getElementById("checkout-form")) renderCheckout(readContact());
  };

  if (page === "home") {
    setupHero();
    bindCatalog();
    renderFaqs("faq-preview", cfg.faqs.slice(0, 4), "home-faq");
    injectLd({
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      name: cfg.brand,
      url: cfg.url,
      email: cfg.email,
      description: cfg.hero.subtitle
    });
    var hash = location.hash.replace("#", "");
    if (hash === "quick" && cfg.products[0]) openQuick(cfg.products[0].id);
  }
  if (page === "product") renderProduct();
  if (page === "sold") renderSoldGrid();
  if (page === "checkout") {
    renderCheckout();
    window.WGB_PAGE.cartChanged = function () {
      if (document.getElementById("checkout-form")) renderCheckout(readContact());
    };
  }
  if (page === "faq") renderFaqs("faq-root", cfg.faqs, "faq");
  if (page === "vouches") {
    /* Real paired vouches are rendered by js/vouch-init.js from window.WHB_VOUCHES. */
  }
  if (page === "status") {
    var statusMount = document.getElementById("status-root");
    if (statusMount) {
      statusMount.innerHTML = cfg.products.map(function (product) {
        return '<article class="status-row panel"><a class="line-thumb" href="product.html?id=' +
          encodeURIComponent(product.id) + '"><img src="' + W.esc(imageOf(product)) + '" alt="' +
          W.esc(product.imageAlt || product.name) + '"></a><div><strong>' + W.esc(product.name) +
          '</strong><br><span class="muted">' + W.esc(categoryLabel(product.category)) + "</span></div><span>" +
          W.esc(product.stockLabel || "") + "</span></article>";
      }).join("");
    }
  }
  if (page === "contact") {
    var form = document.getElementById("contact-form");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var message = document.getElementById("message");
        if (!message || message.value.trim().length < 4) {
          W.toast("Write a short message, or use Telegram.");
          return;
        }
        form.reset();
        W.toast("This form stays on your device. Message " + cfg.telegram.handle + " for a real reply.");
      });
    }
  }

  setupReveal();
  fillSearch("");
})();
