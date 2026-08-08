import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
  LockKeyhole,
  Unlock,
} from "lucide-react";

import questionService from "../../../../services/questionService";
import QuestionSolver from "../QuestionSolver";

const ChapterPractice = () => {
  const { subject, chapter } = useParams();
  const navigate = useNavigate();

  // ==========================================
  // ROUTE PARAMS
  // ==========================================

  const decodedSubject = decodeURIComponent(subject || "");
  const decodedChapter = decodeURIComponent(chapter || "");

  // ==========================================
  // STATE
  // ==========================================

  const [questions, setQuestions] = useState([]);
  const [access, setAccess] = useState(null);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const [error, setError] = useState("");

  const [practiceStarted, setPracticeStarted] = useState(false);

  // ==========================================
  // LOAD PRACTICE QUESTIONS
  // ==========================================

  const loadQuestions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await questionService.getPracticeQuestions({
        subject: decodedSubject,
        chapter: decodedChapter,
        limit: 20,
      });

      const data = response?.data;

      const questionList = Array.isArray(data) ? data : data?.questions || [];

      setQuestions(questionList);

      setAccess(data?.access || null);
    } catch (err) {
      console.error("Failed to load practice questions:", err);

      setQuestions([]);
      setAccess(null);

      setError(
        err?.response?.data?.message || "Unable to load practice questions.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    if (decodedSubject && decodedChapter) {
      loadQuestions();
    }
  }, [decodedSubject, decodedChapter]);

  // ==========================================
  // QUESTION COUNT
  // ==========================================

  const questionCount = questions.length;

  // ==========================================
  // ESTIMATED TIME
  // ==========================================

  const estimatedMinutes = useMemo(() => {
    return Math.max(Math.ceil(questionCount * 1.5), 1);
  }, [questionCount]);

  // ==========================================
  // FREE PROGRESS
  // ==========================================

  const freeProgress = useMemo(() => {
    if (!access?.freeLimit) {
      return 0;
    }

    return Math.min((access.freeUsed / access.freeLimit) * 100, 100);
  }, [access]);

  // ==========================================
  // START PRACTICE
  // ==========================================

  const startPractice = () => {
    if (!questions.length || !access?.canPractice) {
      return;
    }

    setStarting(true);

    setTimeout(() => {
      setPracticeStarted(true);
      setStarting(false);
    }, 250);
  };

  // ==========================================
  // BACK FROM SOLVER
  // ==========================================

  const handlePracticeBack = () => {
    setPracticeStarted(false);

    // Refresh access information after
    // returning from the solver.
    loadQuestions();
  };

  // ==========================================
  // QUESTION SOLVER
  // ==========================================

  if (practiceStarted) {
    return (
      <QuestionSolver
        questions={questions}
        startIndex={0}
        onBack={handlePracticeBack}
        onComplete={(result) => {
          console.log("Practice session completed:", result);
        }}
      />
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-full w-full">
      {/* =====================================
          TOP NAVIGATION
      ===================================== */}

      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/questions/practice")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition hover:border-emerald-300 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Subjects
        </button>

        <div className="hidden items-center gap-2 text-xs font-bold text-slate-400 sm:flex">
          <span>Practice</span>

          <span>/</span>

          <span>{decodedSubject}</span>

          <span>/</span>

          <span className="text-emerald-600">{decodedChapter}</span>
        </div>
      </div>

      {/* =====================================
          HERO
      ===================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
            <Sparkles size={15} />
            Chapter Practice
          </div>

          <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">
            {decodedChapter}
          </h1>

          <p className="mt-3 text-sm text-slate-300 md:text-base">
            {decodedSubject} • Focused NEET practice
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400">
            Solve carefully, understand your mistakes and improve your accuracy
            with targeted chapter-wise practice.
          </p>
        </div>

        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="absolute -bottom-32 right-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
      </section>

      {/* =====================================
          LOADING
      ===================================== */}

      {loading && (
        <div className="mt-8 flex min-h-[320px] items-center justify-center rounded-[2rem] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col items-center gap-4">
            <Loader2 size={34} className="animate-spin text-emerald-600" />

            <p className="text-sm font-semibold text-slate-500">
              Preparing your practice session...
            </p>
          </div>
        </div>
      )}

      {/* =====================================
          ERROR
      ===================================== */}

      {!loading && error && (
        <div className="mt-8 rounded-[2rem] border border-red-200 bg-red-50 p-8">
          <h3 className="font-black text-red-800">Unable to load practice</h3>

          <p className="mt-2 text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={loadQuestions}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* =====================================
          NO ACCESS / LIMIT EXHAUSTED
      ===================================== */}

      {!loading && !error && access?.requiresPurchase && (
        <section className="mt-8 overflow-hidden rounded-[2rem] border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 shadow-sm">
          <div className="p-7 md:p-9">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              {/* LEFT */}
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-amber-700">
                  <LockKeyhole size={14} />
                  Free Limit Completed
                </div>

                <h2 className="mt-5 text-2xl font-black text-slate-900 md:text-3xl">
                  Want to practice more?
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  You have completed your free practice questions for this
                  chapter. Unlock additional practice questions to continue your
                  preparation.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="rounded-xl border border-amber-200 bg-white px-4 py-3">
                    <p className="text-xs font-bold text-slate-400">
                      Free Used
                    </p>

                    <p className="mt-1 text-lg font-black text-slate-900">
                      {access.freeUsed} / {access.freeLimit}
                    </p>
                  </div>

                  <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                    <p className="text-xs font-bold text-blue-500">
                      Purchased Remaining
                    </p>

                    <p className="mt-1 text-lg font-black text-blue-700">
                      {access.purchasedRemaining}
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="shrink-0">
                <button
                  type="button"
                  disabled
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-7 py-4 text-sm font-black text-white opacity-90 shadow-lg lg:w-auto"
                >
                  <Unlock size={18} />
                  Unlock More Practice
                </button>

                <p className="mt-3 text-center text-xs font-semibold text-slate-400">
                  More practice packages coming next
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================
          EMPTY STATE
      ===================================== */}

      {!loading &&
        !error &&
        !access?.requiresPurchase &&
        questions.length === 0 && (
          <div className="mt-8 rounded-[2rem] border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen size={30} />
            </div>

            <h2 className="mt-5 text-xl font-black text-slate-800">
              Practice isn't available yet
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
              Practice questions for this chapter haven't been added yet. Once
              the admin publishes them, they will automatically appear here.
            </p>

            <button
              type="button"
              onClick={loadQuestions}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
            >
              <RefreshCw size={16} />
              Check Again
            </button>
          </div>
        )}

      {/* =====================================
          PRACTICE CONTENT
      ===================================== */}

      {!loading &&
        !error &&
        !access?.requiresPurchase &&
        questions.length > 0 && (
          <div className="mt-8">
            {/* =================================
                ACCESS CARD
            ================================= */}

            {access && (
              <section className="mb-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
                <div className="p-6 md:p-7">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    {/* LEFT */}
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                          <Target size={21} />
                        </div>

                        <div>
                          <p className="text-xs font-black uppercase tracking-[0.15em] text-emerald-600">
                            Practice Access
                          </p>

                          <h2 className="mt-1 text-xl font-black text-slate-900">
                            Your Practice Access
                          </h2>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-slate-500">
                        Track your free and purchased practice questions for
                        this chapter.
                      </p>
                    </div>

                    {/* FREE COUNTER */}
                    <div className="rounded-2xl bg-emerald-50 px-6 py-4 text-center">
                      <p className="text-3xl font-black text-emerald-700">
                        {access.freeRemaining}
                      </p>

                      <p className="mt-1 text-xs font-bold text-emerald-600">
                        Free Questions Remaining
                      </p>
                    </div>
                  </div>

                  {/* FREE PROGRESS */}
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        Free Practice Used
                      </span>

                      <span className="text-xs font-black text-slate-700">
                        {access.freeUsed} / {access.freeLimit}
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500"
                        style={{
                          width: `${freeProgress}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* PURCHASED ACCESS */}
                  {access.purchasedLimit > 0 && (
                    <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                            <Unlock size={17} />
                          </div>

                          <div>
                            <p className="text-sm font-black text-blue-800">
                              Purchased Practice
                            </p>

                            <p className="mt-1 text-xs text-blue-600">
                              Additional questions unlocked
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-black text-blue-700">
                          {access.purchasedRemaining} remaining
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* =================================
                STATISTICS
            ================================= */}

            <div className="grid gap-5 md:grid-cols-3">
              {/* Questions */}

              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <BookOpen size={23} />
                </div>

                <p className="mt-5 text-sm font-semibold text-slate-500">
                  Questions
                </p>

                <p className="mt-1 text-3xl font-black text-slate-900">
                  {questionCount}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Available in this session
                </p>
              </div>

              {/* Time */}

              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Clock3 size={23} />
                </div>

                <p className="mt-5 text-sm font-semibold text-slate-500">
                  Estimated Time
                </p>

                <p className="mt-1 text-3xl font-black text-slate-900">
                  {estimatedMinutes}

                  <span className="ml-1 text-base">min</span>
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  At an average solving pace
                </p>
              </div>

              {/* Goal */}

              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Target size={23} />
                </div>

                <p className="mt-5 text-sm font-semibold text-slate-500">
                  Practice Goal
                </p>

                <p className="mt-1 text-xl font-black text-slate-900">
                  Improve Accuracy
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Learn from every attempt
                </p>
              </div>
            </div>

            {/* =================================
                START CARD
            ================================= */}

            <section className="mt-6 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
              <div className="grid lg:grid-cols-[1fr_360px]">
                <div className="p-7 md:p-9">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Brain size={22} />
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-600">
                        Ready?
                      </p>

                      <h2 className="text-xl font-black text-slate-900">
                        Start your practice session
                      </h2>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-bold text-slate-700">
                          Instant feedback
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Understand whether your answer is correct.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-bold text-slate-700">
                          Explanation
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Review the explanation after each attempt.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-bold text-slate-700">
                          Progress tracking
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Your attempts contribute to your preparation
                          analytics.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-sm font-bold text-slate-700">
                          Bookmarks
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Save questions you want to revisit.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT PANEL */}

                <div className="flex flex-col justify-between bg-gradient-to-br from-emerald-600 to-blue-700 p-7 text-white md:p-9">
                  <div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                      <Trophy size={27} />
                    </div>

                    <h3 className="mt-6 text-2xl font-black">Your goal</h3>

                    <p className="mt-2 text-sm leading-6 text-white/75">
                      Focus on accuracy first. Speed will naturally improve with
                      consistent practice.
                    </p>

                    {/* ACCESS SUMMARY */}

                    {access && (
                      <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white/70">
                            Questions available
                          </span>

                          <span className="text-lg font-black">
                            {access.totalRemaining}
                          </span>
                        </div>

                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-white transition-all duration-500"
                            style={{
                              width: `${Math.min(
                                (access.totalRemaining /
                                  Math.max(
                                    access.freeLimit + access.purchasedLimit,
                                    1,
                                  )) *
                                  100,
                                100,
                              )}%`,
                            }}
                          />
                        </div>

                        <p className="mt-2 text-[11px] text-white/60">
                          Free: {access.freeRemaining} • Purchased:{" "}
                          {access.purchasedRemaining}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={startPractice}
                    disabled={
                      starting || !questions.length || !access?.canPractice
                    }
                    className="mt-8 flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-black text-emerald-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {starting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Starting...
                      </>
                    ) : (
                      <>
                        Start Practice
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
    </div>
  );
};

export default ChapterPractice;
