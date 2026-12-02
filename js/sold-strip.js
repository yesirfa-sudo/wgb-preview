/* Text-only sold-account strip. Each chip is a real link to that
   account's product page (album, details, and payment proof when we have it). */
(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function lineOf(product) {
    var price = product.options && product.options[0] ? product.options[0].price : "";
    var parts = [
      "SOLD — " + product.name,
      product.blurb || "",
      price === "" ? "" : "$" + price,
      product.soldDate || ""
    ].filter(Boolean);
    return parts.join(" | ");
  }

  function chip(product) {
    var href = "product.html?id=" + encodeURIComponent(product.id);
    return (
      '<a class="sold-strip__chip" href="' + esc(href) + '">' +
        esc(lineOf(product)) +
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

  function init() {
    var mount = document.getElementById("sold-strip");
    var cfg = window.WGB_CONFIG;
    if (!mount || !cfg || !Array.isArray(cfg.products)) return;

    var sold = cfg.products.filter(function (product) { return product.sold; });
    if (!sold.length) return;

    var html = sold.map(chip).join("");
    var copies = sold.length < 8 ? 4 : 2;
    mount.classList.add("sold-strip");
    mount.innerHTML =
      '<div class="sold-strip__viewport" aria-label="Sold CODM NFA accounts">' +
        '<div class="sold-strip__row sold-strip__row--a"></div>' +
        '<div class="sold-strip__row sold-strip__row--b"></div>' +
      "</div>";

    fillRow(mount.querySelector(".sold-strip__row--a"), html, copies);
    var mid = Math.ceil(sold.length / 2);
    var rotated = sold.slice(mid).concat(sold.slice(0, mid)).map(chip).join("");
    fillRow(mount.querySelector(".sold-strip__row--b"), rotated, copies);

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mount.classList.add("is-static");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
