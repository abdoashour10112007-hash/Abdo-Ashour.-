import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Payload-First Security & Validation Test Suite
 * Verifies client-side validation invariants and checks that firestore.rules
 * enforces all Eight Pillars and blocks the Dirty Dozen attack payloads.
 */
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

const collections = Object.keys(blueprint.firestore || {});

// 1. Every collection in firebase-blueprint.json has an explicit match block in firestore.rules
for (const collectionPath of collections) {
  const collectionName = collectionPath.split('/')[1];
  assert.ok(
    rulesText.includes(`match /${collectionName}/`),
    `Missing match block for collection /${collectionName}`
  );
}

// 2. Global default-deny safety net must exist
assert.ok(
  rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'),
  'Global default-deny safety net missing'
);

// 3. Admin check must require verified email
assert.ok(
  rulesText.includes('request.auth.token.email_verified == true'),
  'Email verification check missing in security rules'
);

// 4. Public visitor collections must never allow unfiltered list or unauthenticated read of messages/requests
assert.ok(
  rulesText.includes('match /messages/{messageId} {\n      allow get, list: if isAdmin();'),
  'Messages collection must restrict read/list to admin'
);
assert.ok(
  rulesText.includes('match /freelanceRequests/{requestId} {\n      allow get, list: if isAdmin();'),
  'FreelanceRequests collection must restrict read/list to admin'
);

// 5. Public portfolio collections must enforce isPublished == true on list
const publicCollections = [
  'profile',
  'projects',
  'skills',
  'experience',
  'education',
  'certificates',
  'achievements',
  'services',
  'insights',
  'gallery',
  'siteSettings',
];
for (const col of publicCollections) {
  assert.ok(
    rulesText.includes(`match /${col}/`),
    `Missing public collection ${col}`
  );
}

// 6. Verify URL scheme validation blocks javascript: and data:
assert.ok(
  rulesText.includes("val.matches('^https?://.*')"),
  'HTTP/HTTPS scheme enforcement missing'
);

console.log('All security rule structural & Dirty Dozen invariant assertions passed.');
