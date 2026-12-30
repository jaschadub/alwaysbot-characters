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

  var ACTS = {
    stand: "act=stand",
    walk: "act=walk",
    dance: "act=stand&trick=dance&mood=happy",
    sleep: "act=sleep&mood=asleep"
  };

  var frames = [];
  var ISSUES = "https://github.com/jaschadub/alwaysbot-characters/issues/";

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

  // Who drew it, behind an info icon: shown on hover, on keyboard focus and
  // on tap. Web addresses in the credit become links.
  function credit(item, id) {
    var node = document.getElementById("credit").content.firstElementChild.cloneNode(true);
    var button = node.querySelector("button");
    var note = node.querySelector(".credit__note");
    note.id = "credit-" + id;
    button.setAttribute("aria-label", "Who made " + item.name);
    button.setAttribute("aria-controls", note.id);

    var text = note.firstElementChild;
    text.append("by ");
    String(item.author || "").split(/(https:\/\/[^\s(),]+)/).forEach(function (part, i) {
      if (i % 2 === 0) { text.append(part); return; }
      var link = document.createElement("a");
      link.href = part;
      link.target = "_blank";
      link.rel = "noopener nofollow";
      link.textContent = part;
      text.append(link);
    });

    function show(open) {
      node.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
    }
    node.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "mouse") show(true);
    });
    node.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse" && !node.contains(document.activeElement)) show(false);
    });
    node.addEventListener("focusin", function () { show(true); });
    node.addEventListener("focusout", function (e) {
      if (!node.contains(e.relatedTarget)) show(false);
    });
    button.addEventListener("click", function () { show(true); });
    document.addEventListener("pointerdown", function (e) {
      if (!node.contains(e.target)) show(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") show(false);
    });
    return node;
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
    meta.append(credit(item, (builtIn ? "built-in-" : "") + item.id));
    var license = document.createElement("span");
    license.className = "license";
    license.textContent = item.license;
    meta.append(license);
    if (!builtIn) {
      var bytes = item.files.reduce(function (sum, f) { return sum + f.bytes; }, 0);
      meta.append(" · " + kb(bytes));
      if (/^\d{4}-\d{2}-\d{2}$/.test(item.added || "")) {
        var day = new Date(item.added + "T12:00:00");
        meta.append(" · added " + day.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }));
      }
    }
    // Votes are thumbs-up reactions on the pack's issue on GitHub, counted
    // once a day by the store's workflow; the link opens that issue.
    if (!builtIn && Number.isInteger(item.vote_issue) && item.vote_issue > 0) {
      var votes = Number.isInteger(item.popularity) && item.popularity > 0 ? item.popularity : 0;
      meta.append(" · ");
      var vote = document.createElement("a");
      vote.href = ISSUES + item.vote_issue;
      vote.target = "_blank";
      vote.rel = "noopener";
      vote.textContent = votes === 1 ? "1 vote" : votes + " votes";
      vote.title = "Vote for " + item.name + " with a thumbs-up on GitHub";
      meta.append(vote);
    }
    if (!builtIn && Number.isInteger(item.featured) && item.featured > 0) {
      meta.append(" · featured");
    }
    if (item.source && /^https:\/\//.test(item.source)) {
      meta.append(" · ");
      var from = document.createElement("a");
      from.href = item.source;
      from.target = "_blank";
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

  // The characters that ship with AlwaysBot, written by the same build from
  // AlwaysBot's own packs, so names and credits match the program.
  var builtIn = document.getElementById("built-in-cards");
  fetch("built-in.json", { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(function (packs) {
      (Array.isArray(packs) ? packs : []).forEach(function (item) {
        builtIn.append(card(item, true));
      });
    })
    .catch(function () {
      document.getElementById("built-in").hidden = true;
    });

  var shelf = document.getElementById("community-cards");
  var count = document.getElementById("community-count");
  // index.json holds only what every released AlwaysBot reads; the day
  // each pack joined lives in extras.json, which the page can go without.
  var extras = fetch("extras.json", { cache: "no-cache" })
    .then(function (response) { return response.ok ? response.json() : null; })
    .catch(function () { return null; });
  fetch("index.json", { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return Promise.all([response.json(), extras]);
    })
    .then(function (both) {
      var index = both[0];
      var more = (both[1] && both[1].packs && typeof both[1].packs === "object") ? both[1].packs : {};
      var packs = (index && Array.isArray(index.packs)) ? index.packs : [];
      packs.forEach(function (item) {
        var extra = Object.prototype.hasOwnProperty.call(more, item.id) ? more[item.id] : null;
        if (extra && typeof extra.added === "string") item.added = extra.added;
        // Votes and featured picks also live in extras.json.
        if (extra) {
          ["popularity", "featured", "vote_issue"].forEach(function (key) {
            if (Number.isInteger(extra[key])) item[key] = extra[key];
          });
        }
      });
      var cards = {};
      packs.forEach(function (item) {
        cards[item.id] = card(item, false);
      });
      // Newest first by the day each joined the store (packs without one
      // go last), popular (the maintainers' featured picks by rank, then
      // the most votes), or A to Z. Cards are moved, not redrawn, so the
      // moving previews keep going.
      var byName = function (a, b) { return a.name.localeCompare(b.name); };
      var rank = function (item) {
        return Number.isInteger(item.featured) && item.featured > 0 ? item.featured : Infinity;
      };
      var votes = function (item) {
        return Number.isInteger(item.popularity) && item.popularity > 0 ? item.popularity : 0;
      };
      var orders = {
        name: byName,
        newest: function (a, b) {
          return (b.added || "").localeCompare(a.added || "") || byName(a, b);
        },
        popular: function (a, b) {
          var ra = rank(a), rb = rank(b);
          if (ra !== rb) return ra < rb ? -1 : 1;
          return votes(b) - votes(a) || byName(a, b);
        }
      };
      var sort = document.getElementById("community-sort");
      function order(how) {
        packs.slice().sort(orders[how]).forEach(function (item) {
          shelf.append(cards[item.id]);
        });
        sort.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b.dataset.sort === how));
        });
      }
      sort.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () { order(b.dataset.sort); });
      });
      order("newest");
      sort.hidden = packs.length < 2;
      count.textContent = packs.length === 0 ? "none yet" : packs.length === 1 ? "1 character" : packs.length + " characters";
      document.getElementById("community-empty").hidden = packs.length > 0;
    })
    .catch(function () {
      count.textContent = "The list could not be loaded. Try again in a moment.";
    });
})();
