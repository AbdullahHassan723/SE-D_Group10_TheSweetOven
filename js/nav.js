/**
 * The Sweet Oven - Shared Vanilla JS Navigation
 * Handles mobile hamburger menu toggle without Bootstrap JS,
 * and synchronizes the header cart count badge across all pages.
 */
(function () {
  'use strict';

  function syncNavCartCount() {
    const cartBadge = document.getElementById('navCartCount') || document.getElementById('navCartBadge');
    if (!cartBadge) {
      return;
    }
    try {
      const raw = localStorage.getItem('sweetOvenCart');
      const items = raw ? JSON.parse(raw) : [];
      const count = Array.isArray(items)
        ? items.reduce(function (sum, item) {
            const qty = Number(item && item.quantity);
            return sum + (Number.isFinite(qty) && qty > 0 ? qty : 0);
          }, 0)
        : 0;
      cartBadge.textContent = String(count);
      cartBadge.setAttribute('aria-label', count + ' items in cart');
    } catch (e) {
      cartBadge.textContent = '0';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncNavCartCount();

    const toggleBtn = document.querySelector('.navbar-toggler');
    const navCollapse = document.getElementById('mainNavbar');

    if (!toggleBtn || !navCollapse) {
      return;
    }

    toggleBtn.addEventListener('click', function () {
      const isOpen = navCollapse.classList.toggle('show');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    // Close mobile menu when a nav link is clicked on small screens
    navCollapse.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 992 && navCollapse.classList.contains('show')) {
          navCollapse.classList.remove('show');
          toggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    // Close mobile menu on Escape key for keyboard accessibility
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navCollapse.classList.contains('show')) {
        navCollapse.classList.remove('show');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.focus();
      }
    });
  });

  window.SweetOvenNav = window.SweetOvenNav || {};
  window.SweetOvenNav.updateCartBadge = syncNavCartCount;
})();
