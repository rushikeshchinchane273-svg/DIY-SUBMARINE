/*
 * Media view: every photo and video, with category filters, search and the full-screen viewer.
 */
(function () {
  "use strict";

  const App = window.App;
  const { $, $$, el, icon, store, thumbSrc, lightbox, setPath } = App;
  const { CATEGORIES } = window.SUB;
  const MEDIA = App.galleryMedia;

  const FILTERS = [{ id: "all", label: "All" }].concat(CATEGORIES, [{ id: "video", label: "Videos" }]);

  let filter = "all";
  let query = "";
  let grid;

  function matches(item, filterId) {
    if (filterId === "all") {
      return true;
    }
    if (filterId === "video") {
      return item.type === "video";
    }
    return item.category === filterId;
  }

  function currentItems() {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return MEDIA.filter((item) => {
      if (!matches(item, filter)) {
        return false;
      }
      const text = (item.title + " " + item.caption + " " + item.kind).toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }

  function renderFilters() {
    const box = $("#media-filters");
    box.textContent = "";
    FILTERS.forEach((entry) => {
      const count = MEDIA.filter((item) => matches(item, entry.id)).length;
      box.append(
        el(
          "button",
          {
            type: "button",
            class: "filter-chip",
            "aria-pressed": String(entry.id === filter),
            onclick: () => setFilter(entry.id)
          },
          entry.id === "video" ? icon("video") : null,
          entry.label,
          el("small", null, String(count))
        )
      );
    });
  }

  function renderGrid() {
    const items = currentItems();
    const ids = items.map((item) => item.id);
    const seen = store.get("seenMedia", []);
    grid.textContent = "";
    if (!items.length) {
      grid.append(el("p", { class: "media-empty" }, "Nothing matches “" + query + "”. Try another word or pick All."));
    }
    items.forEach((item) => {
      const thumb = el(
        "button",
        { type: "button", class: "thumb", "aria-label": "Open " + item.title, onclick: () => lightbox.open(item.id, ids) },
        el("img", { src: thumbSrc(item), alt: item.caption, loading: "lazy", width: item.w, height: item.h })
      );
      if (item.type === "video") {
        thumb.append(el("span", { class: "thumb-play" }, icon("play")));
      }
      grid.append(
        el(
          "figure",
          { class: "media-card" },
          thumb,
          el(
            "figcaption",
            null,
            el(
              "span",
              { class: "media-meta" },
              el("span", { class: "chip" }, item.kind),
              seen.includes(item.id) ? el("span", { class: "seen-mark" }, icon("check"), "seen") : null
            ),
            el("strong", null, item.title)
          )
        )
      );
    });
    const total = MEDIA.length;
    $("#media-count").textContent = items.length === total ? "Showing all " + total + " photos and videos" : "Showing " + items.length + " of " + total;
  }

  function setFilter(id, options) {
    const opts = options || {};
    filter = FILTERS.some((entry) => entry.id === id) ? id : "all";
    $$(".filter-chip", $("#media-filters")).forEach((chip, i) => {
      chip.setAttribute("aria-pressed", String(FILTERS[i].id === filter));
    });
    renderGrid();
    if (!opts.keepPath) {
      setPath(filter === "all" ? "media" : "media/" + filter);
    }
  }

  function init() {
    grid = $("#media-grid");
    renderFilters();
    const search = $("#media-search");
    search.addEventListener("input", () => {
      query = search.value.trim();
      renderGrid();
    });
    $("#lightbox").addEventListener("close", () => {
      if (App.current() === "media") {
        renderGrid();
      }
    });
  }

  function enter(params) {
    setFilter(params[0] || filter, { keepPath: Boolean(params[0]) });
  }

  App.registerView("media", { init, enter });
})();
