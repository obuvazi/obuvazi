# Obuvazi Project Context

This file is the working agreement for future changes. See [spec.md](./spec.md) for user-facing behavior and acceptance criteria.

## Product direction

- Use the Obuvazi Obsidian & Tangerine identity: obsidian `#0C0D0F` / raised `#17181B` dark surfaces, tangerine `#FF6A2A`, ivory `#F7F4F1` light backgrounds, espresso `#201A17` light text, and the supplied logo.
- Keep the theme toggle accessible, persistent across pages, initialized before first paint, and fully local/offline. Follow the OS preference until `obuvazi-theme` is explicitly set to `light` or `dark`.
- Preserve `images/obuvazi-logo.jpg` as the supplied lockup and keep the symbol/PWA icons derived from it; coordinate `manifest.json`, splash styling, and service-worker precache/cache version when changing brand assets.
- Keep static multi-page HTML, vanilla JavaScript, and Firebase Auth/Realtime Database/Analytics.
- Customer sign-in remains email/password. Ordering/enquiries require sign-in.
- Standard order forms contain no customer phone fields. Keep historical database values intact; do not display or collect them in new flows.
- The WhatsApp number in `settings/siteContact` is shared by the footer, floating Chat with us button, and order enquiries. It defaults to `+256786454809` until Admin or Chief Admin changes it.
- WhatsApp opens a reviewable enquiry only. It does not create an order record, confirm payment, mutate stock, or clear the cart.
- Cart badges and item counts show distinct products; quantities remain relevant to subtotals and checkout totals. The cart wishlist control toggles wishlist membership without removing the cart item.
- Add-to-cart buttons across the catalog, product detail, and wishlist pages reflect live cart membership; clicking an item already in the cart removes it, while adding a missing item starts it at quantity one.
- Checkout selects one delivery zone and applies one editable delivery fee per order; both active Admin and Chief Admin accounts edit rates from the shared dashboard. Keep delivery-rate reads public and writes role-protected in Realtime Database rules.
- Public-page footers have Navigation links for Products, Wishlist, Cart, and Profile; Account links for Sign up, Login, and Policy; and editable email, call, and WhatsApp links. Active Admins and Chief Admins manage the contact values and optional Instagram, X, Pinterest, and TikTok profiles in the shared dashboard; render only social profiles that are configured. Keep `settings/siteContact` publicly readable and role-protected for writes.
- The customer-facing Orders page is removed because WhatsApp enquiries are not verified order records. Preserve existing historical order data in Firebase.
- Out-of-stock products are hidden in public discovery. Availability is selected manually as `available`, `few`, or `out_of_stock`; do not expose numeric stock controls/counts.
- Product `price` is the current selling price; optional `originalPrice` must be greater and is displayed crossed out on catalog cards, wishlist cards, and the product detail page. Keep that field editable in both admin product forms.
- Product `audience` is optional and may be `male`, `female`, or `unisex`; maintain it in both admin product forms. The catalog filter combines with category, search, and sort, and unisex products match both Male and Female.
- The Products page has a locally hosted, three-image auto-rotating fashion banner with manual navigation/pause controls. Keep it paused on hover/focus, respect reduced-motion preferences, show its Login links only after auth resolves for signed-out users, and precache banner image assets in the service worker.
- Admin manages the catalog and categories. Chief Admin inherits these capabilities. Account summaries, Admin email directories, and in-app role promotion are omitted for Spark-plan compatibility; the project owner manages role assignments out of band.
- The Chief Admin order-list view and initial Chief Admin account provisioning are deferred. Push notifications are deferred.

## Technology and source layout

- Pages: root-level `*.html`, retained to preserve URLs.
- CSS source/build: `src/css/input.css`, `tailwind.config.cjs`, `assets/css/app.css`.
- Local browser dependencies: `assets/js/firebase-client.js` and `assets/vendor/` for Bootstrap Icons/fonts, SweetAlert2, Swiper, and AOS.
- Shared catalog status helper: `js/product-availability.js`.
- Shared public footer/contact settings: `js/site-footer.js`, `js/site-contact.js`, and `settings/siteContact`.
- PWA: root `service-worker.js`, `manifest.json`, `js/pwa.js`, `js/theme.js`, and `images/obuvazi-*` brand/app icons.
- Firebase: root `database.rules.json` and `firebase.json`. The app uses Authentication and Realtime Database, not Cloud Functions.
- Product images keep using the existing Cloudinary configuration; this is separate from locally hosting application libraries and icons.
- Build commands are in `package.json`; generated files are produced with `npm.cmd run build`. Keep `node_modules/` out of deployment/source control.

The directory shape is intentionally incremental; do not move public HTML routes into nested directories without updating their URLs, relative paths, PWA scope, and service-worker routing. Future extraction can group shared/customer/admin code under `src/js/` without a framework migration.

## Do

- Use only same-origin runtime CSS, JavaScript dependencies, icon styles/fonts, logos, and essential PWA assets. Pin dependency versions; retain license notices.
- Edit source files and rebuild generated CSS/bundles; do not hand-edit generated files.
- Keep `js/theme.js` as a synchronous, same-origin head bootstrap after `<meta charset>` and before stylesheets to avoid a theme flash. Update `src/css/input.css` and rebuild for shared theme styling changes.
- Scan HTML plus dynamic JavaScript templates when generating utility CSS.
- Treat legacy numeric stock only as a compatibility fallback when an availability value is absent. New admin writes should update `availability`, not invent numeric stock.
- Recheck availability and prices from current product records before creating a standard order WhatsApp message.
- URL-encode standard order WhatsApp text; tell the customer to review/send it and that staff must confirm the request.
- Preserve the cart and report errors/offline states honestly.
- Keep private pages/data out of shared caches; precache required local shell assets and fail visibly if essential app-shell assets are missing.
- Enforce account roles in Firebase Rules; role assignments are performed out of band by the project owner. Do not grant the client broad customer-profile reads for metrics or account listings.
- Test rules with the Firebase Emulator Suite and a backup before deployment.
- Preserve historical order/profile data unless deletion or migration is separately authorized.

## Do not

- Do not use runtime CDNs for CSS, JavaScript libraries, Firebase SDK modules, icon fonts, or core brand assets.
- Do not introduce a frontend framework, push-notification stack, or automatic WhatsApp API integration without separate approval.
- Do not change Firebase project identifiers/credentials as part of branding.
- Do not treat hiding a menu item or a client-side role check as authorization.
- Do not allow regular Admins to promote users or read customer details, orders, or Admin emails.
- Do not create site orders, claim success/payment, reserve/deduct stock, or clear the cart when opening WhatsApp.
- Do not expose numeric stock counts or customer phone fields in updated UI.
- Do not delete legacy user phone fields, orders, or products during this migration.
- Do not provision a Chief Admin through a hard-coded email, password, or source-code secret.
- Do not cache authenticated pages, private user data, Firebase responses, or order data as shared offline content.

## Role boundary

| Capability | Admin | Chief Admin |
|---|---:|---:|
| View/add/edit products; set availability | Yes | Yes |
| Manage categories | Yes | Yes |
| Promote existing customer to Admin in the app | No | No; project owner handles this out of band |
| Read customer-account count or Admin email directory | No | No |
| View orders, sales/income, customer profiles, carts, wishlists | No | No |

All role assignments, including Chief Admin provisioning and Admin promotion, are handled out of band by the project owner after identity confirmation. No orders view is implemented until an independent intake/recording source is approved.
