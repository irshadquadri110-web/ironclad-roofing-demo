import { initRoof3D } from './roof3d.js';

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

  /* ---------- Contact form -> real Netlify Forms submission ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    function encode(data) {
      return Object.keys(data)
        .map(function (key) {
          return encodeURIComponent(key) + "=" + encodeURIComponent(data[key]);
        })
        .join("&");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = document.getElementById("contactSubmitBtn");
      var btnLabel = btn ? btn.querySelector("span") : null;
      var note = document.getElementById("contactFormNote");
      var original = btnLabel ? btnLabel.textContent : "";

      var formData = {};
      new FormData(form).forEach(function (value, key) {
        formData[key] = value;
      });

      if (btnLabel) btnLabel.textContent = "Sending…";
      form.querySelectorAll("input, select, button").forEach(function (el) {
        el.disabled = true;
      });

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode(formData)
      })
        .then(function () {
          if (btnLabel) btnLabel.textContent = "Request Received ✓";
          if (note) note.textContent = "Thanks — a real person will call you within 1 business hour.";
        })
        .catch(function () {
          if (btnLabel) btnLabel.textContent = "Try Again";
          if (note) note.textContent = "Something went wrong sending that. Please call us directly instead.";
        })
        .finally(function () {
          setTimeout(function () {
            if (btnLabel) btnLabel.textContent = original;
            form.querySelectorAll("input, select, button").forEach(function (el) {
              el.disabled = false;
            });
            form.reset();
          }, 3800);
        });
    });
  }

  /* ---------- Tilt micro-interaction on cards (lightweight, CSS-driven) ---------- */
  var tiltEls = document.querySelectorAll(".service-card, .gallery-card");
  var supportsHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (supportsHover && !reducedMotion) {
    tiltEls.forEach(function (el) {
      el.style.transformStyle = "preserve-3d";
      el.style.willChange = "transform";
      el.addEventListener("mousemove", function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rotX = (py * -6).toFixed(2);
        var rotY = (px * 8).toFixed(2);
        el.style.transform =
          "perspective(800px) rotateX(" + rotX + "deg) rotateY(" + rotY + "deg) translateY(-6px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Before / After compare slider ---------- */
  var compareSlider = document.getElementById("compareSlider");
  if (compareSlider) {
    var frame = compareSlider.querySelector(".compare__frame");
    var afterWrap = document.getElementById("compareAfterWrap");
    var handle = document.getElementById("compareHandle");
    var dragging = false;
    var hasAutoPlayed = false;

    function setPos(pct) {
      pct = Math.max(4, Math.min(96, pct));
      afterWrap.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
      handle.style.left = pct + "%";
      handle.setAttribute("aria-valuenow", Math.round(pct));
    }
    setPos(15);

    function posFromClientX(clientX) {
      var rect = frame.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    }

    function startDrag(clientX) {
      dragging = true;
      setPos(posFromClientX(clientX));
    }
    function moveDrag(clientX) {
      if (!dragging) return;
      setPos(posFromClientX(clientX));
    }
    function endDrag() {
      dragging = false;
    }

    handle.addEventListener("pointerdown", function (e) {
      startDrag(e.clientX);
      handle.setPointerCapture && handle.setPointerCapture(e.pointerId);
    });
    frame.addEventListener("pointerdown", function (e) {
      startDrag(e.clientX);
    });
    window.addEventListener("pointermove", function (e) {
      moveDrag(e.clientX);
    });
    window.addEventListener("pointerup", endDrag);

    handle.addEventListener("keydown", function (e) {
      var current = parseFloat(handle.style.left) || 15;
      if (e.key === "ArrowLeft") setPos(current - 5);
      if (e.key === "ArrowRight") setPos(current + 5);
    });

    // Auto-play a 3-second reveal the first time it scrolls into view
    if ("IntersectionObserver" in window) {
      var compareIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !hasAutoPlayed) {
              hasAutoPlayed = true;
              var startTime = null;
              var from = 15,
                to = 68,
                duration = 3000;
              function tween(ts) {
                if (!startTime) startTime = ts;
                var t = Math.min((ts - startTime) / duration, 1);
                var eased = 0.5 - Math.cos(t * Math.PI) / 2; // ease-in-out
                if (!dragging) setPos(from + (to - from) * eased);
                if (t < 1) requestAnimationFrame(tween);
              }
              requestAnimationFrame(tween);
              compareIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      compareIO.observe(compareSlider);
    }
  }

  /* ---------- Lazy-load interactive 3D roof system ---------- */
  var roof3dCanvas = document.getElementById("roof3dCanvas");
  var roof3dPanel = document.getElementById("roof3dPanel");
  var roof3dLoading = document.getElementById("roof3dLoading");
  if (roof3dCanvas && "IntersectionObserver" in window) {
    var roof3dIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            roof3dIO.unobserve(entry.target);
            try {
              var instance = initRoof3D(roof3dCanvas, roof3dPanel);
              if (roof3dLoading) roof3dLoading.remove();
              if (!instance) throw new Error("WebGL unavailable");
            } catch (err) {
              if (roof3dLoading) {
                roof3dLoading.textContent = "3D view isn't supported on this device.";
              }
            }
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -100px 0px" }
    );
    roof3dIO.observe(roof3dCanvas);
  }
})();
