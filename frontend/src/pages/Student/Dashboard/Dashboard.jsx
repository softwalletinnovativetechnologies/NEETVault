import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Flame,
  History,
  Lightbulb,
  Play,
  Target,
  TrendingUp,
  XCircle,
  RefreshCw,
} from "lucide-react";

import useDashboard from "../../../hooks/useDashboard";

const Dashboard = () => {
  const navigate = useNavigate();

  const { dashboard, loading, error, refetch } = useDashboard();

  /* =====================================================
     SAFE DATA
  ===================================================== */

  const data = dashboard || {};

  const firstName =
    data.fullName?.trim()?.split(" ")[0] ||
    data.name?.trim()?.split(" ")[0] ||
    "Student";

  const hour = new Date().getHours();

  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  /* =====================================================
     PROFILE / GOAL DATA
  ===================================================== */

  const targetScore = Number(
    data.targetScore ?? data.profile?.targetScore ?? 0,
  );

  const dailyQuestionGoal = Number(
    data.dailyQuestionGoal ?? data.profile?.dailyQuestionGoal ?? 0,
  );

  const questionsSolved = Number(
    data.questionsSolved ??
      data.totalQuestionsSolved ??
      data.analytics?.overall?.totalAttempts ??
      0,
  );

  const accuracy = Number(
    data.averageScore ??
      data.accuracy ??
      data.analytics?.overall?.accuracy ??
      0,
  );

  const streak = Number(data.streak ?? data.currentStreak ?? 0);

  const overallProgress = Number(data.overallProgress ?? data.progress ?? 0);

  /* =====================================================
     DAILY GOAL
  ===================================================== */

  const goalProgress = useMemo(() => {
    if (!dailyQuestionGoal || dailyQuestionGoal <= 0) {
      return 0;
    }

    return Math.min(
      Math.round((questionsSolved / dailyQuestionGoal) * 100),
      100,
    );
  }, [questionsSolved, dailyQuestionGoal]);

  const remainingQuestions = Math.max(dailyQuestionGoal - questionsSolved, 0);

  /* =====================================================
     STUDY TIME
  ===================================================== */

  const totalStudyTime = Number(
    data.totalStudyTime ??
      data.studyTime ??
      data.analytics?.overall?.totalTime ??
      0,
  );

  const formatStudyTime = (value) => {
    if (!value || value <= 0) {
      return "0m";
    }

    /*
      Backend may return seconds.
      If value is very large, treat it as seconds.
    */

    if (value >= 60) {
      const hours = Math.floor(value / 3600);
      const minutes = Math.floor((value % 3600) / 60);

      if (hours > 0) {
        return `${hours}h ${minutes}m`;
      }

      return `${minutes}m`;
    }

    return `${value}m`;
  };

  /* =====================================================
     SUBJECT DATA
  ===================================================== */

  const subjectData = useMemo(() => {
    const subjects = data.subjects || data.analytics?.subjects || [];

    const getSubject = (name) => {
      const found = subjects.find(
        (item) =>
          String(item.subject || item._id || "").toLowerCase() ===
          name.toLowerCase(),
      );

      if (!found) {
        return {
          progress: 0,
          questions: 0,
          attempts: 0,
          accuracy: 0,
        };
      }

      const attempts = Number(found.totalAttempts ?? found.attempts ?? 0);

      const correct = Number(found.correctAnswers ?? found.correct ?? 0);

      const subjectAccuracy = Number(
        found.accuracy ?? (attempts ? (correct / attempts) * 100 : 0),
      );

      return {
        progress: Number(
          found.progress ?? found.overallProgress ?? subjectAccuracy ?? 0,
        ),
        questions: Number(
          found.questions ??
            found.totalQuestions ??
            found.availableQuestions ??
            0,
        ),
        attempts,
        accuracy: Number(subjectAccuracy.toFixed(1)),
      };
    };

    return {
      Biology: getSubject("Biology"),
      Physics: getSubject("Physics"),
      Chemistry: getSubject("Chemistry"),
    };
  }, [data]);

  /* =====================================================
     REVIEW DATA
  ===================================================== */

  const wrongQuestions = Number(
    data.wrongQuestions ?? data.analytics?.overall?.wrongAnswers ?? 0,
  );

  const bookmarkedQuestions = Number(
    data.bookmarkedQuestions ??
      data.bookmarksCount ??
      data.bookmarks?.length ??
      0,
  );

  const revisitQuestions = Number(
    data.revisitQuestions ?? data.reviewQuestions ?? 0,
  );

  /* =====================================================
     AI INSIGHT
  ===================================================== */

  const aiInsight = useMemo(() => {
    if (accuracy >= 80) {
      return {
        title: "Excellent accuracy!",
        description:
          "Your accuracy is strong. Focus on maintaining consistency and increasing your question-solving speed.",
      };
    }

    if (accuracy >= 60) {
      return {
        title: "You're making good progress.",
        description:
          "Keep practicing consistently and review your incorrect answers to improve your accuracy.",
      };
    }

    if (questionsSolved === 0) {
      return {
        title: "Start today's preparation.",
        description:
          "Solve your first set of questions today and begin building your preparation streak.",
      };
    }

    return {
      title: "Focus on your weak areas.",
      description:
        "Review incorrect questions and practice more questions from the subjects where your accuracy is lower.",
    };
  }, [accuracy, questionsSolved]);

  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f6f8f7]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-11 w-11 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />

          <p className="text-sm font-medium text-slate-500">
            Loading your preparation...
          </p>
        </div>
      </div>
    );
  }

  /* =====================================================
     ERROR
  ===================================================== */

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f6f8f7] p-6">
        <div className="max-w-md rounded-[28px] bg-white p-10 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
            <CircleAlert size={32} className="text-red-500" />
          </div>

          <h2 className="mt-5 text-2xl font-black text-slate-800">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We couldn't load your dashboard data. Please try again.
          </p>

          <button
            onClick={() => refetch?.()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f6f8f7]">
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <CircleAlert className="mx-auto text-amber-500" size={42} />

          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Dashboard data unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please refresh the page and try again.
          </p>

          <button
            onClick={() => refetch?.()}
            className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white"
          >
            Refresh Dashboard
          </button>
        </div>
      </div>
    );
  }

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-slate-900">
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1600px] space-y-6 p-5 lg:p-7">
          {/* =================================================
              HERO
          ================================================= */}

          <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#079b72] via-[#078f7b] to-[#2458d8] p-7 text-white shadow-xl lg:p-9">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

            <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />

            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                  <Lightbulb size={18} />
                  {greeting}
                </div>

                <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight lg:text-6xl">
                  Welcome back, {firstName}
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 lg:text-lg">
                  Keep your preparation consistent. Solve questions, understand
                  your mistakes and improve your NEET performance every day.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate("/questions/practice")}
                    className="group flex items-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-emerald-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <Play size={18} fill="currentColor" />
                    Start Practice
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </button>

                  <button
                    onClick={() => navigate("/questions/pyq")}
                    className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
                  >
                    <BookOpen size={18} />
                    Question Bank
                  </button>
                </div>
              </div>

              {/* HERO STATS */}

              <div className="grid grid-cols-2 gap-3">
                <HeroStat
                  icon={<Target size={21} />}
                  value={targetScore > 0 ? targetScore : "—"}
                  label="Target Score"
                />

                <HeroStat
                  icon={<Flame size={21} />}
                  value={`${streak} Days`}
                  label="Current Streak"
                />

                <HeroStat
                  icon={<CheckCircle2 size={21} />}
                  value={questionsSolved}
                  label="Questions Solved"
                />

                <HeroStat
                  icon={<TrendingUp size={21} />}
                  value={`${accuracy.toFixed(1)}%`}
                  label="Accuracy"
                />
              </div>
            </div>
          </section>

          {/* =================================================
              TODAY'S PREPARATION
          ================================================= */}

          <section className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">
                    Today's Preparation
                  </p>

                  <h2 className="mt-1 text-2xl font-black text-slate-800">
                    Keep the momentum going
                  </h2>
                </div>

                <div className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
                  {goalProgress}% Complete
                </div>
              </div>

              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">
                    Daily Question Goal
                  </span>

                  <span className="text-sm font-black text-slate-800">
                    {questionsSolved} / {dailyQuestionGoal || "—"}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                    style={{
                      width: `${goalProgress}%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-xs text-slate-400">
                  <span>Start</span>

                  <span>
                    {dailyQuestionGoal > 0
                      ? `${remainingQuestions} questions remaining`
                      : "Set your daily goal in Profile"}
                  </span>

                  <span>Goal</span>
                </div>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <MiniStat
                  label="Questions"
                  value={questionsSolved}
                  icon={<BookOpen size={18} />}
                />

                <MiniStat
                  label="Study Time"
                  value={formatStudyTime(totalStudyTime)}
                  icon={<History size={18} />}
                />

                <MiniStat
                  label="Accuracy"
                  value={`${accuracy.toFixed(1)}%`}
                  icon={<TrendingUp size={18} />}
                />
              </div>
            </div>

            {/* DAILY FOCUS */}

            <div className="rounded-[26px] bg-[#101a2f] p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
                    Daily Focus
                  </p>

                  <h2 className="mt-2 text-xl font-black">Your goal today</h2>
                </div>

                <Target className="text-emerald-400" />
              </div>

              <div className="mt-8 flex items-center justify-center">
                <div
                  className="relative flex h-40 w-40 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#10b981 ${
                      goalProgress * 3.6
                    }deg, #26334b 0deg)`,
                  }}
                >
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#101a2f]">
                    <span className="text-3xl font-black">{goalProgress}%</span>

                    <span className="text-xs text-white/50">completed</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate("/questions/practice")}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3.5 text-sm font-bold transition hover:bg-emerald-400"
              >
                Start Practicing
                <ArrowRight size={17} />
              </button>
            </div>
          </section>

          {/* =================================================
              SUBJECT PRACTICE
          ================================================= */}

          <section>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">
                  Practice
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-800">
                  Continue Your Preparation
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Choose a subject and start solving questions.
                </p>
              </div>

              <button
                onClick={() => navigate("/questions/practice")}
                className="hidden items-center gap-1 text-sm font-bold text-emerald-600 sm:flex"
              >
                View Question Bank
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <SubjectCard
                subject="Biology"
                short="BIO"
                description="NCERT-focused question practice"
                data={subjectData.Biology}
                onPractice={() =>
                  navigate("/questions/practice?subject=Biology")
                }
              />

              <SubjectCard
                subject="Physics"
                short="PHY"
                description="Concept and numerical practice"
                data={subjectData.Physics}
                onPractice={() =>
                  navigate("/questions/practice?subject=Physics")
                }
              />

              <SubjectCard
                subject="Chemistry"
                short="CHE"
                description="Organic, inorganic and physical"
                data={subjectData.Chemistry}
                onPractice={() =>
                  navigate("/questions/practice?subject=Chemistry")
                }
              />
            </div>
          </section>

          {/* =================================================
              BOTTOM CARDS
          ================================================= */}

          <section className="grid gap-5 xl:grid-cols-[1fr_1fr_0.8fr]">
            {/* REVIEW */}

            <DashboardCard
              icon={<XCircle size={20} />}
              title="Questions to Review"
              subtitle="Improve the areas where you make mistakes."
              iconClass="bg-red-50 text-red-500"
            >
              <div className="mt-5 space-y-3">
                <ReviewRow
                  title="Wrong Questions"
                  value={wrongQuestions}
                  icon={<XCircle size={17} />}
                />

                <button
                  onClick={() => navigate("/bookmarks")}
                  className="w-full"
                >
                  <ReviewRow
                    title="Bookmarked Questions"
                    value={bookmarkedQuestions}
                    icon={<Bookmark size={17} />}
                  />
                </button>

                <ReviewRow
                  title="Questions to Revisit"
                  value={revisitQuestions}
                  icon={<History size={17} />}
                />
              </div>
            </DashboardCard>

            {/* PERFORMANCE */}

            <DashboardCard
              icon={<TrendingUp size={20} />}
              title="Your Performance"
              subtitle="Your preparation statistics."
              iconClass="bg-blue-50 text-blue-600"
            >
              <div className="mt-5 grid grid-cols-2 gap-3">
                <PerformanceBox label="Questions" value={questionsSolved} />

                <PerformanceBox
                  label="Accuracy"
                  value={`${accuracy.toFixed(1)}%`}
                />

                <PerformanceBox
                  label="Progress"
                  value={`${overallProgress}%`}
                />

                <PerformanceBox label="Streak" value={`${streak}d`} />
              </div>
            </DashboardCard>

            {/* AI INSIGHT */}

            <DashboardCard
              icon={<Lightbulb size={20} />}
              title="AI Preparation Insight"
              subtitle="Personalized guidance."
              iconClass="bg-amber-50 text-amber-600"
            >
              <div className="mt-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-5">
                <div className="flex gap-3">
                  <div className="rounded-xl bg-white p-2 shadow-sm">
                    <Lightbulb size={18} className="text-amber-500" />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {aiInsight.title}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {aiInsight.description}
                    </p>
                  </div>
                </div>
              </div>
            </DashboardCard>
          </section>

          {/* =================================================
              QUICK PRACTICE
          ================================================= */}

          <section className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">
                  Quick Practice
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-800">
                  What do you want to practice?
                </h2>
              </div>

              <div className="flex flex-wrap gap-3">
                <QuickPracticeButton
                  icon={<BookOpen size={17} />}
                  label="Random Questions"
                  onClick={() => navigate("/questions/practice?mode=random")}
                />

                <QuickPracticeButton
                  icon={<CircleAlert size={17} />}
                  label="Weak Questions"
                  onClick={() => navigate("/questions/practice?mode=weak")}
                />

                <QuickPracticeButton
                  icon={<Bookmark size={17} />}
                  label="Bookmarks"
                  onClick={() => navigate("/bookmarks")}
                />

                <QuickPracticeButton
                  icon={<History size={17} />}
                  label="Previous Practice"
                  onClick={() => navigate("/questions/attempts")}
                />
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

/* =========================================================
   HERO STAT
========================================================= */

const HeroStat = ({ icon, value, label }) => (
  <div className="rounded-[22px] border border-white/10 bg-white/10 p-5 backdrop-blur-xl">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
      {icon}
    </div>

    <p className="mt-5 text-2xl font-black">{value}</p>

    <p className="mt-1 text-xs font-medium text-white/60">{label}</p>
  </div>
);

/* =========================================================
   MINI STAT
========================================================= */

const MiniStat = ({ label, value, icon }) => (
  <div className="rounded-2xl bg-slate-50 p-4">
    <div className="flex items-center gap-2 text-emerald-600">
      {icon}

      <span className="text-xs font-semibold text-slate-500">{label}</span>
    </div>

    <p className="mt-3 text-xl font-black text-slate-800">{value}</p>
  </div>
);

/* =========================================================
   SUBJECT CARD
========================================================= */

const SubjectCard = ({ subject, short, description, data, onPractice }) => {
  const progress = Math.min(Number(data?.progress || 0), 100);

  const questions = Number(data?.questions || 0);

  return (
    <div className="group rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-xs font-black text-white shadow-lg shadow-emerald-500/20">
            {short}
          </div>

          <div>
            <h3 className="font-black text-slate-800">{subject}</h3>

            <p className="mt-1 text-xs text-slate-400">{description}</p>
          </div>
        </div>

        <ChevronRight
          size={19}
          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-500"
        />
      </div>

      <div className="mt-6">
        <div className="flex justify-between text-xs">
          <span className="font-semibold text-slate-500">
            Preparation Progress
          </span>

          <span className="font-black text-slate-700">
            {progress.toFixed(0)}%
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">
          {questions > 0
            ? `${questions} questions available`
            : "Questions available in practice"}
        </span>

        <button
          onClick={onPractice}
          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-600"
        >
          Practice
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   DASHBOARD CARD
========================================================= */

const DashboardCard = ({ icon, title, subtitle, iconClass, children }) => (
  <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-start gap-3">
      <div className={`rounded-xl p-2.5 ${iconClass}`}>{icon}</div>

      <div>
        <h3 className="font-black text-slate-800">{title}</h3>

        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      </div>
    </div>

    {children}
  </div>
);

/* =========================================================
   REVIEW ROW
========================================================= */

const ReviewRow = ({ title, value, icon }) => (
  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 transition hover:bg-slate-100">
    <div className="flex items-center gap-3">
      <div className="text-slate-400">{icon}</div>

      <span className="text-sm font-semibold text-slate-600">{title}</span>
    </div>

    <span className="text-sm font-black text-slate-800">{value}</span>
  </div>
);

/* =========================================================
   PERFORMANCE BOX
========================================================= */

const PerformanceBox = ({ label, value }) => (
  <div className="rounded-2xl bg-slate-50 p-4">
    <p className="text-xs font-medium text-slate-400">{label}</p>

    <p className="mt-2 text-2xl font-black text-slate-800">{value}</p>
  </div>
);

/* =========================================================
   QUICK PRACTICE BUTTON
========================================================= */

const QuickPracticeButton = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
  >
    {icon}
    {label}
  </button>
);

export default Dashboard;
