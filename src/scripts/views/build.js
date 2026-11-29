/*
 * Build story view: one step at a time with photos and videos,
 * a clickable stepper, keyboard / swipe navigation, autoplay and a full-screen present mode.
 */
(function () {
  "use strict";

  const App = window.App;
  const { $, $$, el, icon, store, mediaById, thumbSrc, lightbox, setPath, toast } = App;
  const { STEPS, PARTS } = window.SUB;
  const partName = Object.fromEntries(PARTS.map((part) => [part.id, part.name]));

  const AUTOPLAY_MS = 8000;

  let stepper;
  let card;
  let index = 0;
  let mediaIndex = 0;
  let autoplayTimer = null;

  function clamp(value) {
    return Math.max(0, Math.min(STEPS.length - 1, value));
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  function renderStepper() {
    const seen = store.get("seenSteps", []);
    $$(".step-dot", stepper).forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("is-active", active);
      dot.classList.toggle("is-seen", seen.includes(i + 1));
      if (active) {
        dot.setAttribute("aria-current", "step");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
    stepper.style.setProperty("--fill", (index / (STEPS.length - 1)) * 87.5 + "%");
  }

  function renderStage() {
    const step = STEPS[index];
    const id = step.media[mediaIndex];
    const item = mediaById[id];
    const stage = $(".step-stage", card);
    stage.textContent = "";
    if (item.type === "video") {
      stage.append(el("video", { src: item.src, poster: item.poster, controls: true, playsinline: true, preload: "metadata" }));
    } else {
      stage.append(
        el("div", { class: "stage-backdrop", style: "background-image: url('" + thumbSrc(item) + "')", "aria-hidden": "true" }),
        el(
          "button",
          { type: "button", class: "stage-img", "aria-label": "Enlarge: " + item.title, onclick: () => lightbox.open(id, step.media) },
          el("img", { src: thumbSrc(item), alt: item.title, width: item.w, height: item.h }),
          el("span", { class: "enlarge-hint" }, icon("zoom"), "Enlarge")
        )
      );
    }
    $(".stage-caption", card).textContent = item.caption;
    $$(".step-thumbs .thumb", card).forEach((thumb, i) => {
      thumb.setAttribute("aria-pressed", String(i === mediaIndex));
    });
  }

  function render() {
    const step = STEPS[index];
    renderStepper();
    card.textContent = "";

    const thumbs =
      step.media.length > 1
        ? el(
            "div",
            { class: "step-thumbs", role: "group", "aria-label": "Photos and videos of this step" },
            step.media.map((id, i) => {
              const item = mediaById[id];
              const button = el(
                "button",
                {
                  type: "button",
                  class: "thumb",
                  "aria-label": "Show " + item.title,
                  "aria-pressed": String(i === mediaIndex),
                  onclick: () => {
                    mediaIndex = i;
                    renderStage();
                  }
                },
                el("img", { src: thumbSrc(item), alt: "", loading: "lazy" })
              );
              if (item.type === "video") {
                button.append(el("span", { class: "thumb-play" }, icon("play")));
              }
              return button;
            })
          )
        : null;

    const media = el("div", { class: "step-media" }, el("div", { class: "step-stage" }), thumbs, el("p", { class: "stage-caption" }));

    const body = el(
      "div",
      { class: "step-body" },
      el(
        "div",
        { class: "step-meta" },
        el("span", { class: "phase phase-" + step.phase.toLowerCase() }, step.phase),
        el("span", { class: "step-count" }, "Step " + (index + 1) + " of " + STEPS.length),
        step.upcoming ? el("span", { class: "status status-warn" }, "Next up") : null
      ),
      el("h2", { class: "step-title" }, step.title),
      el("p", { class: "step-lede" }, step.short),
      el("p", null, step.text),
      step.points.length ? el("ul", { class: "step-points" }, step.points.map((point) => el("li", null, point))) : null,
      step.parts.length
        ? el(
            "div",
            { class: "step-parts" },
            el("span", { class: "muted" }, "See the parts:"),
            step.parts.map((id) => el("a", { class: "link-chip", href: "#explore/" + id }, icon("explore"), partName[id]))
          )
        : null
    );

    card.append(media, body);
    renderStage();

    $("#step-prev").disabled = index === 0;
    const next = $("#step-next");
    if (index === STEPS.length - 1) {
      next.querySelector("span").textContent = "Try the dive lab";
    } else {
      next.querySelector("span").textContent = "Next step";
    }
    $("#step-progress-text").textContent = "Step " + (index + 1) + " of " + STEPS.length;
  }

  function show(i, options) {
    const opts = options || {};
    const target = clamp(i);
    if (target !== index) {
      mediaIndex = 0;
    }
    index = target;
    render();
    store.addToSet("seenSteps", index + 1);
    store.set("lastStep", index + 1);
    if (!opts.keepPath) {
      setPath("build/" + (index + 1));
    }
    if (!opts.fromAutoplay) {
      stopAutoplay();
    }
  }

  function next() {
    if (index === STEPS.length - 1) {
      App.go("lab/float");
      return;
    }
    show(index + 1);
  }

  // ---------------------------------------------------------------------------
  // Autoplay and present mode
  // ---------------------------------------------------------------------------
  function setAutoplayButton(on) {
    const button = $("#step-play");
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("use").setAttribute("href", on ? "#i-pause" : "#i-play");
    button.querySelector("span").textContent = on ? "Pause" : "Autoplay";
  }

  function startAutoplay() {
    stopAutoplay();
    if (index === STEPS.length - 1) {
      show(0, { fromAutoplay: true });
    }
    setAutoplayButton(true);
    autoplayTimer = setInterval(() => {
      if (index >= STEPS.length - 1) {
        stopAutoplay();
        toast("End of the build story");
        return;
      }
      show(index + 1, { fromAutoplay: true });
    }, AUTOPLAY_MS);
    toast("Autoplay: a new step every 8 seconds");
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
    setAutoplayButton(false);
  }

  function togglePresent() {
    const area = $("#build-area");
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }
    if (area.classList.contains("is-presenting")) {
      area.classList.remove("is-presenting");
      return;
    }
    if (area.requestFullscreen) {
      area.requestFullscreen().catch(() => area.classList.add("is-presenting"));
    } else {
      area.classList.add("is-presenting");
    }
  }

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------
  function init() {
    stepper = $("#stepper");
    card = $("#step-card");

    STEPS.forEach((step, i) => {
      stepper.append(
        el(
          "li",
          null,
          el(
            "button",
            { type: "button", class: "step-dot", "aria-label": "Step " + (i + 1) + ": " + step.title, onclick: () => show(i) },
            el("span", { class: "dot-num" }, String(i + 1)),
            el("span", { class: "dot-label" }, step.title)
          )
        )
      );
    });

    $("#step-prev").addEventListener("click", () => show(index - 1));
    $("#step-next").addEventListener("click", next);
    $("#step-play").addEventListener("click", () => {
      if (autoplayTimer) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
    $("#step-present").addEventListener("click", togglePresent);

    // Swipe between steps on touch screens (not on the video controls).
    let startX = null;
    let startY = null;
    card.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" || event.target.closest("video, .step-thumbs")) {
        startX = null;
        return;
      }
      startX = event.clientX;
      startY = event.clientY;
    });
    card.addEventListener("pointerup", (event) => {
      if (startX === null) {
        return;
      }
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        show(index + (dx < 0 ? 1 : -1));
      }
    });
  }

  function enter(params) {
    const requested = parseInt(params[0], 10);
    if (requested >= 1 && requested <= STEPS.length) {
      show(requested - 1, { keepPath: true });
    } else {
      const last = store.get("lastStep", 1);
      show(clamp(last - 1));
    }
  }

  function leave() {
    stopAutoplay();
    $$("video", card).forEach((video) => video.pause());
    $("#build-area").classList.remove("is-presenting");
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  }

  function onKey(event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      show(0);
    } else if (event.key === "End") {
      event.preventDefault();
      show(STEPS.length - 1);
    } else if (event.key === "f" || event.key === "F") {
      togglePresent();
    } else if (event.key === "Escape") {
      $("#build-area").classList.remove("is-presenting");
    }
  }

  App.registerView("build", { init, enter, leave, onKey });
})();
