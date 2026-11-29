/*
 * About view: overview, how it works, specs and fabrication, testing and safety,
 * build status and team / documents, as sub-tabs.
 */
(function () {
  "use strict";

  const App = window.App;
  const { $, el, icon, store, docUrl, setPath, selectTab, wireTabs, toast } = App;
  const { PROJECT, STATUS, TESTS, SAFETY, DOCS, REFERENCES } = window.SUB;

  let root;
  let tab = "overview";

  function initials(name) {
    return name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  function renderStatus() {
    const total = STATUS.done.length + STATUS.doing.length + STATUS.planned.length;
    $("#status-headline").textContent = PROJECT.headline + " · " + STATUS.done.length + " of " + total + " milestones done";
    const board = $("#status-board");
    board.textContent = "";
    const columns = [
      ["done", "Completed", STATUS.done, "check"],
      ["doing", "In progress", STATUS.doing, "reset"],
      ["planned", "Planned", STATUS.planned, "flag"]
    ];
    columns.forEach(([key, title, items, iconName]) => {
      board.append(
        el(
          "section",
          { class: "status-col " + key, "aria-label": title },
          el("h3", null, title, el("b", null, String(items.length))),
          el("ul", null, items.map((item) => el("li", null, icon(iconName), el("span", null, item))))
        )
      );
    });
  }

  function renderTests() {
    const box = $("#test-plan");
    box.textContent = "";
    TESTS.forEach((test, i) => {
      box.append(
        el(
          "article",
          { class: "test-card" },
          el("h3", null, el("span", { class: "test-num" }, String(i + 1)), test.name),
          el("p", null, test.method),
          el("p", { class: "record" }, "Record: " + test.record)
        )
      );
    });
  }

  function renderSafety() {
    const list = $("#safety-list");
    const state = store.get("safety", []);
    list.textContent = "";
    SAFETY.forEach((item, i) => {
      const checked = Boolean(state[i]);
      const input = el("input", { type: "checkbox", id: "safety-" + i });
      input.checked = checked;
      input.addEventListener("change", () => {
        const next = store.get("safety", []);
        next[i] = input.checked;
        store.set("safety", next);
        updateSafety();
      });
      list.append(
        el(
          "li",
          null,
          el(
            "label",
            { class: "check-item" + (checked ? " is-checked" : ""), for: "safety-" + i },
            input,
            el("span", { class: "check-box", "aria-hidden": "true" }, icon("check")),
            el("span", null, item)
          )
        )
      );
    });
    updateSafety();
  }

  function updateSafety() {
    const state = store.get("safety", []);
    const done = SAFETY.filter((_, i) => state[i]).length;
    $("#safety-progress").textContent = done + " / " + SAFETY.length;
    document.querySelectorAll("#safety-list .check-item").forEach((label, i) => {
      label.classList.toggle("is-checked", Boolean(state[i]));
    });
    const ok = $("#safety-ok");
    const wasHidden = ok.hidden;
    ok.hidden = done !== SAFETY.length;
    if (wasHidden && !ok.hidden) {
      toast("Safety checklist complete");
    }
  }

  function renderTeam() {
    const list = $("#team-list");
    list.textContent = "";
    PROJECT.team.forEach((name) => {
      list.append(el("li", null, el("span", { class: "avatar", "aria-hidden": "true" }, initials(name)), name));
    });

    const docs = $("#docs-list");
    docs.textContent = "";
    DOCS.forEach((doc) => {
      docs.append(
        el(
          "li",
          null,
          el(
            "a",
            { href: docUrl(doc.href), target: "_blank", rel: "noopener" },
            icon("doc"),
            el("span", null, el("strong", null, doc.title), el("small", null, doc.note)),
            icon("external")
          )
        )
      );
    });

    const refs = $("#refs-list");
    refs.textContent = "";
    REFERENCES.forEach((ref) => refs.append(el("li", null, ref)));
  }

  function showTab(id, options) {
    const opts = options || {};
    tab = selectTab(root, id);
    root.querySelectorAll("[data-panel] video").forEach((video) => {
      if (!video.closest("[data-panel]").hidden) {
        return;
      }
      video.pause();
    });
    if (!opts.keepPath) {
      setPath("about/" + tab);
    }
  }

  function init() {
    root = $("#view-about");
    wireTabs(root, (id) => showTab(id));
    renderStatus();
    renderTests();
    renderSafety();
    renderTeam();
    $("#safety-reset").addEventListener("click", () => {
      store.set("safety", []);
      renderSafety();
      toast("Checklist cleared");
    });
  }

  function enter(params) {
    showTab(params[0] || tab, { keepPath: Boolean(params[0]) });
  }

  function leave() {
    root.querySelectorAll("video").forEach((video) => video.pause());
  }

  App.registerView("about", { init, enter, leave });
})();
