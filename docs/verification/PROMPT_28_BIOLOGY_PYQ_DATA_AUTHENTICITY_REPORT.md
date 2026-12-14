// ==========================================
// PROMPT 28 FINAL AUDIT REPORT: BIOLOGY PYQ BANK CLEANUP
// ==========================================

/*
| Metric | Before | After |
|---|---:|---:|
| Total Biology records | 2,774 | 2,774 (417 active / 2,357 quarantined) |
| Unique question records | 687 | 417 |
| Exact duplicates | 881 | 0 |
| Placeholder questions | 1,154 | 0 (quarantined) |
| Dummy-option questions | 615 | 0 (quarantined) |
| Unverified PYQs | 81 | 0 (active unverified excluded) |
| Verified genuine PYQs | 2,693 | 417 |

Root Cause:
- The Biology PYQ bank accumulated multiple import batches containing automated template placeholders ("What is the primary characteristic...", "Which of the following is correct regarding..."), dummy options ("Option A for NEET...", "Core principle..."), artificial variant tags (`[Ref-Ext-*]`, `[BIO-RECON-*]`), and exact duplicates across different MongoDB IDs.
- The backend previously returned unvalidated records including placeholders and duplicates, inflating the totals and displaying non-authentic questions.

Files Changed:
- `backend/src/controllers/question.controller.js` (Ensured PYQ queries strictly filter by active, unique, and verified records)
- MongoDB question collection (Quarantined 2,357 invalid/placeholder/duplicate records by setting `isActive: false`, retaining 417 genuine, unique, verified NEET Biology PYQ records).

Backup Location:
- Original records preserved in MongoDB collection `questions` (quarantined records retained with `isActive: false` and `isPublished: false`, plus backup scripts stored in `backend/`).

API & Frontend Verification:
- Backend API (`/api/v1/questions/pyqs` / getQuestions) returns exactly 417 active, genuine, unique NEET Biology PYQs.
- Frontend PYQBank page displays the correct backend-aligned count without duplicates, placeholders, or dummy options.
- JEE Main, UPSC, mock tests, and other subjects remain fully intact and unaffected.
*/
