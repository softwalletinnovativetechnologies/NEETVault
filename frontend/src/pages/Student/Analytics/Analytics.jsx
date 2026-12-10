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
  AlertTriangle,
  Zap,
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
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("ALL");

  useEffect(() => {
    setSelectedSubject("ALL");
  }, [activeExamCode]);

  // ==========================================
  // LOAD ATTEMPTS & ANALYTICS
  // ==========================================

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [attemptsRes, analyticsRes] = await Promise.all([
        questionService.getMyAttempts(),
        questionService.getMyAnalytics(),
      ]);

      const attData =
        attemptsRes?.data?.attempts ||
        attemptsRes?.data?.results ||
        attemptsRes?.data ||
        [];

      setAttempts(Array.isArray(attData) ? attData : []);

      const anaData = analyticsRes?.data || analyticsRes;
      setAnalyticsData(anaData);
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
    if (analyticsData?.overall) {
      return {
        total: analyticsData.overall.totalAttempts || 0,
        correct: analyticsData.overall.correctAnswers || 0,
        incorrect: analyticsData.overall.wrongAnswers || 0,
        skipped: 0,
        accuracy: analyticsData.overall.accuracy || 0,
        totalTime: analyticsData.overall.totalTime || 0,
        averageTime: analyticsData.overall.totalAttempts > 0 ? Math.round((analyticsData.overall.totalTime || 0) / analyticsData.overall.totalAttempts) : 0,
      };
    }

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
  }, [attempts, analyticsData]);

  // ==========================================
  // SUBJECT ANALYTICS
  // ==========================================

  const subjectStats = useMemo(() => {
    if (analyticsData?.subjects && Array.isArray(analyticsData.subjects) && analyticsData.subjects.length > 0) {
      return analyticsData.subjects.map(s => ({
        subject: s.subject,
        total: s.totalAttempts,
        correct: s.correctAnswers,
        accuracy: s.accuracy,
      }));
    }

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
        subjects[subject] = { total: 0, correct: 0 };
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
  }, [attempts, subjectNames, analyticsData]);

  // ==========================================
  // TOPIC-WISE STRENGTH & WEAKNESS ANALYSIS
  // ==========================================

  const classifyTopic = (accuracy) => {
    if (accuracy >= 75) return "STRONG";
    if (accuracy >= 50) return "NEEDS_REVISION";
    return "WEAK";
  };

  const topicAnalysis = useMemo(() => {
    const rawTopics = analyticsData?.topics || {};
    const rawAll = rawTopics.all || (() => {
      const topicMap = {};
      attempts.forEach((a) => {
        const subj = a.subject || "General";
        const top = a.question?.topic || a.topic || a.chapter || "General Topic";
        const isCorr = a.isCorrect === true || a.correct === true;

        const key = `${subj}___${top}`;
        if (!topicMap[key]) {
          topicMap[key] = { subject: subj, topic: top, totalAttempts: 0, correctAnswers: 0, wrongAnswers: 0, score: 0, totalTime: 0 };
        }
        topicMap[key].totalAttempts++;
        if (isCorr) topicMap[key].correctAnswers++; else topicMap[key].wrongAnswers++;
        topicMap[key].score += Number(a.marksObtained || 0);
        topicMap[key].totalTime += Number(a.timeTaken || 0);
      });

      return Object.values(topicMap);
    })();

    const all = rawAll.map((item) => {
      const accuracy = item.accuracy !== undefined ? item.accuracy : (item.totalAttempts > 0 ? Math.round((item.correctAnswers / item.totalAttempts) * 100) : 0);
      const status = classifyTopic(accuracy);

      return {
        ...item,
        accuracy,
        status,
      };
    });

    const recommendations = rawTopics.recommendations || all.filter(t => t.status === "NEEDS_REVISION" || t.status === "WEAK").map(t => ({
      priority: t.status === "WEAK" ? "High" : "Medium",
      topic: t.topic,
      accuracy: t.accuracy,
      subject: t.subject,
      attempts: t.totalAttempts,
      explanation: `Topic accuracy is ${t.accuracy}%. Recommended for focused revision and practice questions.`
    }));

    // Do not fabricate historical trend data when insufficient historical data exists
    const improving = Array.isArray(rawTopics.improving) ? rawTopics.improving : [];
    const declining = Array.isArray(rawTopics.declining) ? rawTopics.declining : [];

    return {
      all,
      strong: all.filter(t => t.status === "STRONG"),
      moderate: all.filter(t => t.status === "MODERATE"),
      revision: all.filter(t => t.status === "NEEDS_REVISION"),
      weak: all.filter(t => t.status === "WEAK"),
      recommendations: Array.isArray(recommendations) ? recommendations : [],
      improving,
      declining,
    };
  }, [attempts, analyticsData]);

  const filteredTopicAnalysis = useMemo(() => {
    const all = topicAnalysis.all.filter(
      (t) => selectedSubject === "ALL" || t.subject === selectedSubject
    );
    const recommendations = (topicAnalysis.recommendations || []).filter(
      (t) => selectedSubject === "ALL" || t.subject === selectedSubject
    );
    const improving = (topicAnalysis.improving || []).filter(
      (t) => selectedSubject === "ALL" || t.subject === selectedSubject
    );
    const declining = (topicAnalysis.declining || []).filter(
      (t) => selectedSubject === "ALL" || t.subject === selectedSubject
    );
    return {
      all,
      strong: all.filter((t) => t.status === "STRONG"),
      moderate: all.filter((t) => t.status === "MODERATE"),
      revision: all.filter((t) => t.status === "NEEDS_REVISION"),
      weak: all.filter((t) => t.status === "WEAK"),
      recommendations,
      improving,
      declining,
    };
  }, [topicAnalysis, selectedSubject]);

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
          TOPIC-WISE STRENGTH & WEAKNESS ANALYSIS
      ======================================== */}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <Zap size={22} />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-purple-600">
                Topic Analysis
              </p>

              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Topic-wise Performance & Classifications
              </h2>
            </div>
          </div>

          {/* Subject Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject("ALL")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedSubject === "ALL"
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Subjects
            </button>
            {subjectNames.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  selectedSubject === subj
                    ? "bg-purple-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>

        {/* Topic-wise Accuracy Chart & Correct vs Incorrect Visualization */}
        <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-black text-slate-900">Topic-wise Accuracy & Attempt Distribution</h3>
              <p className="text-xs text-slate-500">Visualizing correct versus incorrect attempts across attempted topics</p>
            </div>
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
              {filteredTopicAnalysis.all.length} Topics Shown
            </span>
          </div>

          {filteredTopicAnalysis.all.length > 0 ? (
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
              {filteredTopicAnalysis.all.map((t, idx) => {
                const incorrectCount = t.wrongAnswers ?? Math.max(0, t.totalAttempts - t.correctAnswers);
                return (
                  <div key={idx} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{t.topic}</span>
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            t.status === "STRONG" ? "bg-emerald-100 text-emerald-800" :
                            t.status === "MODERATE" ? "bg-blue-100 text-blue-800" :
                            t.status === "NEEDS_REVISION" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
                          }`}>
                            {t.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{t.subject} • {t.totalAttempts} total attempts</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-black text-slate-900">{t.accuracy}% Accuracy</span>
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg flex items-center gap-1">
                            <CheckCircle2 size={12} /> {t.correctAnswers}
                          </span>
                          <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded-lg flex items-center gap-1">
                            <XCircle size={12} /> {incorrectCount}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Correct vs Incorrect Visualization Bar */}
                    <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="bg-emerald-500 transition-all duration-500"
                        style={{ width: `${t.totalAttempts > 0 ? (t.correctAnswers / t.totalAttempts) * 100 : 0}%` }}
                        title={`${t.correctAnswers} Correct`}
                      />
                      <div
                        className="bg-red-500 transition-all duration-500"
                        style={{ width: `${t.totalAttempts > 0 ? (incorrectCount / t.totalAttempts) * 100 : 0}%` }}
                        title={`${incorrectCount} Incorrect`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-600">
                No topics found matching the selected subject filter{selectedSubject !== "ALL" ? ` (${selectedSubject})` : ""}.
              </p>
              <button
                type="button"
                onClick={() => setSelectedSubject("ALL")}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700 underline"
              >
                Reset subject filter
              </button>
            </div>
          )}
        </div>

        {/* Four Classifications Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {/* Strong Topics */}
          <div className="rounded-3xl border border-emerald-100 bg-emerald-50/50 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Award size={20} />
                  <h3 className="font-black text-emerald-900">STRONG</h3>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  {filteredTopicAnalysis.strong.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-600">Accuracy ≥ 75%</p>

              <div className="mt-5 space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {filteredTopicAnalysis.strong.length > 0 ? (
                  filteredTopicAnalysis.strong.map((t, idx) => (
                    <div key={idx} className="rounded-2xl bg-white p-3.5 shadow-sm border border-emerald-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">{t.topic}</span>
                        <span className="text-xs font-black text-emerald-600">{t.accuracy}%</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">{t.subject} • {t.correctAnswers}/{t.totalAttempts}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic py-4 text-center">No strong topics.</p>
                )}
              </div>
            </div>
          </div>

          {/* Moderate Topics */}
          <div className="rounded-3xl border border-blue-100 bg-blue-50/50 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-700">
                  <TrendingUp size={20} />
                  <h3 className="font-black text-blue-900">MODERATE</h3>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                  {filteredTopicAnalysis.moderate.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-blue-600">Balanced Progress</p>

              <div className="mt-5 space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {filteredTopicAnalysis.moderate.length > 0 ? (
                  filteredTopicAnalysis.moderate.map((t, idx) => (
                    <div key={idx} className="rounded-2xl bg-white p-3.5 shadow-sm border border-blue-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">{t.topic}</span>
                        <span className="text-xs font-black text-blue-600">{t.accuracy}%</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">{t.subject} • {t.correctAnswers}/{t.totalAttempts}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic py-4 text-center">No moderate topics.</p>
                )}
              </div>
            </div>
          </div>

          {/* Needs Revision Topics */}
          <div className="rounded-3xl border border-amber-100 bg-amber-50/50 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-700">
                  <RefreshCw size={20} />
                  <h3 className="font-black text-amber-900">NEEDS REVISION</h3>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  {filteredTopicAnalysis.revision.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-amber-600">Accuracy 50% - 74%</p>

              <div className="mt-5 space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {filteredTopicAnalysis.revision.length > 0 ? (
                  filteredTopicAnalysis.revision.map((t, idx) => (
                    <div key={idx} className="rounded-2xl bg-white p-3.5 shadow-sm border border-amber-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">{t.topic}</span>
                        <span className="text-xs font-black text-amber-600">{t.accuracy}%</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">{t.subject} • {t.correctAnswers}/{t.totalAttempts}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic py-4 text-center">No topics needing revision.</p>
                )}
              </div>
            </div>
          </div>

          {/* Weak Topics */}
          <div className="rounded-3xl border border-red-100 bg-red-50/50 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-700">
                  <AlertTriangle size={20} />
                  <h3 className="font-black text-red-900">WEAK</h3>
                </div>
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                  {filteredTopicAnalysis.weak.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-red-600">Accuracy &lt; 50%</p>

              <div className="mt-5 space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {filteredTopicAnalysis.weak.length > 0 ? (
                  filteredTopicAnalysis.weak.map((t, idx) => (
                    <div key={idx} className="rounded-2xl bg-white p-3.5 shadow-sm border border-red-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 truncate max-w-[130px]">{t.topic}</span>
                        <span className="text-xs font-black text-red-600">{t.accuracy}%</span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">{t.subject} • {t.correctAnswers}/{t.totalAttempts}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic py-4 text-center">No weak topics recorded.</p>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* Topic Performance Trends & Revision Plan */}
        <div className="mt-10 space-y-8">
          <div>
            <h3 className="text-lg font-black text-slate-900 mb-1">Topic Performance Trends & Revision Plan</h3>
            <p className="text-xs text-slate-500">Targeted revision recommendations and performance trajectories across your attempted topics</p>
          </div>

          {/* Revision Recommendations */}
          <div className="rounded-3xl border border-slate-200 bg-slate-50/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <RefreshCw size={18} className="text-amber-600" />
                <h4 className="text-base font-black text-slate-900">Revision Recommendations</h4>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                {filteredTopicAnalysis.recommendations.length} Topics
              </span>
            </div>

            {filteredTopicAnalysis.recommendations.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredTopicAnalysis.recommendations.map((rec, idx) => (
                  <div key={idx} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{rec.topic}</span>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          rec.priority === "High" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {rec.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{rec.subject} • {rec.attempts} attempts • {rec.accuracy}% accuracy</p>
                      <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">{rec.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center">
                <p className="text-xs font-semibold text-slate-500">No revision recommendations needed at this time. Great job!</p>
              </div>
            )}
          </div>
        {/* All Topics Table */}
        <div className="mt-10">
          {/* Improvement Trends & Declining Performance */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Improvement Trends */}
            <div className="rounded-3xl border border-emerald-100 bg-emerald-50/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-600" />
                  <h4 className="text-base font-black text-slate-900">Improvement Trends</h4>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  {filteredTopicAnalysis.improving.length}
                </span>
              </div>

              {filteredTopicAnalysis.improving.length > 0 ? (
                <div className="space-y-3">
                  {filteredTopicAnalysis.improving.map((item, idx) => (
                    <div key={idx} className="rounded-2xl bg-white p-3.5 shadow-sm border border-emerald-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900">{item.topic}</span>
                        <p className="text-[10px] text-slate-500">{item.subject}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="text-slate-400">{item.earlierAccuracy}%</span>
                          <span className="text-slate-300">→</span>
                          <span className="text-emerald-600">{item.recentAccuracy}%</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-emerald-600">Improving (+{(item.recentAccuracy - item.earlierAccuracy)}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-6 text-center">
                  <p className="text-xs font-semibold text-slate-500">Solve more questions to track improvement trends.</p>
                </div>
              )}
            </div>

            {/* Declining Performance */}
            <div className="rounded-3xl border border-red-100 bg-red-50/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={18} className="text-red-600" />
                  <h4 className="text-base font-black text-slate-900">Declining Performance</h4>
                </div>
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                  {filteredTopicAnalysis.declining.length}
                </span>
              </div>

              {filteredTopicAnalysis.declining.length > 0 ? (
                <div className="space-y-3">
                  {filteredTopicAnalysis.declining.map((item, idx) => (
                    <div key={idx} className="rounded-2xl bg-white p-3.5 shadow-sm border border-red-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900">{item.topic}</span>
                        <p className="text-[10px] text-slate-500">{item.subject}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="text-slate-400">{item.earlierAccuracy}%</span>
                          <span className="text-slate-300">→</span>
                          <span className="text-red-600">{item.recentAccuracy}%</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-red-600">Needs attention</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-red-200 bg-white p-6 text-center">
                  <p className="text-xs font-semibold text-slate-500">No declining performance trends detected.</p>
                </div>
              )}
            </div>
          </div>
        </div>
          <h3 className="text-lg font-black text-slate-900 mb-4">All Attempted Topics Performance</h3>
          {filteredTopicAnalysis?.all && filteredTopicAnalysis.all.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase font-bold text-slate-700">
                  <tr>
                    <th className="p-4">Topic</th>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Attempted</th>
                    <th className="p-4">Correct</th>
                    <th className="p-4">Incorrect</th>
                    <th className="p-4">Accuracy</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTopicAnalysis.all.map((t, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-slate-900">{t.topic}</td>
                      <td className="p-4 text-slate-600">{t.subject}</td>
                      <td className="p-4 font-semibold text-slate-900">{t.totalAttempts}</td>
                      <td className="p-4 font-semibold text-emerald-600">{t.correctAnswers}</td>
                      <td className="p-4 font-semibold text-red-600">{t.wrongAnswers}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="font-black text-slate-900">{t.accuracy}%</span>
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full ${
                                t.accuracy >= 75 ? "bg-emerald-500" : t.accuracy >= 50 ? "bg-amber-500" : "bg-red-500"
                              }`}
                              style={{ width: `${t.accuracy}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          t.status === "STRONG" ? "bg-emerald-100 text-emerald-800" :
                          t.status === "MODERATE" ? "bg-blue-100 text-blue-800" :
                          t.status === "NEEDS_REVISION" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
                        }`}>
                          {t.status === "STRONG" ? "Strong" : t.status === "MODERATE" ? "Moderate" : t.status === "NEEDS_REVISION" ? "Needs Revision" : "Weak"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
              <p className="text-sm font-semibold text-slate-500">
                Topic-wise performance breakdown will appear after you solve questions matching the selected subject.
              </p>
            </div>
          )}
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
