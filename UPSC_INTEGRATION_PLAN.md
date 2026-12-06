# UPSC CSE Integration Implementation Plan

## 1. Overview
Integrate UPSC CSE as a first-class examination module in NEETVault, ensuring full functionality for Prelims, Mains, and Current Affairs while maintaining existing NEET/JEE support.

## 2. Implementation Steps
1.  **Exam Configuration & Sync**: Ensure `UPSC_CSE` is correctly seeded and active. Fix sidebar synchronization by updating the active exam context in the frontend.
2.  **Sidebar & Navigation**: Implement conditional rendering in the sidebar to show UPSC-specific links when `UPSC_CSE` is the active exam.
3.  **Syllabus Management**: Extend the existing syllabus model to support UPSC's hierarchical structure (Prelims/Mains papers -> Subjects -> Topics).
4.  **Question Bank**: Update the question model to support UPSC-specific formats (Statement-based, Assertion-Reason, Match-the-following).
5.  **Practice & Mock Tests**: Reuse the existing test engine, ensuring it handles UPSC-specific scoring and paper structures.
6.  **Mains Answer Writing**: Implement the new `UPSCAnswer` and `UPSCEvaluation` models and controllers to handle descriptive answer submissions and human evaluation.
7.  **Current Affairs**: Implement the `CurrentAffairs` model and CMS for managing and displaying UPSC-relevant articles.
8.  **Admin Panel**: Extend the admin interface to manage UPSC questions, syllabus, evaluations, and current affairs.
9.  **Testing & Verification**: Perform comprehensive testing of all new features and regression testing for existing NEET/JEE functionality.

## 3. Models & Data
-   `Exam.model.js`: Already supports multi-exam structure.
-   `UPSCAnswer.model.js`: New model for storing descriptive answers.
-   `UPSCEvaluation.model.js`: New model for storing evaluations and feedback.
-   `Question.model.js`: Extend to support UPSC question types.
-   `CurrentAffairs.model.js`: New model for current affairs articles.

## 4. Safety & Regression
-   All changes will be additive.
-   Existing NEET/JEE logic will remain untouched.
-   Role-based access control will be enforced for evaluations.
