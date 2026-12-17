# Obuvazi Storefront — Product and Technical Specification

**Status:** Implementation baseline, updated 2026-12-17  
**Purpose:** Record the current product requirements and the Obuvazi migration delivered in this update.

## 1. Product and brand

Obuvazi is a mobile-first static storefront for discovering products and contacting the business to order. The visual identity is **Obsidian & Tangerine**. Dark mode uses obsidian `#0C0D0F`, raised surfaces `#17181B`, warm text `#F5F2EF`, and tangerine `#FF6A2A`; light mode uses ivory `#F7F4F1`, white surfaces, espresso text `#201A17`, and tangerine `#FF5A1F`. The supplied lockup is retained at `images/obuvazi-logo.jpg`; the symbol and install icons are derived from it and hosted locally.

The accessible theme toggle is available on every page. On first visit, the app follows `prefers-color-scheme`; a valid saved `obuvazi-theme` choice (`light` or `dark`) takes precedence and persists across routes/reloads. `js/theme.js` sets the theme before styles render and updates browser theme-color metadata when the mode changes.

The app is configured for Firebase project `obuvazi-8d5ea`. Updating this client configuration does not migrate Auth users or Realtime Database contents from another project; migrate those separately if needed. The customer sign-in method remains email/password. Account ordering requires sign-in. Customer phone-number fields are removed from signup, profile, and order-enquiry forms; existing historical phone values are not migrated or deleted.

## 2. Technology and repository structure

- Static, multi-page HTML with vanilla JavaScript modules; no frontend framework.
- Tailwind utility markup is compiled at build time into same-origin `assets/css/app.css`. The Tailwind CDN is not a runtime dependency.
- Firebase Authentication, Realtime Database, and Analytics use a locally bundled browser SDK at `assets/js/firebase-client.js`.
- Bootstrap Icons (including local fonts), SweetAlert2, Swiper, and AOS are pinned dependencies copied/bundled under `assets/vendor/`.
- Product images continue to use the existing Cloudinary upload configuration; they are content, not app-shell runtime libraries.
- Realtime Database rules live in `database.rules.json`; `firebase.json` maps the rules deployment target. The app does not use Cloud Functions.
- `manifest.json`, the root service worker, and `js/pwa.js` provide PWA install, caching, and update behavior. Push notifications are deferred.
- `js/theme.js` initializes the dark/light theme before page paint and saves the user's choice locally; theme code and logo assets are part of the offline app shell. Its classic script tag must remain after the charset declaration and before stylesheets.

HTML routes remain at the repository root to keep existing URLs and relative links stable. Source CSS is `src/css/input.css`; Firebase exports are in `src/js/firebase-client.js`; shared availability logic is in `js/product-availability.js`. Run `npm.cmd run build` after source or dependency changes. Do not edit generated CSS or bundled assets directly.

## 3. PWA and offline behavior

- Runtime styles, app scripts, Firebase SDK, icon CSS/fonts, and UI-library assets must be same-origin. Do not add CDN dependencies for CSS, JavaScript, icons, or fonts.
- The service worker precaches the public application shell, theme bootstrap, and local Obuvazi brand/app icons; it caches eligible public pages/images. Keep the manifest theme colors and install splash coordinated with the site palette.
- The manifest lists real mobile and desktop app screenshots. Android launch screens use manifest icons and colors; iOS launch images are linked from the start page with device-specific `apple-touch-startup-image` media queries.
- The precached shell includes the offline fallback and shared navigation script. Bound runtime page/image caches so browsing many product URLs cannot grow a cache without limit.
- Offer the native install prompt where the browser supports it and provide iOS Safari's manual Add to Home Screen steps; do not show a false success state when installation is unavailable.
- Do not cache authenticated routes, Firebase requests, carts, profiles, or other private data in shared caches.
- Firebase reads/writes and WhatsApp handoffs need connectivity. The app must show failure/offline feedback and must not report a successful order when the network or external handoff fails.
- First install requires internet. Cached product content may be stale; do not imply that cached availability is authoritative.
- Push notifications, background notification delivery, and notification-sending infrastructure are out of scope.

## 4. Customer shopping and WhatsApp

### Standard order enquiry

1. Customer signs in with email/password and adds products to the Firebase-backed cart.
2. Checkout fetches current product records, checks availability and prices, and shows delivery name/address fields without collecting a phone number.
3. Customer chooses **Continue in WhatsApp**.
4. The site rechecks product availability/prices and opens an encoded WhatsApp message addressed to the WhatsApp number currently saved in `settings/siteContact`.
5. The customer reviews and sends the message; Obuvazi confirms stock, final price, delivery, and payment in the conversation.

This is an enquiry, not a confirmed order. Opening WhatsApp does not prove that the message was sent; the site must not create an order record, claim payment/order success, deduct or reserve stock, or clear the cart. Keep the estimated subtotal clearly identified. Never put passwords, PINs, card details, or other credentials in the message.

Cart badges and item counts represent distinct cart products, not their quantities. Quantity still determines each line subtotal and the checkout total. The cart wishlist control toggles a product in or out of the wishlist without removing it from the cart.

Add-to-cart controls on the catalog, product detail, and wishlist pages reflect the signed-in user's live cart. Existing cart products are labeled as in-cart/removable; clicking the control removes the product from the cart regardless of quantity. A product not already in the cart is added at quantity one.

Delivery is estimated once per order based on the selected zone: Kampala (default UGX 5,000), Central Region excluding Kampala (default UGX 7,000), or other parts of Uganda (default UGX 10,000). Active Admins and Chief Admins can edit all three UGX rates from the shared Admin Dashboard, including setting a rate to zero. The checkout includes the selected fee in its estimate and WhatsApp enquiry; staff confirm final delivery charges and pricing. Public clients may read the rates, but database rules restrict writes to active Admin and Chief Admin accounts.

### Historical order records

The customer-facing Orders page is removed because standard WhatsApp enquiries do not create verified order records. Existing historical Firebase order data remains unchanged; do not delete or rewrite it.

## 5. Availability and catalog

- The public Products page starts with a locally hosted three-image fashion carousel. It advances automatically, includes manual navigation and pause controls, pauses on hover/focus, respects reduced-motion preferences, and only shows its Login link to signed-out users after auth resolves. Keep its images in the service-worker app shell.

Product data uses `price` as the current selling price and may include an optional `originalPrice`; when set it must be greater than `price`. The storefront cards, wishlist cards, and product detail page show that original price crossed out, while existing products without it continue to show only their selling price.

Products may have an optional `audience` of `male`, `female`, or `unisex`. The catalog audience dropdown combines with category, search, and sort controls; unisex products appear in both gender filters, and Featured uses the existing `featured` flag. Legacy products without an audience remain available under All.

Admins set one of three explicit product states: `available`, `few`, or `out_of_stock`. There is no numeric stock-count input or public stock-count display. The helper treats a legacy record with no availability value conservatively using its existing stock field for compatibility; new admin writes set the explicit availability state. Do not mass-delete or rewrite legacy stock fields as part of this migration.

Out-of-stock products must be hidden from public search, category results, featured/latest sections, and other discovery surfaces. Direct product links show an unavailable state and prevent adding the item to the cart. `few` is a manually selected label, not a computed threshold.

## 6. Admin roles and account operations

### Admin

- View all products, including products marked out of stock.
- Add and edit products, manage categories, and set availability.
- No order, sales/income, customer-detail, cart, or wishlist administration.

### Chief Admin

- Inherits all Admin catalog capabilities.
- Account summaries, Admin email directories, and in-app role promotion are omitted for Spark-plan compatibility. The client must not read customer profiles to compute metrics or list accounts.
- Account role assignments, including initial Chief Admin provisioning and later Admin promotions, are handled out of band by the Firebase project owner through a controlled Firebase Console/Admin SDK process after identity verification.
- The order list is deliberately deferred: click-to-chat cannot verify a sent message, and no server-side WhatsApp Business integration/manual recording workflow is approved.
- No default privileged identity or credentials are included in source.

Client navigation and role checks are UX only. Deploy Realtime Database rules for data authorization. Only `admin` and `chief_admin` may write products/categories; a normal customer cannot change their own role. Customer phone fields are no longer used by the app; historical values are preserved.

## 7. Build, deployment, and acceptance

- Install project dependencies with `npm.cmd install`; build local browser assets with `npm.cmd run build`.
- Configure the intended Firebase project before deployment. Review `database.rules.json`, back up live data, and test rules with the Firebase Emulator Suite before deploying.
- The app does not deploy or call Cloud Functions. Do not deploy rules or create the initial Chief Admin account as part of a local code change.

Acceptance checks:

- All page titles, visible brand text, manifest metadata, logos, and install messaging use Obuvazi.
- Both theme modes are available on every app page, first visit follows the device preference, a saved choice survives navigation/reload, and page theme metadata follows the active mode.
- Site branding and PWA icons use the supplied local Obuvazi logo; no CDN logo, icon, or font is required.
- The Obuvazi symbol is displayed as a circle, and every app page uses the project favicon derived from that symbol.
- No runtime CDN references remain for Tailwind, Firebase SDK, icon CSS/fonts, or UI libraries.
- All local links and service-worker precache entries resolve; local CSS/icons render offline after a successful install.
- The WhatsApp number saved in `settings/siteContact` is used by contact links, the floating Chat with us button, and standard order enquiries. The default is `+256786454809`.
- Standard WhatsApp order enquiries include a URL-encoded reviewable message, require sign-in, and never write an order or clear a cart.
- No customer-facing Orders page or Orders navigation links remain. Where mobile bottom navigation is present, it uses Wishlist instead of Orders and the duplicate header Wishlist shortcut is hidden; desktop headers retain Wishlist and desktop side navigation omits Orders. Preserve existing historical Firebase order data.
- Out-of-stock items do not appear in public discovery; direct links and cart operations prevent ordering them.
- Checkout applies one editable delivery fee per order, includes it in the displayed estimate and WhatsApp enquiry, and uses the rates saved by Admin or Chief Admin.
- Catalog, product-detail, and wishlist add-to-cart controls synchronize with the cart and toggle existing items out of the cart when clicked.
- Delivery rates are readable by checkout clients but writable only by active Admin and Chief Admin accounts under Realtime Database rules.
- Every customer-facing page footer has Navigation links for Products, Wishlist, Cart, and Profile; Account links for Sign up, Login, and Policy; and editable email, call, and WhatsApp links with local icons. Active Admins and Chief Admins manage the contact details from the shared dashboard; optional Instagram, X, Pinterest, and TikTok links appear only when configured. Contact settings are publicly readable and role-protected for writes under Realtime Database rules.
- Admin availability selectors use only the three explicit statuses; no numeric-stock editor/display remains in scoped admin/storefront pages.
- The profile Quick Access section includes Policies and omits the My Orders, Wishlist, and Cart shortcuts. It shows an Admin Dashboard link only to active Admins and a Chief Admin Dashboard link only to active Chief Admins; the dashboard still verifies access. Policies are not in the primary side navigation.
- The profile account badge identifies the signed-in account as Customer, Admin, or Chief Admin.
- The Chief Admin portal does not show account totals or Admin email directories and does not provide in-app role promotion; account roles are managed out of band by the project owner.
- Validate the CSS build, JavaScript syntax, focused availability cases, all local references, and manifest/service-worker JSON. Firebase rules behavior needs emulator/project-level testing.
