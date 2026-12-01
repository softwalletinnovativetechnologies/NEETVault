import { useMemo } from "react";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import useDashboard from "../../../hooks/useDashboard";

import { useAuth } from "../../../contexts/AuthContext";

// =====================================================
// DASHBOARD
// =====================================================

const Dashboard = () => {
  const navigate = useNavigate();

  const { user } = useAuth();

  const { dashboard, loading, fetchDashboard } = useDashboard();

  // =====================================================
  // NORMALIZED DATA
  // =====================================================

  const dashboardData =
    dashboard && typeof dashboard === "object" ? dashboard : {};

  const profile =
    dashboardData?.profile && typeof dashboardData.profile === "object"
      ? dashboardData.profile
      : {};

  // =====================================================
  // USER NAME
  // =====================================================

  const fullName =
    dashboardData?.fullName ||
    profile?.fullName ||
    profile?.name ||
    user?.fullName ||
    user?.name ||
    "Student";

  // =====================================================
  // TARGET SCORE
  // =====================================================

  const targetScore = Number(
    dashboardData?.targetScore ??
      profile?.targetScore ??
      user?.targetScore ??
      720,
  );

  // =====================================================
  // QUESTIONS
  // =====================================================

  const questionsSolved = Number(
    dashboardData?.questionsSolved ?? profile?.questionsSolved ?? 0,
  );

  const correctAnswers = Number(
    dashboardData?.correctAnswers ?? profile?.correctAnswers ?? 0,
  );

  const wrongAnswers = Number(
    dashboardData?.wrongAnswers ?? profile?.wrongAnswers ?? 0,
  );

  // =====================================================
  // ACCURACY
  // =====================================================

  const accuracy = Number(
    dashboardData?.accuracy ??
      dashboardData?.averageScore ??
      profile?.accuracy ??
      profile?.averageScore ??
      0,
  );

  // =====================================================
  // STREAK
  // =====================================================

  const streak = Number(
    dashboardData?.streak ??
      dashboardData?.currentStreak ??
      profile?.streak ??
      0,
  );

  // =====================================================
  // STUDY TIME
  // =====================================================

  const studyTime = Number(
    dashboardData?.totalStudyTime ?? profile?.totalStudyTime ?? 0,
  );

  // =====================================================
  // DAILY GOAL
  // =====================================================

  const dailyGoal = Number(
    dashboardData?.dailyQuestionGoal ?? profile?.dailyQuestionGoal ?? 120,
  );

  // =====================================================
  // TODAY DATA
  // =====================================================

  const today =
    dashboardData?.today && typeof dashboardData.today === "object"
      ? dashboardData.today
      : {};

  const todayQuestions = Number(
    today?.questions ?? dashboardData?.todayQuestions ?? 0,
  );

  const todayCorrect = Number(
    today?.correctAnswers ?? dashboardData?.todayCorrect ?? 0,
  );

  const todayAccuracy = Number(
    today?.accuracy ?? dashboardData?.todayAccuracy ?? 0,
  );

  const todayStudyTime = Number(
    today?.studyTime ?? dashboardData?.todayStudyTime ?? 0,
  );

  // =====================================================
  // DAILY PROGRESS
  // =====================================================

  const dailyProgress = useMemo(() => {
    if (!dailyGoal || dailyGoal <= 0) {
      return 0;
    }

    return Math.min(Math.round((todayQuestions / dailyGoal) * 100), 100);
  }, [todayQuestions, dailyGoal]);

  // =====================================================
  // REMAINING QUESTIONS
  // =====================================================

  const remainingToday = useMemo(() => {
    return Math.max(dailyGoal - todayQuestions, 0);
  }, [dailyGoal, todayQuestions]);

  // =====================================================
  // STUDY TIME FORMATTER
  // =====================================================

  const formatStudyTime = (secondsValue) => {
    const totalSeconds = Number(secondsValue) || 0;

    if (totalSeconds < 60) {
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${minutes}m ${seconds}s`;
    }

    const totalMinutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    if (totalMinutes < 60) {
      if (remainingSeconds === 0) {
        return `${totalMinutes}m`;
      }
      return `${totalMinutes}m ${remainingSeconds}s`;
    }

    const hours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    if (remainingMinutes === 0) {
      return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}m`;
  };

  const formattedStudyTime = useMemo(
    () => formatStudyTime(studyTime),
    [studyTime],
  );

  const formattedTodayStudyTime = useMemo(
    () => formatStudyTime(todayStudyTime),
    [todayStudyTime],
  );

  // =====================================================
  // SUBJECT DATA
  // =====================================================

  const subjects = useMemo(() => {
    const source = dashboardData?.subjects || profile?.subjects || [];

    return Array.isArray(source) ? source : [];
  }, [dashboardData?.subjects, profile?.subjects]);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
            <RefreshCw className="h-7 w-7 animate-spin text-emerald-600" />
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Loading your dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Fetching your preparation progress...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // IMPORTANT
  // =====================================================
  //
  // DO NOT SHOW "DASHBOARD UNAVAILABLE"
  //
  // Even if backend dashboard API returns 404,
  // student will still see the dashboard.
  //
  // =====================================================

  return (
    <div className="min-h-full bg-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-600 p-7 text-white shadow-xl sm:p-9">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* HERO CONTENT */}

          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur">
              <Trophy size={14} />
              {dashboardData?.activeExam?.name || "Select Exam"}
            </div>

            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              Welcome back,
              <br />
              {fullName}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Keep your preparation consistent. Solve questions, understand your
              mistakes and improve your NEET performance every day.
            </p>

            {/* BUTTONS */}

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/questions/practice")}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 shadow-lg transition hover:bg-slate-50"
              >
                <BookOpen size={17} />
                Start Practice
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/select-exam")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <RefreshCw size={17} />
                Switch Exam
              </button>
            </div>
          </div>

          {/* HERO STATS */}

          <div className="grid grid-cols-2 gap-3">
            <HeroStat value={questionsSolved} label="Questions Solved" />

            <HeroStat value={`${accuracy.toFixed(1)}%`} label="Accuracy" />
          </div>
        </div>
      </section>

      {/* =================================================
          TODAY'S PREPARATION
      ================================================= */}

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_0.8fr]">
        {/* TODAY */}

        <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
                Today's Preparation
              </p>

              <h2 className="mt-2 text-2xl font-black text-slate-900">
                Keep the momentum going
              </h2>
            </div>

            <div className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
              {dailyProgress}% Complete
            </div>
          </div>

          {/* PROGRESS */}

          <div className="mt-7">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700">
                Daily Question Goal
              </span>

              <span className="font-bold text-slate-900">
                {todayQuestions} / {dailyGoal}
              </span>
            </div>

            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                style={{
                  width: `${dailyProgress}%`,
                }}
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Start</span>

              <span>{remainingToday} questions remaining</span>

              <span>Goal</span>
            </div>
          </div>

          {/* TODAY MINI STATS */}

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <MiniStat
              icon={<BookOpen size={16} />}
              label="Questions"
              value={todayQuestions}
            />

            <MiniStat
              icon={<Clock3 size={16} />}
              label="Study Time"
              value={formattedTodayStudyTime}
            />

            <MiniStat
              icon={<TrendingUp size={16} />}
              label="Accuracy"
              value={`${todayAccuracy.toFixed(1)}%`}
            />
          </div>
        </div>

        {/* DAILY FOCUS */}

        <div className="rounded-[26px] bg-slate-950 p-6 text-white shadow-xl sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
                Daily Focus
              </p>

              <h2 className="mt-2 text-xl font-black">Your goal today</h2>
            </div>

            <Target size={23} className="text-emerald-400" />
          </div>

          {/* CIRCLE */}

          <div className="mt-7 flex justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-slate-800">
              <div
                className="absolute inset-[-10px] rounded-full border-[10px] border-transparent border-t-emerald-400"
                style={{
                  transform: `rotate(${dailyProgress * 3.6 - 45}deg)`,
                }}
              />

              <div className="text-center">
                <div className="text-3xl font-black">{dailyProgress}%</div>

                <div className="text-xs text-slate-400">completed</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/questions/practice")}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Start Practicing
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* =================================================
          OVERALL PERFORMANCE
      ================================================= */}

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <PerformanceCard
          icon={<BookOpen size={20} />}
          title="Questions Solved"
          value={questionsSolved}
          subtitle="Total completed"
        />

        <PerformanceCard
          icon={<CheckCircle2 size={20} />}
          title="Correct Answers"
          value={correctAnswers}
          subtitle="Correct attempts"
        />

        <PerformanceCard
          icon={<XCircle size={20} />}
          title="Wrong Answers"
          value={wrongAnswers}
          subtitle="Needs revision"
        />

        <PerformanceCard
          icon={<Clock3 size={20} />}
          title="Study Time"
          value={formattedStudyTime}
          subtitle="Total practice time"
        />
      </section>

      {/* =================================================
          SUBJECT PERFORMANCE
      ================================================= */}

      {subjects.length > 0 && (
        <section className="mt-6 rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              Performance
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Subject Performance
            </h2>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {subjects.map((subject, index) => {
              const subjectName =
                subject?.subject ||
                subject?.name ||
                ["Biology", "Chemistry", "Physics"][index] ||
                "Subject";

              const subjectAttempts = Number(
                subject?.totalAttempts ?? subject?.attempts ?? 0,
              );

              const subjectAccuracy = Number(subject?.accuracy ?? 0);

              return (
                <div
                  key={`${subjectName}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">{subjectName}</h3>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      {subjectAccuracy.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-5">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Questions</span>

                      <span className="font-bold text-slate-700">
                        {subjectAttempts}
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{
                          width: `${Math.min(subjectAccuracy, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

// =====================================================
// HERO STAT
// =====================================================

const HeroStat = ({ value, label }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
      <div className="text-2xl font-black sm:text-3xl">{value}</div>

      <div className="mt-1 text-xs font-medium text-white/70">{label}</div>
    </div>
  );
};

// =====================================================
// MINI STAT
// =====================================================

const MiniStat = ({ icon, label, value }) => {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-emerald-600">
        {icon}

        <span className="text-xs font-medium text-slate-500">{label}</span>
      </div>

      <div className="mt-2 text-xl font-black text-slate-900">{value}</div>
    </div>
  );
};

// =====================================================
// PERFORMANCE CARD
// =====================================================

const PerformanceCard = ({ icon, title, value, subtitle }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          {icon}
        </div>

        <div>
          <p className="text-xs text-slate-400">{title}</p>

          <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
};

export default Dashboard;
