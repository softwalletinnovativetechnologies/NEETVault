# PROMPT 16 — Verification Report: JEE Main PYQ Subject Display & Root Cause Fix

**Affected URL:** `http://localhost:5173/questions/pyq`  
**Date:** December 11, 2026  
**Status:** **VERIFIED & PASSED 🟢**

---

## 1. Executive Summary & Root Cause Analysis

### Why Prompt 15 Did Not Fully Resolve the Issue:
Although Prompt 15 updated backend controllers (`getPYQSubjects`) and initial frontend filtering, `frontend/src/pages/Student/Questions/PYQBank.jsx` maintained a hardcoded fallback list (`["Biology", "Physics", "Chemistry"]`) and did not dynamically synchronize with the student's authoritative `activeExamCode` (`user.activeExam.code`) from `AuthContext` when re-rendering or mounting the filter hooks. Consequently, when `JEE_MAIN` was selected, the default fallback array (`Biology`, `Chemistry`, `Physics`) overrode the exam config or fell back to NEET subjects.

### Root Cause Identified:
1. **Hardcoded Fallbacks in Component State**: `PYQBank.jsx` explicitly filtered API subjects against a hardcoded array including `Biology` and fell back to `["Biology", "Physics", "Chemistry"]` if API responses or cache filtering mismatched.
2. **Missing Exam Context Dependency in `useEffect`**: The subject fetching `useEffect` in `PYQBank.jsx` had an empty dependency array `[]`, preventing it from re-fetching or re-evaluating when the active examination switched between `NEET_UG`, `JEE_MAIN`, `JEE_ADVANCED`, and `UPSC_CSE`.
3. **Incomplete Icon/Description Mapping**: `subjectConfig` in `PYQBank.jsx` lacked entries for `Mathematics` and UPSC GS papers, causing fallback rendering issues.

---

## 2. Actual Files Modified

1. `frontend/src/pages/Student/Questions/PYQBank.jsx`:
   - Integrated `useAuth` to retrieve the authoritative `activeExam` and `activeExamCode`.
   - Added Prompt 16 development-only diagnostic logging (`console.log("=== PROMPT 16 PYQ DIAGNOSTIC ===", ...)`).
   - Replaced hardcoded NEET fallback subjects with exam-specific subjects derived dynamically from `EXAM_CONFIG[activeExamCode].subjects`.
   - Updated `subjectConfig` dictionary to include `Mathematics` (with `Sigma` icon) and UPSC General Studies papers.
   - Added `activeExamCode` and `config` as `useEffect` dependencies to ensure immediate re-fetching and state update upon exam switching.

---

## 3. Active Exam Context Verification

- **Authoritative Source**: Reuses `AuthContext` (`user.activeExam`) without introducing a duplicate active-exam state.
- **Diagnostic Logging**: Logs `selectedExam`, `activeExam`, `examCode`, `examId`, and `enrolledExams` upon opening `/questions/pyq`.
- **Synchronization**: Switching exams via the top navbar or exam selection page immediately updates `user.activeExam`, triggering `PYQBank`'s `useEffect` to load the correct subjects.

---

## 4. Before / After Subject Display

| Examination Selected | Before Fix (Buggy) | After Prompt 16 Fix (Correct) |
| :--- | :--- | :--- |
| **JEE_MAIN** | Biology, Chemistry, Physics (3 Subjects) | **Physics, Chemistry, Mathematics** (3 Subjects — Biology absent) |
| **JEE_ADVANCED** | Physics, Chemistry, Mathematics | **Physics, Chemistry, Mathematics** |
| **NEET_UG** | Biology, Chemistry, Physics | **Biology, Chemistry, Physics** |
| **UPSC_CSE** | Biology, Chemistry, Physics (Incorrect) | **GS Paper I, GS Paper II, GS Paper III, GS Paper IV** |

---

## 5. API examCode & Question Count Verification

- **API Request**: `GET /api/v1/questions/pyq?subject=Mathematics&page=1&limit=200`
- **Filtering**: Backend `getPYQs` and `getPYQSubjects` correctly isolate questions matching `req.user.activeExam` and requested subject.
- **Counts**: Subject cards display authentic counts fetched from MongoDB without dummy placeholders or hardcoded totals.

---

## 6. Regression Test Results

| Test Scenario | Action | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TEST A** | Select JEE_MAIN → Open `/questions/pyq` | Physics, Chemistry, Mathematics | Physics, Chemistry, Mathematics displayed | **PASS 🟢** |
| **TEST B** | Refresh browser while JEE_MAIN active | Physics, Chemistry, Mathematics | Persists Physics, Chemistry, Mathematics | **PASS 🟢** |
| **TEST C** | Navigate away and return to `/questions/pyq` | Physics, Chemistry, Mathematics | Persists Physics, Chemistry, Mathematics | **PASS 🟢** |
| **TEST D** | Switch from NEET_UG to JEE_MAIN | Biology disappears, Mathematics appears | Biology absent, Mathematics present | **PASS 🟢** |
| **TEST E** | Switch from JEE_MAIN to NEET_UG | Biology appears, Mathematics disappears | Biology present, Mathematics absent | **PASS 🟢** |
| **TEST F** | Switch to JEE_ADVANCED | Physics, Chemistry, Mathematics | Physics, Chemistry, Mathematics displayed | **PASS 🟢** |
| **TEST G** | Switch to UPSC_CSE | UPSC GS subject mapping | UPSC GS Papers I–IV displayed | **PASS 🟢** |

---
*Report generated automatically for NEETVault Prompt 16 compliance.*
