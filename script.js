/* ============ script.js ============
   Small, plain JavaScript that adds movement to the page.
   Nothing here is required for the content to show: if the script fails,
   the portfolio still works as normal HTML and CSS. */

(function () {
  "use strict";

  // Some people turn animations off on their device. We respect that setting.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* ---------- 1. SCROLL PROGRESS BAR ----------
     The thin red line under the top bar grows as you scroll down the page. */
  var progress = document.getElementById("progress");

  function updateProgress() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = percent + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();


  /* ---------- 2. ACTIVE NAV LINK ----------
     Highlights the nav link of the section you are currently reading. */
  var navLinks = document.querySelectorAll(".topbar nav a");
  var sections = document.querySelectorAll("main section[id]");

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });   // only counts the middle of the screen

  sections.forEach(function (section) { navObserver.observe(section); });


  /* ---------- 3. TAP A LINK, GO TO THE SECTION ----------
     Every link that starts with "#" (Home, Projects, About, Skills, Contact, the hero buttons,
     and the back-to-top button) scrolls smoothly to its section.
     We subtract the height of the sticky top bar so the heading is not hidden under it. */
  var topbar = document.querySelector(".topbar");
  var toTop = document.getElementById("toTop");

  function goTo(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var y = 0;                                   // Home = very top of the page
    if (id !== "home") {
      y = target.getBoundingClientRect().top + window.scrollY - topbar.offsetHeight;
    }
    window.scrollTo({ top: Math.max(y, 0), behavior: reduceMotion ? "auto" : "smooth" });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    event.preventDefault();                      // stop the instant jump, we scroll ourselves
    goTo(id);
    try { history.replaceState(null, "", "#" + id); } catch (e) { /* some previews do not allow this */ }
  });

  // Show the back-to-top button only after scrolling down a bit
  function updateToTop() {
    toTop.classList.toggle("visible", window.scrollY > 500);
  }
  window.addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();

  // At the very bottom of the page, the short Contact section should count as active
  window.addEventListener("scroll", function () {
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
      navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#contact");
      });
    }
  }, { passive: true });


  /* ---------- 3b. CERTIFICATE VIEWER ----------
     Tapping a certificate opens it large on top of the page.
     Close it with the X button, by tapping the dark area, or with the Esc key. */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");

  function openLightbox(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt;
    lightbox.hidden = false;
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = "";
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();   // stop the link from opening a new tab
      var thumb = link.querySelector("img");
      openLightbox(link.getAttribute("href"), thumb ? thumb.alt : "");
    });
  });
  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();   // clicked the dark area, not the picture
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });


  /* ---------- 3c. PROJECT FILTER ----------
     The Web / Logo / Poster buttons show only the projects of that category. */
  var chips = document.querySelectorAll(".chip");
  var works = document.querySelectorAll(".work");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var wanted = chip.dataset.filter;
      chips.forEach(function (c) { c.classList.toggle("active", c === chip); });
      works.forEach(function (work) {
        var show = wanted === "all" || work.dataset.cat === wanted;
        work.hidden = !show;
        if (show) {                       // replay the small pop-in animation
          work.classList.remove("pop");
          void work.offsetWidth;          // forces the browser to restart the animation
          work.classList.add("pop");
        }
      });
    });
  });


  /* ---------- 4. REVEAL ON SCROLL ----------
     Cards and blocks fade up the first time they come into view. */
  var revealTargets = document.querySelectorAll(".work, .activity, .about-item, .band-col, .contact-text, .contact-list li");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);   // only animate once
        }
      });
    }, { threshold: 0.15 });

    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 3) * 80 + "ms";   // small stagger between neighbors
      revealObserver.observe(el);
    });
  }


  /* ---------- 5. COUNT-UP NUMBERS in the hero stats ---------- */
  var counters = document.querySelectorAll("[data-count]");

  function countUp(el) {
    var target = Number(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    var start = null;
    var duration = 1200;   // milliseconds

    function step(time) {
      if (start === null) start = time;
      var progressValue = Math.min((time - start) / duration, 1);
      el.textContent = Math.round(progressValue * target) + suffix;
      if (progressValue < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (!reduceMotion) {
    counters.forEach(function (el) { el.textContent = "0" + (el.dataset.suffix || ""); countUp(el); });
  }


  /* ---------- 6. MOUSE PARALLAX in the hero ----------
     The big PORTFOLIO word and the photo shift slightly in opposite directions
     when you move the mouse. Only runs on screens with a mouse and enough width. */
  var hero = document.querySelector(".hero");
  var canHover = window.matchMedia("(hover: hover) and (min-width: 721px)").matches;

  if (hero && canHover && !reduceMotion) {
    hero.addEventListener("mousemove", function (event) {
      var box = hero.getBoundingClientRect();
      // x and y go from -0.5 to 0.5 across the hero
      var x = (event.clientX - box.left) / box.width - 0.5;
      var y = (event.clientY - box.top) / box.height - 0.5;
      hero.style.setProperty("--px", (x * 24).toFixed(1));
      hero.style.setProperty("--py", (y * 16).toFixed(1));
    });
    hero.addEventListener("mouseleave", function () {
      hero.style.setProperty("--px", 0);
      hero.style.setProperty("--py", 0);
    });
  }
})();
