# Plan to Replace Placeholder PYQs with Authentic Data

## 1. Identification of Placeholders
Based on the audit, the following patterns are identified as placeholders:
- Questions containing "Which of the following is correct regarding" (375 records, all PYQ).
- Options containing "Option A-D" or "Option A-D for" (300-455 records).
- Questions with "NEET Unique Mock Question" (60 records).
- Incomplete MCQ structures (missing options or correct answers).

## 2. Data Sourcing Strategy
- **NEET UG:** Use official NTA papers (2020-2024).
- **JEE Main/Advanced:** Use official NTA/IIT papers (2020-2024).
- **UPSC CSE:** Use official UPSC Prelims/Mains papers (2020-2024).
- **Verification:** All imported data must be cross-referenced with official answer keys.

## 3. Implementation Steps
1. **Deactivation:** Deactivate identified placeholder records (set `isActive: false`) instead of deleting them to preserve database integrity.
2. **Import Script:** Create a new script `backend/scripts/import_authentic_pyqs.mjs` that:
    - Reads JSON/CSV files containing verified questions.
    - Maps questions to the correct `examCode`, `subject`, `examYear`, and `paperCode`.
    - Ensures idempotency by checking for existing questions (using `examCode`, `paperCode`, `examYear`, `questionNumber`).
3. **Validation:** Run a post-import audit to ensure no placeholders remain and question counts are accurate.
4. **Reporting:** Generate `NEETVAULT_ALL_PYQ_AUTHENTICITY_REPORT.md` with the final status.

## 4. Safety Measures
- No database drops.
- Use `isActive: false` for placeholders.
- Idempotent imports.
- Preserve student progress.
