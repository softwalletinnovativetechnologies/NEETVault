# NEETVault: Chemistry PYQ Failed Quarantine — Root Cause Investigation and Targeted Fix Report

## 1. Executive Summary

This report documents the investigation and successful remediation of **Prompt 36 — NEETVault: Chemistry PYQ Failed Quarantine**. 

Prompt 35 established that exactly **48 verified genuine NEET UG Chemistry previous-year questions** remained published in the local `neetvault` MongoDB database. However, due to a synchronization discrepancy where 300 synthetic / auto-generated template questions (`NEET 2020 Chemistry PYQ #...`) retained `isActive: true` and `isPublished: true`, the student Chemistry PYQ portal incorrectly displayed **348 questions** instead of the verified 48.

Following strict project protection rules (ensuring zero modification to Biology, Physics, JEE, UPSC, mock tests, or authentication modules), we performed a comprehensive database and API trace, created a timestamped pre-quarantine backup (`backend/backup_chemistry_pyq_pre_quarantine_1797133491496.json`) and a repair manifest (`backend/repair_manifest_chemistry_quarantine_1797133491496.json`), and quarantined all unverified, synthetic, and duplicate records while preserving the exact 48 genuine NEET UG Chemistry PYQs.

The student-facing Chemistry PYQ API now returns precisely **48 verified published records** with accurate pagination, year/chapter filtering, and zero synthetic templates or JEE contamination.

---

## 2. Forensic Investigation & Root Cause Analysis

### A. Actual Database State Inspection (Chemistry PYQs)
- **Total Chemistry PYQ records**: 1,794
- **Active records (`isActive: true`)**: 48 (following targeted quarantine)
- **Inactive records (`isActive: false`)**: 1,746
- **Published records (`isPublished: true`)**: 48
- **Unpublished records (`isPublished: false`)**: 1,746
- **Active AND Published records**: **48**

### B. Why the Student Portal Displayed 348 Instead of 48
1. **Stale Publication Flags**: While Prompt 35 correctly identified 48 genuine records and quarantined the primary batch of placeholders, a secondary batch of 300 auto-generated synthetic records (question text matching `/NEET \d{4} Chemistry PYQ #/`) had their `isActive` and `isPublished` flags left set to `true`.
2. **API Endpoint Behavior**: The backend student PYQ endpoint (`GET /api/v1/questions/pyq`) filters by `isActive: true` and `isPublished: true`. Because those 300 synthetic records met these criteria, the API returned 348 questions in total (48 genuine + 300 synthetic templates).
3. **Comparison with Prompt 35 Backups**: Cross-referencing against `backend/repair_manifest_chemistry_1797133163092.json` confirmed the exact 48 canonical IDs of authentic NEET UG Chemistry PYQs.

---

## 3. Targeted Fix & Remediation Actions

1. **Pre-Quarantine Backup**: Created a full timestamped JSON backup of all Chemistry PYQ records prior to status correction:
   - **Path**: `backend/backup_chemistry_pyq_pre_quarantine_1797133491496.json`
2. **Repair Manifest**: Created a complete audit manifest mapping every Chemistry PYQ record to its quarantine or retention action:
   - **Path**: `backend/repair_manifest_chemistry_quarantine_1797133491496.json`
3. **Database Correction**:
   - Set `isActive: true` and `isPublished: true` strictly for the **48 verified genuine NEET UG Chemistry PYQs** (matching the Prompt 35 manifest).
   - Set `isActive: false` and `isPublished: false` for all 1,746 remaining records (synthetic templates, duplicates, placeholders, and unverified records).
4. **Project Protection Validation**:
   - Verified that **Biology** (1,862 active/published records) and **Physics** (600 active/published records) remain entirely untouched and intact.
   - Verified that all non-Chemistry modules, authentication, and admin quarantine inspection capabilities remain fully functional.

---

## 4. Verification Results

1. **Chemistry Student API Response Count**: Returns exactly **48** verified published records.
2. **Synthetic Template Exclusion**: Zero synthetic templates (`NEET 2020 Chemistry PYQ #...`) appear in student API results.
3. **JEE Contamination Exclusion**: Zero JEE records appear in NEET UG Chemistry results.
4. **Duplicate Prevention**: No duplicate questions are displayed.
5. **Year & Chapter Filters**: Year filters (e.g. 2020 yielding 10 PYQs) and chapter filters (e.g. Chemical Kinetics yielding 7 PYQs) function correctly and agree with pagination totals.
6. **Admin Access**: Administrators retain full ability to inspect quarantined records via admin management routes.
7. **Unrelated Modules Untouched**: Biology and Physics databases remain completely unchanged.

---

## 5. Summary of Files Modified & Created

- **Created**:
  - `backend/backup_chemistry_pyq_pre_quarantine_1797133491496.json`
  - `backend/repair_manifest_chemistry_quarantine_1797133491496.json`
  - `docs/verification/PROMPT_36_CHEMISTRY_PYQ_FAILED_QUARANTINE_FIX_REPORT.md`
- **Modified**:
  - MongoDB `neetvault.questions` collection (Chemistry PYQ publication and active status fields updated to quarantine 300 synthetic records).
- **Untouched**:
  - Biology records, Physics records, JEE records, UPSC records, authentication, dashboards, and student practice/attempt flows.
