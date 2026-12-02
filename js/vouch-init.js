/* Wire the vouch marquee. Prefer the embedded window.WHB_VOUCHES array so
   the strip still works when the site is opened with file:// and fetch of
   vouches.json is blocked. Falls back to fetching vouches.json on a server. */
(function () {
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(value) {
    if (!value) return "";
    var m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(value);
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var month = months[Number(m[2]) - 1];
    return month ? month + " " + Number(m[3]) + ", " + m[1] : String(value);
  }

  var embedded = Array.isArray(window.WHB_VOUCHES) && window.WHB_VOUCHES.length
    ? window.WHB_VOUCHES
    : null;

  var mount = document.getElementById("vouch-marquee");
  if (mount && window.VouchMarquee) {
    window.VouchMarquee.init({
      mount: mount,
      data: embedded || "vouches.json",
      cardWidth: 640,
      speed: 17,
      speedAlt: 15
    }).catch(function (err) {
      console.error(err);
    });
  }

  var grid = document.getElementById("vouch-grid");
  if (grid && embedded) {
    grid.innerHTML = embedded.map(function (item) {
      var title = [item.caption, item.price].filter(Boolean).join(" · ");
      return (
        '<figure class="vouch-grid-card">' +
          '<a href="' + esc(item.file) + '" target="_blank" rel="noopener noreferrer">' +
            '<img src="' + esc(item.file) + '" alt="' + esc(title || "Vouch") + '" loading="lazy" decoding="async" width="640" height="466">' +
          "</a>" +
          "<figcaption>" +
            '<span class="vouch-grid-caption">' + esc(item.caption || "") + "</span>" +
            '<span class="vouch-grid-meta">' +
              esc(item.price || "") +
              (item.price && item.date ? " · " : "") +
              esc(formatDate(item.date)) +
            "</span>" +
          "</figcaption>" +
        "</figure>"
      );
    }).join("");
  }
})();
