/*
 * Home view: build progress, the visitor's own progress through the site, and the team.
 */
(function () {
  "use strict";

  const App = window.App;
  const { $, el, store } = App;
  const { PROJECT, STATUS, PARTS, STEPS, QUIZ } = window.SUB;
  const MEDIA = App.galleryMedia;

  const SVG_NS = "http://www.w3.org/2000/svg";

  function ring(done, doing, total) {
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.setAttribute("aria-hidden", "true");
    const make = (cls, length, offset) => {
      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("class", cls);
      circle.setAttribute("cx", "60");
      circle.setAttribute("cy", "60");
      circle.setAttribute("r", String(radius));
      if (length !== null) {
        circle.setAttribute("stroke-dasharray", length + " " + (circumference - length));
        circle.setAttribute("stroke-dashoffset", String(-offset));
      }
      return circle;
    };
    const doneLength = (done / total) * circumference;
    const doingLength = (doing / total) * circumference;
    svg.append(make("ring-bg", null, 0), make("ring-doing", Math.max(0, doingLength - 6), doneLength + 3), make("ring-done", Math.max(0, doneLength - 6), 3));
    return el(
      "div",
      { class: "ring" },
      svg,
      el("div", { class: "ring-label" }, el("b", null, Math.round((done / total) * 100) + "%"), el("span", null, "complete"))
    );
  }

  function renderStatus() {
    const total = STATUS.done.length + STATUS.doing.length + STATUS.planned.length;
    const box = $("#home-status");
    box.textContent = "";
    box.append(
      ring(STATUS.done.length, STATUS.doing.length, total),
      el(
        "div",
        null,
        el(
          "ul",
          { class: "status-legend" },
          el("li", null, el("i", { style: "background: var(--ok)" }), el("span", null, "Done"), el("b", null, String(STATUS.done.length))),
          el("li", null, el("i", { style: "background: var(--warn)" }), el("span", null, "In progress"), el("b", null, String(STATUS.doing.length))),
          el("li", null, el("i", { style: "background: var(--surface-3)" }), el("span", null, "Planned"), el("b", null, String(STATUS.planned.length)))
        ),
        el("p", { class: "status-next" }, "Next up: " + STATUS.doing[0].toLowerCase() + ", then " + STATUS.doing[1].toLowerCase() + ".")
      )
    );
  }

  function renderVisit() {
    const parts = store.get("exploredParts", []).filter((id) => PARTS.some((part) => part.id === id)).length;
    const steps = store.get("seenSteps", []).length;
    const media = store.get("seenMedia", []).length;
    const quizBest = store.get("quizBest", null);
    const driveBest = store.get("driveBest", null);
    const rows = [
      ["Parts explored", parts, PARTS.length],
      ["Build steps seen", Math.min(steps, STEPS.length), STEPS.length],
      ["Photos and videos opened", Math.min(media, MEDIA.length), MEDIA.length]
    ];
    const list = $("#home-visit");
    list.textContent = "";
    rows.forEach(([label, value, total]) => {
      list.append(
        el(
          "li",
          null,
          el("span", null, label),
          el("b", null, value + " / " + total),
          el("span", { class: "mini-bar", "aria-hidden": "true" }, el("i", { style: "width: " + (value / total) * 100 + "%" }))
        )
      );
    });
    list.append(
      el("li", null, el("span", null, "Quiz best"), el("b", null, quizBest === null ? "not tried" : quizBest + " / " + QUIZ.length)),
      el("li", null, el("span", null, "Drive mission best"), el("b", null, driveBest === null ? "not tried" : driveBest.toFixed(1) + " s"))
    );

    const resume = $("#home-continue");
    const last = store.get("lastStep", null);
    if (last) {
      resume.href = "#build/" + last;
      resume.textContent = "Continue the build story at step " + last;
    } else {
      resume.href = "#build/1";
      resume.textContent = "Start the build story";
    }
  }

  function renderTeam() {
    const list = $("#home-team");
    list.textContent = "";
    PROJECT.team.forEach((name) => {
      const initials = name
        .split(/\s+/)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      list.append(el("li", null, el("span", { class: "avatar", "aria-hidden": "true" }, initials), name));
    });
  }

  function init() {
    renderStatus();
    renderTeam();
    document.addEventListener("sub:progress", () => {
      if (App.current() === "home") {
        renderVisit();
      }
    });
  }

  function enter() {
    renderVisit();
    const video = document.querySelector(".hero-video");
    if (video && video.paused && !App.reducedMotion.matches) {
      const playing = video.play();
      if (playing && playing.catch) {
        playing.catch(() => {});
      }
    }
  }

  function leave() {
    const video = document.querySelector(".hero-video");
    if (video) {
      video.pause();
    }
  }

  App.registerView("home", { init, enter, leave });
})();
