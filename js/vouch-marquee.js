/**
 * VouchMarquee — looping two-row vouch strip (vanilla JS, no build step).
 *
 * Data shape (vouches.json):
 *   Array<{ file: string, caption?: string, price?: string, date?: string, postId?: string }>
 *   `file` is used as the image src as-is (relative or absolute URL / path).
 *
 * Init (returns a Promise of the instance):
 *   VouchMarquee.init({
 *     mount: '#vouches',          // selector or Element (required)
 *     data: './vouches.json',     // URL string or already-parsed array (required)
 *     speed: 17,                  // row 1 px/s (default 17, ~3x slower than 52)
 *     speedAlt: 15,               // row 2 px/s (default 15, ~3x slower than 44)
 *     cardWidth: 640,             // px (default 640)
 *     gap: 20,                    // px (default 20)
 *     pauseOnHover: true          // default true
 *   }).then(function (m) {
 *     m.pause(); m.resume(); m.refresh(); m.destroy();
 *   });
 *
 * Auto-init (also runs on DOMContentLoaded):
 *   <div data-vouch-marquee data-src="./vouches.json"></div>
 *   Optional attrs: data-speed, data-speed-alt, data-card-width, data-gap,
 *                   data-pause-on-hover="false"
 *   VouchMarquee.autoInit();
 */
(function (root) {
  "use strict";

  var DEFAULTS = {
    speed: 17,
    speedAlt: 15,
    cardWidth: 640,
    gap: 20,
    pauseOnHover: true
  };

  var DRAG_THRESHOLD = 8;
  var instances = [];

  function toElement(mount) {
    if (!mount) return null;
    if (typeof mount === "string") return document.querySelector(mount);
    return mount.nodeType === 1 ? mount : null;
  }

  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(value) {
    if (!value) return "";
    var raw = String(value);
    var m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return raw;
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var month = months[Number(m[2]) - 1];
    if (!month) return raw;
    return month + " " + Number(m[3]) + ", " + m[1];
  }

  function loadData(data) {
    if (Array.isArray(data)) return Promise.resolve(data);
    if (typeof data === "string" && data) {
      return fetch(data, { credentials: "same-origin" }).then(function (res) {
        if (!res.ok) throw new Error("Failed to load vouches (" + res.status + ")");
        return res.json();
      });
    }
    return Promise.reject(new Error("VouchMarquee: `data` must be an array or a JSON URL"));
  }

  function normalize(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter(function (item) { return item && item.file; })
      .map(function (item, i) {
        return {
          file: String(item.file),
          caption: item.caption == null ? "" : String(item.caption),
          price: item.price == null ? "" : String(item.price),
          date: item.date == null ? "" : String(item.date),
          postId: item.postId == null ? "vouch-" + i : String(item.postId)
        };
      });
  }

  function createCard(item, index) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vouch-marquee__card";
    btn.dataset.index = String(index);
    btn.setAttribute(
      "aria-label",
      [item.caption, item.price, formatDate(item.date)].filter(Boolean).join(" · ") || "Vouch"
    );

    var media = document.createElement("div");
    media.className = "vouch-marquee__media";
    var img = document.createElement("img");
    img.src = item.file;
    img.alt = item.caption || "Vouch screenshot";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    media.appendChild(img);

    var meta = document.createElement("div");
    meta.className = "vouch-marquee__meta";
    meta.innerHTML =
      '<span class="vouch-marquee__caption">' + escapeHtml(item.caption) + "</span>" +
      '<span class="vouch-marquee__price">' + escapeHtml(item.price) + "</span>" +
      '<span class="vouch-marquee__date">' + escapeHtml(formatDate(item.date)) + "</span>";

    btn.appendChild(media);
    btn.appendChild(meta);
    return btn;
  }

  function appendSet(track, items) {
    var set = document.createElement("div");
    set.className = "vouch-marquee__set";
    items.forEach(function (item, i) {
      set.appendChild(createCard(item, i));
    });
    track.appendChild(set);
    return set;
  }

  function cycleWidth(track) {
    var set = track.querySelector(".vouch-marquee__set");
    return set ? set.getBoundingClientRect().width : 0;
  }

  function fillTrack(track, items, viewport) {
    var minWidth = Math.max(viewport.getBoundingClientRect().width * 2, 1);
    var guard = 0;
    while (track.scrollWidth < minWidth && guard < 16) {
      appendSet(track, items);
      guard += 1;
    }
    if (track.children.length < 2) appendSet(track, items);
  }

  function Lightbox() {
    var root = document.createElement("div");
    root.className = "vouch-marquee-lightbox";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Vouch preview");
    root.innerHTML =
      '<div class="vouch-marquee-lightbox__panel">' +
        '<button type="button" class="vouch-marquee-lightbox__close" aria-label="Close">&times;</button>' +
        '<button type="button" class="vouch-marquee-lightbox__nav vouch-marquee-lightbox__nav--prev" aria-label="Previous">&#8249;</button>' +
        '<button type="button" class="vouch-marquee-lightbox__nav vouch-marquee-lightbox__nav--next" aria-label="Next">&#8250;</button>' +
        '<div class="vouch-marquee-lightbox__img-wrap"><img alt=""></div>' +
        '<div class="vouch-marquee-lightbox__meta">' +
          '<div class="vouch-marquee-lightbox__caption"></div>' +
          '<div class="vouch-marquee-lightbox__price"></div>' +
          '<div class="vouch-marquee-lightbox__date"></div>' +
        "</div>" +
      "</div>";

    var img = root.querySelector("img");
    var caption = root.querySelector(".vouch-marquee-lightbox__caption");
    var price = root.querySelector(".vouch-marquee-lightbox__price");
    var date = root.querySelector(".vouch-marquee-lightbox__date");
    var closeBtn = root.querySelector(".vouch-marquee-lightbox__close");
    var prevBtn = root.querySelector(".vouch-marquee-lightbox__nav--prev");
    var nextBtn = root.querySelector(".vouch-marquee-lightbox__nav--next");

    var items = [];
    var index = 0;
    var lastFocus = null;

    function render() {
      if (!items.length) return;
      var item = items[index];
      img.src = item.file;
      img.alt = item.caption || "Vouch screenshot";
      caption.textContent = item.caption || "";
      price.textContent = item.price || "";
      date.textContent = formatDate(item.date);
      var many = items.length > 1;
      prevBtn.hidden = !many;
      nextBtn.hidden = !many;
    }

    function open(list, start) {
      items = list || [];
      if (!items.length) return;
      index = ((start || 0) % items.length + items.length) % items.length;
      lastFocus = document.activeElement;
      root.hidden = false;
      requestAnimationFrame(function () { root.classList.add("is-open"); });
      document.body.classList.add("vouch-marquee-lock");
      render();
      closeBtn.focus();
      document.addEventListener("keydown", onKey);
    }

    function close() {
      if (root.hidden) return;
      root.classList.remove("is-open");
      document.body.classList.remove("vouch-marquee-lock");
      document.removeEventListener("keydown", onKey);
      root.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function step(dir) {
      if (items.length < 2) return;
      index = (index + dir + items.length) % items.length;
      render();
    }

    function onKey(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () { step(-1); });
    nextBtn.addEventListener("click", function () { step(1); });
    root.addEventListener("click", function (e) {
      if (e.target === root) close();
    });

    document.body.appendChild(root);

    return {
      open: open,
      close: close,
      destroy: function () {
        close();
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  function createInstance(opts, items) {
    var mount = toElement(opts.mount);
    if (!mount) throw new Error("VouchMarquee: mount element not found");

    mount.classList.add("vouch-marquee");
    mount.innerHTML = "";
    if (opts.cardWidth) mount.style.setProperty("--vm-card-width", Number(opts.cardWidth) + "px");
    if (opts.gap) mount.style.setProperty("--vm-gap", Number(opts.gap) + "px");

    if (!items.length) {
      mount.innerHTML = '<p class="vouch-marquee__empty">No vouches to show.</p>';
      return {
        pause: function () {},
        resume: function () {},
        refresh: function () {},
        destroy: function () { mount.innerHTML = ""; mount.classList.remove("vouch-marquee"); }
      };
    }

    var viewport = document.createElement("div");
    viewport.className = "vouch-marquee__viewport";
    viewport.setAttribute("aria-label", "Customer vouches");

    var rowA = document.createElement("div");
    var rowB = document.createElement("div");
    rowA.className = "vouch-marquee__row";
    rowB.className = "vouch-marquee__row";
    var trackA = document.createElement("div");
    var trackB = document.createElement("div");
    trackA.className = "vouch-marquee__track";
    trackB.className = "vouch-marquee__track";

    var itemsB = items.slice().reverse();
    appendSet(trackA, items);
    appendSet(trackB, itemsB);
    rowA.appendChild(trackA);
    rowB.appendChild(trackB);
    viewport.appendChild(rowA);
    viewport.appendChild(rowB);
    mount.appendChild(viewport);

    /* Tracks must be in the document before measuring / cloning for a seamless loop. */
    fillTrack(trackA, items, viewport);
    fillTrack(trackB, itemsB, viewport);

    var lightbox = Lightbox();
    var reduced = prefersReduced();
    if (reduced) mount.classList.add("is-reduced");

    var state = {
      rows: [
        { track: trackA, offset: 0, speed: -Math.abs(Number(opts.speed) || DEFAULTS.speed), cycle: 0 },
        { track: trackB, offset: 0, speed: Math.abs(Number(opts.speedAlt) || DEFAULTS.speedAlt), cycle: 0 }
      ],
      paused: false,
      hoverPaused: false,
      dragging: false,
      dragRow: null,
      startX: 0,
      startOffset: 0,
      moved: 0,
      lastTs: 0,
      raf: 0,
      reduced: reduced,
      destroyed: false
    };

    function apply(row) {
      var cycle = row.cycle;
      if (cycle > 0) {
        row.offset = ((row.offset % cycle) + cycle) % cycle;
        if (row.offset > 0) row.offset -= cycle;
      }
      row.track.style.transform = "translate3d(" + row.offset + "px,0,0)";
    }

    function measure() {
      state.rows.forEach(function (row) {
        row.cycle = cycleWidth(row.track);
        apply(row);
      });
    }

    function tick(ts) {
      if (state.destroyed) return;
      state.raf = requestAnimationFrame(tick);
      if (state.reduced || state.paused || state.hoverPaused || state.dragging) {
        state.lastTs = ts;
        return;
      }
      var last = state.lastTs || ts;
      var dt = Math.min((ts - last) / 1000, 0.064);
      state.lastTs = ts;
      state.rows.forEach(function (row) {
        if (!row.cycle) return;
        row.offset += row.speed * dt;
        apply(row);
      });
    }

    function startLoop() {
      if (state.reduced || state.raf) return;
      state.lastTs = 0;
      state.raf = requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
    }

    function rowFromEvent(e) {
      var rowEl = e.target && e.target.closest ? e.target.closest(".vouch-marquee__row") : null;
      if (rowEl === rowA) return state.rows[0];
      if (rowEl === rowB) return state.rows[1];
      return null;
    }

    function onPointerDown(e) {
      if (state.reduced) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      var row = rowFromEvent(e);
      if (!row) return;
      state.dragging = false;
      state.dragRow = row;
      state.startX = e.clientX;
      state.startOffset = row.offset;
      state.moved = 0;
      try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
    }

    function onPointerMove(e) {
      if (!state.dragRow) return;
      var dx = e.clientX - state.startX;
      state.moved = Math.abs(dx);
      if (state.moved > DRAG_THRESHOLD) {
        state.dragging = true;
        viewport.classList.add("is-dragging");
      }
      if (state.dragging) {
        state.dragRow.offset = state.startOffset + dx;
        apply(state.dragRow);
      }
    }

    function onPointerUp(e) {
      if (!state.dragRow) return;
      state.dragRow = null;
      state.dragging = false;
      viewport.classList.remove("is-dragging");
      try {
        if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
          viewport.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}
    }

    function onClick(e) {
      if (state.moved > DRAG_THRESHOLD) {
        e.preventDefault();
        e.stopPropagation();
        state.moved = 0;
        return;
      }
      var card = e.target && e.target.closest ? e.target.closest(".vouch-marquee__card") : null;
      if (!card || !viewport.contains(card)) return;
      lightbox.open(items, Number(card.dataset.index || 0));
    }

    if (opts.pauseOnHover !== false) {
      viewport.addEventListener("mouseenter", function () { state.hoverPaused = true; });
      viewport.addEventListener("mouseleave", function () {
        if (!state.dragRow) state.hoverPaused = false;
      });
    }

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerUp);
    viewport.addEventListener("click", onClick);

    var ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(function () {
        fillTrack(trackA, items, viewport);
        fillTrack(trackB, itemsB, viewport);
        measure();
      });
      ro.observe(viewport);
    } else {
      window.addEventListener("resize", measure);
    }

    var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    function onMq(e) {
      state.reduced = !!(e && e.matches);
      mount.classList.toggle("is-reduced", state.reduced);
      if (state.reduced) {
        stopLoop();
        state.rows.forEach(function (row) {
          row.offset = 0;
          row.track.style.transform = "none";
        });
      } else {
        measure();
        startLoop();
      }
    }
    if (mq) {
      if (mq.addEventListener) mq.addEventListener("change", onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }

    measure();
    if (state.rows[1].cycle) {
      state.rows[1].offset = -state.rows[1].cycle * 0.35;
      apply(state.rows[1]);
    }
    startLoop();

    var api = {
      pause: function () { state.paused = true; },
      resume: function () { state.paused = false; state.lastTs = 0; },
      refresh: function () {
        fillTrack(trackA, items, viewport);
        fillTrack(trackB, itemsB, viewport);
        measure();
      },
      destroy: function () {
        if (state.destroyed) return;
        state.destroyed = true;
        stopLoop();
        lightbox.destroy();
        if (ro) ro.disconnect();
        else window.removeEventListener("resize", measure);
        if (mq) {
          if (mq.removeEventListener) mq.removeEventListener("change", onMq);
          else if (mq.removeListener) mq.removeListener(onMq);
        }
        document.body.classList.remove("vouch-marquee-lock");
        mount.innerHTML = "";
        mount.classList.remove("vouch-marquee", "is-reduced");
        instances = instances.filter(function (x) { return x !== api; });
      }
    };
    instances.push(api);
    return api;
  }

  function init(options) {
    var opts = {};
    var key;
    for (key in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, key)) opts[key] = DEFAULTS[key];
    if (options) for (key in options) if (Object.prototype.hasOwnProperty.call(options, key)) opts[key] = options[key];
    if (!toElement(opts.mount)) {
      return Promise.reject(new Error("VouchMarquee: mount element not found"));
    }
    return loadData(opts.data).then(function (raw) {
      return createInstance(opts, normalize(raw));
    });
  }

  function autoInit(rootEl) {
    var scope = rootEl && rootEl.querySelectorAll ? rootEl : document;
    var nodes = scope.querySelectorAll("[data-vouch-marquee]");
    var tasks = [];
    nodes.forEach(function (el) {
      if (el.getAttribute("data-vouch-ready") === "1") return;
      el.setAttribute("data-vouch-ready", "1");
      var src = el.getAttribute("data-src");
      var pause = el.getAttribute("data-pause-on-hover");
      tasks.push(init({
        mount: el,
        data: src,
        speed: el.getAttribute("data-speed") ? Number(el.getAttribute("data-speed")) : undefined,
        speedAlt: el.getAttribute("data-speed-alt") ? Number(el.getAttribute("data-speed-alt")) : undefined,
        cardWidth: el.getAttribute("data-card-width") ? Number(el.getAttribute("data-card-width")) : undefined,
        gap: el.getAttribute("data-gap") ? Number(el.getAttribute("data-gap")) : undefined,
        pauseOnHover: pause === "false" ? false : true
      }).catch(function (err) {
        el.removeAttribute("data-vouch-ready");
        console.error(err);
      }));
    });
    return Promise.all(tasks);
  }

  function onReady() {
    autoInit();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }

  root.VouchMarquee = {
    init: init,
    autoInit: autoInit
  };
})(typeof window !== "undefined" ? window : this);
