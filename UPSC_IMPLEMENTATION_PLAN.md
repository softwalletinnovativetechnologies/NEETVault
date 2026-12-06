# UPSC CSE Implementation Plan

## 1. Overview
The goal is to complete the UPSC CSE module in NEETVault, ensuring it is fully functional, database-backed, and integrated with the existing frontend.

## 2. Implementation Strategy
- **Phase 1: Core Infrastructure & Dashboard**
  - Verify/Fix `UPSC Dashboard` API and UI.
  - Ensure all statistics are fetched from the database.
- **Phase 2: Prelims & Syllabus**
  - Implement/Fix `Prelims Practice` with strict 4-option validation.
  - Populate `Prelims Syllabus` (GS1 & CSAT).
- **Phase 3: Mains & Answer Writing**
  - Populate `Mains Syllabus` (GS1-GS4, Essay).
  - Implement `Essay Writing` and `Answer Writing` modules.
  - Fix `Evaluations` route and API.
- **Phase 4: Current Affairs & Optional Subjects**
  - Implement `Current Affairs` module.
  - Populate `Optional Subjects` catalogue.
- **Phase 5: Admin & PYQ**
  - Ensure `Admin Content Management` covers all UPSC modules.
  - Implement `PYQ Management` system.
- **Phase 6: Testing & Reporting**
  - Run regression tests.
  - Generate final report.

## 3. Key Considerations
- **Idempotency:** All seed scripts must check for existing records.
- **Validation:** Strict 4-option validation for all MCQs.
- **Backward Compatibility:** No changes to existing NEET/JEE functionality.
- **Data Integrity:** Use existing models (`UPSCSyllabus`, `Question`, `UPSCAnswer`, `UPSCEvaluation`, `UPSCOptionalSubject`).
