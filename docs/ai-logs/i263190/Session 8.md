I said:
<USER_REQUEST>
This is "The Sweet Oven", a home bakery website (HTML, CSS, vanilla JavaScript, Bootstrap 5.3.3 CSS only, no Bootstrap JS). First read pages/reviews.html, js/reviews.js, css/reviews.css and js/auth.js. The Reviews page is already built and working. Do not rebuild it.

Edit only pages/reviews.html, css/reviews.css and js/reviews.js. Add this rule: only a logged-in user who has placed at least one order can write a review.
1. Read orders from localStorage key sweetOvenOrders (read only, in try/catch). An order belongs to the logged-in user if its userEmail, customerEmail, customer.email or email matches the user's email (trimmed, case-insensitive). Ignore orders with status "Cancelled".
2. Not logged in: replace the form with "Log in to review items you have ordered" and a button to login.html. Reading reviews still works.
3. Logged in but no orders: replace the form with "Order from The Sweet Oven first, then come back to review it" and a "Browse Menu" button linking to menu.html.
4. Logged in with orders: show the form, but the item dropdown lists only items from the user's own orders. Name and email stay prefilled and read-only.
5. Every review saved this way shows the "Verified buyer" badge.
6. Keep the empty state, the calculated average, filters, edit, delete and validation as they are. Do not add any starter reviews. List what you changed.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-11-29T10:51:50+05:00.
</ADDITIONAL_METADATA>
<USER_SETTINGS_CHANGE>
The user changed setting `Model Selection` from None to Gemini 4 Hydrogen (High). No need to comment on this change if the user doesn't ask about it. If reporting what model you are, please use a human readable name instead of the exact string.
</USER_SETTINGS_CHANGE>

