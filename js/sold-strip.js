/* Two-row text strip: recently sold on top, current in-stock below.
   Each chip links to its product page. Hover (or a first tap on touch)
   shows a preview card; a click / second tap opens the listing. */
(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function priceOf(product) {
    return product.options && product.options[0] ? product.options[0].price : "";
  }

  function categoryLabel(cfg, id) {
    var list = (cfg && cfg.categories) || [];
    var i;
    for (i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i].label;
    }
    return id || "";
  }

  function lineOf(product, cfg) {
    var price = priceOf(product);
    var money = price === "" ? "" : "$" + price;
    if (product.sold) {
      return ["SOLD — " + product.name, product.blurb || "", money, product.soldDate || ""]
        .filter(Boolean)
        .join(" | ");
    }
    var stat = [categoryLabel(cfg, product.category), product.stockStatus === "available" ? "available" : (product.stockLabel || "")]
      .filter(Boolean)
      .join(" · ");
    return ["IN STOCK — " + product.name, stat, money].filter(Boolean).join(" | ");
  }

  function hrefOf(product) {
    return "product.html?id=" + encodeURIComponent(product.id);
  }

  function telegramIcon() {
    return '<svg class="tg-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M21.43 2.62 1.88 10.16c-1.33.52-1.32 1.25-.24 1.56l5.03 1.57 11.65-7.35c.55-.33 1.05-.15.64.21L8.3 14.9l-.33 5.01c.48 0 .69-.22.95-.48l2.28-2.22 4.73 3.49c.87.48 1.5.23 1.71-.81l3.1-14.62c.32-1.27-.49-1.84-1.31-1.65z"/></svg>';
  }

  function chipHtml(product, cfg) {
    var kind = product.sold ? "sold" : "stock";
    return (
      '<a class="sold-strip__chip is-' + kind + '" href="' + esc(hrefOf(product)) + '" data-product="' + esc(product.id) + '">' +
        esc(lineOf(product, cfg)) +
      "</a>"
    );
  }

  function fillRow(row, html, copies) {
    var track = document.createElement("div");
    track.className = "sold-strip__track";
    var set = "";
    var i;
    for (i = 0; i < copies; i += 1) set += html;
    track.innerHTML = set;
    row.appendChild(track);
  }

  function previewHtml(product, cfg) {
    var price = priceOf(product);
    var money = price === "" ? "" : "$" + price;
    var photos = '<img src="' + esc(product.image) + '" alt="" loading="lazy" decoding="async">';
    if (product.sold && product.proof) {
      photos += '<img src="' + esc(product.proof) + '" alt="" loading="lazy" decoding="async">';
    }
    var status = product.sold
      ? "Sold" + (product.soldDate ? " " + product.soldDate : "") + (money ? " · " + money : "")
      : (product.stockLabel || "Available") + (money ? " · " + money : "");
    var stat = product.sold ? (product.blurb || "") : categoryLabel(cfg, product.category);
    return (
      '<div class="strip-preview__photos' + (product.proof ? " has-proof" : "") + '">' + photos + "</div>" +
      '<span class="badge ' + (product.sold ? "sold-badge" : "stock-badge") + '">' +
        (product.sold ? "SOLD" : "IN STOCK") +
      "</span>" +
      "<strong>" + esc(product.name) + "</strong>" +
      (stat ? '<p class="muted">' + esc(stat) + "</p>" : "") +
      '<p class="strip-preview__status">' + esc(status) + "</p>" +
      '<div class="strip-preview__actions">' +
      '<a class="btn btn-primary btn-small strip-preview__cta" href="' + esc(hrefOf(product)) + '">View listing</a>' +
      (product.telegramPost
        ? '<a class="btn btn-ghost btn-small" href="' + esc(product.telegramPost) + '" target="_blank" rel="noopener noreferrer">' +
          telegramIcon() + " Sold proof on Telegram</a>"
        : "") +
      "</div>"
    );
  }

  function placePreview(preview, anchor) {
    var pad = 12;
    var width = Math.min(360, Math.max(240, window.innerWidth - pad * 2));
    preview.style.width = width + "px";
    preview.style.left = "0px";
    preview.style.top = "0px";
    preview.classList.add("is-open");
    var height = preview.getBoundingClientRect().height;
    var rect = anchor.getBoundingClientRect();
    var left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(pad, Math.min(left, window.innerWidth - width - pad));
    var top = rect.bottom + 10;
    if (top + height + pad > window.innerHeight) {
      var above = rect.top - height - 10;
      if (above >= pad) top = above;
      else top = Math.max(pad, window.innerHeight - height - pad);
    }
    preview.style.left = Math.round(left) + "px";
    preview.style.top = Math.round(top) + "px";
  }

  function coarsePointer() {
    return !!(window.matchMedia && window.matchMedia("(hover: none)").matches);
  }

  function init() {
    var mount = document.getElementById("sold-strip");
    var cfg = window.WGB_CONFIG;
    if (!mount || !cfg || !Array.isArray(cfg.products)) return;

    var sold = cfg.products.filter(function (product) { return product.sold; });
    var stock = cfg.products.filter(function (product) { return !product.sold; });
    if (!sold.length && !stock.length) return;

    var byId = {};
    cfg.products.forEach(function (product) { byId[product.id] = product; });

    mount.classList.add("sold-strip");
    mount.innerHTML =
      '<div class="sold-strip__viewport">' +
        (sold.length
          ? '<div class="sold-strip__block" data-row="sold">' +
              '<p class="sold-strip__label sold-strip__label--sold">' +
                '<span class="sold-strip__mark" aria-hidden="true">✓</span> Recently sold' +
              "</p>" +
              '<div class="sold-strip__row sold-strip__row--a" aria-label="Recently sold accounts"></div>' +
            "</div>"
          : "") +
        (stock.length
          ? '<div class="sold-strip__block" data-row="stock">' +
              '<p class="sold-strip__label sold-strip__label--stock">' +
                '<span class="sold-strip__dot" aria-hidden="true"></span> In stock now' +
              "</p>" +
              '<div class="sold-strip__row sold-strip__row--b" aria-label="In stock now"></div>' +
            "</div>"
          : "") +
      "</div>";

    if (sold.length) {
      fillRow(mount.querySelector(".sold-strip__row--a"), sold.map(function (p) { return chipHtml(p, cfg); }).join(""), sold.length < 8 ? 4 : 2);
    }
    if (stock.length) {
      fillRow(mount.querySelector(".sold-strip__row--b"), stock.map(function (p) { return chipHtml(p, cfg); }).join(""), Math.max(4, Math.ceil(16 / stock.length)));
    }

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mount.classList.add("is-static");
    }

    var preview = document.createElement("div");
    preview.className = "strip-preview";
    preview.setAttribute("role", "dialog");
    preview.setAttribute("aria-label", "Account preview");
    document.body.appendChild(preview);

    var openId = null;
    var hideTimer = null;

    function cancelHide() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    }

    function hidePreview() {
      cancelHide();
      openId = null;
      preview.classList.remove("is-open");
      mount.classList.remove("is-paused");
    }

    function scheduleHide() {
      cancelHide();
      hideTimer = setTimeout(hidePreview, 180);
    }

    function showPreview(anchor) {
      var product = byId[anchor.getAttribute("data-product")];
      if (!product) return;
      cancelHide();
      openId = product.id;
      preview.innerHTML = previewHtml(product, cfg);
      mount.classList.add("is-paused");
      placePreview(preview, anchor);
    }

    mount.addEventListener("mouseenter", function (event) {
      var chip = event.target.closest(".sold-strip__chip");
      if (!chip || coarsePointer()) return;
      showPreview(chip);
    }, true);

    mount.addEventListener("mouseleave", function (event) {
      var chip = event.target.closest(".sold-strip__chip");
      if (!chip || coarsePointer()) return;
      scheduleHide();
    }, true);

    preview.addEventListener("mouseenter", cancelHide);
    preview.addEventListener("mouseleave", function () {
      if (!coarsePointer()) scheduleHide();
    });

    mount.addEventListener("click", function (event) {
      var chip = event.target.closest(".sold-strip__chip");
      if (!chip) return;
      if (!coarsePointer()) return;
      var id = chip.getAttribute("data-product");
      if (openId !== id) {
        event.preventDefault();
        showPreview(chip);
      }
    });

    document.addEventListener("click", function (event) {
      if (!openId) return;
      if (event.target.closest(".strip-preview") || event.target.closest(".sold-strip__chip")) return;
      hidePreview();
    });

    window.addEventListener("scroll", function () {
      if (openId) hidePreview();
    }, true);
    window.addEventListener("resize", function () {
      if (openId) hidePreview();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
