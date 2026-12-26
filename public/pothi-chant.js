/* ==========================================================================
   The Pothi - chanting view
   One name at a time through all 1,072. The place is kept apart from the
   reader's, so chanting and study do not disturb each other.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.getElementById("chant");
  if (!root) return;

  var KEY = "pothi-chant";
  var TOTAL = Number(root.dataset.total);
  var stage = document.getElementById("stage");
  var dev = document.getElementById("chantDev");
  var iast = document.getElementById("chantIast");
  var bar = document.getElementById("chantBar");
  var input = document.getElementById("chantNo");
  var prev = document.getElementById("chantPrev");
  var next = document.getElementById("chantNext");
  var restart = document.getElementById("chantRestart");
  var statusEl = document.getElementById("chantStatus");
  var awake = document.getElementById("chantAwake");
  var meaningEl = document.getElementById("chantMeaning");
  var toggle = document.getElementById("chantMeaningToggle");
  var planButton = document.getElementById("chantPlan");
  var planDialog = document.getElementById("planDialog");
  var MEANING_KEY = "pothi-chant-meaning";
  var PLAN_KEY = "pothi-chant-plan";
  var names = null;
  var meanings = null; // fetched only once a reader asks for them
  var showMeaning = false;
  var current = 1;
  var plan = null; // { perDay, day, from, reached }, see "The daily plan"

  function valid(value) {
    var n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= TOTAL ? n : 0;
  }

  // Shrink the name only as far as its longest word needs.
  function fit() {
    dev.style.fontSize = "";
    dev.style.width = "min-content";
    var needed = dev.scrollWidth;
    dev.style.width = "";
    var room = dev.parentElement.clientWidth;
    if (needed > room) {
      dev.style.fontSize = Math.floor((parseFloat(getComputedStyle(dev).fontSize) * room) / needed) + "px";
    }
  }

  function render() {
    var row = names[current - 1];
    dev.textContent = row[1];
    iast.textContent = row[2];
    input.value = String(current);
    bar.style.width = (current / TOTAL) * 100 + "%";
    prev.disabled = current === 1;
    next.disabled = current === TOTAL;
    restart.hidden = current === 1;
    statusEl.textContent = message();
    renderPlan();
    renderMeaning();
    fit();
    try { localStorage.setItem(KEY, String(current)); } catch (error) {}
  }

  /* The daily plan. `from` is where today's names begin and `reached` the
     furthest name turned to, one after another; jumping about does not count.
     A new day goes on after the last name reached if the day was finished, and
     from the name it stopped at if not, so missed days never pile up. */
  function today() {
    var now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
  }

  function planEnd() {
    return Math.min(plan.from + plan.perDay - 1, TOTAL);
  }

  function after(number) {
    return number >= TOTAL ? 1 : number + 1;
  }

  function readPlan() {
    try {
      var saved = JSON.parse(localStorage.getItem(PLAN_KEY));
      if (saved && saved.perDay > 0 && valid(saved.from) && valid(saved.reached)) return saved;
    } catch (error) {}
    return null;
  }

  function savePlan() {
    try {
      if (plan) localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
      else localStorage.removeItem(PLAN_KEY);
    } catch (error) {}
  }

  // True when a new day has begun and today's names have moved on.
  function turnDay() {
    if (!plan || plan.day === today()) return false;
    var from = plan.reached >= planEnd() ? after(plan.reached) : plan.reached;
    plan = { perDay: plan.perDay, day: today(), from: from, reached: from };
    savePlan();
    return true;
  }

  function startPlan(perDay, from) {
    plan = { perDay: perDay, day: today(), from: from, reached: from };
    savePlan();
  }

  function renderPlan() {
    if (!plan) planButton.textContent = "Daily plan";
    else {
      var size = planEnd() - plan.from + 1;
      planButton.textContent = "Today: " + Math.min(plan.reached - plan.from + 1, size) + " of " + size;
    }
  }

  function message() {
    if (plan && current === plan.reached && current >= planEnd()) {
      return "Today's names are complete. Tomorrow begins at name " + after(plan.reached).toLocaleString("en-US") + ".";
    }
    return current === TOTAL ? "This is the last of the 1,072 names." : "";
  }

  planButton.addEventListener("click", function () {
    if (!names) return;
    document.getElementById("planFrom").textContent = current.toLocaleString("en-US");
    document.getElementById("planStop").hidden = !plan;
    planDialog.querySelectorAll(".plan-choices button").forEach(function (button) {
      button.setAttribute("aria-pressed", String(Boolean(plan) && plan.perDay === Number(button.value)));
    });
    planDialog.returnValue = "";
    planDialog.showModal();
  });

  planDialog.addEventListener("close", function () {
    var choice = planDialog.returnValue;
    if (!choice) return;
    if (choice === "none") {
      plan = null;
      savePlan();
    } else if (!plan || plan.perDay !== Number(choice)) startPlan(Number(choice), current);
    render();
  });

  /* The meaning under the name: off until asked for, then remembered. */
  function renderMeaning() {
    toggle.setAttribute("aria-pressed", String(showMeaning));
    meaningEl.hidden = !(showMeaning && meanings);
    meaningEl.textContent = meaningEl.hidden ? "" : meanings[current - 1][4];
  }

  function setMeaning(on) {
    showMeaning = on;
    try { localStorage.setItem(MEANING_KEY, on ? "on" : "off"); } catch (error) {}
    renderMeaning();
    if (!on || meanings) return;
    getJson(root.dataset.meanings).then(
      function (rows) {
        meanings = rows; // [number, Devanagari, IAST, common spelling, meaning, slug, variants]
        renderMeaning();
      },
      function () {
        showMeaning = false;
        renderMeaning();
        statusEl.textContent = "Could not load the meanings. Check your connection and try again.";
      }
    );
  }

  toggle.addEventListener("click", function () {
    if (names) setMeaning(!showMeaning);
  });

  function go(target) {
    if (!names || !valid(target) || target === current) return;
    if (plan && target === current + 1 && current === plan.reached) {
      plan.reached = target;
      savePlan();
    }
    current = target;
    render();
  }

  prev.addEventListener("click", function () { go(current - 1); });
  next.addEventListener("click", function () { go(current + 1); });
  restart.addEventListener("click", function () {
    if (plan) startPlan(plan.perDay, 1);
    go(1);
    next.focus();
  });

  input.addEventListener("focus", function () { input.select(); });
  input.addEventListener("change", function () {
    if (valid(input.value)) go(Number(input.value));
    input.value = String(current);
  });

  // Tap for the next name; swipe either way.
  var startX = null;
  var startY = 0;
  var swiped = false;
  stage.addEventListener("touchstart", function (event) {
    swiped = false;
    startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    startY = event.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", function (event) {
    if (startX === null) return;
    var dx = event.changedTouches[0].clientX - startX;
    var dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    swiped = true;
    go(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  stage.addEventListener("click", function () {
    if (swiped) {
      swiped = false;
      return;
    }
    go(current + 1);
  });

  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target === input || planDialog.open) return;
    var onControl = event.target.closest && event.target.closest("a, button");
    if (event.key === "ArrowRight" || event.key === "PageDown") go(current + 1);
    else if (event.key === "ArrowLeft" || event.key === "PageUp") go(current - 1);
    else if (event.key === " " && !onControl) go(current + 1);
    else return;
    event.preventDefault();
  });

  /* Keep the screen on. The browser drops the lock whenever the page is hidden. */
  function stayAwake() {
    if (!navigator.wakeLock || document.visibilityState !== "visible") return;
    navigator.wakeLock.request("screen").then(
      function (lock) {
        awake.hidden = false;
        lock.addEventListener("release", function () { awake.hidden = true; });
      },
      function () { awake.hidden = true; }
    );
  }
  document.addEventListener("visibilitychange", function () {
    stayAwake();
    // A tab left open overnight: begin the new day's names.
    if (names && document.visibilityState === "visible" && turnDay()) {
      current = plan.from;
      render();
    }
  });
  stayAwake();

  window.addEventListener("resize", fit);
  document.addEventListener("pothi:text-size", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();

  function getJson(url) {
    return fetch(url).then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    });
  }

  function load() {
    statusEl.textContent = "";
    getJson(root.dataset.index)
      .then(function (payload) {
        names = payload.names; // [number, Devanagari, IAST, slug]
        var asked = valid(new URLSearchParams(window.location.search).get("name"));
        var saved = 0;
        try { saved = valid(localStorage.getItem(KEY)); } catch (error) {}
        plan = readPlan();
        turnDay();
        current = asked || (plan && plan.reached) || saved || 1;
        // A reload should return to the place reached, not to the name asked for.
        if (asked) window.history.replaceState(null, "", window.location.pathname);
        render();
        var wanted = null;
        try { wanted = localStorage.getItem(MEANING_KEY); } catch (error) {}
        if (wanted === "on") setMeaning(true);
      })
      .catch(function () {
        statusEl.textContent = "Could not load the names. ";
        var retry = document.createElement("button");
        retry.type = "button";
        retry.textContent = "Try again";
        retry.addEventListener("click", load);
        statusEl.appendChild(retry);
      });
  }
  load();
})();
