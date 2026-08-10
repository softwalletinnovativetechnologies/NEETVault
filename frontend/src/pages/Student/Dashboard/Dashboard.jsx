import React, { useMemo } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  RefreshCw,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import useDashboard from "../../../hooks/useDashboard";

const Dashboard = () => {
  const navigate = useNavigate();

  // =====================================================
  // IMPORTANT:
  // ALL HOOKS MUST BE CALLED BEFORE ANY RETURN
  // =====================================================

  const { dashboard, loading, error, fetchDashboard } = useDashboard();

  // =====================================================
  // NORMALIZED DATA
  // =====================================================

  const profile = dashboard?.profile || dashboard || {};

  const fullName =
    dashboard?.fullName || profile?.fullName || profile?.name || "Student";

  const targetScore = Number(
    dashboard?.targetScore ?? profile?.targetScore ?? 720,
  );

  const questionsSolved = Number(
    dashboard?.questionsSolved ?? profile?.questionsSolved ?? 0,
  );

  const correctAnswers = Number(
    dashboard?.correctAnswers ?? profile?.correctAnswers ?? 0,
  );

  const wrongAnswers = Number(
    dashboard?.wrongAnswers ?? profile?.wrongAnswers ?? 0,
  );

  const accuracy = Number(
    dashboard?.accuracy ??
      dashboard?.averageScore ??
      profile?.accuracy ??
      profile?.averageScore ??
      0,
  );

  const streak = Number(
    dashboard?.streak ?? dashboard?.currentStreak ?? profile?.streak ?? 0,
  );

  const studyTime = Number(
    dashboard?.totalStudyTime ?? profile?.totalStudyTime ?? 0,
  );

  const dailyGoal = Number(
    dashboard?.dailyQuestionGoal ?? profile?.dailyQuestionGoal ?? 120,
  );

  const today = dashboard?.today || {};

  const todayQuestions = Number(
    today?.questions ?? dashboard?.todayQuestions ?? 0,
  );

  const todayCorrect = Number(
    today?.correctAnswers ?? dashboard?.todayCorrect ?? 0,
  );

  const todayAccuracy = Number(
    today?.accuracy ?? dashboard?.todayAccuracy ?? 0,
  );

  const todayStudyTime = Number(
    today?.studyTime ?? dashboard?.todayStudyTime ?? 0,
  );

  // =====================================================
  // MEMOIZED CALCULATIONS
  // =====================================================

  const dailyProgress = useMemo(() => {
    if (!dailyGoal) return 0;

    return Math.min(Math.round((todayQuestions / dailyGoal) * 100), 100);
  }, [todayQuestions, dailyGoal]);

  const remainingToday = useMemo(() => {
    return Math.max(dailyGoal - todayQuestions, 0);
  }, [dailyGoal, todayQuestions]);

  const formattedStudyTime = useMemo(() => {
    const minutes = Number(studyTime) || 0;

    if (minutes < 60) {
      return `${minutes}m`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (!remainingMinutes) {
      return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}m`;
  }, [studyTime]);

  const formattedTodayStudyTime = useMemo(() => {
    const minutes = Number(todayStudyTime) || 0;

    if (minutes < 60) {
      return `${minutes}m`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (!remainingMinutes) {
      return `${hours}h`;
    }

    return `${hours}h ${remainingMinutes}m`;
  }, [todayStudyTime]);

  // =====================================================
  // SUBJECT DATA
  // =====================================================

  const subjects = useMemo(() => {
    const source = dashboard?.subjects || profile?.subjects || [];

    if (!Array.isArray(source)) {
      return [];
    }

    return source;
  }, [dashboard?.subjects, profile?.subjects]);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-xl p-8 text-center">
          <div className="mx-auto mb-5 h-14 w-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
            <RefreshCw className="h-7 w-7 text-emerald-600 animate-spin" />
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
  // ERROR
  // =====================================================

  if (error || !dashboard) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-xl p-8 text-center">
          <div className="mx-auto mb-5 h-14 w-14 rounded-2xl bg-red-50 flex items-center justify-center">
            <XCircle className="h-7 w-7 text-red-500" />
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error ||
              "We couldn't load your preparation data right now. Please try again."}
          </p>

          <button
            type="button"
            onClick={fetchDashboard}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // DASHBOARD
  // =====================================================

  return (
    <div className="min-h-full bg-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-600 p-7 sm:p-9 text-white shadow-xl">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.4fr_1fr] items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur">
              <Trophy size={14} />
              NEET Preparation
            </div>

            <h1 className="mt-5 text-4xl sm:text-5xl font-black tracking-tight">
              Welcome back,
              <br />
              {fullName}
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base leading-7 text-white/80">
              Keep your preparation consistent. Solve questions, understand your
              mistakes and improve your NEET performance every day.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/questions/practice")}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 shadow-lg hover:bg-slate-50 transition"
              >
                <BookOpen size={17} />
                Start Practice
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/questions/pyq")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur hover:bg-white/20 transition"
              >
                <Target size={17} />
                Question Bank
              </button>
            </div>
          </div>

          {/* HERO STATS */}

          <div className="grid grid-cols-2 gap-3">
            <HeroStat value={targetScore} label="Target Score" />

            <HeroStat value={`${streak} Days`} label="Current Streak" />

            <HeroStat value={questionsSolved} label="Questions Solved" />

            <HeroStat value={`${accuracy.toFixed(1)}%`} label="Accuracy" />
          </div>
        </div>
      </section>

      {/* =================================================
          TODAY'S PREPARATION
      ================================================= */}

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_0.8fr]">
        <div className="rounded-[26px] bg-white border border-slate-200 shadow-sm p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-emerald-600 uppercase">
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
              value={`${Number(todayAccuracy).toFixed(1)}%`}
            />
          </div>
        </div>

        {/* DAILY FOCUS */}

        <div className="rounded-[26px] bg-slate-950 p-6 sm:p-7 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-emerald-400 uppercase">
                Daily Focus
              </p>

              <h2 className="mt-2 text-xl font-black">Your goal today</h2>
            </div>

            <Target size={23} className="text-emerald-400" />
          </div>

          <div className="mt-7 flex justify-center">
            <div className="relative h-36 w-36 rounded-full border-[10px] border-slate-800 flex items-center justify-center">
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
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white hover:bg-emerald-400 transition"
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
          SUBJECTS
      ================================================= */}

      {subjects.length > 0 && (
        <section className="mt-6 rounded-[26px] bg-white border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-emerald-600 uppercase">
                Performance
              </p>

              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Subject Performance
              </h2>
            </div>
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
      <div className="text-2xl sm:text-3xl font-black">{value}</div>

      <div className="mt-1 text-xs font-medium text-white/70">{label}</div>
    </div>
  );
};

// =====================================================
// MINI STAT
// =====================================================

const MiniStat = ({ icon, label, value }) => {
  return (
    <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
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
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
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
