# Security Specification & Threat Model

## 1. Data Invariants
1. **Owner-Only Admin Privilege**: Only the verified owner (`abdoashour10112007@gmail.com` with `email_verified == true`, or an admin record explicitly granted by the owner in `users/{uid}`) may create, update, or delete portfolio content (`profile`, `projects`, `skills`, `experience`, `education`, `certificates`, `achievements`, `services`, `insights`, `gallery`, `siteSettings`, `adminConfig`).
2. **Published-Only Public Reads**: Unauthenticated visitors and non-admin users may only read documents where `isPublished == true`. Drafts and unpublished items are strictly denied.
3. **Private Inbox Isolation**: Documents in `messages` and `freelanceRequests` are strictly write-once (`create`) for visitors with `status == 'new'` and server timestamp `createdAt == request.time`. Visitors can never list, get, update, or delete any message or freelance request.
4. **PII & Role Isolation on `users`**: Users may only read their own user document (`isOwner(userId)`) or be read by `isAdmin()`. Users may never self-assign `role: 'admin'`.
5. **URL & Payload Integrity**: All URLs (`liveUrl`, `githubUrl`, `coverImage`, `pdfUrl`, `referenceUrl`, `imageUrl`, social links) must match `^https?://.*` or be empty strings, blocking `javascript:` and `data:` XSS schemes. All strings and arrays enforce strict `.size()` caps.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Auth token claims `email == "abdoashour10112007@gmail.com"` with `email_verified == false` attempting to write to `/projects/proj_1`. -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role Escalation**: Non-admin user creating `/users/{uid}` with `{ uid, email, displayName, role: "admin", createdAt, updatedAt }`. -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Project Create**: Admin or attacker creating `/projects/p1` with an extra undeclared field `isVerified: true`. -> `PERMISSION_DENIED` (`hasOnly` check).
4. **Unpublished Draft Scraping**: Public visitor querying `/projects` without `where('isPublished', '==', true)` or requesting a draft `get(/projects/draft1)` where `isPublished == false`. -> `PERMISSION_DENIED`.
5. **Private Message Snooping**: Public visitor attempting `get(/messages/msg1)` or `list(/messages)`. -> `PERMISSION_DENIED`.
6. **Freelance Request Tampering**: Visitor attempting `update(/freelanceRequests/req1)` to change `status` from `'new'` to `'replied'`. -> `PERMISSION_DENIED`.
7. **Status Pre-Setting on Public Contact**: Visitor submitting `/messages/m1` with `status: "read"` instead of `"new"`. -> `PERMISSION_DENIED`.
8. **Backdated Timestamp Spoofing**: Visitor submitting `/freelanceRequests/r1` with a forged past `createdAt` timestamp instead of `request.time`. -> `PERMISSION_DENIED`.
9. **XSS Scheme Injection**: Attacker or compromised input submitting `referenceUrl: "javascript:alert(1)"` in `/freelanceRequests/r1`. -> `PERMISSION_DENIED`.
10. **ID Poisoning / Oversized Document ID**: Request targeting `/messages/${'a'.repeat(300)}` or `/messages/bad$id`. -> `PERMISSION_DENIED` (`isValidId`).
11. **Denial-of-Wallet Oversized Payload**: Visitor submitting a `50000`-character `message` body in `/messages/m1`. -> `PERMISSION_DENIED` (`size() <= 4000`).
12. **Admin Config Exposure**: Unauthenticated visitor attempting `get(/adminConfig/cloudinary)` to inspect upload presets. -> `PERMISSION_DENIED`.
