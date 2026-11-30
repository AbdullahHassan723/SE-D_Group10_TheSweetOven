I said:
<USER_REQUEST>
I am building Login & SignUp, My Orders and Reviews pages for "The Sweet Oven", a home bakery website (group project, theme: Home bakery). The repository is already set up. Read the project folder first and tell me what exists. Do not edit anything yet.

Rules: HTML5, CSS3 and vanilla JavaScript only. Bootstrap 5.3.3 via CDN for CSS only, no Bootstrap JS, no data-bs-*. Use the shared css/styles.css, js/main.js and the shared header and footer. Do not edit other members' pages or shared files. Put my styles in css/[my-page].css. Realistic content, data rendered from JS, edge cases handled, localStorage for state, responsive. Colours: cream #FFF8EE, brown #4A2C1D, caramel #B5601E, pink #F3B6C0.

Login and My Orders are done: do not edit pages/login.html, pages/my-orders.html, js/auth.js, js/login.js, js/my-orders.js. Right now we only build pages/reviews.html. Wait for my next message.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-29T10:13:46+05:00.
</ADDITIONAL_METADATA>
<USER_SETTINGS_CHANGE>
The user changed setting `Model Selection` from None to Gemini 4 Hydrogen (High). No need to comment on this change if the user doesn't ask about it. If reporting what model you are, please use a human readable name instead of the exact string.
</USER_SETTINGS_CHANGE>

Antigravity replied:
I have inspected the repository (`C:\Users\XYZ\OneDrive\Documents\GitHub\SE-D_Group10_TheSweetOven`) without modifying any files. Here is what currently exists:

### 1. Project Structure & Pages
- **Root**: [index.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/index.html) and [README.md](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/README.md) (group project for **The Sweet Oven**, Islamabad home bakery).
- **Your Pages**:
  - [pages/login.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/login.html) — Complete Login, Sign Up, Forgot/Reset Password, and logged-in member rewards view (with [css/login.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/login.css) and [js/login.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/login.js)).
  - [pages/my-orders.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/my-orders.html) — Complete order history, status filtering, order search, loyalty summary card, reorder, cancel order, and accessible vanilla JS receipt/cancel modals (with [css/my-orders.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/my-orders.css) and [js/my-orders.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/my-orders.js)).
  - [pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html) — Currently a **placeholder** page using the shared `pages/` header, footer, [css/styles.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/styles.css), [css/reviews.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/reviews.css) (comment header only), and [js/main.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/main.js). There is no `js/reviews.js` file yet.
- **Teammates' Pages**: `about.html`, `cart.html`, `checkout.html`, `contact.html`, `custom-cake.html`, `item-details.html`, `menu.html`, and `order-confirmation.html` inside `pages/` (plus corresponding files in `css/` and `js/`). Note that `offers.html` and `faq.html` are linked in the shared header/footer, though they are not present in `pages/` yet.
- **Assets**: `images/` contains SVG product and brand illustrations (e.g., `logo.svg`, `chocolate-fudge-cake.svg`, `lotus-tres-leches.svg`, `cinnamon-rolls.svg`, `red-velvet-cupcakes.svg`, `caramel-walnut-brownies.svg`, `almond-croissants.svg`, `pistachio-kunafa-tres-leches.svg`, `tiramisu-tub.svg`, `lemon-blueberry-loaf.svg`, `chocolate-chunk-cookies.svg`, `hazelnut-praline-cake.svg`, `custom-cake.svg`, `baker-kitchen.svg`, `hero-oven-spread.svg`).

### 2. Shared Stylesheets & Scripts Available
- [css/styles.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/styles.css) — Loaded after Bootstrap 5.3.3 CSS; defines the palette (`--color-cream: #FFF8EE`, `--color-brown: #4A2C1D`, `--color-caramel: #B5601E`, `--color-pink: #F3B6C0`), Playfair Display + Nunito typography, `.site-header`, `.site-footer`, `.btn-bakery`, `.btn-outline-bakery`, `.btn-pink`, `.card`, `.badge-pink`, `.section-highlight`, and form control styles.
- [js/main.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/main.js) — Vanilla JS mobile `.navbar-toggler` toggle (without Bootstrap JS).
- [js/auth.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/auth.js) — Exposes `window.SweetOvenAuth` (`getCurrentUser`, `setCurrentUser`, `logoutUser`, `updateHeaderAuthUI`), reads `sweetOvenUsers` and `sweetOvenCurrentUser`, and updates the navbar `Login` link to `Hi, <name> | Logout`.
- [js/bakery-data.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/bakery-data.js) — Exposes `window.SweetOvenData` with `MENU_ITEMS` (11 bakery items with IDs, names, categories, prices in PKR, ratings, `reviewCount`, and SVG image paths) and `CATEGORIES`.
- [js/bakery-shared.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/bakery-shared.js) — Exposes `window.SweetOvenShared` (`formatPKR`, `getCart`, `addToCart`, `getTotalCartCount`, `updateNavCartBadge`, favorites helpers).

### 3. `localStorage` Conventions Observed
- `sweetOvenUsers` & `sweetOvenCurrentUser` (from `js/auth.js` / `js/login.js`)
- `sweetOvenOrders` & `sweetOvenLastOrder` (from `js/checkout.js` / `js/my-orders.js`)
- `sweetOvenCart` & `sweetOvenCartInitialized` (from `js/bakery-shared.js` / `js/my-orders.js`)

Ready for your instructions on building [pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html).

I said:
<USER_REQUEST>
Build pages/reviews.html for "The Sweet Oven", a home bakery website.

STEP A, READ FIRST (do not edit anything yet): read pages/reviews.html, pages/login.html, pages/my-orders.html, js/auth.js, js/main.js, js/my-orders.js, css/styles.css and css/my-orders.css. Tell me the menu item names used in js/ (menu data) so the review dropdown uses the real items, and the exact helpers in SweetOvenAuth. Then build.

RULES: HTML5, CSS3, vanilla JavaScript only. Bootstrap 5.3.3 CSS only, no Bootstrap JS, no data-bs-* attributes. Keep the shared header, footer, css/styles.css and ../js/main.js. Remove the "Placeholder" badge and placeholder text. Include ../js/auth.js (before js/reviews.js) and use SweetOvenAuth.getCurrentUser(). Put styles in css/reviews.css and JavaScript in js/reviews.js. Edit ONLY pages/reviews.html, css/reviews.css and js/reviews.js. Do NOT edit other members' pages, js/auth.js, js/login.js, js/my-orders.js or shared CSS. Colours: cream #FFF8EE, brown #4A2C1D, caramel #B5601E, pink #F3B6C0, green for success, red for errors. Relative links only, semantic tags (header, nav, main, section, footer), labels on every field, alt text, no lorem ipsum, short helpful comments in the code.

DESIGN (my paper prototype):
- Desktop: heading showing the calculated average and count, e.g. "Reviews: 4.6 stars from 48 reviews", and two buttons [All Reviews | Write a review]. Left: review cards rendered from a JavaScript array, each like "Ayesha: 5 stars – Soft, not too sweet". Right: a card with a star rating selector, a "Your comment" textarea and a green "Submit" button.
- "All Reviews" shows the list. "Write a review" scrolls to and focuses the form (on mobile it shows the form).
- Mobile: one column, with the form below the list and full-width buttons.

DATA AND DISPLAY:
1. Put at least 14 realistic starter reviews in js/reviews.js (id, name, email, item, rating 1 to 5, comment, date), spread over ratings 3 to 5, using real menu item names (Belgian Chocolate Fudge Cake, cinnamon rolls, fudgy brownies, cupcakes, etc.). Include a few 1 to 2 star ones so the filters have something to show.
2. Calculate the average (one decimal) and the review count from ALL reviews, starter plus user-added. Never hard-code "4.6" or "48" in the HTML. Show rating bars per star level (5 to 1) with counts and percentages, built in JavaScript.
3. Render every review card in JavaScript with: avatar initial, name, item, star display (with aria-label "5 out of 5 stars"), comment, date, and a "Verified buyer" badge if the review email matches an order in the sweetOvenOrders localStorage key (read only, in try/catch).
4. Filter by stars (All, 5, 4, 3, 2, 1), filter by item, sort by Newest, Highest rating, Lowest rating, plus a search box over comments and names. Show a clear "No reviews found" message with a "Clear filters" button when empty. Show "Showing X of Y reviews". Add a "Load more" button that shows 6 reviews at a time.

FORMS AND INPUT:
5. Review form fields: name (prefilled and read-only if a user is logged in, otherwise required, 2 to 40 letters), email (prefilled and read-only if logged in, otherwise optional but must be valid if typed), item dropdown (required), star rating selector (required, built with radio inputs so it works with the keyboard and arrow keys, hover and focus states, aria-labels), and comment (10 to 300 characters, live counter that turns red near the limit).
6. Live validation with a red message under each invalid field and a red border, shown on blur and on submit. Do not allow submitting while invalid. Trim spaces and block comments that are only spaces. Escape all user text before inserting it into the page (use textContent, never innerHTML with user text).
7. If the logged-in user already reviewed the same item, ask in a confirmation whether to update their existing review instead of adding a duplicate.

STATE AND MEMORY:
8. On a valid submit: save to localStorage under the key sweetOvenReviews (user reviews only, starter reviews stay in the JS file), show a green "Thank you! Your review was added." message, reset the form, add the review at the top, highlight it briefly, and update the average, count and bars immediately.
9. Reviews survive a reload. Keep a draft of the comment while typing (key sweetOvenReviewDraft) and clear it after submit.
10. A logged-in user can edit and delete only their own reviews (matched by email, trimmed and case-insensitive), with a confirmation modal for delete (vanilla JS, role="dialog", aria-modal, Esc closes, focus returns to the button). Starter reviews cannot be deleted.
11. Wrap every localStorage read and write in try/catch and handle corrupted data without crashing.

LOGIC AND INTERACTION:
12. If nobody is logged in, the form still works with a typed name, and show a small note "Log in to edit or delete your reviews" with a link to login.html.
13. Keep the header "Hi, <name> | Logout" working through auth.js, and the hamburger working through main.js.

RESPONSIVE AND ACCESSIBLE:
14. Responsive desktop and mobile, visible focus states, good colour contrast, aria-live="polite" for the thank-you and error messages, keyboard accessible everywhere.

When finished, list the files you changed, the localStorage keys you read and write, and anything I must ask a teammate to change.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-29T10:16:20+05:00.
</ADDITIONAL_METADATA>

Antigravity replied:
### Step A Findings (Menu Data & `SweetOvenAuth`)

- **Menu item names in [js/bakery-data.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/bakery-data.js) (`SweetOvenData.MENU_ITEMS`)**:
  1. `Belgian Chocolate Fudge Cake`
  2. `Lotus Biscoff Tres Leches Tub`
  3. `Warm Cream-Cheese Cinnamon Rolls`
  4. `Classic Red Velvet Cupcakes`
  5. `Salted Caramel Walnut Brownies`
  6. `Butter Almond Croissants`
  7. `Pistachio Kunafa Milk Cake`
  8. `Artisan Espresso Tiramisu Tub`
  9. `Lemon Blueberry Tea Loaf`
  10. `Brown-Butter Chocolate Chunk Cookies`
  11. `Roasted Hazelnut Praline Gateau`
- **Exact properties/helpers on `window.SweetOvenAuth` in [js/auth.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/auth.js)**:
  - `USERS_STORAGE_KEY` (`"sweetOvenUsers"`)
  - `CURRENT_USER_KEY` (`"sweetOvenCurrentUser"`)
  - `cleanupLegacyData()`
  - `getCurrentUser()` (returns `{ fullName, email, phone, points }` or `null`)
  - `setCurrentUser(user)`
  - `logoutUser()` (also dispatches `"sweetoven:logout"` on `document`)
  - `updateHeaderAuthUI()`

---

### What Was Built

- **[pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html)**:
  - Kept the shared `pages/` header, footer, [css/styles.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/styles.css), and [js/main.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/main.js), and added [js/auth.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/auth.js) before [js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js) (Bootstrap 5.3.3 CSS only, no Bootstrap JS or `data-bs-*` attributes).
  - Removed the placeholder badge/text and built the dynamic rating heading, `[All Reviews | Write a review]` action buttons, 5-to-1 rating breakdown bars, filter/sort/search toolbar, review list with pagination, right-column (mobile bottom-column) review form, and accessible vanilla JS delete/duplicate confirmation modals.
- **[css/reviews.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/reviews.css)**:
  - Styled the page using `#FFF8EE`, `#4A2C1D`, `#B5601E`, `#F3B6C0`, green submit/success states, and red error/delete states, including header auth pill styles (`.site-header .nav-auth-status` and `.nav-auth-logout-btn`), rating bars, verified buyer badges, interactive radio star selector, highlight transition, modals, and mobile full-width buttons.
- **[js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js)**:
  - Added 16 starter reviews across the 11 real menu items (ratings 1–5, weighted mostly 3–5 plus 1- and 2-star reviews).
  - Dynamically calculates the one-decimal average, total count, and 5-to-1 star breakdown bars from starter + `sweetOvenReviews`.
  - Renders cards via `textContent` with avatar initial, name, item badge, `"Verified buyer"` badge when the email matches `sweetOvenOrders`, star display with `aria-label`, date, comment, and Edit/Delete buttons only for the logged-in user's own non-starter reviews.
  - Supports star filters, item filter, Newest/Highest/Lowest sorting, name/comment search, `"Showing X of Y reviews"`, `"No reviews found"` + `"Clear filters"`, and `"Load more"` (6 per batch).
  - Implements full blur + submit validation, 10–300 character counter (red near limit), draft persistence, duplicate-item update confirmation modal for logged-in users, edit mode, delete confirmation modal (with `Esc`, backdrop close, Tab trap, and focus restoration), and `sweetoven:logout` syncing.

---

### Files Changed
- [pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html)
- [css/reviews.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/reviews.css)
- [js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js)

### `localStorage` Keys Read & Written
- `sweetOvenReviews` — **read & write** (stores user-submitted/edited/deleted reviews only; starter reviews remain in `js/reviews.js`).
- `sweetOvenReviewDraft` — **read, write & remove** (saves comment draft while typing and clears on submit).
- `sweetOvenOrders` — **read-only** (checks order emails to show the `"Verified buyer"` badge).
- `sweetOvenCart` — **read-only** (syncs `#navCartCount` in the shared header).
- `sweetOvenCurrentUser` / `sweetOvenUsers` — read via `SweetOvenAuth.getCurrentUser()` in [js/auth.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/auth.js).

*(All `localStorage` access in [js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js) is wrapped in `try/catch`.)*

### Verification Notes
- PowerShell checks confirmed all `getElementById(...)` targets in `js/reviews.js` exist in `pages/reviews.html`, no `data-bs-*` attributes or Bootstrap JS are included, and no non-empty `innerHTML` assignments are used in `js/reviews.js`. (Note: `git` and `node` were not available on `PATH` in this environment, so live browser rendering/interaction was not executed here.)

### Anything to Ask a Teammate to Change
- **Noor Maryam (`26i-3207`)**: The shared header and footer in `pages/` link to `offers.html` and `faq.html`, which do not exist in `pages/` yet—ask them to add `pages/offers.html` and `pages/faq.html` when ready so those shared nav/footer links resolve.
- **No changes needed from teammates for Reviews**: [js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js) already reads the existing `sweetOvenOrders` structure created by `js/checkout.js` and uses the exact item names from `js/bakery-data.js`.

I said:
<USER_REQUEST>
Edit only pages/reviews.html, css/reviews.css and js/reviews.js. Remove ALL starter, sample and fake reviews from js/reviews.js. The page must start with zero reviews. Reviews come only from the review form and are saved in localStorage (key sweetOvenReviews).

When there are no reviews:
- The heading says "Customer Reviews" with "No reviews yet. Be the first to share your experience." Do not show "0.0 stars from 0 reviews".
- The rating breakdown shows all five bars at 0, with no average number.
- Hide or disable the filters, sort, search and Load more.
- The list area shows a friendly empty message with a "Write a review" button that scrolls to and focuses the form.
Once reviews exist, show the calculated average and count, "Reviews: X stars from N reviews", the bars, filters, sort, search and Load more. Keep the form, validation, edit and delete for the user's own reviews, the Verified buyer badge, and the header, footer, auth and navbar unchanged. If old sample reviews are cached in localStorage, delete them on load. List what you changed.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-29T10:29:58+05:00.
</ADDITIONAL_METADATA>

Antigravity replied:
Removed all starter, sample, and fake reviews so [pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html) starts with zero reviews and reads/writes only user-submitted reviews in `localStorage` (`sweetOvenReviews`).

### What Was Changed

- **[pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html)**
  - Set the initial hero heading (`#reviewsMainHeading`) to `"Customer Reviews"` and added `#reviewsHeroSubtitle` with `"No reviews yet. Be the first to share your experience."`.
  - Cleared and hid `#averageBadge` (`d-none`) by default so no average rating is shown when zero reviews exist.
  - Added `id="reviewsToolbarCard"` (initially `d-none`) on the filter/sort/search card so filters, sort, and search are hidden when zero reviews exist.
  - Added `#noReviewsYetState` in the list area with a friendly empty message and a `"Write a review"` button (`#emptyWriteReviewBtn`) that scrolls to and focuses the review form.
  - Kept the shared header, footer, `auth.js`, `main.js`, form fields, and accessible modals intact.

- **[js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js)**
  - Removed `STARTER_REVIEWS` and all hardcoded/sample review objects; reviews now come strictly from `localStorage` (`sweetOvenReviews`) populated by the review form.
  - Updated `loadReviewsFromStorage()` to detect and purge any legacy cached sample/starter entries (`isStarter`, `isSample`, `starter`, `sample`, or IDs prefixed with `starter-`, `sample-`, `demo-`, `fake-`) and update/remove `sweetOvenReviews` on load.
  - Updated `renderStatsAndBars()` so when `total === 0`, the heading displays `"Customer Reviews"` with `"No reviews yet. Be the first to share your experience."`, `#averageBadge` stays hidden, and all five rating bars render at `0` (`0%` width). Once reviews exist (`total > 0`), it displays `"Reviews: X stars from N review(s)"`, the `#averageBadge` (`X / 5`), and bar counts/percentages.
  - Updated `renderReviewsList()` to hide `#reviewsToolbarCard` and `#loadMoreWrap` and show `#noReviewsYetState` when `reviews.length === 0`, while showing the toolbar, filters, sort, search, `"Load more"`, `"Verified buyer"` badges, and edit/delete actions once reviews exist.
  - Wired `#emptyWriteReviewBtn` and `#jumpToWriteBtn` to `scrollToAndFocusForm()`, and updated `confirmDeleteReview()` to reset active filters if deleting the last review returns the count to zero.

- **[css/reviews.css](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/css/reviews.css)**
  - No edits were needed; existing `.empty-reviews-card`, `.reviews-mobile-full`, `.rating-bar-row`, and modal/form styles apply directly to the updated markup.

### Verification
- Ran a PowerShell check confirming all `getElementById(...)` references in [js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js) exist in [pages/reviews.html](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/pages/reviews.html), `STARTER_REVIEWS` is absent, no `data-bs-*` attributes or Bootstrap JS are included, and no non-empty `innerHTML` assignments exist in [js/reviews.js](file:///C:/Users/XYZ/OneDrive/Documents/GitHub/SE-D_Group10_TheSweetOven/js/reviews.js).

I said:
<USER_REQUEST>
Edit only pages/reviews.html, css/reviews.css and js/reviews.js. Add this rule: only a logged-in user who has placed at least one order can write a review.
1. Read the orders from localStorage key sweetOvenOrders (read only, in try/catch). An order belongs to the logged-in user if its userEmail, customerEmail, customer.email or email matches the user's email (trimmed, case-insensitive). Ignore orders with status "Cancelled".
2. Not logged in: replace the form with the message "Log in to review items you have ordered" and a button to login.html. Reading reviews still works.
3. Logged in but no orders: replace the form with "Order from The Sweet Oven first, then come back to review it" and a "Browse Menu" button linking to menu.html.
4. Logged in with orders: show the form, but the item dropdown lists only the items from the user's own orders. Name and email stay prefilled and read-only.
5. Every review saved this way shows the "Verified buyer" badge.
6. Keep the empty state, calculation, filters, edit, delete and validation as they are. List what you changed.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-29T10:40:17+05:00.
</ADDITIONAL_METADATA>

