/*
 * Explore view: interactive side view of the submarine.
 * Select parts, pull the model apart (exploded view), toggle layers, and play find-the-part.
 */
(function () {
  "use strict";

  const App = window.App;
  const { $, $$, el, icon, store, mediaThumb, setPath, toast } = App;
  const { PARTS, STEPS } = window.SUB;
  const partById = Object.fromEntries(PARTS.map((part) => [part.id, part]));

  let root;
  let stage;
  let svg;
  let panel;
  let chipBox;
  let selected = null;
  let explode = 0;
  let explodeFrame = null;
  let mode = "explore";
  let labelsBeforeGame = true;

  const game = { order: [], round: 0, score: 0, firstTry: true, locked: false, finished: false };

  // ---------------------------------------------------------------------------
  // Selection
  // ---------------------------------------------------------------------------
  function partGroup(id) {
    return svg.querySelector('.part[data-part="' + id + '"]');
  }

  function select(id, options) {
    const opts = options || {};
    selected = id && partById[id] ? id : null;
    $$(".part", svg).forEach((group) => {
      const active = group.dataset.part === selected;
      group.classList.toggle("is-active", active);
      group.setAttribute("aria-pressed", String(active));
    });
    stage.classList.toggle("has-selection", Boolean(selected));
    $$(".part-chip", chipBox).forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.part === selected));
    });
    if (selected) {
      store.addToSet("exploredParts", selected);
      updateProgress();
    }
    renderPanel();
    if (!opts.keepPath) {
      setPath(selected ? "explore/" + selected : "explore");
    }
  }

  function stepPart(delta) {
    const index = selected ? PARTS.findIndex((part) => part.id === selected) : delta > 0 ? -1 : 0;
    const next = PARTS[(index + delta + PARTS.length) % PARTS.length];
    select(next.id);
    const chip = chipBox.querySelector('[data-part="' + next.id + '"]');
    if (chip && document.activeElement && document.activeElement.classList.contains("part-chip")) {
      chip.focus();
    }
  }

  function hover(id, on) {
    const group = partGroup(id);
    if (group) {
      group.classList.toggle("is-hover", on);
    }
  }

  // ---------------------------------------------------------------------------
  // Panel
  // ---------------------------------------------------------------------------
  function renderPanel() {
    panel.textContent = "";
    if (mode === "game") {
      renderGamePanel();
      return;
    }
    if (!selected) {
      panel.append(
        el("p", { class: "kicker" }, "Start here"),
        el("h2", { class: "panel-title" }, "Pick a part"),
        el("p", { class: "panel-text" }, "Tap any part of the submarine, a numbered pin, or a name below. You will see what it does, its status and the real photos."),
        el(
          "ul",
          { class: "tips" },
          el("li", null, icon("layers"), el("span", null, "Drag the slider to pull the submarine apart and see how it goes together.")),
          el("li", null, icon("wave"), el("span", null, "Switch on Forces to see buoyancy pushing up against the weight.")),
          el("li", null, icon("keyboard"), el("span", null, "Use the ← → keys to step through the parts, E to explode.")),
          el("li", null, icon("target"), el("span", null, "Ready? Try the find-the-part game at the top."))
        )
      );
      return;
    }
    const part = partById[selected];
    const index = PARTS.indexOf(part);
    panel.append(
      el(
        "div",
        { class: "panel-head" },
        el("span", { class: "num-badge" }, String(index + 1)),
        el("div", null, el("p", { class: "kicker" }, "Part " + (index + 1) + " of " + PARTS.length), el("h2", { class: "panel-title" }, part.title)),
        el("span", { class: "status status-" + part.tone }, part.status)
      ),
      el("p", { class: "panel-text" }, part.text),
      el(
        "dl",
        { class: "facts" },
        part.facts.map(([key, value]) => [
          el("dt", null, key),
          el("dd", { class: /to (measure|record)|pending/i.test(value) ? "is-pending" : null }, value)
        ])
      ),
      part.todo ? el("p", { class: "todo" }, icon("flag"), el("span", null, part.todo)) : null,
      el("div", { class: "panel-photos" }, part.photos.map((id) => mediaThumb(id, part.photos))),
      el(
        "div",
        { class: "panel-links" },
        part.steps.map((n) => el("a", { class: "link-chip", href: "#build/" + n }, icon("build"), "Step " + n + ": " + STEPS[n - 1].title))
      ),
      el(
        "div",
        { class: "panel-nav" },
        el("button", { type: "button", class: "btn btn-quiet btn-sm", onclick: () => stepPart(-1) }, icon("chevron-left"), "Previous part"),
        el("button", { type: "button", class: "btn btn-quiet btn-sm", onclick: () => stepPart(1) }, "Next part", icon("chevron-right"))
      )
    );
  }

  function renderChips() {
    chipBox.textContent = "";
    const seen = store.get("exploredParts", []);
    PARTS.forEach((part, index) => {
      chipBox.append(
        el(
          "button",
          {
            type: "button",
            class: "part-chip" + (seen.includes(part.id) ? " is-seen" : ""),
            dataset: { part: part.id },
            "aria-pressed": "false",
            onclick: () => onPartClick(part.id),
            onmouseenter: () => hover(part.id, true),
            onmouseleave: () => hover(part.id, false),
            onfocus: () => hover(part.id, true),
            onblur: () => hover(part.id, false)
          },
          el("span", { class: "chip-num" }, String(index + 1)),
          part.name,
          el("span", { class: "chip-seen", title: "Explored" }, icon("check"))
        )
      );
    });
  }

  function updateProgress() {
    const seen = store.get("exploredParts", []).filter((id) => partById[id]);
    $("#explored-count").textContent = String(seen.length);
    $("#explored-bar").style.width = (seen.length / PARTS.length) * 100 + "%";
    $$(".part-chip", chipBox).forEach((chip) => {
      chip.classList.toggle("is-seen", seen.includes(chip.dataset.part));
    });
    if (seen.length === PARTS.length && !store.get("exploredAllToast", false)) {
      store.set("exploredAllToast", true);
      toast("All 8 parts explored. Try the find-the-part game!");
    }
  }

  // ---------------------------------------------------------------------------
  // Exploded view
  // ---------------------------------------------------------------------------
  function setExplode(value) {
    explode = Math.max(0, Math.min(1, value));
    $$("[data-x]", svg).forEach((group) => {
      const [dx, dy] = group.dataset.x.split(",").map(Number);
      group.setAttribute("transform", "translate(" + (dx * explode).toFixed(1) + " " + (dy * explode).toFixed(1) + ")");
    });
    stage.style.setProperty("--explode", explode.toFixed(3));
    stage.classList.toggle("is-exploded", explode > 0.12);
    const range = $("#explode-range");
    range.value = String(Math.round(explode * 100));
    range.style.setProperty("--fill", Math.round(explode * 100) + "%");
    $("#explode-toggle").textContent = explode > 0.5 ? "Put it back together" : "Pull it apart";
  }

  function animateExplode(target) {
    cancelAnimationFrame(explodeFrame);
    if (App.reducedMotion.matches) {
      setExplode(target);
      return;
    }
    const start = explode;
    const startTime = performance.now();
    const duration = 750;
    const tick = (now) => {
      const k = Math.min(1, (now - startTime) / duration);
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setExplode(start + (target - start) * eased);
      if (k < 1) {
        explodeFrame = requestAnimationFrame(tick);
      }
    };
    explodeFrame = requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------------------
  // Find-the-part game
  // ---------------------------------------------------------------------------
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function setMode(next, options) {
    const opts = options || {};
    if (next === mode && !opts.force) {
      return;
    }
    mode = next;
    $$("[data-mode]", root).forEach((button) => {
      button.setAttribute("aria-selected", String(button.dataset.mode === mode));
    });
    root.classList.toggle("is-game", mode === "game");
    $("#game-bar").hidden = mode !== "game";
    const labelsButton = $('[data-layer="labels"]', root);
    if (mode === "game") {
      labelsBeforeGame = stage.classList.contains("show-labels");
      stage.classList.remove("show-labels");
      labelsButton.setAttribute("aria-pressed", "false");
      labelsButton.disabled = true;
      select(null, { keepPath: true });
      animateExplode(0);
      startGame();
      setPath("explore/game");
    } else {
      stage.classList.toggle("show-labels", labelsBeforeGame);
      labelsButton.setAttribute("aria-pressed", String(labelsBeforeGame));
      labelsButton.disabled = false;
      $$(".part", svg).forEach((group) => group.classList.remove("is-right", "is-wrong"));
      renderPanel();
      if (!opts.keepPath) {
        setPath("explore");
      }
    }
  }

  function startGame() {
    game.order = shuffle(PARTS.map((part) => part.id));
    game.round = 0;
    game.score = 0;
    game.finished = false;
    showRound();
  }

  function showRound() {
    $$(".part", svg).forEach((group) => group.classList.remove("is-right", "is-wrong"));
    if (game.round >= game.order.length) {
      finishGame();
      return;
    }
    const target = partById[game.order[game.round]];
    game.firstTry = true;
    game.locked = false;
    $("#game-target").textContent = target.name;
    $("#game-round").textContent = game.round + 1 + " / " + game.order.length;
    $("#game-score").textContent = String(game.score);
    $("#game-msg").textContent = "Tap it on the diagram.";
    $("#game-skip").hidden = false;
    renderPanel();
  }

  function flash(id, className) {
    const group = partGroup(id);
    if (!group) {
      return;
    }
    group.classList.remove(className);
    // Restart the animation.
    void group.getBoundingClientRect();
    group.classList.add(className);
    setTimeout(() => group.classList.remove(className), 900);
  }

  function guess(id) {
    if (game.locked || game.finished) {
      return;
    }
    const targetId = game.order[game.round];
    if (id === targetId) {
      if (game.firstTry) {
        game.score += 1;
      }
      game.locked = true;
      flash(id, "is-right");
      $("#game-score").textContent = String(game.score);
      $("#game-msg").textContent = game.firstTry ? "Correct, first try!" : "Got it.";
      setTimeout(() => {
        game.round += 1;
        showRound();
      }, 750);
    } else {
      game.firstTry = false;
      flash(id, "is-wrong");
      $("#game-msg").textContent = "Not quite: that is the " + partById[id].name.toLowerCase() + ". Try again.";
    }
  }

  function revealAnswer() {
    if (game.locked || game.finished) {
      return;
    }
    game.firstTry = false;
    game.locked = true;
    const targetId = game.order[game.round];
    flash(targetId, "is-right");
    $("#game-msg").textContent = "Here it is: the " + partById[targetId].name.toLowerCase() + ".";
    setTimeout(() => {
      game.round += 1;
      showRound();
    }, 1300);
  }

  function finishGame() {
    game.finished = true;
    const best = Math.max(store.get("gameBest", 0), game.score);
    store.set("gameBest", best);
    $("#game-target").textContent = "all done!";
    $("#game-round").textContent = game.order.length + " / " + game.order.length;
    $("#game-msg").textContent = "";
    $("#game-skip").hidden = true;
    renderPanel();
  }

  function renderGamePanel() {
    const best = store.get("gameBest", 0);
    if (game.finished) {
      const perfect = game.score === PARTS.length;
      panel.append(
        el("p", { class: "kicker" }, "Result"),
        el("p", { class: "score-big" }, game.score + " / " + PARTS.length),
        el("p", { class: "panel-text" }, perfect ? "Perfect: every part found on the first try." : "Parts found on the first try. Best so far: " + best + " / " + PARTS.length + "."),
        el(
          "div",
          { class: "panel-nav" },
          el("button", { type: "button", class: "btn btn-primary", onclick: () => startGame() }, icon("reset"), "Play again"),
          el("button", { type: "button", class: "btn btn-quiet", onclick: () => setMode("explore") }, "Back to explore")
        )
      );
      return;
    }
    panel.append(
      el("p", { class: "kicker" }, "Find-the-part game"),
      el("h2", { class: "panel-title" }, "How to play"),
      el(
        "ul",
        { class: "tips" },
        el("li", null, icon("target"), el("span", null, "The bar above names a part. Tap it on the diagram.")),
        el("li", null, icon("check"), el("span", null, "You score a point when you get it right first time.")),
        el("li", null, icon("about"), el("span", null, "Labels are hidden. Stuck? Press “Show me”."))
      ),
      el("p", { class: "note-small" }, "Best score in this browser: " + best + " / " + PARTS.length)
    );
  }

  function onPartClick(id) {
    if (mode === "game") {
      guess(id);
    } else {
      select(id);
    }
  }

  // ---------------------------------------------------------------------------
  // View lifecycle
  // ---------------------------------------------------------------------------
  function init() {
    root = $("#view-explore");
    stage = $("#sub-stage");
    svg = $("#sub-svg");
    panel = $("#part-panel");
    chipBox = $("#part-chips");

    $$(".part", svg).forEach((group) => {
      group.setAttribute("aria-pressed", "false");
      group.addEventListener("click", (event) => {
        event.stopPropagation();
        onPartClick(group.dataset.part);
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPartClick(group.dataset.part);
        }
      });
    });
    svg.addEventListener("click", () => {
      if (mode === "explore" && selected) {
        select(null);
      }
    });

    const range = $("#explode-range");
    range.addEventListener("input", () => {
      cancelAnimationFrame(explodeFrame);
      setExplode(Number(range.value) / 100);
    });
    $("#explode-toggle").addEventListener("click", () => animateExplode(explode > 0.5 ? 0 : 1));

    $$("[data-layer]", root).forEach((button) => {
      button.addEventListener("click", () => {
        const on = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(on));
        stage.classList.toggle("show-" + button.dataset.layer, on);
      });
    });

    $$("[data-mode]", root).forEach((button) => {
      button.addEventListener("click", () => setMode(button.dataset.mode));
    });
    $("#game-skip").addEventListener("click", revealAnswer);
    $("#game-quit").addEventListener("click", () => setMode("explore"));

    renderChips();
    updateProgress();
    setExplode(0);
    renderPanel();
  }

  function enter(params) {
    stage.classList.toggle("is-spinning", !App.reducedMotion.matches);
    const param = params[0];
    if (param === "game") {
      setMode("game");
      return;
    }
    if (mode === "game") {
      setMode("explore", { keepPath: true });
    }
    if (param && partById[param]) {
      select(param, { keepPath: true });
    } else if (!param && selected) {
      setPath("explore/" + selected);
    }
  }

  function leave() {
    stage.classList.remove("is-spinning");
  }

  function onKey(event) {
    if (mode !== "explore") {
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepPart(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepPart(-1);
    } else if (event.key === "e" || event.key === "E") {
      animateExplode(explode > 0.5 ? 0 : 1);
    } else if (event.key === "Escape" && selected) {
      select(null);
    }
  }

  App.registerView("explore", { init, enter, leave, onKey });
})();
