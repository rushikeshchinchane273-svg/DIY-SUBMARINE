/*
 * DIY Submarine: shared building blocks.
 * Router (one view at a time, addressable by URL hash), theme, toasts, saved progress,
 * photo/video viewer, quick search and keyboard shortcuts. Plain JavaScript, no libraries.
 */
(function () {
  "use strict";

  const SUB = window.SUB;

  // ---------------------------------------------------------------------------
  // DOM helpers
  // ---------------------------------------------------------------------------
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) {
          continue;
        }
        if (key === "class") {
          node.className = value;
        } else if (key === "text") {
          node.textContent = value;
        } else if (key === "dataset") {
          Object.assign(node.dataset, value);
        } else if (key.startsWith("on") && typeof value === "function") {
          node.addEventListener(key.slice(2), value);
        } else if (value === true) {
          node.setAttribute(key, "");
        } else {
          node.setAttribute(key, value);
        }
      }
    }
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) {
        continue;
      }
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  function icon(name, extraClass) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "icon" + (extraClass ? " " + extraClass : ""));
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#i-" + name);
    svg.appendChild(use);
    return svg;
  }

  function isTyping(target) {
    if (!target) {
      return false;
    }
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---------------------------------------------------------------------------
  // Saved progress (this browser only)
  // ---------------------------------------------------------------------------
  const STORE_PREFIX = "diysub:";
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(STORE_PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
      } catch (error) {
        // Storage unavailable (private mode): progress is simply not remembered.
      }
      document.dispatchEvent(new CustomEvent("sub:progress", { detail: { key } }));
    },
    addToSet(key, value) {
      const list = store.get(key, []);
      if (!list.includes(value)) {
        list.push(value);
        store.set(key, list);
      }
      return list;
    }
  };

  // ---------------------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------------------
  let toastTimer = null;

  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("is-visible"), 2600);
  }

  // ---------------------------------------------------------------------------
  // GitHub links: on https://<user>.github.io/<repo>/ the source is github.com/<user>/<repo>
  // ---------------------------------------------------------------------------
  function repoUrl() {
    const host = location.hostname;
    if (!host.endsWith(".github.io")) {
      return null;
    }
    const user = host.replace(".github.io", "");
    const repo = location.pathname.split("/").filter(Boolean)[0];
    return "https://github.com/" + user + "/" + (repo || host);
  }

  function docUrl(href) {
    const repo = repoUrl();
    return repo ? repo + "/blob/main/" + href : href;
  }

  // ---------------------------------------------------------------------------
  // Media helpers
  // ---------------------------------------------------------------------------
  const mediaById = Object.fromEntries(SUB.MEDIA.map((item) => [item.id, item]));

  function thumbSrc(item) {
    if (item.thumb) {
      return item.thumb;
    }
    return item.type === "video" ? item.poster : "assets/images/thumbs/" + item.id + ".jpg";
  }

  function fullSrc(item) {
    if (item.full) {
      return item.full;
    }
    return item.type === "video" ? item.src : "assets/images/full/" + item.id + ".jpg";
  }

  // Everything shown in the Media view (the poster is opened from its own buttons).
  const galleryMedia = SUB.MEDIA.filter((item) => !item.hidden);

  // A clickable thumbnail that opens the viewer on a list of media ids.
  function mediaThumb(id, list, extraClass) {
    const item = mediaById[id];
    if (!item) {
      return null;
    }
    const button = el(
      "button",
      {
        type: "button",
        class: "thumb" + (extraClass ? " " + extraClass : ""),
        "aria-label": "Open " + item.title,
        onclick: () => lightbox.open(id, list)
      },
      el("img", { src: thumbSrc(item), alt: item.title, loading: "lazy", width: item.w, height: item.h })
    );
    if (item.type === "video") {
      button.append(el("span", { class: "thumb-play" }, icon("play")));
    }
    return button;
  }

  // ---------------------------------------------------------------------------
  // Lightbox: photos and videos, previous/next, swipe, zoom
  // ---------------------------------------------------------------------------
  const lightbox = {
    list: [],
    index: 0,
    dialog: null,

    init() {
      this.dialog = $("#lightbox");
      $("#lb-close").addEventListener("click", () => this.close());
      $("#lb-prev").addEventListener("click", () => this.step(-1));
      $("#lb-next").addEventListener("click", () => this.step(1));
      $("#lb-zoom").addEventListener("click", () => this.toggleZoom());
      this.dialog.addEventListener("click", (event) => {
        if (event.target === this.dialog) {
          this.close();
        }
      });
      this.dialog.addEventListener("close", () => {
        const video = $("video", $("#lb-stage"));
        if (video) {
          video.pause();
        }
      });
      this.dialog.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          this.step(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          this.step(1);
        }
      });
      // Swipe left / right on touch screens.
      const stage = $("#lb-stage");
      let startX = null;
      stage.addEventListener("pointerdown", (event) => {
        startX = event.clientX;
      });
      stage.addEventListener("pointerup", (event) => {
        if (startX === null) {
          return;
        }
        const dx = event.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 60 && !stage.classList.contains("is-zoomed")) {
          this.step(dx < 0 ? 1 : -1);
        }
      });
    },

    open(id, list) {
      this.list = (list && list.length ? list : galleryMedia.map((item) => item.id)).filter((x) => mediaById[x]);
      this.index = Math.max(0, this.list.indexOf(id));
      this.render();
      if (!this.dialog.open) {
        if (typeof this.dialog.showModal === "function") {
          this.dialog.showModal();
        } else {
          window.open(fullSrc(mediaById[id]), "_blank", "noopener");
        }
      }
    },

    step(delta) {
      if (this.list.length < 2) {
        return;
      }
      this.index = (this.index + delta + this.list.length) % this.list.length;
      this.render();
    },

    toggleZoom(force) {
      const stage = $("#lb-stage");
      const on = typeof force === "boolean" ? force : !stage.classList.contains("is-zoomed");
      stage.classList.toggle("is-zoomed", on);
      $("#lb-zoom").setAttribute("aria-pressed", String(on));
    },

    render() {
      const item = mediaById[this.list[this.index]];
      const stage = $("#lb-stage");
      stage.textContent = "";
      this.toggleZoom(false);
      if (item.type === "video") {
        stage.append(el("video", { src: item.src, poster: item.poster, controls: true, autoplay: true, playsinline: true, preload: "metadata" }));
        $("#lb-zoom").hidden = true;
      } else {
        const img = el("img", { src: fullSrc(item), alt: item.title });
        img.addEventListener("click", (event) => {
          const rect = img.getBoundingClientRect();
          img.style.transformOrigin = ((event.clientX - rect.left) / rect.width) * 100 + "% " + ((event.clientY - rect.top) / rect.height) * 100 + "%";
          this.toggleZoom();
        });
        stage.append(img);
        $("#lb-zoom").hidden = false;
      }
      $("#lb-kind").textContent = item.kind;
      $("#lb-title").textContent = item.title;
      $("#lb-caption").textContent = item.caption;
      $("#lb-count").textContent = this.list.length > 1 ? this.index + 1 + " / " + this.list.length : "";
      $("#lb-open").href = item.original || fullSrc(item);
      $("#lb-prev").hidden = this.list.length < 2;
      $("#lb-next").hidden = this.list.length < 2;
      if (!item.hidden) {
        store.addToSet("seenMedia", item.id);
      }
    },

    close() {
      if (this.dialog.open) {
        this.dialog.close();
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Router: #view/param/param
  // ---------------------------------------------------------------------------
  const VIEW_IDS = ["home", "explore", "build", "lab", "media", "about"];
  const VIEW_TITLES = {
    home: "",
    explore: "Explore",
    build: "Build story",
    lab: "Dive lab",
    media: "Photos & videos",
    about: "About the project"
  };
  // Section anchors of the previous one-page site, so old links still land in the right place.
  const LEGACY_ANCHORS = {
    top: "home",
    main: "home",
    problem: "about/overview",
    how: "about/how",
    "anatomy-section": "explore",
    anatomy: "explore",
    journey: "build",
    design: "about/specs",
    fabrication: "about/specs",
    buoyancy: "lab/float",
    testing: "about/testing",
    gallery: "media",
    status: "about/status",
    references: "about/team"
  };

  const viewHandlers = {};
  let currentView = null;
  let routedOnce = false;

  function registerView(id, handlers) {
    viewHandlers[id] = Object.assign({ ready: false }, handlers);
  }

  function parseHash() {
    let hash = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    if (LEGACY_ANCHORS[hash]) {
      hash = LEGACY_ANCHORS[hash];
    }
    const parts = hash.split("/").filter(Boolean);
    if (!VIEW_IDS.includes(parts[0])) {
      return { view: "home", params: [] };
    }
    return { view: parts[0], params: parts.slice(1) };
  }

  function go(path) {
    if (location.hash === "#" + path) {
      route();
    } else {
      location.hash = path;
    }
  }

  // Update the address bar for a state inside the current view, without a new history entry.
  function setPath(path) {
    if (location.hash !== "#" + path) {
      history.replaceState(null, "", "#" + path);
    }
  }

  function route() {
    const { view, params } = parseHash();
    const changed = view !== currentView;
    if (changed) {
      const previous = viewHandlers[currentView];
      if (previous && previous.leave) {
        previous.leave();
      }
      $$(".view").forEach((section) => {
        section.hidden = section.dataset.view !== view;
      });
      $$("[data-nav]").forEach((link) => {
        const active = link.dataset.nav === view;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      currentView = view;
      window.scrollTo(0, 0);
      document.title = (VIEW_TITLES[view] ? VIEW_TITLES[view] + " · " : "") + "DIY Submarine, Group 5";
    }
    const handler = viewHandlers[view];
    if (handler) {
      if (!handler.ready) {
        handler.ready = true;
        if (handler.init) {
          handler.init();
        }
      }
      if (handler.enter) {
        handler.enter(params, changed);
      }
    }
    if (changed && routedOnce) {
      const heading = $(".view:not([hidden]) h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }
    routedOnce = true;
  }

  function current() {
    return currentView;
  }

  // ---------------------------------------------------------------------------
  // Theme
  // ---------------------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = $('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#06131f" : "#f3f7fa");
    }
    const button = $("#theme-btn");
    if (button) {
      button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("title", theme === "dark" ? "Light theme (T)" : "Dark theme (T)");
    }
  }

  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("diysub-theme", next);
    } catch (error) {
      // Not remembered; still applied for this visit.
    }
    toast(next === "dark" ? "Dark theme" : "Light theme");
  }

  // ---------------------------------------------------------------------------
  // Quick search (Ctrl K or /)
  // ---------------------------------------------------------------------------
  const palette = {
    items: [],
    results: [],
    active: 0,

    init() {
      this.dialog = $("#palette");
      this.input = $("#palette-input");
      this.list = $("#palette-list");
      this.items = this.buildIndex();
      this.input.addEventListener("input", () => this.search());
      this.input.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          this.move(1);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          this.move(-1);
        } else if (event.key === "Enter") {
          event.preventDefault();
          this.choose(this.active);
        }
      });
      this.dialog.addEventListener("click", (event) => {
        if (event.target === this.dialog) {
          this.dialog.close();
        }
      });
    },

    buildIndex() {
      const items = [];
      const places = [
        ["home", "Home", "Start page", "home"],
        ["explore", "Explore the submarine", "Interactive diagram, exploded view, find-the-part game", "explore"],
        ["build", "Build story", "8 steps from CAD to tank test", "build"],
        ["lab/float", "Float or sink?", "Buoyancy and ballast simulator", "lab"],
        ["lab/drive", "Drive it", "Steer the two thrusters around a tank", "lab"],
        ["lab/quiz", "Quiz", "8 quick questions", "lab"],
        ["media", "Photos & videos", "Every lab photo and video", "media"],
        ["about/overview", "Overview", "The problem and the question", "about"],
        ["about/how", "How it works", "Buoyancy, trim, propulsion, sealing", "about"],
        ["about/specs", "Specs & fabrication", "Design specification, laser cutting, 3D printing", "about"],
        ["about/testing", "Testing & safety", "Tank test 01, next tests, safety checklist", "about"],
        ["about/status", "Build status", "Done, in progress, planned", "about"],
        ["about/team", "Team & documents", "Team, project guide, documents, references", "about"],
        ["about/poster", "Project poster", "36 × 24 in poster: view it or download the PDF to print", "doc"]
      ];
      places.forEach(([path, title, sub, iconName]) => {
        items.push({ group: "Go to", title, sub, icon: iconName, run: () => go(path) });
      });
      SUB.PARTS.forEach((part, index) => {
        items.push({
          group: "Part " + (index + 1),
          title: part.name,
          sub: part.summary,
          keywords: part.keywords,
          icon: "explore",
          run: () => go("explore/" + part.id)
        });
      });
      SUB.STEPS.forEach((step, index) => {
        items.push({
          group: "Step " + (index + 1),
          title: step.title,
          sub: step.short,
          icon: "build",
          run: () => go("build/" + (index + 1))
        });
      });
      galleryMedia.forEach((item) => {
        items.push({
          group: item.kind,
          title: item.title,
          sub: item.caption,
          thumb: thumbSrc(item),
          run: () => lightbox.open(item.id)
        });
      });
      SUB.DOCS.forEach((doc) => {
        items.push({
          group: "Document",
          title: doc.title,
          sub: doc.note,
          icon: "doc",
          run: () => window.open(docUrl(doc.href), "_blank", "noopener")
        });
      });
      return items;
    },

    open() {
      if (!this.dialog.open) {
        this.dialog.showModal();
      }
      this.input.value = "";
      this.search();
      this.input.focus();
    },

    search() {
      const query = this.input.value.trim().toLowerCase();
      if (!query) {
        this.results = this.items.filter((item) => item.group === "Go to" || item.group.startsWith("Part"));
      } else {
        const tokens = query.split(/\s+/);
        this.results = this.items
          .map((item) => {
            const title = item.title.toLowerCase();
            const haystack = (item.title + " " + item.sub + " " + (item.keywords || "") + " " + item.group).toLowerCase();
            if (!tokens.every((token) => haystack.includes(token))) {
              return null;
            }
            let score = 0;
            if (title.startsWith(query)) {
              score += 3;
            }
            if (title.includes(query)) {
              score += 2;
            }
            if (item.group === "Go to") {
              score += 1;
            }
            return { item, score };
          })
          .filter(Boolean)
          .sort((a, b) => b.score - a.score)
          .slice(0, 40)
          .map((entry) => entry.item);
      }
      this.active = 0;
      this.render();
    },

    render() {
      this.list.textContent = "";
      if (!this.results.length) {
        this.list.append(el("li", { class: "palette-empty" }, "Nothing found. Try “thruster”, “ballast” or “tank”."));
        return;
      }
      this.results.forEach((item, index) => {
        const visual = item.thumb
          ? el("img", { class: "palette-thumb", src: item.thumb, alt: "", loading: "lazy" })
          : el("span", { class: "palette-icon" }, icon(item.icon || "arrow"));
        const option = el(
          "li",
          {
            class: "palette-item" + (index === this.active ? " is-active" : ""),
            role: "option",
            id: "palette-opt-" + index,
            "aria-selected": String(index === this.active),
            onclick: () => this.choose(index),
            onmousemove: () => {
              if (this.active !== index) {
                this.active = index;
                this.highlight();
              }
            }
          },
          visual,
          el("span", { class: "palette-text" }, el("strong", null, item.title), el("small", null, item.sub)),
          el("span", { class: "palette-group" }, item.group)
        );
        this.list.append(option);
      });
      this.highlight();
    },

    highlight() {
      $$(".palette-item", this.list).forEach((node, index) => {
        const on = index === this.active;
        node.classList.toggle("is-active", on);
        node.setAttribute("aria-selected", String(on));
        if (on) {
          this.input.setAttribute("aria-activedescendant", node.id);
          node.scrollIntoView({ block: "nearest" });
        }
      });
    },

    move(delta) {
      if (!this.results.length) {
        return;
      }
      this.active = (this.active + delta + this.results.length) % this.results.length;
      this.highlight();
    },

    choose(index) {
      const item = this.results[index];
      if (!item) {
        return;
      }
      this.dialog.close();
      item.run();
    }
  };

  // ---------------------------------------------------------------------------
  // Keyboard shortcuts
  // ---------------------------------------------------------------------------
  function openShortcuts() {
    const dialog = $("#shortcuts");
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function anyDialogOpen() {
    return $$("dialog").some((dialog) => dialog.open);
  }

  function onGlobalKey(event) {
    const key = event.key;
    if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === "k") {
      event.preventDefault();
      palette.open();
      return;
    }
    if (anyDialogOpen() || isTyping(event.target) || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (key === "/") {
      event.preventDefault();
      palette.open();
    } else if (key === "?") {
      openShortcuts();
    } else if (key === "t" || key === "T") {
      toggleTheme();
    } else if (/^[1-6]$/.test(key)) {
      go(VIEW_IDS[Number(key) - 1]);
    } else {
      const handler = viewHandlers[currentView];
      if (handler && handler.onKey) {
        handler.onKey(event);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Share
  // ---------------------------------------------------------------------------
  async function share() {
    const data = { title: "DIY Submarine, Group 5", url: location.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch (error) {
        // Cancelled by the user.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Link copied to the clipboard");
    } catch (error) {
      toast(location.href);
    }
  }

  // ---------------------------------------------------------------------------
  // Sub-tabs (used by Dive lab and About): buttons [data-tab] inside [data-tabs]
  // ---------------------------------------------------------------------------
  function selectTab(container, id) {
    const tabs = $$("[data-tab]", container);
    const panels = $$("[data-panel]", container);
    const exists = tabs.some((tab) => tab.dataset.tab === id);
    const target = exists ? id : tabs[0].dataset.tab;
    tabs.forEach((tab) => {
      const on = tab.dataset.tab === target;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== target;
    });
    return target;
  }

  function wireTabs(container, onSelect) {
    const tabs = $$("[data-tab]", container);
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => onSelect(tab.dataset.tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        const next = tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        onSelect(next.dataset.tab);
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Start-up
  // ---------------------------------------------------------------------------
  function start() {
    applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
    $("#theme-btn").addEventListener("click", toggleTheme);
    $("#search-btn").addEventListener("click", () => palette.open());
    $$("[data-action='search']").forEach((button) => button.addEventListener("click", () => palette.open()));
    $("#share-btn").addEventListener("click", share);
    $("#help-btn").addEventListener("click", openShortcuts);
    $$("[data-action='shortcuts']").forEach((button) => button.addEventListener("click", openShortcuts));
    $$("dialog [data-close]").forEach((button) => {
      button.addEventListener("click", () => button.closest("dialog").close());
    });

    const repo = repoUrl();
    $$("a.doc-link").forEach((link) => {
      link.href = docUrl(link.getAttribute("href"));
      link.target = "_blank";
      link.rel = "noopener";
    });
    if (repo) {
      $$("a.repo-link").forEach((link) => {
        link.href = repo;
      });
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-media]");
      if (trigger) {
        lightbox.open(trigger.dataset.media, [trigger.dataset.media]);
      }
    });

    lightbox.init();
    palette.init();
    document.addEventListener("keydown", onGlobalKey);
    window.addEventListener("hashchange", route);
    route();
  }

  window.App = {
    $,
    $$,
    el,
    icon,
    store,
    toast,
    docUrl,
    repoUrl,
    mediaById,
    galleryMedia,
    thumbSrc,
    fullSrc,
    mediaThumb,
    lightbox,
    registerView,
    go,
    setPath,
    current,
    selectTab,
    wireTabs,
    reducedMotion,
    start
  };
})();
