/* ==========================================================================
   Kishalan Arunasalam — Portfolio interactions
   Vanilla JavaScript. No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const yearNode = document.getElementById("currentYear");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const copyButton = document.getElementById("copyEmail");
  const copyFeedback = document.getElementById("copyFeedback");

  let scrollTicking = false;
  let lastFocusedElement = null;
  let copyResetTimer = null;

  /* ------------------------------------------------------------------------
     Current year
     ------------------------------------------------------------------------ */

  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Scroll progress + header state + active section
     ------------------------------------------------------------------------ */

  function getActiveSectionId() {
    const marker = window.scrollY + (header ? header.offsetHeight : 70) + 90;
    let activeId = "home";

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) {
        activeId = section.id;
      }
    });

    if (activeId === "leadership" || activeId === "alignment") {
      return "cybersecurity";
    }
    return activeId;
  }

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      const isActive = link.dataset.section === id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateScrollUI() {
    const scrolled = window.scrollY > 8;
    if (header) {
      header.classList.toggle("is-scrolled", scrolled);
    }

    if (progress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)).toFixed(4) + ")";
    }

    setActiveNav(getActiveSectionId());
    scrollTicking = false;
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  const revealNodes = Array.from(document.querySelectorAll(".reveal"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach(function (node) {
      node.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    revealNodes.forEach(function (node) {
      revealObserver.observe(node);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  function getMenuFocusable() {
    if (!mobileMenu) return [];
    return Array.from(
      mobileMenu.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (element) {
      return element.offsetParent !== null;
    });
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;
    lastFocusedElement = document.activeElement;
    mobileMenu.inert = false;
    mobileMenu.classList.add("is-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
    document.body.classList.add("menu-open");

    window.requestAnimationFrame(function () {
      const focusable = getMenuFocusable();
      if (focusable.length) {
        focusable[0].focus();
      }
    });
  }

  function closeMenu(returnFocus) {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.inert = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    document.body.classList.remove("menu-open");

    if (returnFocus) {
      const focusTarget = lastFocusedElement instanceof HTMLElement ? lastFocusedElement : menuToggle;
      focusTarget.focus();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    mobileMenu.addEventListener("click", function (event) {
      const target = event.target;
      if (target instanceof Element && target.closest("a")) {
        closeMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

      if (event.key === "Escape" && isOpen) {
        closeMenu(true);
        return;
      }

      if (event.key !== "Tab" || !isOpen) return;

      const focusable = getMenuFocusable();
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024 && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    let succeeded = false;
    try {
      succeeded = document.execCommand("copy");
    } catch (error) {
      succeeded = false;
    }

    document.body.removeChild(textarea);
    return succeeded;
  }

  function showCopyFeedback(message) {
    if (copyFeedback) {
      copyFeedback.textContent = message;
    }
  }

  function resetCopyButton() {
    if (!copyButton) return;
    copyButton.classList.remove("is-copied");
    const label = copyButton.querySelector(".copy-label");
    if (label) label.textContent = "Copy";
    showCopyFeedback("");
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      const email = copyButton.getAttribute("data-copy") || "arunasalamkishalan@gmail.com";
      const label = copyButton.querySelector(".copy-label");

      const onSuccess = function () {
        if (copyResetTimer) window.clearTimeout(copyResetTimer);
        copyButton.classList.add("is-copied");
        if (label) label.textContent = "Copied";
        showCopyFeedback("Email copied to clipboard.");
        copyResetTimer = window.setTimeout(resetCopyButton, 2400);
      };

      const onFailure = function () {
        showCopyFeedback("Copy failed — please select the email address manually.");
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(onSuccess).catch(function () {
          if (fallbackCopy(email)) {
            onSuccess();
          } else {
            onFailure();
          }
        });
      } else if (fallbackCopy(email)) {
        onSuccess();
      } else {
        onFailure();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Hash navigation: clear the mobile menu and update the active state
     ------------------------------------------------------------------------ */

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function () {
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;

      if (hash === "#home") {
        setActiveNav("home");
      }
    });
  });

  /* ------------------------------------------------------------------------
     Keep reveal state correct if the viewport changes after load
     ------------------------------------------------------------------------ */

  window.addEventListener("pageshow", function () {
    if (reduceMotion) return;
    revealNodes.forEach(function (node) {
      if (node.getBoundingClientRect().top < window.innerHeight * 0.92) {
        node.classList.add("is-visible");
      }
    });
  });
})();
