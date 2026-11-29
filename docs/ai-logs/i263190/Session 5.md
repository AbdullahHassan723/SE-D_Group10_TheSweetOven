I said:
<USER_REQUEST>
Build pages/my-orders.html for "The Sweet Oven", a home bakery website.

STEP A, READ FIRST (do not edit anything yet): read pages/cart.html, pages/checkout.html, pages/order-confirmation.html, every file in js/ (especially js/auth.js, js/login.js and any cart/checkout/order scripts), and css/styles.css. Tell me: (1) the exact localStorage key and item structure used for the cart, (2) the exact localStorage key and object structure used for placed orders (order id, date, items, quantities, prices, status, total, customer email if any), (3) whether orders store the logged-in user's email. Use those same keys and structures. Do not invent new keys for data that Aymen's pages already store.

RULES: HTML5, CSS3, vanilla JavaScript only. Bootstrap 5.3.3 CSS only, no Bootstrap JS, no data-bs-* attributes. Keep the shared header, the shared footer, the shared stylesheet and ../js/main.js. Remove the "Placeholder" badge and placeholder text. Include ../js/auth.js and use SweetOvenAuth.getCurrentUser(). Put my styles in css/my-orders.css and my JavaScript in js/my-orders.js. Edit only pages/my-orders.html, css/my-orders.css and js/my-orders.js. Do NOT edit other members' pages, js/auth.js, js/login.js or the shared CSS. Colours: cream #FFF8EE, brown #4A2C1D, caramel #B5601E, pink #F3B6C0, green for success, red for errors. Relative links only, semantic tags (header, nav, main, footer), labels on every field, no lorem ipsum, short helpful comments in the code.

DESIGN (my paper prototype):
- Desktop: heading "My Orders" and filter buttons [All | Pending | On the way | Delivered | Cancelled]. On the left, an order list rendered from JavaScript data, each row like "#1021 Fudge Cake – Rs 2,800 | Delivered". On the right, a loyalty card showing "Loyalty <points> pts" for the logged-in user, with the buttons "Reorder" and "Details".
- Mobile: one column, with the loyalty card above the list and full-width buttons.

BEHAVIOUR:
1. Not logged in: show a friendly message "Please log in to see your orders" with a button linking to login.html. Do not show any orders.
2. Logged in: show only the orders that belong to the logged-in user's email (compare emails trimmed and case-insensitive). Another account must never see these orders.
3. No orders: show "No orders yet" with a "Browse Menu" button linking to menu.html. Do NOT seed fake orders.
4. Render every order card from the data using JavaScript (never hard-coded HTML): order number, date, item names with quantities, line prices and the order total in PKR formatted like "Rs 2,800", and a coloured status badge. If an order has no status, treat it as "Pending". Show newest first.
5. Filter buttons: highlight the active filter (aria-pressed), and show "No orders found for this filter" when a filter has no results. Also add a search box for order number.
6. "Details" opens a vanilla JavaScript modal (role="dialog", aria-modal, focus moves into the modal and returns to the button, Esc closes, click outside closes, Tab stays inside) showing items, quantities, unit prices, subtotal, any discount or delivery charge stored on the order, and the calculated total in PKR.
7. "Reorder" adds that order's items to the cart using Aymen's existing cart key and structure (increase quantity if the item is already in the cart), then shows a green "Added to cart" message with a link to cart.html. Show an error message if the order has no items.
8. Show a summary: number of orders and total spent in PKR (cancelled orders excluded from total spent).
9. Pending orders get a "Cancel order" button that opens a confirmation modal, then changes the status to "Cancelled" and saves it in localStorage.
10. Loyalty card: show the logged-in user's points from SweetOvenAuth.getCurrentUser(); a user with 0 points sees "Loyalty 0 pts". Do not change how points are stored.
11. Wrap all localStorage reads in try/catch and handle corrupted or missing data without crashing.
12. Responsive, visible focus states, good contrast, keyboard accessible everywhere.

IF Aymen's checkout does NOT save the customer's email and status on each order, do not edit his files. Instead tell me exactly what to ask him to add (the field names and where), and make my page work with whatever is stored.

When finished, list the files you changed, the localStorage keys you read and write, and anything I must ask Aymen to change.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-28T20:16:49+05:00.
</ADDITIONAL_METADATA>
<USER_SETTINGS_CHANGE>
The user changed setting `Model Selection` from None to Gemini 4 Hydrogen (High). No need to comment on this change if the user doesn't ask about it. If reporting what model you are, please use a human readable name instead of the exact string.
</USER_SETTINGS_CHANGE>

