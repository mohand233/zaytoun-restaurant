/* Shared behaviour for the three demo sites. */
(function () {
  "use strict";

  /* ---------- sticky header ---------- */
  var head = document.getElementById("siteHead");
  var onScroll = function () {
    if (!head) return;
    head.classList.toggle("is-stuck", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") document.body.classList.remove("nav-open");
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealables = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealables.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealables.forEach(function (el) {
      el.classList.add("reveal");
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) {
      el.classList.add("is-in");
    });
  }
  // safety: never leave content invisible if the observer misses
  var revealVisible = function () {
    var vh = window.innerHeight;
    revealables.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 1.15) el.classList.add("is-in");
    });
  };
  window.addEventListener("load", revealVisible);
  setTimeout(revealVisible, 1200);
  setTimeout(function () {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      if (!el.dataset.started) {
        el.textContent =
          parseFloat(el.getAttribute("data-count")) + (el.getAttribute("data-suffix") || "");
      }
    });
  }, 1600);

  /* ---------- counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          el.dataset.started = "1";
          var target = parseFloat(el.getAttribute("data-count"));
          var suffix = el.getAttribute("data-suffix") || "";
          var dur = 1200;
          var start = performance.now();
          var step = function (now) {
            var p = Math.min((now - start) / dur, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            var val = target * eased;
            el.textContent =
              (target % 1 === 0 ? Math.round(val) : val.toFixed(1)) + suffix;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          co.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (c) {
      co.observe(c);
    });
  }

  /* ---------- lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lbImg = lightbox.querySelector("img");
    var lbCap = lightbox.querySelector(".lb-cap");
    document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
      trigger.addEventListener("click", function (e) {
        e.preventDefault();
        lbImg.src = trigger.getAttribute("href") || trigger.getAttribute("data-src");
        lbImg.alt = trigger.getAttribute("data-cap") || "";
        if (lbCap) lbCap.textContent = trigger.getAttribute("data-cap") || "";
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
      });
    });
    var close = function () {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
    };
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox || e.target.classList.contains("lb-close")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- filters / tabs ---------- */
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var buttons = group.querySelectorAll("[data-filter]");
    var items = document.querySelectorAll("[data-tags]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        var want = btn.getAttribute("data-filter");
        items.forEach(function (item) {
          var tags = (item.getAttribute("data-tags") || "").split(" ");
          var show = want === "all" || tags.indexOf(want) !== -1;
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  });

  document.querySelectorAll("[data-tab-group]").forEach(function (group) {
    var tabs = group.querySelectorAll("[data-tab]");
    var panels = document.querySelectorAll("[data-panel]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        var want = tab.getAttribute("data-tab");
        panels.forEach(function (p) {
          p.classList.toggle("is-hidden", p.getAttribute("data-panel") !== want);
        });
      });
    });
  });

  /* ---------- contact form ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    var note = document.getElementById("formNote");
    var label = form.querySelector(".btn-label");
    var original = label ? label.textContent : "Send";

    var validate = function () {
      var ok = true;
      form.querySelectorAll("[required]").forEach(function (input) {
        var field = input.closest(".field") || input.closest(".check");
        var valid =
          input.type === "checkbox"
            ? input.checked
            : input.type === "email"
            ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())
            : input.value.trim().length > 1;
        if (field) field.classList.toggle("has-error", !valid);
        if (!valid && ok) {
          ok = false;
          input.focus({ preventScroll: false });
        }
      });
      return ok;
    };

    form.querySelectorAll("input, textarea, select").forEach(function (input) {
      input.addEventListener("input", function () {
        var field = input.closest(".field") || input.closest(".check");
        if (field) field.classList.remove("has-error");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector('[name="company"]').value) return; // honeypot
      if (!validate()) {
        if (note) {
          note.textContent = "Please check the highlighted fields.";
          note.className = "form-note is-error";
        }
        return;
      }
      var data = Object.fromEntries(new FormData(form).entries());
      delete data.company;
      var endpoint = form.getAttribute("data-endpoint");
      var mailto = form.getAttribute("data-mailto");
      if (label) label.textContent = "Sending...";
      if (note) {
        note.textContent = "";
        note.className = "form-note";
      }

      var done = function () {
        form.classList.add("is-sent");
        if (note) {
          note.textContent =
            "Thank you, " + (data.name || "friend") +
            ". Your message is on its way and we reply within one working day.";
          note.className = "form-note is-ok";
        }
        if (label) label.textContent = "Message sent";
        form.reset();
        setTimeout(function () {
          if (label) label.textContent = original;
          form.classList.remove("is-sent");
        }, 6000);
      };

      var fallback = function () {
        var body =
          "Name: " + data.name + "\nPhone: " + data.phone + "\nEmail: " + data.email +
          "\nTopic: " + data.topic + "\n\n" + data.message;
        window.location.href =
          mailto + "?subject=" + encodeURIComponent("Website enquiry from " + data.name) +
          "&body=" + encodeURIComponent(body);
        if (label) label.textContent = original;
        if (note) {
          note.textContent = "Opening your email app so the message reaches us.";
          note.className = "form-note is-ok";
        }
      };

      if (!endpoint) return fallback();
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("bad status");
          return res.json().catch(function () {
            return { ok: true };
          });
        })
        .then(function (json) {
          if (json && json.ok === false) throw new Error("rejected");
          done();
        })
        .catch(fallback);
    });
  }

  /* ---------- year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
