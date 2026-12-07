# Abdelrahman Ashour Portfolio — Setup, Security & IT PLUS Deployment Guide

## 1. Architecture Summary
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 (100% static client-side bundle, zero Node.js/PHP backend required in production).
- **Routing**: Hash-based routing (`/#/`, `/#/projects`, `/#/about`, `/#/services`, `/#/insights`, `/#/contact`, `/#/request`, `/#/admin`) so refreshing nested routes never returns a 404 on static hosts without URL rewrite rules.
- **Bilingual Support**: Full English (LTR) and Arabic (RTL) switching persisted in `localStorage` across both public pages and the admin dashboard.
- **Database & Auth**: Firebase Authentication (Google Sign-In) + Cloud Firestore (no Firebase Storage).
- **Media Storage**: Cloudinary client-side unsigned upload with responsive transformations (`f_auto,q_auto,w_*`) and Firestore metadata references.

---

## 2. Firebase Configuration & Security Rules
A new Firebase project (`cosmic-winter-1fx4d`) has been provisioned in `firebase-applet-config.json` and `firestore.rules` has been deployed.

If you migrate to another Firebase project later:
1. Create a new Web App in Firebase Console -> Project Settings and update `firebase-applet-config.json`.
2. Enable **Authentication -> Sign-in method -> Google**.
3. Under **Authentication -> Settings -> Authorized domains**, add your IT PLUS static hosting domain (e.g., `your-subdomain.itplus...`) so Google `signInWithPopup` works in production.
4. Deploy `firestore.rules` using the Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Security Model Overview
- Public visitors can only read (`get` / `list`) documents where `isPublished == true`.
- Public visitors can create `messages` and `freelanceRequests` ONLY with valid email, bounded payload sizes, `https://` URLs, `status == "new"`, and `createdAt == request.time`. Visitors can never read, list, update, or delete any message or request.
- Only the verified owner account (`abdoashour10112007@gmail.com` with `email_verified == true`, or an explicit admin user record) can create, update, or delete portfolio collections or view `adminConfig`, `messages`, and `freelanceRequests`.

---

## 3. Admin Account Setup Guide
1. Open the deployed site and navigate to `#/admin` (or click **Admin Dashboard** in the footer).
2. Click **Sign in with Google** and select the authorized owner account (`abdoashour10112007@gmail.com`).
3. On first sign-in, click **Initialize Starter Content in Firestore** in the Overview tab to populate Firestore with your verified initial profile, projects, skills, experience, education, certificates, achievements, services, and insights.
4. Review all records flagged as **Needs Review** to add verified dates, live project URLs, GitHub links, CV download link, and official social links.

---

## 4. Cloudinary Setup & Security Limitations
1. Log in to your free Cloudinary account.
2. Copy your **Cloud Name** from the Cloudinary Dashboard.
3. Go to **Settings -> Upload -> Upload Presets -> Add upload preset**:
   - **Signing Mode**: `Unsigned`
   - **Allowed formats**: `jpg, jpeg, png, webp`
   - **Max file size**: `5000000` (5 MB)
   - **Folder**: `portfolio`
4. Configure the Cloud Name and Unsigned Upload Preset either:
   - In `.env` (`VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET`) before building, **OR**
   - Inside `#/admin` -> **Website Settings -> Cloudinary Upload Settings** (stored privately in `adminConfig/cloudinary`).

### Important Security Limitations
- **Never place `CLOUDINARY_API_SECRET` in frontend code or `.env` `VITE_*` variables.**
- Client-side MIME type and file size validation improve user experience and prevent accidental large uploads, but **do not provide complete security on their own**. Always configure allowed formats and max file size inside the Cloudinary Console Upload Preset settings.
- Deleting an item in the Admin **Media & Cloudinary** tab removes its reference document in Firestore (`gallery`). Because no API Secret exists in the browser, remote deletion from Cloudinary storage itself requires either manual deletion in Cloudinary Media Library or a future signed server endpoint.

---

## 5. IT PLUS Free Static Hosting Deployment Guide
1. Install dependencies and generate the production bundle:
   ```bash
   npm install
   npm run build
   ```
2. Verify the generated `dist/` folder contains:
   - `dist/index.html`
   - `dist/assets/` (hashed JS, CSS, and bundled images)
   - `dist/src/assets/images/` (fallback static asset copies)
   - `dist/robots.txt`
   - `dist/sitemap.xml`
3. Upload the **contents** of the `dist/` folder (not the parent folder, so `index.html` is at the web root) to your **IT PLUS** static hosting file manager / FTP root (`public_html` or `htdocs`).
4. Add your IT PLUS hosting domain to **Firebase Console -> Authentication -> Settings -> Authorized domains** so Google Sign-In works on the live URL.
5. Visit your live domain and test `/#/projects`, `/#/contact`, `/#/request`, and `/#/admin`, including refreshing the browser on nested hash routes.

---

## 6. Known Limitations & Manual Steps
- **Public Contact & Social Links**: Intentionally left blank by default (no fabricated emails, phone numbers, CV links, or handles). Add real links via `#/admin`.
- **Cloudinary Credentials**: Requires your own free Cloudinary Cloud Name and Unsigned Upload Preset before uploading new images.
- **CV File**: Upload your CV PDF to Google Drive, GitHub Releases, or Cloudinary raw/PDF storage and paste the `https://` link in `#/admin` -> **Profile & Bio**.
