// characters.alwaysbot.org: the theme chooser, the back-to-top button and
// the shelves of characters. The list is this site's own index.json, the
// same one AlwaysBot reads. Each character moves in a sandboxed frame that
// can run its animation but cannot reach this page. The theme choice stays
// in this browser (localStorage); nothing is sent anywhere.
(function () {
  "use strict";
  var root = document.documentElement;

  // ---- Theme

  var buttons = document.querySelectorAll("[data-set-theme]");
  var light = window.matchMedia("(prefers-color-scheme: light)");

  function chosen() {
    return root.dataset.theme || "system";
  }
  function look() {
    var now = chosen();
    if (now === "system") return light.matches ? "light" : "dark";
    return now;
  }
  function showTheme() {
    var now = chosen();
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.setTheme === now));
    });
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      var choice = b.dataset.setTheme;
      if (choice === "system") delete root.dataset.theme;
      else root.dataset.theme = choice;
      try {
        if (choice === "system") localStorage.removeItem("theme");
        else localStorage.setItem("theme", choice);
      } catch (e) {}
      showTheme();
      redrawAll();
    });
  });
  light.addEventListener("change", function () {
    redrawAll();
  });
  showTheme();

  // ---- Back to top: shown once the visitor is a screen or so down.

  var top = document.querySelector(".totop");
  if (top) {
    var tick = false;
    var update = function () {
      tick = false;
      top.classList.toggle("is-shown", window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", function () {
      if (!tick) { tick = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
    top.addEventListener("click", function (e) {
      e.preventDefault();
      var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      var bar = document.getElementById("top");
      if (bar) bar.querySelector("a").focus({ preventScroll: true });
    });
  }

  // ---- Characters

  var BUILT_IN = [
    { id: "robot", name: "Robot", description: "The original AlwaysBot: a screen face on a small metal body.", author: "AlwaysBot contributors", license: "Apache-2.0" },
    { id: "ferris", name: "Ferris", description: "Ferris the crab, the unofficial Rust mascot. Walks sideways.", author: "AlwaysBot contributors, after the original Ferris by Karen Rustad Tölva", license: "CC0-1.0" },
    { id: "cat", name: "Cat", description: "A little black kitten with big green eyes. Twitches its ears and swishes its tail.", author: "AlwaysBot contributors", license: "CC0-1.0" }
  ];

  var ACTS = {
    stand: "act=stand",
    walk: "act=walk",
    dance: "act=stand&trick=dance&mood=happy",
    sleep: "act=sleep&mood=asleep"
  };

  var frames = [];

  function draw(frame) {
    var src = frame.page + "?embed=1&" + ACTS[frame.act] + "&theme=" + look();
    if (frame.el.getAttribute("src") !== src) frame.el.setAttribute("src", src);
  }
  function redrawAll() {
    frames.forEach(draw);
  }

  function kb(bytes) {
    return Math.max(1, Math.ceil(bytes / 1024)) + " KB";
  }

  function card(item, builtIn) {
    var node = document.getElementById("card").content.firstElementChild.cloneNode(true);
    if (builtIn) node.classList.add("card--built-in");
    var frame = {
      el: node.querySelector("iframe"),
      page: "previews/" + (builtIn ? "built-in-" : "") + item.id + ".html",
      act: "stand"
    };
    frame.el.title = item.name + ", moving";
    frames.push(frame);
    draw(frame);

    var acts = node.querySelector(".acts");
    acts.setAttribute("aria-label", "Show " + item.name);
    acts.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        frame.act = b.dataset.act;
        acts.querySelectorAll("button").forEach(function (other) {
          other.setAttribute("aria-pressed", String(other === b));
        });
        draw(frame);
      });
    });

    node.querySelector(".card__name").textContent = item.name;
    node.querySelector(".card__about").textContent = item.description || "";

    var meta = node.querySelector(".card__meta");
    meta.append("by ");
    var who = document.createElement("b");
    who.textContent = item.author;
    meta.append(who, " · ");
    var licence = document.createElement("span");
    licence.className = "licence";
    licence.textContent = item.license;
    meta.append(licence);
    if (!builtIn) {
      var bytes = item.files.reduce(function (sum, f) { return sum + f.bytes; }, 0);
      meta.append(" · " + kb(bytes));
    }
    if (item.source && /^https:\/\//.test(item.source)) {
      meta.append(" · ");
      var from = document.createElement("a");
      from.href = item.source;
      from.rel = "noopener nofollow";
      from.textContent = "art source";
      meta.append(from);
    }

    var add = node.querySelector(".card__add");
    var command = builtIn
      ? "built in: Settings → Pet"
      : "alwaysbot character add " + item.id;
    add.querySelector("code").textContent = command;
    var copy = add.querySelector(".copy");
    if (builtIn) {
      copy.remove();
    } else {
      copy.setAttribute("aria-label", "Copy the command that adds " + item.name);
      copy.addEventListener("click", function () {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(command).then(function () {
          copy.textContent = "copied";
          setTimeout(function () { copy.textContent = "copy"; }, 1600);
        });
      });
    }
    return node;
  }

  var builtIn = document.getElementById("built-in-cards");
  BUILT_IN.forEach(function (item) {
    builtIn.append(card(item, true));
  });

  var shelf = document.getElementById("community-cards");
  var count = document.getElementById("community-count");
  fetch("index.json", { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(function (index) {
      var packs = (index && Array.isArray(index.packs)) ? index.packs : [];
      packs.sort(function (a, b) { return a.name.localeCompare(b.name); });
      packs.forEach(function (item) {
        shelf.append(card(item, false));
      });
      count.textContent = packs.length === 0 ? "none yet" : packs.length === 1 ? "1 character" : packs.length + " characters";
      document.getElementById("community-empty").hidden = packs.length > 0;
    })
    .catch(function () {
      count.textContent = "The list could not be loaded. Try again in a moment.";
    });
})();
