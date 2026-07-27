(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  var burger = document.getElementById("navBurger");
  var mobile = document.getElementById("navMobile");
  if (burger && mobile) {
    burger.addEventListener("click", function () {
      var open = mobile.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobile.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobile.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Sticky nav shadow on scroll ---------- */
  var nav = document.getElementById("nav");
  window.addEventListener(
    "scroll",
    function () {
      var y = window.scrollY;
      if (nav) nav.style.boxShadow = y > 10 ? "0 8px 30px -14px rgba(0,0,0,0.6)" : "none";
    },
    { passive: true }
  );

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Count-up numbers ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var counterIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            counterIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) {
      counterIO.observe(el);
    });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Storm rating gauge ---------- */
  var gaugeFill = document.getElementById("gaugeFill");
  var gaugeSection = document.querySelector(".gauge");
  if (gaugeFill && gaugeSection) {
    var CIRCUMFERENCE = 2 * Math.PI * 92;
    var RATING_PERCENT = 0.8;
    var gaugeIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var offset = CIRCUMFERENCE * (1 - RATING_PERCENT);
            gaugeFill.style.strokeDasharray = CIRCUMFERENCE.toFixed(1);
            gaugeFill.style.strokeDashoffset = offset.toFixed(1);
            gaugeIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    gaugeIO.observe(gaugeSection);

    var ticksGroup = document.getElementById("gaugeTicks");
    if (ticksGroup) {
      var tickCount = 40;
      var svgns = "http://www.w3.org/2000/svg";
      for (var i = 0; i < tickCount; i++) {
        var angle = (i / tickCount) * 2 * Math.PI - Math.PI / 2;
        var r1 = 78, r2 = 84;
        var x1 = 110 + r1 * Math.cos(angle);
        var y1 = 110 + r1 * Math.sin(angle);
        var x2 = 110 + r2 * Math.cos(angle);
        var y2 = 110 + r2 * Math.sin(angle);
        var line = document.createElementNS(svgns, "line");
        line.setAttribute("x1", x1.toFixed(2));
        line.setAttribute("y1", y1.toFixed(2));
        line.setAttribute("x2", x2.toFixed(2));
        line.setAttribute("y2", y2.toFixed(2));
        line.setAttribute("stroke", i / tickCount <= RATING_PERCENT ? "rgba(232,199,102,0.35)" : "rgba(242,238,227,0.06)");
        line.setAttribute("stroke-width", "1.5");
        ticksGroup.appendChild(line);
      }
    }
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var btn = item.querySelector(".faq-item__q");
    btn.addEventListener("click", function () {
      var isOpen = item.getAttribute("data-open") === "true";
      faqItems.forEach(function (other) {
        other.setAttribute("data-open", "false");
        other.querySelector(".faq-item__q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.setAttribute("data-open", "true");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Custom video play button ---------- */
  var video = document.getElementById("promoVideo");
  var playBtn = document.getElementById("videoPlayBtn");
  var videoWrap = playBtn ? playBtn.closest(".video-wrap") : null;
  if (video && playBtn && videoWrap) {
    playBtn.addEventListener("click", function () {
      video.play();
    });
    video.addEventListener("play", function () {
      videoWrap.classList.add("is-playing");
    });
    video.addEventListener("pause", function () {
      videoWrap.classList.remove("is-playing");
    });
    video.addEventListener("ended", function () {
      videoWrap.classList.remove("is-playing");
    });
  }

  /* ---------- Contact form (demo-safe submit) ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector("button[type=submit] span");
      var original = btn ? btn.textContent : "";
      if (btn) btn.textContent = "Request Received ✓";
      form.querySelectorAll("input, select").forEach(function (el) {
        el.disabled = true;
      });
      setTimeout(function () {
        if (btn) btn.textContent = original;
        form.querySelectorAll("input, select").forEach(function (el) {
          el.disabled = false;
        });
        form.reset();
      }, 3200);
    });
  }
})();
