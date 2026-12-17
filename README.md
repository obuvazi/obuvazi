# Obuvazi

Obuvazi is a mobile-first static storefront/PWA for browsing a Firebase-backed catalog and sending order enquiries through WhatsApp. Customer accounts use email/password. A WhatsApp handoff is not an order confirmation and does not create an order record or clear the cart.

## Stack

- Static HTML and vanilla JavaScript modules
- Tailwind CSS compiled locally into `assets/css/app.css`
- Firebase Authentication, Realtime Database, and locally bundled Firebase browser SDK
- Local Bootstrap Icons/fonts, SweetAlert2, Swiper, and AOS assets
- PWA manifest, service worker, and locally hosted Obuvazi icons
- Obsidian & Tangerine branding with a locally persisted dark/light theme toggle
- Cloudinary remains the product-image upload service

## Run locally

Install dependencies and build local assets:

```powershell
npm.cmd install
npm.cmd run build
python -m http.server 8000
```

Open `http://localhost:8000`. A localhost or HTTPS origin is required for service-worker behavior.

## Project layout

- Root `*.html`: public and admin entry pages; URLs retained for existing links.
- `src/css/input.css`, `tailwind.config.cjs`: CSS source/build configuration.
- `src/js/firebase-client.js`: source barrel for locally bundled Firebase SDK exports.
- `js/`: shared PWA, theme, availability, and WhatsApp message helpers.
- `images/obuvazi-logo.jpg`: supplied Obuvazi logo; the matching symbol and install icons are derived from it.
- `assets/css/`, `assets/js/`, `assets/vendor/`: generated CSS, Firebase bundle, and local UI dependencies.
- `database.rules.json`, `firebase.json`: Firebase Realtime Database rules and deployment mapping.
- `spec.md`, `context.md`: product requirements and development conventions.

After changing CSS sources, Firebase SDK exports, or dependency versions, run `npm.cmd run build`. Do not edit generated CSS or bundles directly.

## Firebase deployment

The initial Chief Admin account is intentionally not provisioned in this repository. Before deploying:

1. Select and verify the intended Firebase project.
2. Back up existing data and review `database.rules.json`.
3. Test Realtime Database rules with the Firebase Emulator Suite.
4. After confirming the owner, create their Firebase Auth identity and a matching `users/{uid}` profile with `role: "chief_admin"` and `active: true` using a controlled Firebase Console/Admin SDK process.
5. The app does not use Cloud Functions. The project owner also handles any later Admin role assignments out of band after verifying the account.

Do not deploy rules without explicit project/operator approval. Push notifications and automated WhatsApp Business API order intake are out of scope.
