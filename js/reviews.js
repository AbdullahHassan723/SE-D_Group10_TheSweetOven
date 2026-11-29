/* ==========================================================================
   The Sweet Oven - Reviews Page Script (pages/reviews.html)
   Pure vanilla JavaScript. Starts with zero reviews; all reviews come from
   the review form and are persisted in localStorage under "sweetOvenReviews".
   Reads/writes Sweet Oven localStorage keys:
     - sweetOvenReviews (read/write user-submitted reviews)
     - sweetOvenReviewDraft (read/write/remove comment draft)
     - sweetOvenOrders (read-only for "Verified buyer" badge)
     - sweetOvenCart (read-only for header Cart badge count)
   Auth via window.SweetOvenAuth.getCurrentUser().
   ========================================================================== */

(function () {
  "use strict";

  var REVIEWS_STORAGE_KEY = "sweetOvenReviews";
  var DRAFT_STORAGE_KEY = "sweetOvenReviewDraft";
  var ORDERS_STORAGE_KEY = "sweetOvenOrders";
  var CART_STORAGE_KEY = "sweetOvenCart";
  var PAGE_SIZE = 6;

  // Real menu item names from js/bakery-data.js (SweetOvenData.MENU_ITEMS)
  var MENU_ITEM_NAMES = [
    "Belgian Chocolate Fudge Cake",
    "Lotus Biscoff Tres Leches Tub",
    "Warm Cream-Cheese Cinnamon Rolls",
    "Classic Red Velvet Cupcakes",
    "Salted Caramel Walnut Brownies",
    "Butter Almond Croissants",
    "Pistachio Kunafa Milk Cake",
    "Artisan Espresso Tiramisu Tub",
    "Lemon Blueberry Tea Loaf",
    "Brown-Butter Chocolate Chunk Cookies",
    "Roasted Hazelnut Praline Gateau"
  ];

  var state = {
    currentUser: null,
    reviews: [],
    userOrders: [],
    orderedItemNames: [],
    verifiedEmails: {},
    starFilter: "all",
    itemFilter: "all",
    sortBy: "newest",
    searchQuery: "",
    visibleLimit: PAGE_SIZE,
    editingReviewId: "",
    highlightedReviewId: "",
    pendingDeleteId: "",
    pendingDuplicateId: "",
    pendingDuplicatePayload: null
  };

  var activeModalEl = null;
  var lastFocusedEl = null;
  var highlightTimer = null;

  // Safe localStorage helpers wrapped in try/catch
  function safeGetItem(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (err) {
      return null;
    }
  }

  function safeSetItem(key, value) {
    try {
      if (!window.localStorage) return false;
      window.localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeRemoveItem(key) {
    try {
      if (!window.localStorage) return false;
      window.localStorage.removeItem(key);
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeParseJSON(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Name validation: 2 to 40 characters, letters/spaces/hyphens/apostrophes, at least 2 letters
  function isValidReviewerName(name) {
    if (typeof name !== "string") return false;
    var trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 40) return false;
    if (!/^[A-Za-z][A-Za-z\s'-]{1,39}$/.test(trimmed)) return false;
    var letters = trimmed.match(/[A-Za-z]/g);
    return Boolean(letters && letters.length >= 2);
  }

  function formatReviewDate(rawDate) {
    if (!rawDate) return "Recently";
    var dt = new Date(rawDate);
    if (Number.isNaN(dt.getTime())) {
      return String(rawDate);
    }
    try {
      return dt.toLocaleDateString("en-PK", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch (err) {
      return dt.toDateString();
    }
  }

  function getInitial(name) {
    var clean = String(name || "").trim();
    return clean ? clean.charAt(0).toUpperCase() : "G";
  }

  function loadAllOrders() {
    var parsed = safeParseJSON(safeGetItem(ORDERS_STORAGE_KEY), []);
    if (!Array.isArray(parsed)) return [];
    var clean = [];
    for (var i = 0; i < parsed.length; i += 1) {
      if (parsed[i] && typeof parsed[i] === "object") {
        clean.push(parsed[i]);
      }
    }
    return clean;
  }

  function isDeliveredOrder(order) {
    if (!order || typeof order !== "object") return false;
    var status = String(order.status || "").trim().toLowerCase();
    return status === "delivered" || status === "completed";
  }

  function getOrderEmails(order) {
    if (!order || typeof order !== "object") return [];
    var rawFields = [
      order.userEmail,
      order.customerEmail,
      order.customer && typeof order.customer === "object" ? order.customer.email : "",
      order.email
    ];
    var emails = [];
    for (var i = 0; i < rawFields.length; i += 1) {
      var normalized = normalizeEmail(rawFields[i]);
      if (normalized && emails.indexOf(normalized) === -1) {
        emails.push(normalized);
      }
    }
    return emails;
  }

  function orderBelongsToUser(order, userEmail) {
    var target = normalizeEmail(userEmail);
    if (!target) return false;
    return getOrderEmails(order).indexOf(target) !== -1;
  }

  function getUserDeliveredOrders(userEmail) {
    var target = normalizeEmail(userEmail);
    if (!target) return [];
    var all = loadAllOrders();
    var matches = [];
    for (var i = 0; i < all.length; i += 1) {
      if (isDeliveredOrder(all[i]) && orderBelongsToUser(all[i], target)) {
        matches.push(all[i]);
      }
    }
    return matches;
  }

  function extractUniqueOrderItemNames(orders) {
    var names = [];
    var seen = {};
    if (!Array.isArray(orders)) return names;
    for (var i = 0; i < orders.length; i += 1) {
      var order = orders[i];
      if (!order || !Array.isArray(order.items)) continue;
      for (var j = 0; j < order.items.length; j += 1) {
        var entry = order.items[j];
        var itemName = "";
        if (typeof entry === "string") {
          itemName = entry.trim();
        } else if (entry && typeof entry === "object") {
          itemName = String(entry.name || entry.title || entry.itemName || "").trim();
        }
        if (itemName) {
          var key = itemName.toLowerCase();
          if (!seen[key]) {
            seen[key] = true;
            names.push(itemName);
          }
        }
      }
    }
    return names;
  }

  function loadVerifiedOrderEmails() {
    var orders = loadAllOrders();
    var map = {};
    for (var i = 0; i < orders.length; i += 1) {
      if (!isDeliveredOrder(orders[i])) continue;
      var emails = getOrderEmails(orders[i]);
      for (var j = 0; j < emails.length; j += 1) {
        map[emails[j]] = true;
      }
    }
    return map;
  }

  // Detect any legacy starter/sample reviews cached in localStorage
  function isCachedSampleReview(entry) {
    if (!entry || typeof entry !== "object") return false;
    if (entry.isStarter === true || entry.isSample === true || entry.starter === true || entry.sample === true) {
      return true;
    }
    var id = String(entry.id || "").trim();
    return /^(starter|sample|demo|fake)-/i.test(id);
  }

  function sanitizeReview(entry) {
    if (!entry || typeof entry !== "object" || isCachedSampleReview(entry)) {
      return null;
    }
    var id = String(entry.id || "").trim();
    var name = String(entry.name || "").trim();
    var item = String(entry.item || "").trim();
    var comment = String(entry.comment || "").trim();
    var rating = parseInt(entry.rating, 10);

    if (!id || !name || !item || !comment) return null;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;

    return {
      id: id,
      name: name.slice(0, 40),
      email: normalizeEmail(entry.email),
      item: item,
      rating: rating,
      comment: comment.slice(0, 300),
      verifiedBuyer: entry.verifiedBuyer === true,
      date: String(entry.date || new Date().toISOString()),
      updatedAt: entry.updatedAt ? String(entry.updatedAt) : ""
    };
  }

  function loadReviewsFromStorage() {
    var raw = safeGetItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];

    var parsed = safeParseJSON(raw, null);
    if (!Array.isArray(parsed)) {
      // Clear corrupted non-array data safely
      safeRemoveItem(REVIEWS_STORAGE_KEY);
      return [];
    }

    var clean = [];
    var removedLegacy = false;

    for (var i = 0; i < parsed.length; i += 1) {
      var entry = parsed[i];
      if (isCachedSampleReview(entry)) {
        removedLegacy = true;
        continue;
      }
      var item = sanitizeReview(entry);
      if (item) {
        clean.push(item);
      } else {
        removedLegacy = true;
      }
    }

    // Persist cleaned list (or remove key if empty) when old sample/invalid entries were purged
    if (removedLegacy) {
      if (clean.length === 0) {
        safeRemoveItem(REVIEWS_STORAGE_KEY);
      } else {
        safeSetItem(REVIEWS_STORAGE_KEY, JSON.stringify(clean));
      }
    }

    return clean;
  }

  function saveReviewsToStorage(list) {
    if (!Array.isArray(list) || list.length === 0) {
      return safeRemoveItem(REVIEWS_STORAGE_KEY);
    }
    return safeSetItem(REVIEWS_STORAGE_KEY, JSON.stringify(list));
  }

  function updateNavCartCount() {
    var badge = document.getElementById("navCartCount");
    if (!badge) return;
    var parsed = safeParseJSON(safeGetItem(CART_STORAGE_KEY), []);
    var count = 0;
    if (Array.isArray(parsed)) {
      for (var i = 0; i < parsed.length; i += 1) {
        var qty = parseInt(parsed[i] && parsed[i].quantity, 10);
        if (Number.isInteger(qty) && qty > 0) {
          count += qty;
        }
      }
    }
    badge.textContent = String(count);
    badge.setAttribute("aria-label", count + " items in cart");
  }

  function isOwnReview(review) {
    if (!state.currentUser || !review) return false;
    var userEmail = normalizeEmail(state.currentUser.email);
    var reviewEmail = normalizeEmail(review.email);
    return Boolean(userEmail && reviewEmail && userEmail === reviewEmail);
  }

  function isVerifiedBuyer(review) {
    if (!review) return false;
    if (review.verifiedBuyer === true) return true;
    if (!review.email) return false;
    return Boolean(state.verifiedEmails[normalizeEmail(review.email)]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var reviewsMainHeading = document.getElementById("reviewsMainHeading");
    var reviewsHeroSubtitle = document.getElementById("reviewsHeroSubtitle");
    var averageBadge = document.getElementById("averageBadge");
    var ratingBarsContainer = document.getElementById("ratingBarsContainer");

    var showAllReviewsBtn = document.getElementById("showAllReviewsBtn");
    var jumpToWriteBtn = document.getElementById("jumpToWriteBtn");
    var reviewsListSection = document.getElementById("reviewsListSection");
    var reviewFormSection = document.getElementById("reviewFormSection");

    var reviewsFeedback = document.getElementById("reviewsFeedback");
    var formFeedback = document.getElementById("formFeedback");

    var reviewsToolbarCard = document.getElementById("reviewsToolbarCard");
    var starFilterGroup = document.getElementById("starFilterGroup");
    var itemFilterSelect = document.getElementById("itemFilterSelect");
    var reviewSortSelect = document.getElementById("reviewSortSelect");
    var reviewSearchInput = document.getElementById("reviewSearchInput");
    var resultsCountText = document.getElementById("resultsCountText");
    var toolbarResetBtn = document.getElementById("toolbarResetBtn");

    var noReviewsYetState = document.getElementById("noReviewsYetState");
    var emptyWriteReviewBtn = document.getElementById("emptyWriteReviewBtn");
    var emptyReviewsState = document.getElementById("emptyReviewsState");
    var clearFiltersBtn = document.getElementById("clearFiltersBtn");
    var reviewsList = document.getElementById("reviewsList");
    var loadMoreWrap = document.getElementById("loadMoreWrap");
    var loadMoreBtn = document.getElementById("loadMoreBtn");

    var reviewFormHeading = document.getElementById("reviewFormHeading");
    var cancelEditBtn = document.getElementById("cancelEditBtn");
    var reviewLoginGate = document.getElementById("reviewLoginGate");
    var loginToReviewBtn = document.getElementById("loginToReviewBtn");
    var reviewNoOrdersGate = document.getElementById("reviewNoOrdersGate");
    var myOrdersToReviewBtn = document.getElementById("myOrdersToReviewBtn");
    var reviewForm = document.getElementById("reviewForm");

    var reviewerNameInput = document.getElementById("reviewerName");
    var reviewerNameError = document.getElementById("reviewerNameError");
    var reviewerEmailInput = document.getElementById("reviewerEmail");
    var reviewerEmailError = document.getElementById("reviewerEmailError");
    var reviewItemSelect = document.getElementById("reviewItem");
    var reviewItemError = document.getElementById("reviewItemError");
    var starRatingGroup = document.getElementById("starRatingGroup");
    var ratingSelectedLabel = document.getElementById("ratingSelectedLabel");
    var reviewRatingError = document.getElementById("reviewRatingError");
    var reviewCommentInput = document.getElementById("reviewComment");
    var commentCharCounter = document.getElementById("commentCharCounter");
    var reviewCommentError = document.getElementById("reviewCommentError");
    var reviewSubmitBtn = document.getElementById("reviewSubmitBtn");

    var deleteReviewModal = document.getElementById("deleteReviewModal");
    var deleteModalMessage = document.getElementById("deleteModalMessage");
    var closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");
    var keepReviewBtn = document.getElementById("keepReviewBtn");
    var confirmDeleteReviewBtn = document.getElementById("confirmDeleteReviewBtn");

    var duplicateReviewModal = document.getElementById("duplicateReviewModal");
    var duplicateModalMessage = document.getElementById("duplicateModalMessage");
    var closeDuplicateModalBtn = document.getElementById("closeDuplicateModalBtn");
    var cancelDuplicateBtn = document.getElementById("cancelDuplicateBtn");
    var confirmUpdateDuplicateBtn = document.getElementById("confirmUpdateDuplicateBtn");

    var ratingRadios = starRatingGroup.querySelectorAll('input[name="reviewRating"]');
    var starOptions = starRatingGroup.querySelectorAll(".star-option");

    // Track whether fields have been touched so live input fixes errors smoothly
    var touched = {
      name: false,
      email: false,
      item: false,
      rating: false,
      comment: false
    };

    function populateFilterItemDropdown() {
      var currentFilter = itemFilterSelect.value || "all";
      var seen = {};
      var options = [];

      for (var i = 0; i < MENU_ITEM_NAMES.length; i += 1) {
        var menuName = MENU_ITEM_NAMES[i];
        if (!seen[menuName]) {
          seen[menuName] = true;
          options.push(menuName);
        }
      }

      for (var j = 0; j < state.reviews.length; j += 1) {
        var revItem = String(state.reviews[j].item || "").trim();
        if (revItem && !seen[revItem]) {
          seen[revItem] = true;
          options.push(revItem);
        }
      }

      itemFilterSelect.innerHTML = "";
      var allOpt = document.createElement("option");
      allOpt.value = "all";
      allOpt.textContent = "All Bakery Items";
      itemFilterSelect.appendChild(allOpt);

      for (var k = 0; k < options.length; k += 1) {
        var filterOpt = document.createElement("option");
        filterOpt.value = options[k];
        filterOpt.textContent = options[k];
        itemFilterSelect.appendChild(filterOpt);
      }

      itemFilterSelect.value = seen[currentFilter] ? currentFilter : "all";
    }

    function populateOrderItemDropdown(orderedNames) {
      var prevVal = reviewItemSelect.value;
      reviewItemSelect.innerHTML = "";

      var placeholderOpt = document.createElement("option");
      placeholderOpt.value = "";
      placeholderOpt.textContent = "Select an item from your orders...";
      reviewItemSelect.appendChild(placeholderOpt);

      for (var i = 0; i < orderedNames.length; i += 1) {
        var formOpt = document.createElement("option");
        formOpt.value = orderedNames[i];
        formOpt.textContent = orderedNames[i];
        reviewItemSelect.appendChild(formOpt);
      }

      if (prevVal && orderedNames.indexOf(prevVal) !== -1) {
        reviewItemSelect.value = prevVal;
      } else {
        reviewItemSelect.value = "";
      }
    }

    function showBanner(bannerEl, message, type) {
      bannerEl.textContent = message;
      bannerEl.className = "reviews-feedback mb-4 " + (type === "error" ? "is-error" : "is-success");
      bannerEl.setAttribute("role", type === "error" ? "alert" : "status");
    }

    function hideBanner(bannerEl) {
      bannerEl.textContent = "";
      bannerEl.className = "reviews-feedback d-none mb-4";
    }

    function setFieldError(controlEl, errorEl, message) {
      if (controlEl) {
        controlEl.classList.add("is-invalid-field");
        controlEl.setAttribute("aria-invalid", "true");
      }
      if (errorEl) {
        errorEl.textContent = message || "";
      }
    }

    function clearFieldError(controlEl, errorEl) {
      if (controlEl) {
        controlEl.classList.remove("is-invalid-field");
        controlEl.removeAttribute("aria-invalid");
      }
      if (errorEl) {
        errorEl.textContent = "";
      }
    }

    function getSelectedRating() {
      for (var i = 0; i < ratingRadios.length; i += 1) {
        if (ratingRadios[i].checked) {
          return parseInt(ratingRadios[i].value, 10);
        }
      }
      return 0;
    }

    function setSelectedRating(val) {
      for (var i = 0; i < ratingRadios.length; i += 1) {
        ratingRadios[i].checked = parseInt(ratingRadios[i].value, 10) === val;
      }
      syncStarVisuals(0);
    }

    function syncStarVisuals(hoverValue) {
      var selected = getSelectedRating();
      var activeVal = hoverValue > 0 ? hoverValue : selected;

      for (var i = 0; i < starOptions.length; i += 1) {
        var optVal = parseInt(starOptions[i].getAttribute("data-value"), 10);
        starOptions[i].classList.toggle("is-active", selected > 0 && optVal <= selected);
        starOptions[i].classList.toggle("is-hover", hoverValue > 0 && optVal <= hoverValue);
      }

      if (activeVal > 0) {
        ratingSelectedLabel.textContent = activeVal + (activeVal === 1 ? " star" : " stars");
      } else {
        ratingSelectedLabel.textContent = "No rating chosen";
      }
    }

    function updateCharCounter() {
      var len = reviewCommentInput.value.length;
      commentCharCounter.textContent = len + " / 300";
      commentCharCounter.classList.toggle("is-near-limit", len >= 260);
    }

    // Field validators
    function validateNameField() {
      if (state.currentUser) {
        clearFieldError(reviewerNameInput, reviewerNameError);
        return true;
      }
      var val = reviewerNameInput.value.trim();
      if (!val) {
        setFieldError(reviewerNameInput, reviewerNameError, "Please enter your name.");
        return false;
      }
      if (!isValidReviewerName(val)) {
        setFieldError(reviewerNameInput, reviewerNameError, "Name must be 2 to 40 letters (no numbers or symbols).");
        return false;
      }
      clearFieldError(reviewerNameInput, reviewerNameError);
      return true;
    }

    function validateEmailField() {
      if (state.currentUser) {
        clearFieldError(reviewerEmailInput, reviewerEmailError);
        return true;
      }
      var val = reviewerEmailInput.value.trim();
      if (val && !isValidEmail(val)) {
        setFieldError(reviewerEmailInput, reviewerEmailError, "Please enter a valid email address or leave blank.");
        return false;
      }
      clearFieldError(reviewerEmailInput, reviewerEmailError);
      return true;
    }

    function validateItemField() {
      if (!reviewItemSelect.value.trim()) {
        setFieldError(reviewItemSelect, reviewItemError, "Please choose the bakery item you reviewed.");
        return false;
      }
      clearFieldError(reviewItemSelect, reviewItemError);
      return true;
    }

    function validateRatingField() {
      if (getSelectedRating() < 1) {
        starRatingGroup.classList.add("is-invalid-field");
        reviewRatingError.textContent = "Please select a rating from 1 to 5 stars.";
        return false;
      }
      starRatingGroup.classList.remove("is-invalid-field");
      reviewRatingError.textContent = "";
      return true;
    }

    function validateCommentField() {
      var raw = reviewCommentInput.value;
      var trimmed = raw.trim();
      if (!trimmed) {
        setFieldError(reviewCommentInput, reviewCommentError, "Please write a comment (cannot be only spaces).");
        return false;
      }
      if (trimmed.length < 10) {
        setFieldError(reviewCommentInput, reviewCommentError, "Comment must be at least 10 characters.");
        return false;
      }
      if (trimmed.length > 300) {
        setFieldError(reviewCommentInput, reviewCommentError, "Comment cannot exceed 300 characters.");
        return false;
      }
      clearFieldError(reviewCommentInput, reviewCommentError);
      return true;
    }

    function clearAllFieldErrors() {
      clearFieldError(reviewerNameInput, reviewerNameError);
      clearFieldError(reviewerEmailInput, reviewerEmailError);
      clearFieldError(reviewItemSelect, reviewItemError);
      starRatingGroup.classList.remove("is-invalid-field");
      reviewRatingError.textContent = "";
      clearFieldError(reviewCommentInput, reviewCommentError);
      touched.name = false;
      touched.email = false;
      touched.item = false;
      touched.rating = false;
      touched.comment = false;
    }

    function applyAuthToForm() {
      var auth = window.SweetOvenAuth;
      state.currentUser = auth && typeof auth.getCurrentUser === "function" ? auth.getCurrentUser() : null;
      state.verifiedEmails = loadVerifiedOrderEmails();

      if (!state.currentUser) {
        state.userOrders = [];
        state.orderedItemNames = [];
        state.editingReviewId = "";
        reviewFormHeading.textContent = "Write a Review";
        reviewSubmitBtn.textContent = "Submit";
        cancelEditBtn.classList.add("d-none");
        hideBanner(formFeedback);

        reviewerNameInput.value = "";
        reviewerNameInput.readOnly = true;
        reviewerEmailInput.value = "";
        reviewerEmailInput.readOnly = true;
        populateOrderItemDropdown([]);

        reviewLoginGate.classList.remove("d-none");
        reviewNoOrdersGate.classList.add("d-none");
        reviewForm.classList.add("d-none");
        return;
      }

      state.userOrders = getUserDeliveredOrders(state.currentUser.email);
      state.orderedItemNames = extractUniqueOrderItemNames(state.userOrders);

      reviewerNameInput.value = state.currentUser.fullName;
      reviewerNameInput.readOnly = true;
      reviewerEmailInput.value = state.currentUser.email;
      reviewerEmailInput.readOnly = true;
      clearFieldError(reviewerNameInput, reviewerNameError);
      clearFieldError(reviewerEmailInput, reviewerEmailError);

      reviewLoginGate.classList.add("d-none");

      if (state.userOrders.length === 0) {
        state.editingReviewId = "";
        reviewFormHeading.textContent = "Write a Review";
        reviewSubmitBtn.textContent = "Submit";
        cancelEditBtn.classList.add("d-none");
        hideBanner(formFeedback);
        populateOrderItemDropdown([]);

        reviewNoOrdersGate.classList.remove("d-none");
        reviewForm.classList.add("d-none");
        return;
      }

      reviewNoOrdersGate.classList.add("d-none");
      reviewForm.classList.remove("d-none");
      populateOrderItemDropdown(state.orderedItemNames);
    }

    function resetFormToCreateMode(preserveDraft) {
      state.editingReviewId = "";
      reviewFormHeading.textContent = "Write a Review";
      reviewSubmitBtn.textContent = "Submit";
      cancelEditBtn.classList.add("d-none");
      hideBanner(formFeedback);

      reviewItemSelect.value = "";
      setSelectedRating(0);

      if (!preserveDraft) {
        reviewCommentInput.value = "";
      }
      applyAuthToForm();
      updateCharCounter();
      clearAllFieldErrors();
    }

    function saveDraft(text) {
      if (state.editingReviewId) return;
      if (!text) {
        safeRemoveItem(DRAFT_STORAGE_KEY);
      } else {
        safeSetItem(DRAFT_STORAGE_KEY, text);
      }
    }

    function restoreDraft() {
      if (state.editingReviewId) return;
      var saved = safeGetItem(DRAFT_STORAGE_KEY);
      if (typeof saved === "string" && saved.length > 0) {
        reviewCommentInput.value = saved.slice(0, 300);
      }
      updateCharCounter();
    }

    function renderStatsAndBars() {
      var all = state.reviews;
      var total = all.length;
      var counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      var sum = 0;

      for (var i = 0; i < total; i += 1) {
        var r = all[i].rating;
        sum += r;
        if (counts[r] !== undefined) {
          counts[r] += 1;
        }
      }

      if (total === 0) {
        reviewsMainHeading.textContent = "Customer Reviews";
        reviewsHeroSubtitle.textContent = "No reviews yet. Be the first to share your experience.";
        averageBadge.textContent = "";
        averageBadge.classList.add("d-none");
      } else {
        var avgStr = (sum / total).toFixed(1);
        var reviewWord = total === 1 ? "review" : "reviews";
        reviewsMainHeading.textContent = "Reviews: " + avgStr + " stars from " + total + " " + reviewWord;
        reviewsHeroSubtitle.textContent =
          "Honest words from Islamabad & Rawalpindi families who ordered our weekly small-batch cakes, milk tubs, and warm pastries.";
        averageBadge.textContent = avgStr + " / 5";
        averageBadge.classList.remove("d-none");
      }

      ratingBarsContainer.innerHTML = "";
      for (var star = 5; star >= 1; star -= 1) {
        var count = counts[star];
        var pct = total > 0 ? Math.round((count / total) * 100) : 0;

        var row = document.createElement("div");
        row.className = "rating-bar-row";

        var label = document.createElement("span");
        label.textContent = star + (star === 1 ? " star" : " stars");

        var track = document.createElement("div");
        track.className = "rating-bar-track";
        track.setAttribute("role", "progressbar");
        track.setAttribute("aria-label", star + " star reviews");
        track.setAttribute("aria-valuenow", String(pct));
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", "100");

        var fill = document.createElement("div");
        fill.className = "rating-bar-fill";
        fill.style.width = pct + "%";
        track.appendChild(fill);

        var meta = document.createElement("span");
        meta.className = "rating-bar-meta";
        meta.textContent = total === 0 ? "0" : count + " (" + pct + "%)";

        row.appendChild(label);
        row.appendChild(track);
        row.appendChild(meta);
        ratingBarsContainer.appendChild(row);
      }
    }

    function getFilteredAndSortedReviews() {
      var all = state.reviews;
      var q = state.searchQuery.trim().toLowerCase();

      var filtered = all.filter(function (rev) {
        var matchesStar = state.starFilter === "all" || rev.rating === parseInt(state.starFilter, 10);
        var matchesItem = state.itemFilter === "all" || rev.item === state.itemFilter;
        var matchesSearch =
          !q ||
          rev.name.toLowerCase().indexOf(q) !== -1 ||
          rev.comment.toLowerCase().indexOf(q) !== -1;
        return matchesStar && matchesItem && matchesSearch;
      });

      filtered.sort(function (a, b) {
        if (state.sortBy === "highest") {
          if (b.rating !== a.rating) return b.rating - a.rating;
        } else if (state.sortBy === "lowest") {
          if (a.rating !== b.rating) return a.rating - b.rating;
        }
        var ta = Date.parse(a.date || "");
        var tb = Date.parse(b.date || "");
        var validA = !Number.isNaN(ta);
        var validB = !Number.isNaN(tb);
        if (validA && validB && tb !== ta) return tb - ta;
        if (validA !== validB) return validB ? 1 : -1;
        return 0;
      });

      return filtered;
    }

    function hasActiveFilters() {
      return (
        state.starFilter !== "all" ||
        state.itemFilter !== "all" ||
        state.searchQuery.trim() !== ""
      );
    }

    function buildStarDisplay(rating) {
      var starsWrap = document.createElement("span");
      starsWrap.className = "review-stars-display";
      starsWrap.setAttribute("aria-label", rating + " out of 5 stars");

      for (var s = 1; s <= 5; s += 1) {
        var starSpan = document.createElement("span");
        starSpan.setAttribute("aria-hidden", "true");
        starSpan.className = s <= rating ? "review-star-filled" : "review-star-empty";
        starSpan.textContent = "\u2605";
        starsWrap.appendChild(starSpan);
      }
      return starsWrap;
    }

    function renderReviewsList() {
      var all = state.reviews;
      reviewsList.innerHTML = "";

      // Zero reviews state: hide filters, sort, search and Load more
      if (all.length === 0) {
        reviewsToolbarCard.classList.add("d-none");
        noReviewsYetState.classList.remove("d-none");
        emptyReviewsState.classList.add("d-none");
        loadMoreWrap.classList.add("d-none");
        return;
      }

      reviewsToolbarCard.classList.remove("d-none");
      noReviewsYetState.classList.add("d-none");

      var filtered = getFilteredAndSortedReviews();
      var visible = filtered.slice(0, state.visibleLimit);

      var countLabel = "Showing " + visible.length + " of " + filtered.length + " reviews";
      if (filtered.length !== all.length) {
        countLabel += " (" + all.length + " total)";
      }
      resultsCountText.textContent = countLabel;
      toolbarResetBtn.classList.toggle("d-none", !hasActiveFilters());

      if (filtered.length === 0) {
        emptyReviewsState.classList.remove("d-none");
        loadMoreWrap.classList.add("d-none");
        return;
      }

      emptyReviewsState.classList.add("d-none");

      for (var i = 0; i < visible.length; i += 1) {
        var rev = visible[i];
        var card = document.createElement("article");
        card.className = "card review-card";
        card.setAttribute("data-review-id", rev.id);
        if (state.highlightedReviewId && rev.id === state.highlightedReviewId) {
          card.classList.add("is-highlighted");
        }

        // Top row: Avatar initial, Name, Verified buyer + Item badges, Date
        var topRow = document.createElement("div");
        topRow.className = "review-card-top";

        var authorWrap = document.createElement("div");
        authorWrap.className = "review-author-wrap";

        var avatar = document.createElement("span");
        avatar.className = "review-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = getInitial(rev.name);

        var authorInfo = document.createElement("div");
        var authorHeading = document.createElement("h3");
        authorHeading.className = "review-author-name";
        authorHeading.textContent = rev.name;

        var badgesRow = document.createElement("div");
        badgesRow.className = "review-badges-row";

        var itemBadge = document.createElement("span");
        itemBadge.className = "review-item-badge";
        itemBadge.textContent = rev.item;
        badgesRow.appendChild(itemBadge);

        if (isVerifiedBuyer(rev)) {
          var verifiedBadge = document.createElement("span");
          verifiedBadge.className = "verified-buyer-badge";
          verifiedBadge.textContent = "Verified buyer";
          badgesRow.appendChild(verifiedBadge);
        }

        authorInfo.appendChild(authorHeading);
        authorInfo.appendChild(badgesRow);
        authorWrap.appendChild(avatar);
        authorWrap.appendChild(authorInfo);

        var dateEl = document.createElement("span");
        dateEl.className = "review-date";
        dateEl.textContent = formatReviewDate(rev.date) + (rev.updatedAt ? " (Edited)" : "");

        topRow.appendChild(authorWrap);
        topRow.appendChild(dateEl);
        card.appendChild(topRow);

        // Star display row
        var starsRow = document.createElement("div");
        starsRow.className = "review-stars-row";
        starsRow.appendChild(buildStarDisplay(rev.rating));

        var ratingText = document.createElement("span");
        ratingText.className = "review-rating-text";
        ratingText.textContent = rev.rating + (rev.rating === 1 ? " star" : " stars");
        starsRow.appendChild(ratingText);
        card.appendChild(starsRow);

        // Escaped comment via textContent
        var commentP = document.createElement("p");
        commentP.className = "review-comment-text";
        commentP.textContent = rev.comment;
        card.appendChild(commentP);

        // Edit & Delete buttons only for logged-in user's own reviews
        if (isOwnReview(rev)) {
          var actionsRow = document.createElement("div");
          actionsRow.className = "review-card-actions";

          var editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "btn btn-outline-bakery btn-sm";
          editBtn.textContent = "Edit";
          editBtn.setAttribute("data-action", "edit");
          editBtn.setAttribute("data-review-id", rev.id);
          editBtn.setAttribute("aria-label", "Edit your review for " + rev.item);

          var deleteBtn = document.createElement("button");
          deleteBtn.type = "button";
          deleteBtn.className = "btn btn-danger-outline btn-sm";
          deleteBtn.textContent = "Delete";
          deleteBtn.setAttribute("data-action", "delete");
          deleteBtn.setAttribute("data-review-id", rev.id);
          deleteBtn.setAttribute("aria-label", "Delete your review for " + rev.item);

          actionsRow.appendChild(editBtn);
          actionsRow.appendChild(deleteBtn);
          card.appendChild(actionsRow);
        }

        reviewsList.appendChild(card);
      }

      if (filtered.length > visible.length) {
        loadMoreWrap.classList.remove("d-none");
        var remaining = filtered.length - visible.length;
        var nextBatch = Math.min(PAGE_SIZE, remaining);
        loadMoreBtn.textContent = "Load more (" + nextBatch + " more)";
      } else {
        loadMoreWrap.classList.add("d-none");
      }
    }

    function renderAll() {
      renderStatsAndBars();
      renderReviewsList();
    }

    function triggerHighlight(reviewId) {
      if (highlightTimer) {
        clearTimeout(highlightTimer);
      }
      state.highlightedReviewId = reviewId;
      renderAll();

      highlightTimer = setTimeout(function () {
        state.highlightedReviewId = "";
        var highlighted = reviewsList.querySelector(".review-card.is-highlighted");
        if (highlighted) {
          highlighted.classList.remove("is-highlighted");
        }
      }, 2800);
    }

    function resetAllFilters() {
      state.starFilter = "all";
      state.itemFilter = "all";
      state.searchQuery = "";
      state.visibleLimit = PAGE_SIZE;

      itemFilterSelect.value = "all";
      reviewSearchInput.value = "";

      var starBtns = starFilterGroup.querySelectorAll("button[data-star]");
      for (var i = 0; i < starBtns.length; i += 1) {
        var isAll = starBtns[i].getAttribute("data-star") === "all";
        starBtns[i].classList.toggle("is-active", isAll);
        starBtns[i].setAttribute("aria-pressed", String(isAll));
      }

      renderReviewsList();
    }

    function scrollToAndFocusForm() {
      reviewFormSection.classList.remove("d-none");
      reviewFormSection.scrollIntoView({ behavior: "smooth", block: "start" });
      if (!state.currentUser) {
        if (loginToReviewBtn) loginToReviewBtn.focus();
      } else if (state.userOrders.length === 0) {
        if (myOrdersToReviewBtn) myOrdersToReviewBtn.focus();
      } else {
        reviewItemSelect.focus();
      }
    }

    function findReviewById(id) {
      for (var i = 0; i < state.reviews.length; i += 1) {
        if (state.reviews[i].id === id) {
          return state.reviews[i];
        }
      }
      return null;
    }

    function findReviewByEmailAndItem(email, itemName) {
      var targetEmail = normalizeEmail(email);
      if (!targetEmail) return null;
      for (var i = 0; i < state.reviews.length; i += 1) {
        if (
          normalizeEmail(state.reviews[i].email) === targetEmail &&
          state.reviews[i].item === itemName
        ) {
          return state.reviews[i];
        }
      }
      return null;
    }

    function startEditReview(reviewId) {
      var rev = findReviewById(reviewId);
      if (!rev || !isOwnReview(rev)) return;

      applyAuthToForm();
      if (!state.currentUser || state.userOrders.length === 0) {
        scrollToAndFocusForm();
        return;
      }

      state.editingReviewId = rev.id;
      reviewFormHeading.textContent = "Edit Your Review";
      reviewSubmitBtn.textContent = "Update Review";
      cancelEditBtn.classList.remove("d-none");
      hideBanner(formFeedback);
      clearAllFieldErrors();

      reviewItemSelect.value = rev.item;
      setSelectedRating(rev.rating);
      reviewCommentInput.value = rev.comment;
      updateCharCounter();

      reviewFormSection.classList.remove("d-none");
      reviewFormSection.scrollIntoView({ behavior: "smooth", block: "start" });
      reviewCommentInput.focus();
    }

    // Accessible Vanilla JS Modal Helpers (focus trap, Escape, outside click, focus restore)
    function getFocusableElements(container) {
      var selector = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
      var nodes = container.querySelectorAll(selector);
      var visible = [];
      for (var i = 0; i < nodes.length; i += 1) {
        if (nodes[i].offsetParent !== null) {
          visible.push(nodes[i]);
        }
      }
      return visible;
    }

    function openModal(modalEl, triggerEl) {
      lastFocusedEl = triggerEl || document.activeElement;
      activeModalEl = modalEl;
      modalEl.hidden = false;
      modalEl.classList.remove("d-none");
      document.body.classList.add("modal-open");

      var focusables = getFocusableElements(modalEl);
      if (focusables.length > 0) {
        focusables[0].focus();
      }
    }

    function closeActiveModal(restoreFocus) {
      if (!activeModalEl) return;
      activeModalEl.classList.add("d-none");
      activeModalEl.hidden = true;
      document.body.classList.remove("modal-open");
      activeModalEl = null;

      if (restoreFocus !== false && lastFocusedEl && typeof lastFocusedEl.focus === "function" && document.contains(lastFocusedEl)) {
        lastFocusedEl.focus();
      }
      lastFocusedEl = null;
    }

    function openDeleteModal(reviewId, triggerEl) {
      var rev = findReviewById(reviewId);
      if (!rev || !isOwnReview(rev)) return;
      state.pendingDeleteId = reviewId;
      deleteModalMessage.textContent =
        "Are you sure you want to permanently delete your review for \"" + rev.item + "\"?";
      openModal(deleteReviewModal, triggerEl);
    }

    function confirmDeleteReview() {
      var id = state.pendingDeleteId;
      if (!id) {
        closeActiveModal();
        return;
      }

      var next = [];
      var removed = false;
      for (var i = 0; i < state.reviews.length; i += 1) {
        if (state.reviews[i].id === id && isOwnReview(state.reviews[i])) {
          removed = true;
        } else {
          next.push(state.reviews[i]);
        }
      }

      if (!removed || !saveReviewsToStorage(next)) {
        closeActiveModal();
        showBanner(reviewsFeedback, "Could not delete the review from browser storage.", "error");
        return;
      }

      state.reviews = next;
      state.pendingDeleteId = "";

      if (state.editingReviewId === id) {
        resetFormToCreateMode(false);
      }
      if (state.reviews.length === 0) {
        resetAllFilters();
      }

      closeActiveModal(false);
      renderAll();
      showBanner(reviewsFeedback, "Your review was deleted.", "success");
      reviewsFeedback.setAttribute("tabindex", "-1");
      reviewsFeedback.focus();
    }

    function commitNewReview(payload) {
      var newReview = {
        id: "rev-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        name: payload.name,
        email: payload.email,
        item: payload.item,
        rating: payload.rating,
        comment: payload.comment,
        verifiedBuyer: true,
        date: new Date().toISOString(),
        updatedAt: ""
      };

      var next = [newReview].concat(state.reviews);
      if (!saveReviewsToStorage(next)) {
        showBanner(formFeedback, "Could not save your review in browser storage.", "error");
        return;
      }

      state.reviews = next;
      populateFilterItemDropdown();
      state.visibleLimit = Math.max(PAGE_SIZE, state.visibleLimit);
      // Reset filters if active so the newly added review appears at the top
      if (hasActiveFilters() || state.sortBy !== "newest") {
        state.sortBy = "newest";
        reviewSortSelect.value = "newest";
        resetAllFilters();
      }

      safeRemoveItem(DRAFT_STORAGE_KEY);
      resetFormToCreateMode(false);
      showBanner(reviewsFeedback, "Thank you! Your review was added.", "success");
      triggerHighlight(newReview.id);
    }

    function commitUpdateReview(targetId, payload, messageText) {
      var updated = false;
      var nowIso = new Date().toISOString();
      var next = state.reviews.map(function (rev) {
        if (rev.id === targetId && isOwnReview(rev)) {
          updated = true;
          return {
            id: rev.id,
            name: payload.name,
            email: payload.email,
            item: payload.item,
            rating: payload.rating,
            comment: payload.comment,
            verifiedBuyer: true,
            date: nowIso,
            updatedAt: nowIso
          };
        }
        return rev;
      });

      if (!updated || !saveReviewsToStorage(next)) {
        showBanner(formFeedback, "Could not update your review in browser storage.", "error");
        return;
      }

      state.reviews = next;
      populateFilterItemDropdown();
      safeRemoveItem(DRAFT_STORAGE_KEY);
      resetFormToCreateMode(false);
      showBanner(reviewsFeedback, messageText || "Thank you! Your review was updated.", "success");
      triggerHighlight(targetId);
    }

    // Event bindings: Hero & empty-state quick action buttons
    showAllReviewsBtn.addEventListener("click", function () {
      reviewsListSection.classList.remove("d-none");
      reviewsListSection.scrollIntoView({ behavior: "smooth", block: "start" });
      if (state.reviews.length > 0) {
        reviewSearchInput.focus();
      } else {
        emptyWriteReviewBtn.focus();
      }
    });

    jumpToWriteBtn.addEventListener("click", scrollToAndFocusForm);
    emptyWriteReviewBtn.addEventListener("click", scrollToAndFocusForm);

    // Star filter pills
    starFilterGroup.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-star]");
      if (!btn) return;
      state.starFilter = btn.getAttribute("data-star") || "all";
      state.visibleLimit = PAGE_SIZE;

      var buttons = starFilterGroup.querySelectorAll("button[data-star]");
      for (var i = 0; i < buttons.length; i += 1) {
        var active = buttons[i] === btn;
        buttons[i].classList.toggle("is-active", active);
        buttons[i].setAttribute("aria-pressed", String(active));
      }
      renderReviewsList();
    });

    itemFilterSelect.addEventListener("change", function () {
      state.itemFilter = itemFilterSelect.value || "all";
      state.visibleLimit = PAGE_SIZE;
      renderReviewsList();
    });

    reviewSortSelect.addEventListener("change", function () {
      state.sortBy = reviewSortSelect.value || "newest";
      state.visibleLimit = PAGE_SIZE;
      renderReviewsList();
    });

    reviewSearchInput.addEventListener("input", function () {
      state.searchQuery = reviewSearchInput.value;
      state.visibleLimit = PAGE_SIZE;
      renderReviewsList();
    });

    clearFiltersBtn.addEventListener("click", resetAllFilters);
    toolbarResetBtn.addEventListener("click", resetAllFilters);

    loadMoreBtn.addEventListener("click", function () {
      state.visibleLimit += PAGE_SIZE;
      renderReviewsList();
    });

    // Review card actions (Edit / Delete via event delegation)
    reviewsList.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-action");
      var reviewId = btn.getAttribute("data-review-id");
      if (action === "edit") {
        startEditReview(reviewId);
      } else if (action === "delete") {
        openDeleteModal(reviewId, btn);
      }
    });

    // Star rating radio selector interactions (keyboard + hover + focus)
    for (var rIdx = 0; rIdx < starOptions.length; rIdx += 1) {
      (function (optEl) {
        var val = parseInt(optEl.getAttribute("data-value"), 10);
        optEl.addEventListener("mouseenter", function () {
          syncStarVisuals(val);
        });
      })(starOptions[rIdx]);
    }

    starRatingGroup.addEventListener("mouseleave", function () {
      syncStarVisuals(0);
    });

    starRatingGroup.addEventListener("change", function () {
      touched.rating = true;
      syncStarVisuals(0);
      validateRatingField();
    });

    starRatingGroup.addEventListener("focusout", function (event) {
      if (!starRatingGroup.contains(event.relatedTarget)) {
        touched.rating = true;
        validateRatingField();
      }
    });

    // Form field live & blur validation
    reviewerNameInput.addEventListener("blur", function () {
      touched.name = true;
      validateNameField();
    });

    reviewerNameInput.addEventListener("input", function () {
      if (touched.name || reviewerNameInput.classList.contains("is-invalid-field")) {
        validateNameField();
      }
    });

    reviewerEmailInput.addEventListener("blur", function () {
      touched.email = true;
      validateEmailField();
    });

    reviewerEmailInput.addEventListener("input", function () {
      if (touched.email || reviewerEmailInput.classList.contains("is-invalid-field")) {
        validateEmailField();
      }
    });

    reviewItemSelect.addEventListener("blur", function () {
      touched.item = true;
      validateItemField();
    });

    reviewItemSelect.addEventListener("change", function () {
      touched.item = true;
      validateItemField();
    });

    reviewCommentInput.addEventListener("blur", function () {
      touched.comment = true;
      validateCommentField();
    });

    reviewCommentInput.addEventListener("input", function () {
      updateCharCounter();
      saveDraft(reviewCommentInput.value);
      if (touched.comment || reviewCommentInput.classList.contains("is-invalid-field")) {
        validateCommentField();
      }
    });

    cancelEditBtn.addEventListener("click", function () {
      resetFormToCreateMode(false);
      restoreDraft();
    });

    // Form submission
    reviewForm.addEventListener("submit", function (event) {
      event.preventDefault();
      hideBanner(formFeedback);
      hideBanner(reviewsFeedback);

      applyAuthToForm();
      if (!state.currentUser || state.userOrders.length === 0) {
        return;
      }

      touched.name = true;
      touched.email = true;
      touched.item = true;
      touched.rating = true;
      touched.comment = true;

      var okName = validateNameField();
      var okEmail = validateEmailField();
      var okItem = validateItemField();
      var okRating = validateRatingField();
      var okComment = validateCommentField();

      if (!okName || !okEmail || !okItem || !okRating || !okComment) {
        showBanner(formFeedback, "Please fix the highlighted fields before submitting.", "error");
        return;
      }

      var selectedItem = reviewItemSelect.value.trim();
      if (state.orderedItemNames.indexOf(selectedItem) === -1) {
        setFieldError(reviewItemSelect, reviewItemError, "Please choose an item from your orders.");
        showBanner(formFeedback, "Please fix the highlighted fields before submitting.", "error");
        return;
      }

      var payload = {
        name: state.currentUser.fullName,
        email: normalizeEmail(state.currentUser.email),
        item: selectedItem,
        rating: getSelectedRating(),
        comment: reviewCommentInput.value.trim()
      };

      // Editing existing review directly
      if (state.editingReviewId) {
        commitUpdateReview(state.editingReviewId, payload, "Thank you! Your review was updated.");
        return;
      }

      // Check if logged-in user already reviewed the same item
      if (state.currentUser) {
        var duplicate = findReviewByEmailAndItem(state.currentUser.email, payload.item);
        if (duplicate) {
          state.pendingDuplicateId = duplicate.id;
          state.pendingDuplicatePayload = payload;
          duplicateModalMessage.textContent =
            "You already reviewed \"" + payload.item + "\". Would you like to update your existing review instead of adding a duplicate?";
          openModal(duplicateReviewModal, reviewSubmitBtn);
          return;
        }
      }

      commitNewReview(payload);
    });

    // Delete & Duplicate Modal Events
    closeDeleteModalBtn.addEventListener("click", function () {
      state.pendingDeleteId = "";
      closeActiveModal(true);
    });

    keepReviewBtn.addEventListener("click", function () {
      state.pendingDeleteId = "";
      closeActiveModal(true);
    });

    confirmDeleteReviewBtn.addEventListener("click", confirmDeleteReview);

    closeDuplicateModalBtn.addEventListener("click", function () {
      state.pendingDuplicateId = "";
      state.pendingDuplicatePayload = null;
      closeActiveModal(true);
    });

    cancelDuplicateBtn.addEventListener("click", function () {
      state.pendingDuplicateId = "";
      state.pendingDuplicatePayload = null;
      closeActiveModal(true);
    });

    confirmUpdateDuplicateBtn.addEventListener("click", function () {
      var targetId = state.pendingDuplicateId;
      var payload = state.pendingDuplicatePayload;
      state.pendingDuplicateId = "";
      state.pendingDuplicatePayload = null;
      closeActiveModal(false);
      if (targetId && payload) {
        commitUpdateReview(targetId, payload, "Thank you! Your existing review was updated.");
      }
    });

    [deleteReviewModal, duplicateReviewModal].forEach(function (modalEl) {
      modalEl.addEventListener("click", function (event) {
        if (event.target === modalEl) {
          state.pendingDeleteId = "";
          state.pendingDuplicateId = "";
          state.pendingDuplicatePayload = null;
          closeActiveModal(true);
        }
      });
    });

    // Global keyboard handler for active modal (Escape + Tab focus trap)
    document.addEventListener("keydown", function (event) {
      if (!activeModalEl) return;

      if (event.key === "Escape") {
        event.preventDefault();
        state.pendingDeleteId = "";
        state.pendingDuplicateId = "";
        state.pendingDuplicatePayload = null;
        closeActiveModal(true);
        return;
      }

      if (event.key === "Tab") {
        var focusables = getFocusableElements(activeModalEl);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // Sync UI when user clicks Logout in the header
    document.addEventListener("sweetoven:logout", function () {
      closeActiveModal(false);
      if (state.editingReviewId) {
        resetFormToCreateMode(false);
        restoreDraft();
      } else {
        applyAuthToForm();
      }
      renderReviewsList();
    });

    // Initial page setup
    state.reviews = loadReviewsFromStorage();
    populateFilterItemDropdown();
    updateNavCartCount();
    applyAuthToForm();
    restoreDraft();
    syncStarVisuals(0);
    renderAll();
  });
})();
