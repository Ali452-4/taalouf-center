(function () {
  "use strict";

  var WA_NUMBER = "96181693908";

  function waLink(message) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message);
  }

  /* ------------------------------------------------------------------
   * Header: scroll state + mobile navigation
   * ------------------------------------------------------------------ */

  var header = document.getElementById("siteHeader");
  var nav = document.getElementById("mainNav");
  var navToggle = document.getElementById("navToggle");

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }

  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "إغلاق القائمة");
    document.body.classList.add("nav-open");
  }

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "فتح القائمة");
    document.body.classList.remove("nav-open");
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.contains("is-open");
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });

    // Close the menu when a navigation link is selected.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a[href^='#']")) {
        closeNav();
      }
    });

    // Close on outside click.
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (header && header.contains(event.target)) return;
      closeNav();
    });

    // Reset on resize to desktop.
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) {
        closeNav();
      }
    });
  }

  // Close overlays on Escape.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (nav && nav.classList.contains("is-open")) {
        closeNav();
        if (navToggle) navToggle.focus();
      }
    }
  });

  /* ------------------------------------------------------------------
   * Scroll spy (active nav link)
   * ------------------------------------------------------------------ */

  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-link[href^="#"]')
  );

  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return null;
      var section = document.querySelector(id);
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  function setActiveLink(activeLink) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link === activeLink);
      if (link === activeLink) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveLink() {
    if (!sections.length) return;
    var headerOffset = (header ? header.offsetHeight : 84) + 36;
    var current = sections[0];

    sections.forEach(function (entry) {
      var rect = entry.section.getBoundingClientRect();
      if (rect.top <= headerOffset && rect.bottom > headerOffset) {
        current = entry;
      }
    });

    // When near the bottom of the page, mark the last section.
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 80) {
      current = sections[sections.length - 1];
    }

    if (current) setActiveLink(current.link);
  }

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  window.addEventListener("resize", updateActiveLink);
  updateActiveLink();

  /* ------------------------------------------------------------------
   * Course registration links (WhatsApp with course name)
   * ------------------------------------------------------------------ */

  var courseLinks = Array.prototype.slice.call(
    document.querySelectorAll(".js-course")
  );

  courseLinks.forEach(function (link) {
    var course = link.getAttribute("data-course") || "دورة";
    var message =
      "مرحباً، أرغب بالتسجيل في " +
      course +
      " في مركز التآلف المهني. هل يمكنكم تزويدي بالتفاصيل (الموعد، المدة، والتكلفة)؟";
    link.href = waLink(message);
  });

  // Generic WhatsApp CTAs that carry a custom message.
  var genericWa = Array.prototype.slice.call(
    document.querySelectorAll(".js-wa[data-wa-message]")
  );

  genericWa.forEach(function (link) {
    var message = link.getAttribute("data-wa-message");
    if (message) {
      link.href = waLink(message);
    }
  });

  /* ------------------------------------------------------------------
   * Course filter
   * ------------------------------------------------------------------ */

  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter[data-filter]")
  );
  var courseCards = Array.prototype.slice.call(
    document.querySelectorAll(".course-card[data-category]")
  );

  function applyFilter(filter) {
    filterButtons.forEach(function (button) {
      var isActive = button.getAttribute("data-filter") === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    courseCards.forEach(function (card) {
      var category = card.getAttribute("data-category");
      var match = filter === "all" || category === filter;
      card.classList.toggle("is-hidden", !match);
      card.setAttribute("aria-hidden", String(!match));
    });
  }

  if (filterButtons.length) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter") || "all";
        applyFilter(filter);
      });
    });

    // Initialize to the active filter.
    var initial =
      filterButtons.find(function (b) {
        return b.classList.contains("is-active");
      }) || filterButtons[0];
    if (initial) {
      applyFilter(initial.getAttribute("data-filter") || "all");
    }
  }

  /* ------------------------------------------------------------------
   * Gallery lightbox (native <dialog>)
   * ------------------------------------------------------------------ */

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxClose = document.getElementById("lightboxClose");
  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll(".gallery-item[data-full]")
  );
  var lastGalleryTrigger = null;

  function openLightbox(item) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    var src = item.getAttribute("data-full");
    var caption = item.getAttribute("data-caption") || "";
    var thumb = item.querySelector("img");
    var alt = (thumb && thumb.getAttribute("alt")) || caption || "صورة من معرض الدورات";

    lastGalleryTrigger = item;
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightboxCaption.textContent = caption;

    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
      document.body.classList.add("lightbox-open");
    } else {
      // Fallback: open the image in a new tab if <dialog> is not supported.
      window.open(src, "_blank", "noopener");
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (lightbox.open) {
      lightbox.close();
    }
  }

  galleryItems.forEach(function (item) {
    item.addEventListener("click", function () {
      openLightbox(item);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    // Close when clicking the backdrop (outside the figure).
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener("close", function () {
      document.body.classList.remove("lightbox-open");
      // Clear the image to free memory and avoid a stale flash on reopen.
      if (lightboxImg) {
        lightboxImg.src = "";
        lightboxImg.alt = "";
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = "";
      }
      if (lastGalleryTrigger && typeof lastGalleryTrigger.focus === "function") {
        lastGalleryTrigger.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
   * Reveal on scroll
   * ------------------------------------------------------------------ */

  var revealItems = Array.prototype.slice.call(
    document.querySelectorAll(".reveal")
  );

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else if (revealItems.length) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
   * Footer year
   * ------------------------------------------------------------------ */

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
