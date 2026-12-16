import { Routes, Route } from "react-router-dom";

import StudyPlannerPage from "../pages/Student/StudyPlanner/StudyPlannerPage";
import StudyNotesPage from "../pages/Student/StudyPlanner/StudyNotesPage";
import UPSCPage from "../pages/Student/UPSC/UPSCPage";
import CurrentAffairsPage from "../pages/Student/CurrentAffairs/CurrentAffairsPage";
import MyEvaluations from "../pages/Student/UPSC/MyEvaluations";
import UPSCPrelimsPractice from "../pages/Student/UPSC/UPSCPrelimsPractice";
import MockTests from "../pages/Student/MockTest/MockTests";
import TestResult from "../pages/Student/Questions/Practice/TestResult";
import ExamInterface from "../pages/Student/Questions/Practice/ExamInterface";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import Practice from "../pages/Student/Questions/Practice";
import Bookmarks from "../pages/Student/Questions/Bookmarks";
import ChapterPractice from "../pages/Student/Questions/Practice/ChapterPractice";
import SubjectPractice from "../pages/Student/Questions/Practice/SubjectPractice";
import QuestionSolverPage from "../pages/Student/Questions/Practice/QuestionSolverPage";

import ProfileSetup from "../pages/Student/ProfileSetup/ProfileSetup";
import Dashboard from "../pages/Student/Dashboard/Dashboard";
import ExamSelection from "../pages/Student/ExamSelection/ExamSelection";
import PYQBank from "../pages/Student/Questions/PYQBank";
import Analytics from "../pages/Student/Analytics/Analytics";
import Progress from "../pages/Student/Progress/Progress";
import Profile from "../pages/Student/Profile/Profile";
import NotificationsPage from "../pages/Student/Notifications/NotificationsPage";
import AiAssistantPage from "../pages/Student/AI/AiAssistantPage";


import ProtectedRoute from "../components/auth/ProtectedRoutes";
import AdminLayout from "../layouts/AdminLayout";
import AdminRoute from "../components/auth/AdminRoute";
import ImportQuestions from "../pages/Admin/Questions/ImportQuestions";
import AddQuestion from "../pages/Admin/Questions/AddQuestion";
import EditQuestion from "../pages/Admin/Questions/EditQuestion";
import PYQManagement from "../pages/Admin/PYQ/PYQManagement";
import FullPapers from "../pages/Admin/PYQ/FullPapers";
import PracticeQuestions from "../pages/Admin/Practice/PracticeQuestions";
import PracticePricing from "../pages/Admin/Practice/PracticePricing";
import Students from "../pages/Admin/Students/Students";
import AdminAnalytics from "../pages/Admin/Analytics/Analytics";
import AdminDashboard from "../pages/Admin/AdminDashboard/AdminDashboard";
import ExamManagement from "../pages/Admin/ExamManagement/ExamManagement";
import AdminSyllabusManagement from "../pages/Admin/Syllabus/AdminSyllabusManagement";
import StudentSyllabus from "../pages/Student/Syllabus/StudentSyllabus";
import AnnouncementsManagement from "../pages/Admin/Announcements/AnnouncementsManagement";
import ReportsDashboard from "../pages/Admin/Reports/ReportsDashboard";
import ActivityLogsPage from "../pages/Admin/ActivityLogs/ActivityLogsPage";


import Questions from "../pages/Admin/Questions/Questions";
import MockTestManagement from "../pages/Admin/MockTest/MockTestManagement";
import CreateMockTest from "../pages/Admin/MockTest/CreateMockTest";
import EditMockTest from "../pages/Admin/MockTest/EditMockTest";
import TestAttempts from "../pages/Admin/MockTest/TestAttempts";
import StudentTestResults from "../pages/Admin/MockTest/StudentTestResults";
 
import Landing from "../pages/Home/Home";
import ExamLanding from "../pages/Home/ExamLanding";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";

import NotFound from "../pages/Error/NotFound";

const AppRoutes = () => {
  return (
    <Routes>
      {/* ================================
          PUBLIC WEBSITE
      ================================= */}

      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/exams/:examCode" element={<ExamLanding />} />
      </Route>

      {/* ================================
          AUTHENTICATION
      ================================= */}

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* ================================
          STUDENT
      ================================= */}

      <Route element={<ProtectedRoute />}>
        <Route path="/profile/setup" element={<ProfileSetup />} />

        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/select-exam" element={<ExamSelection />} />
          <Route path="/questions/bookmarks" element={<Bookmarks />} />
          <Route
            path="/questions/:questionId"
            element={<QuestionSolverPage />}
          />
          <Route path="/questions/practice" element={<Practice />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/profile" element={<Profile />} />

          <Route
            path="/questions/practice/:subject"
            element={<SubjectPractice />}
          />

          <Route
            path="/questions/practice/:subject/:chapter"
            element={<ChapterPractice />}
          />
          <Route path="/questions/pyq" element={<PYQBank />} />
          <Route path="/upsc/prelims/pyq" element={<PYQBank />} />
          <Route path="/upsc/prelims/gs1" element={<UPSCPage title="GS Paper I" paperCode="PRELIMS_GS1" />} />
          <Route path="/upsc/prelims/csat" element={<UPSCPage title="CSAT Paper II" paperCode="PRELIMS_CSAT" />} />
          <Route path="/upsc/prelims/practice" element={<UPSCPrelimsPractice />} />
          <Route path="/upsc/prelims/practice/gs1" element={<UPSCPrelimsPractice />} />
          <Route path="/upsc/mains/essay" element={<UPSCPage title="Essay Writing" paperCode="MAINS_ESSAY" />} />
          <Route path="/upsc/mains/gs1" element={<UPSCPage title="General Studies I" paperCode="MAINS_GS1" />} />
          <Route path="/upsc/mains/gs2" element={<UPSCPage title="General Studies II" paperCode="MAINS_GS2" />} />
          <Route path="/upsc/mains/gs3" element={<UPSCPage title="General Studies III" paperCode="MAINS_GS3" />} />
          <Route path="/upsc/mains/gs4" element={<UPSCPage title="General Studies IV" paperCode="MAINS_GS4" />} />
          <Route path="/upsc/mains/optional" element={<UPSCPage title="Optional Subjects" paperCode="OPTIONAL" />} />
          <Route path="/upsc/mains/answer-writing" element={<UPSCPage title="Answer Writing" paperCode="ANSWER_WRITING" />} />
          <Route path="/upsc/mains/evaluations" element={<MyEvaluations />} />
          <Route path="/upsc/current-affairs" element={<CurrentAffairsPage />} />
          <Route path="/current-affairs" element={<CurrentAffairsPage />} />
          <Route path="/syllabus" element={<StudentSyllabus />} />
          <Route path="/study-planner" element={<StudyPlannerPage />} />
          <Route path="/study-planner/notes" element={<StudyNotesPage />} />
          <Route path="/mock-tests" element={<MockTests />} />
          <Route path="/upsc/prelims/mock-tests" element={<MockTests />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />

          <Route path="/mock-tests/:mockTestId/take" element={<ExamInterface />} />
          <Route path="/mock-tests/:mockTestId/result" element={<TestResult />} />
        </Route>
      </Route>

      {/* ================================
          ADMIN
      ================================= */}

      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/admin/questions" element={<Questions />} />
          <Route path="/admin/questions/add" element={<AddQuestion />} />
          <Route path="/admin/questions/edit/:id" element={<EditQuestion />} />

          <Route path="/admin/questions/import" element={<ImportQuestions />} />
          <Route path="/admin/questions/pyqs" element={<PYQManagement />} />
          <Route path="/admin/questions/full-papers" element={<FullPapers />} />
          <Route
            path="/admin/practice/questions"
            element={<PracticeQuestions />}
          />
          <Route path="/admin/practice/pricing" element={<PracticePricing />} />
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/exams" element={<ExamManagement />} />
          <Route path="/admin/mock-tests" element={<MockTestManagement />} />
          <Route path="/admin/mock-tests/create" element={<CreateMockTest />} />
          <Route path="/admin/mock-tests/edit/:mockTestId" element={<EditMockTest />} />
          <Route path="/admin/mock-tests/attempts" element={<TestAttempts />} />
          <Route path="/admin/mock-tests/results" element={<StudentTestResults />} />
          <Route path="/admin/syllabus" element={<AdminSyllabusManagement />} />
          <Route path="/admin/announcements" element={<AnnouncementsManagement />} />
          <Route path="/admin/reports" element={<ReportsDashboard />} />
          <Route path="/admin/activity-logs" element={<ActivityLogsPage />} />
        </Route>
      </Route>

      {/* ================================
          404
      ================================= */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
