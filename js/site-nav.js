/**
 * Shared vanilla JavaScript for navigation toggle (no Bootstrap JS),
 * safe localStorage helpers, and live basket badge sync.
 */
(function () {
  "use strict";

  var CART_STORAGE_KEY = "sweetOvenCart";

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (error) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  function safeRemoveStorage(key) {
    try {
      if (window.localStorage) {
        window.localStorage.removeItem(key);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  function initNavbarToggle() {
    var toggleBtn = document.querySelector(".navbar-toggler");
    var navCollapse = document.getElementById("mainNavbar");

    if (!toggleBtn || !navCollapse) {
      return;
    }

    toggleBtn.addEventListener("click", function () {
      var isExpanded = navCollapse.classList.toggle("show");
      toggleBtn.setAttribute("aria-expanded", String(isExpanded));
    });

    // Close mobile menu when a nav link is selected
    var navLinks = navCollapse.querySelectorAll(".nav-link");
    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (navCollapse.classList.contains("show")) {
          navCollapse.classList.remove("show");
          toggleBtn.setAttribute("aria-expanded", "false");
        }
      });
    });

    // Allow Escape key to close an open mobile menu
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navCollapse.classList.contains("show")) {
        navCollapse.classList.remove("show");
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.focus();
      }
    });
  }

  function getSavedCartCount() {
    var raw = safeGetStorage(CART_STORAGE_KEY);
    if (!raw) {
      return 0;
    }
    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return 0;
      }
      return parsed.reduce(function (total, item) {
        var qty = Number(item && item.quantity);
        return total + (Number.isFinite(qty) && qty > 0 ? qty : 0);
      }, 0);
    } catch (error) {
      return 0;
    }
  }

  function updateNavCartBadge() {
    var badge = document.getElementById("navCartCount") || document.getElementById("navCartBadge");
    if (!badge) {
      return;
    }
    var count = getSavedCartCount();
    badge.textContent = String(count);
    badge.setAttribute("aria-label", count + " items in cart");
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavbarToggle();
    updateNavCartBadge();
  });

  // Expose helpers so page scripts can share safe storage & badge updates
  window.SweetOvenNav = {
    updateCartBadge: updateNavCartBadge,
    safeGetStorage: safeGetStorage,
    safeSetStorage: safeSetStorage,
    safeRemoveStorage: safeRemoveStorage
  };
})();
