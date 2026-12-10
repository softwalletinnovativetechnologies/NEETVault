import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Target,
  CheckCircle2,
  XCircle,
  Clock3,
  TrendingUp,
  BookOpen,
  RefreshCw,
  Award,
} from "lucide-react";

import questionService from "../../../services/questionService";
import { useAuth } from "../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../config/examConfig";

const Analytics = () => {
  const { user } = useAuth();
  const activeExamCode = user?.activeExam?.code || "NEET_UG";
  const config = EXAM_CONFIG[activeExamCode] || (activeExamCode === "UPSC_CSE" ? { subjects: [] } : EXAM_CONFIG.NEET_UG);
  const subjectNames = useMemo(() => config.subjects.map((s) => s.name), [config]);

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD ATTEMPTS
  // ==========================================

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await questionService.getMyAttempts();

      const data =
        response?.data?.attempts ||
        response?.data?.results ||
        response?.data ||
        [];

      setAttempts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Analytics loading failed:", err);

      setError(
        err?.response?.data?.message || "Unable to load your analytics.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [activeExamCode]);

  // ==========================================
  // ANALYTICS CALCULATION
  // ==========================================

  const stats = useMemo(() => {
    const total = attempts.length;

    const correct = attempts.filter(
      (attempt) => attempt?.isCorrect === true || attempt?.correct === true,
    ).length;

    const incorrect = attempts.filter(
      (attempt) => attempt?.isCorrect === false || attempt?.correct === false,
    ).length;

    const skipped = Math.max(total - correct - incorrect, 0);

    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const totalTime = attempts.reduce(
      (sum, attempt) =>
        sum + Number(attempt?.timeTaken || attempt?.timeSpent || 0),
      0,
    );

    const averageTime = total > 0 ? Math.round(totalTime / total) : 0;

    return {
      total,
      correct,
      incorrect,
      skipped,
      accuracy,
      totalTime,
      averageTime,
    };
  }, [attempts]);

  // ==========================================
  // SUBJECT ANALYTICS
  // ==========================================

  const subjectStats = useMemo(() => {
    const subjects = {};
    subjectNames.forEach((subj) => {
      subjects[subj] = {
        total: 0,
        correct: 0,
      };
    });

    attempts.forEach((attempt) => {
      const subject = attempt?.question?.subject || attempt?.subject;

      if (!subjects[subject]) {
        return;
      }

      subjects[subject].total += 1;

      if (attempt?.isCorrect === true || attempt?.correct === true) {
        subjects[subject].correct += 1;
      }
    });

    return Object.entries(subjects).map(([subject, data]) => ({
      subject,

      total: data.total,

      correct: data.correct,

      accuracy:
        data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }));
  }, [attempts, subjectNames]);

  // ==========================================
  // FORMAT TIME
  // ==========================================

  const formatTime = (seconds) => {
    const value = Number(seconds) || 0;

    if (value < 60) {
      return `${value}s`;
    }

    const minutes = Math.floor(value / 60);

    const remaining = value % 60;

    if (minutes < 60) {
      return `${minutes}m ${remaining}s`;
    }

    const hours = Math.floor(minutes / 60);

    return `${hours}h ${minutes % 60}m`;
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
            <RefreshCw className="animate-spin text-emerald-600" size={26} />
          </div>

          <p className="text-sm font-semibold text-slate-500">
            Preparing your analytics...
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
      <div className="mx-auto max-w-4xl py-10">
        <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100">
            <BarChart3 size={26} className="text-red-600" />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-800">
            Analytics unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <button
            type="button"
            onClick={loadAnalytics}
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
          HEADER
      ======================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-emerald-300">
            <BarChart3 size={15} />
            Performance Analytics
          </div>

          <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">
            Your Preparation
            <span className="text-emerald-400"> Analytics</span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
            Track your question-solving performance, accuracy, speed and
            subject-wise progress in one place.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-20 right-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
      </section>

      {/* ========================================
          STAT CARDS
      ======================================== */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Target size={22} />
            </div>

            <span className="text-xs font-bold text-slate-400">TOTAL</span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {stats.total}
          </p>

          <p className="mt-1 text-sm text-slate-500">Questions attempted</p>
        </div>

        {/* Accuracy */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>

            <span className="text-xs font-bold text-slate-400">ACCURACY</span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {stats.accuracy}%
          </p>

          <p className="mt-1 text-sm text-slate-500">Overall accuracy</p>
        </div>

        {/* Correct */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
              <Award size={22} />
            </div>

            <span className="text-xs font-bold text-slate-400">CORRECT</span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {stats.correct}
          </p>

          <p className="mt-1 text-sm text-slate-500">Correct answers</p>
        </div>

        {/* Average time */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <Clock3 size={22} />
            </div>

            <span className="text-xs font-bold text-slate-400">SPEED</span>
          </div>

          <p className="mt-6 text-3xl font-black text-slate-900">
            {formatTime(stats.averageTime)}
          </p>

          <p className="mt-1 text-sm text-slate-500">Average per question</p>
        </div>
      </section>

      {/* ========================================
          PERFORMANCE OVERVIEW
      ======================================== */}

      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        {/* Accuracy */}

        <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-600">
                Overall Performance
              </p>

              <h2 className="mt-2 text-2xl font-black text-slate-900">
                Answer Accuracy
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <TrendingUp size={22} />
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-end justify-between">
              <span className="text-5xl font-black text-slate-900">
                {stats.accuracy}%
              </span>

              <span className="text-sm font-semibold text-slate-500">
                {stats.correct} correct / {stats.total} attempted
              </span>
            </div>

            <div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                style={{
                  width: `${stats.accuracy}%`,
                }}
              />
            </div>
          </div>

          {/* Correct / Incorrect */}

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={18} />
                <span className="text-sm font-bold">Correct</span>
              </div>

              <p className="mt-3 text-2xl font-black text-emerald-800">
                {stats.correct}
              </p>
            </div>

            <div className="rounded-2xl bg-red-50 p-4">
              <div className="flex items-center gap-2 text-red-700">
                <XCircle size={18} />
                <span className="text-sm font-bold">Incorrect</span>
              </div>

              <p className="mt-3 text-2xl font-black text-red-800">
                {stats.incorrect}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-600">
                <Target size={18} />
                <span className="text-sm font-bold">Attempted</span>
              </div>

              <p className="mt-3 text-2xl font-black text-slate-800">
                {stats.total}
              </p>
            </div>
          </div>
        </div>

        {/* Time */}

        <div className="rounded-[2rem] bg-slate-950 p-7 text-white shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
            <Clock3 size={22} />
          </div>

          <p className="mt-8 text-sm font-semibold text-slate-400">
            TOTAL PRACTICE TIME
          </p>

          <h2 className="mt-2 text-4xl font-black">
            {formatTime(stats.totalTime)}
          </h2>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            Keep practicing consistently and focus on improving both accuracy
            and speed.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Average speed
            </p>

            <p className="mt-2 text-xl font-black text-emerald-400">
              {formatTime(stats.averageTime)}
            </p>

            <p className="mt-1 text-xs text-slate-500">per question</p>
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
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-600">
              Subject Analysis
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Subject-wise Performance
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
                  {subject.total} solved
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
          EMPTY STATE
      ======================================== */}

      {attempts.length === 0 && (
        <section className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <BarChart3 size={28} />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            Your analytics will appear here
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            Start solving Practice or PYQ questions. Your attempts, accuracy,
            speed and subject-wise performance will automatically appear here.
          </p>
        </section>
      )}
    </div>
  );
};

export default Analytics;
