import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  RefreshCw,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";

import questionService from "../../../services/questionService";
import { useAuth } from "../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../config/examConfig";

const Progress = () => {
  const { user } = useAuth();
  const activeExamCode = user?.activeExam?.code || "NEET_UG";
  const config = EXAM_CONFIG[activeExamCode] || EXAM_CONFIG.NEET_UG;
  const subjects = config.subjects;
  const SUBJECTS = subjects.map((s) => s.name);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD STUDENT ATTEMPTS
  // ==========================================

  const loadProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await questionService.getMyAttempts();

      const data =
        response?.data?.attempts ??
        response?.data?.results ??
        response?.data ??
        [];

      setAttempts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Progress loading failed:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load your progress right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, []);

  // ==========================================
  // HELPERS
  // ==========================================

  const isCorrectAttempt = (attempt) =>
    attempt?.isCorrect === true || attempt?.correct === true;

  const getAttemptDate = (attempt) =>
    new Date(attempt?.createdAt || attempt?.attemptedAt || attempt?.date || 0);

  const getSubject = (attempt) =>
    attempt?.question?.subject || attempt?.subject || "";

  const getChapter = (attempt) =>
    attempt?.question?.chapter || attempt?.chapter || "";

  const getTimeTaken = (attempt) =>
    Number(attempt?.timeTaken || attempt?.timeSpent || 0);

  const formatTime = (seconds) => {
    const value = Number(seconds) || 0;

    if (value < 60) {
      return `${value}s`;
    }

    const minutes = Math.floor(value / 60);

    if (minutes < 60) {
      return `${minutes}m`;
    }

    const hours = Math.floor(minutes / 60);

    return `${hours}h ${minutes % 60}m`;
  };

  const getAccuracy = (correct, total) => {
    if (!total) return 0;

    return Math.round((correct / total) * 100);
  };

  // ==========================================
  // OVERALL STATISTICS
  // ==========================================

  const stats = useMemo(() => {
    const total = attempts.length;

    const correct = attempts.filter(isCorrectAttempt).length;

    const incorrect = attempts.filter(
      (attempt) => attempt?.isCorrect === false || attempt?.correct === false,
    ).length;

    const totalTime = attempts.reduce(
      (sum, attempt) => sum + getTimeTaken(attempt),
      0,
    );

    const accuracy = getAccuracy(correct, total);

    return {
      total,
      correct,
      incorrect,
      accuracy,
      totalTime,
      averageTime: total > 0 ? Math.round(totalTime / total) : 0,
    };
  }, [attempts]);

  // ==========================================
  // DATE RANGE HELPERS
  // ==========================================

  const todayStart = useMemo(() => {
    const date = new Date();

    date.setHours(0, 0, 0, 0);

    return date;
  }, []);

  const weekStart = useMemo(() => {
    const date = new Date();

    date.setHours(0, 0, 0, 0);

    const day = date.getDay();

    const difference = day === 0 ? 6 : day - 1;

    date.setDate(date.getDate() - difference);

    return date;
  }, []);

  const monthStart = useMemo(() => {
    const date = new Date();

    date.setHours(0, 0, 0, 0);

    date.setDate(1);

    return date;
  }, []);

  // ==========================================
  // ACTIVITY
  // ==========================================

  const activity = useMemo(() => {
    const today = attempts.filter(
      (attempt) => getAttemptDate(attempt) >= todayStart,
    ).length;

    const week = attempts.filter(
      (attempt) => getAttemptDate(attempt) >= weekStart,
    ).length;

    const month = attempts.filter(
      (attempt) => getAttemptDate(attempt) >= monthStart,
    ).length;

    return {
      today,
      week,
      month,
    };
  }, [attempts, todayStart, weekStart, monthStart]);

  // ==========================================
  // SUBJECT PERFORMANCE
  // ==========================================

  const subjectStats = useMemo(() => {
    return SUBJECTS.map((subject) => {
      const subjectAttempts = attempts.filter(
        (attempt) => getSubject(attempt) === subject,
      );

      const correct = subjectAttempts.filter(isCorrectAttempt).length;

      return {
        subject,

        total: subjectAttempts.length,

        correct,

        incorrect: subjectAttempts.length - correct,

        accuracy: getAccuracy(correct, subjectAttempts.length),
      };
    });
  }, [attempts]);

  // ==========================================
  // CHAPTER PERFORMANCE
  // ==========================================

  const chapterStats = useMemo(() => {
    const map = {};

    attempts.forEach((attempt) => {
      const chapter = getChapter(attempt);

      if (!chapter) return;

      if (!map[chapter]) {
        map[chapter] = {
          chapter,
          total: 0,
          correct: 0,
        };
      }

      map[chapter].total += 1;

      if (isCorrectAttempt(attempt)) {
        map[chapter].correct += 1;
      }
    });

    return Object.values(map)
      .map((item) => ({
        ...item,
        accuracy: getAccuracy(item.correct, item.total),
      }))
      .sort((a, b) => b.total - a.total || b.accuracy - a.accuracy)
      .slice(0, 8);
  }, [attempts]);

  // ==========================================
  // RECENT ACTIVITY
  // ==========================================

  const recentAttempts = useMemo(() => {
    return [...attempts]
      .sort((a, b) => getAttemptDate(b) - getAttemptDate(a))
      .slice(0, 6);
  }, [attempts]);

  // ==========================================
  // PREPARATION SCORE
  // ==========================================

  const preparationScore = useMemo(() => {
    if (!stats.total) return 0;

    const accuracyScore = stats.accuracy;

    const consistencyScore = Math.min(activity.month * 2, 20);

    const practiceScore = Math.min(stats.total / 5, 20);

    return Math.min(
      Math.round(accuracyScore * 0.6 + consistencyScore + practiceScore),
      100,
    );
  }, [stats, activity.month]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
            <RefreshCw size={25} className="animate-spin text-emerald-600" />
          </div>

          <p className="text-sm font-semibold text-slate-500">
            Loading your progress...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div className="mx-auto max-w-3xl py-12">
        <div className="rounded-[2rem] border border-red-100 bg-red-50 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <BarChart3 size={25} />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            Progress unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>

          <button
            type="button"
            onClick={loadProgress}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="space-y-7">
      {/* ========================================
          HERO
      ======================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-emerald-300">
              <TrendingUp size={15} />
              Preparation Progress
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">
              Keep building your
              <span className="text-emerald-400"> NEET progress</span>
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-300 md:text-base">
              Your preparation progress is calculated from your actual question
              attempts.
            </p>
          </div>

          {/* Score */}

          <div className="flex shrink-0 items-center gap-5 rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-emerald-400/20">
              <div
                className="absolute inset-[-10px] rounded-full border-[10px] border-transparent border-t-emerald-400 border-r-emerald-400"
                style={{
                  transform: `rotate(${preparationScore * 3.6}deg)`,
                }}
              />

              <div className="text-center">
                <p className="text-3xl font-black">{preparationScore}</p>

                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Score
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-white">Preparation Score</p>

              <p className="mt-1 max-w-[180px] text-xs leading-5 text-slate-400">
                Based on accuracy, practice volume and recent activity.
              </p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
      </section>

      {/* ========================================
          STAT CARDS
      ======================================== */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Target size={22} />
            </div>

            <span className="text-[10px] font-black tracking-wider text-slate-400">
              SOLVED
            </span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {stats.total}
          </p>

          <p className="mt-1 text-sm text-slate-500">Questions solved</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>

            <span className="text-[10px] font-black tracking-wider text-slate-400">
              ACCURACY
            </span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {stats.accuracy}%
          </p>

          <p className="mt-1 text-sm text-slate-500">Overall accuracy</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <Flame size={22} />
            </div>

            <span className="text-[10px] font-black tracking-wider text-slate-400">
              THIS WEEK
            </span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {activity.week}
          </p>

          <p className="mt-1 text-sm text-slate-500">Questions practiced</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <Clock3 size={22} />
            </div>

            <span className="text-[10px] font-black tracking-wider text-slate-400">
              AVG SPEED
            </span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {formatTime(stats.averageTime)}
          </p>

          <p className="mt-1 text-sm text-slate-500">Per question</p>
        </div>
      </section>

      {/* ========================================
          ACTIVITY
      ======================================== */}

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <Flame size={22} />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Activity
              </p>

              <h2 className="mt-1 text-xl font-black text-slate-900">
                Practice Activity
              </h2>
            </div>
          </div>

          <div className="mt-7 space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-bold text-slate-800">Today</p>

                <p className="mt-1 text-xs text-slate-500">Questions solved</p>
              </div>

              <span className="text-2xl font-black text-slate-900">
                {activity.today}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-bold text-slate-800">This Week</p>

                <p className="mt-1 text-xs text-slate-500">Questions solved</p>
              </div>

              <span className="text-2xl font-black text-slate-900">
                {activity.week}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
              <div>
                <p className="text-sm font-bold text-slate-800">This Month</p>

                <p className="mt-1 text-xs text-slate-500">Questions solved</p>
              </div>

              <span className="text-2xl font-black text-slate-900">
                {activity.month}
              </span>
            </div>
          </div>
        </div>

        {/* Overall Result */}

        <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Answer Quality
              </p>

              <h2 className="mt-1 text-xl font-black text-slate-900">
                Correct vs Incorrect
              </h2>
            </div>

            <Award size={25} className="text-emerald-500" />
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 p-6">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={19} />

                <span className="text-sm font-bold">Correct</span>
              </div>

              <p className="mt-4 text-4xl font-black text-emerald-800">
                {stats.correct}
              </p>
            </div>

            <div className="rounded-2xl bg-red-50 p-6">
              <div className="flex items-center gap-2 text-red-700">
                <XCircle size={19} />

                <span className="text-sm font-bold">Incorrect</span>
              </div>

              <p className="mt-4 text-4xl font-black text-red-800">
                {stats.incorrect}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Accuracy</span>

              <span>{stats.accuracy}%</span>
            </div>

            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                style={{
                  width: `${stats.accuracy}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================
          SUBJECT PERFORMANCE
      ======================================== */}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <BookOpen size={22} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Subject Performance
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              How you're performing
            </h2>
          </div>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {subjectStats.map((subject) => (
            <div
              key={subject.subject}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-slate-800">{subject.subject}</h3>

                <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-slate-500">
                  {subject.total}
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between">
                <span className="text-3xl font-black text-slate-900">
                  {subject.accuracy}%
                </span>

                <span className="text-xs font-semibold text-slate-500">
                  {subject.correct} correct
                </span>
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                  style={{
                    width: `${subject.accuracy}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================
          CHAPTER PERFORMANCE
      ======================================== */}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
            <BarChart3 size={22} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-purple-600">
              Chapter Analysis
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Chapter Performance
            </h2>
          </div>
        </div>

        {chapterStats.length > 0 ? (
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {chapterStats.map((chapter) => (
              <div
                key={chapter.chapter}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-slate-800">
                      {chapter.chapter}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {chapter.total} questions attempted
                    </p>
                  </div>

                  <span className="shrink-0 text-xl font-black text-slate-900">
                    {chapter.accuracy}%
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500"
                    style={{
                      width: `${chapter.accuracy}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-200 p-8 text-center">
            <p className="text-sm font-semibold text-slate-500">
              Chapter performance will appear after you solve questions.
            </p>
          </div>
        )}
      </section>

      {/* ========================================
          RECENT ACTIVITY
      ======================================== */}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Recent Activity
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Latest Attempts
            </h2>
          </div>

          <Clock3 size={23} className="text-slate-400" />
        </div>

        {recentAttempts.length > 0 ? (
          <div className="mt-7 space-y-3">
            {recentAttempts.map((attempt, index) => {
              const correct = isCorrectAttempt(attempt);

              return (
                <div
                  key={
                    attempt?._id ||
                    `${index}-${getAttemptDate(attempt).getTime()}`
                  }
                  className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      correct
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {correct ? (
                      <CheckCircle2 size={19} />
                    ) : (
                      <XCircle size={19} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {getChapter(attempt) ||
                        getSubject(attempt) ||
                        "Question Attempt"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {getSubject(attempt) || "Practice"}
                      {" • "}
                      {formatTime(getTimeTaken(attempt))}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${
                      correct
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {correct ? "Correct" : "Incorrect"}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-200 p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Target size={25} />
            </div>

            <h3 className="mt-4 font-black text-slate-800">
              Start your preparation
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Solve Practice or PYQ questions and your progress will
              automatically appear here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Progress;
