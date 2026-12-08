import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../../config/examConfig";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  Clock3,
  Crown,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
  Unlock,
  X,
  Zap,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import questionService from "../../../../services/questionService";
import QuestionSolver from "../QuestionSolver";

// ======================================================
// CONFIG
// ======================================================

const FREE_QUESTIONS = 25;

const DEFAULT_PACK_QUESTIONS = 50;

const DEFAULT_PACK_PRICE = 49;

// ======================================================
// SUBJECT CONFIG
// ======================================================


// ======================================================
// RAZORPAY SCRIPT LOADER
// ======================================================

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true));
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.async = true;

    script.onload = () => resolve(true);

    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

// ======================================================
// SUBJECT PRACTICE
// ======================================================

const SubjectPractice = () => {
  const { subject } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const activeExamCode = user?.activeExam?.code || "NEET_UG";
  const config = EXAM_CONFIG[activeExamCode] || EXAM_CONFIG.NEET_UG;

  const decodedSubject = decodeURIComponent(subject || "").trim();

  // Normalize subject to match backend expectations (e.g., "BIOLOGY" -> "Biology")
  const normalizedSubject =
    decodedSubject.charAt(0).toUpperCase() +
    decodedSubject.slice(1).toLowerCase();

  const subjectConfig = config.subjects.find(s => s.name.toLowerCase() === normalizedSubject.toLowerCase()) || config.subjects[0];

  // ======================================================
  // STATE
  // ======================================================

  const [questions, setQuestions] = useState([]);

  const [attempts, setAttempts] = useState([]);

  const [access, setAccess] = useState(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [practiceStarted, setPracticeStarted] = useState(false);

  const [practiceMode, setPracticeMode] = useState("UNSOLVED");

  const [showUnlockModal, setShowUnlockModal] = useState(false);

  const [paymentLoading, setPaymentLoading] = useState(false);

  const [paymentError, setPaymentError] = useState("");

  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // ======================================================
  // LOAD PRACTICE
  // ======================================================

  const loadPractice = async (silent = false) => {
    try {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      // ==================================================
      // GET SUBJECT PRACTICE QUESTIONS
      // ==================================================

      const questionResponse = await questionService.getPracticeQuestions({
        subject: normalizedSubject,

        // Request maximum available.
        // Backend should return questions allowed by access.
        limit: 600,
      });

      const questionData = questionResponse?.data;

      const questionList = Array.isArray(questionData)
        ? questionData
        : Array.isArray(questionData?.questions)
          ? questionData.questions
          : [];

      setQuestions(questionList);

      setAccess(questionData?.access || null);

      // ==================================================
      // GET STUDENT ATTEMPTS
      // ==================================================

      try {
        const attemptsResponse = await questionService.getMyAttempts();

        const attemptsData = attemptsResponse?.data;

        const attemptList = Array.isArray(attemptsData)
          ? attemptsData
          : Array.isArray(attemptsData?.attempts)
            ? attemptsData.attempts
            : [];

        setAttempts(attemptList);
      } catch (attemptError) {
        console.warn("Unable to load student attempts:", attemptError);

        setAttempts([]);
      }
    } catch (err) {
      console.error("Failed to load subject practice:", err);

      setQuestions([]);

      setError(
        err?.response?.data?.message || "Unable to load practice questions.",
      );
    } finally {
      setLoading(false);

      setRefreshing(false);
    }
  };

  // ======================================================
  // INITIAL LOAD
  // ======================================================

  useEffect(() => {
    if (decodedSubject) {
      loadPractice();
    }
  }, [decodedSubject]);

  // ======================================================
  // SUBJECT ATTEMPTS
  // ======================================================

  const subjectAttempts = useMemo(() => {
    return attempts.filter((attempt) => {
      const attemptSubject = attempt?.subject || attempt?.question?.subject;

      return attemptSubject === normalizedSubject;
    });
  }, [attempts, normalizedSubject]);

  // ======================================================
  // SOLVED QUESTION IDS
  // ======================================================

  const solvedQuestionIds = useMemo(() => {
    return new Set(
      subjectAttempts
        .map((attempt) => {
          return String(
            attempt?.question?._id ||
              attempt?.question ||
              attempt?.questionId ||
              "",
          );
        })
        .filter(Boolean),
    );
  }, [subjectAttempts]);

  // ======================================================
  // SOLVED QUESTIONS
  // ======================================================

  const solvedQuestions = useMemo(() => {
    return questions.filter((question) =>
      solvedQuestionIds.has(String(question._id)),
    );
  }, [questions, solvedQuestionIds]);

  // ======================================================
  // UNSOLVED QUESTIONS
  // ======================================================

  const unsolvedQuestions = useMemo(() => {
    return questions.filter(
      (question) => !solvedQuestionIds.has(String(question._id)),
    );
  }, [questions, solvedQuestionIds]);

  // ======================================================
  // ACCESS
  // ======================================================

  const freeLimit = Number(access?.freeQuestionLimit) || FREE_QUESTIONS;

  const unlockedQuestions = Number(access?.unlockedQuestions) || freeLimit;

  const questionsAttempted =
    Number(access?.questionsAttempted) || subjectAttempts.length;

  const totalAmountPaid = Number(access?.totalAmountPaid) || 0;

  const currentPack = Number(access?.currentPack) || 0;

  const nextPackNumber = currentPack + 1;

  // ======================================================
  // COUNTS
  // ======================================================

  const availableNow = questions.length;

  const solvedCount = solvedQuestions.length;

  const remainingCount = Math.max(availableNow - solvedCount, 0);

  const freeRemaining = Math.max(freeLimit - solvedCount, 0);

  const freeFinished = solvedCount >= freeLimit;

  // ======================================================
  // CURRENT ACCESS COMPLETE
  // ======================================================

  const currentAccessCompleted = solvedCount >= unlockedQuestions;

  // ======================================================
  // THERE ARE MORE QUESTIONS
  // ======================================================

  const hasMoreQuestions = availableNow > unlockedQuestions;

  // ======================================================
  // LOCK STATUS
  // ======================================================

  const hasLockedQuestions = currentAccessCompleted && hasMoreQuestions;

  // ======================================================
  // ALL LOADED QUESTIONS SOLVED
  // ======================================================

  const allCurrentQuestionsSolved =
    availableNow > 0 && solvedCount >= availableNow;

  // ======================================================
  // PROGRESS
  // ======================================================

  const progressBase = Math.max(unlockedQuestions, availableNow, 1);

  const progressPercentage = Math.min(
    Math.round((solvedCount / progressBase) * 100),
    100,
  );

  // ======================================================
  // ESTIMATED TIME
  // ======================================================

  const estimatedMinutes = useMemo(() => {
    return Math.max(Math.ceil(Math.max(availableNow, 1) * 1.5), 1);
  }, [availableNow]);

  // ======================================================
  // SOLVER QUESTIONS
  // ======================================================

  const solverQuestions = useMemo(() => {
    if (practiceMode === "SOLVED") {
      return solvedQuestions;
    }

    if (practiceMode === "UNSOLVED") {
      return unsolvedQuestions;
    }

    return questions;
  }, [practiceMode, questions, solvedQuestions, unsolvedQuestions]);

  // ======================================================
  // START PRACTICE
  // ======================================================

  const startPractice = (mode = "UNSOLVED") => {
    let selectedQuestions = [];

    if (mode === "SOLVED") {
      selectedQuestions = solvedQuestions;
    } else if (mode === "ALL") {
      selectedQuestions = questions;
    } else {
      selectedQuestions = unsolvedQuestions;
    }

    if (!selectedQuestions.length) {
      return;
    }

    setPracticeMode(mode);

    setPracticeStarted(true);
  };

  // ======================================================
  // COMPLETE PRACTICE
  // ======================================================

  const handlePracticeComplete = async () => {
    setPracticeStarted(false);

    await loadPractice(true);
  };

  // ======================================================
  // OPEN UNLOCK MODAL
  // ======================================================

  const openUnlockModal = () => {
    setPaymentError("");

    setPaymentSuccess(false);

    setShowUnlockModal(true);
  };

  // ======================================================
  // CREATE PAYMENT + RAZORPAY
  // ======================================================

  const handleUnlockPack = async () => {
    try {
      setPaymentLoading(true);

      setPaymentError("");

      setPaymentSuccess(false);

      // ==================================================
      // LOAD RAZORPAY
      // ==================================================

      const razorpayLoaded = await loadRazorpayScript();

      if (!razorpayLoaded) {
        throw new Error(
          "Razorpay checkout could not be loaded. Please check your internet connection and try again.",
        );
      }

      // ==================================================
      // CREATE BACKEND ORDER
      // ==================================================

      const orderResponse = await questionService.createPracticePaymentOrder({
        subject: normalizedSubject,

        packNumber: nextPackNumber,
      });

      const orderData = orderResponse?.data || orderResponse;

      const order = orderData?.data || orderData;

      if (!order?.orderId) {
        throw new Error("Payment order was not created.");
      }

      if (!order?.razorpayKey) {
        throw new Error("Razorpay key was not received from server.");
      }

      // ==================================================
      // RAZORPAY OPTIONS
      // ==================================================

      const options = {
        key: order.razorpayKey,

        amount: order.amountInPaise,

        currency: order.currency || "INR",

        name: "NEETVault",

        description: `${decodedSubject} Practice Pack ${nextPackNumber}`,

        order_id: order.orderId,

        handler: async function (paymentResponse) {
          try {
            setPaymentLoading(true);

            // ==========================================
            // VERIFY PAYMENT ON SERVER
            // ==========================================

            const verifyResponse = await questionService.verifyPracticePayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,

              razorpay_payment_id: paymentResponse.razorpay_payment_id,

              razorpay_signature: paymentResponse.razorpay_signature,
            });

            const verifyData = verifyResponse?.data || verifyResponse;

            const verification = verifyData?.data || verifyData;

            if (
              !verification?.success &&
              !verifyData?.success &&
              !verifyResponse?.success
            ) {
              throw new Error("Payment verification failed.");
            }

            // ==========================================
            // SUCCESS
            // ==========================================

            setPaymentSuccess(true);

            setPaymentError("");

            // ==========================================
            // CLOSE MODAL
            // ==========================================

            setShowUnlockModal(false);

            // ==========================================
            // REFRESH ACCESS
            // ==========================================

            await loadPractice(true);
          } catch (verifyError) {
            console.error("Payment verification error:", verifyError);

            setPaymentError(
              verifyError?.response?.data?.message ||
                verifyError?.message ||
                "Payment verification failed. Please contact support if money was deducted.",
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },

        theme: {
          color: "#059669",
        },
      };

      // ==================================================
      // OPTIONAL PREFILL
      // ==================================================

      if (order?.student) {
        options.prefill = {
          name: order.student?.fullName || "",

          email: order.student?.email || "",

          contact: order.student?.mobile || order.student?.phone || "",
        };
      }

      // ==================================================
      // OPEN RAZORPAY
      // ==================================================

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (paymentFailure) {
        console.error("Razorpay payment failed:", paymentFailure);

        setPaymentLoading(false);

        setPaymentError(
          paymentFailure?.error?.description ||
            "Payment failed. Please try again.",
        );
      });

      razorpay.open();
    } catch (error) {
      console.error("Practice payment error:", error);

      setPaymentLoading(false);

      setPaymentError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to start payment. Please try again.",
      );
    }
  };

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
            <RefreshCw size={32} className="animate-spin" />
          </div>

          <h2 className="mt-6 text-xl font-black text-slate-900">
            Preparing your practice arena
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Loading {decodedSubject} questions...
          </p>
        </div>
      </div>
    );
  }

  // ======================================================
  // SOLVER
  // ======================================================

  if (practiceStarted) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setPracticeStarted(false)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition hover:border-emerald-300 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Practice
        </button>

        <QuestionSolver
          questions={solverQuestions}
          startIndex={0}
          onBack={() => setPracticeStarted(false)}
          onComplete={handlePracticeComplete}
        />
      </div>
    );
  }

  // ======================================================
  // MAIN PAGE
  // ======================================================

  return (
    <div className="space-y-6">
      {/* ==================================================
          BACK
      ================================================== */}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("/questions/practice")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition hover:border-emerald-300 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Subjects
        </button>

        <span className="text-xs font-bold text-slate-400">
          Practice / {normalizedSubject}
        </span>
      </div>

      {/* ==================================================
          ERROR
      ================================================== */}

      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <X className="mt-0.5 text-red-500" />

            <div>
              <p className="font-black text-red-700">Unable to load practice</p>

              <p className="mt-1 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => loadPractice()}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-black text-white"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================
          PAYMENT SUCCESS
      ================================================== */}

      {paymentSuccess && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <p className="font-black text-emerald-800">Payment successful!</p>

            <p className="text-sm text-emerald-700">
              Your next practice pack has been unlocked.
            </p>
          </div>
        </div>
      )}

      {/* ==================================================
          EMPTY STATE
      ================================================== */}

      {questions.length === 0 && !loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Brain size={32} />
          </div>
          <h3 className="mt-4 text-lg font-black text-slate-900">No verified questions available</h3>
          <p className="mt-2 text-sm text-slate-500">
            We are currently updating our question bank with authentic NEET PYQs. Please check back soon.
          </p>
        </div>
      )}

      {/* ==================================================
          HERO
      ================================================== */}

      {questions.length > 0 && (
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-emerald-300">
                <Brain size={15} />
                {config.name} Practice Arena
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">
                {decodedSubject}
              </h1>

              <p className="mt-3 text-sm font-semibold text-emerald-300 md:text-base">
                {subjectConfig.subtitle}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                {subjectConfig.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <InfoPill text="All Chapters" />
                <InfoPill text="Mixed Practice" />
                <InfoPill text="Progress Tracking" />
                <InfoPill text={`${FREE_QUESTIONS} Free Questions`} />
              </div>
            </div>

            {/* PROGRESS */}

            <div className="flex items-center gap-5 rounded-3xl border border-white/10 bg-white/[0.06] p-5">
              <div
                className="relative flex h-24 w-24 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#10b981 ${
                    progressPercentage * 3.6
                  }deg, rgba(255,255,255,0.08) 0deg)`,
                }}
              >
                <div className="flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full bg-slate-950">
                  <span className="text-xl font-black">
                    {progressPercentage}%
                  </span>

                  <span className="text-[10px] text-slate-500">complete</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Your Progress
                </p>

                <p className="mt-1 text-2xl font-black">
                  {solvedCount}
                  <span className="text-base font-semibold text-slate-500">
                    {" "}
                    / {unlockedQuestions}
                  </span>
                </p>

                <p className="text-xs text-slate-400">questions unlocked</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      </section>
    )}

      {/* ==================================================
          STATS
      ================================================== */}

      {questions.length > 0 && (
        <div className="space-y-4">
          <section className="grid gap-4 md:grid-cols-4">
            <StatCard
              icon={<BookOpen size={21} />}
              label="Available"
              value={availableNow}
              subtext="Questions loaded"
              iconClass="bg-emerald-50 text-emerald-600"
            />

            <StatCard
              icon={<Unlock size={21} />}
              label="Unlocked"
              value={unlockedQuestions}
              subtext="Questions accessible"
              iconClass="bg-blue-50 text-blue-600"
            />

            <StatCard
              icon={<CheckCircle2 size={21} />}
              label="Solved"
              value={solvedCount}
              subtext="Questions completed"
              iconClass="bg-purple-50 text-purple-600"
            />

            <StatCard
              icon={<Clock3 size={21} />}
              label="Estimated Time"
              value={`${estimatedMinutes}m`}
              subtext="Average solving pace"
              iconClass="bg-amber-50 text-amber-600"
            />
          </section>

          <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
            <div className="p-6 md:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Unlock size={21} />
              </div>

              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Your Question Access
                </h2>

                <p className="mt-1 text-xs font-medium text-slate-400">
                  Subject-wise access — all chapters included.
                </p>
              </div>
            </div>

            {totalAmountPaid > 0 && (
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-black text-emerald-700">
                ₹{totalAmountPaid} paid
              </span>
            )}
          </div>

          {/* ACCESS BAR */}

          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-600">
                Current access
              </span>

              <span className="text-sm font-black text-slate-900">
                {Math.min(solvedCount, unlockedQuestions)} / {unlockedQuestions}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{
                  width: `${Math.min(
                    (solvedCount / Math.max(unlockedQuestions, 1)) * 100,
                    100,
                  )}%`,
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-400">
              <span>
                {!freeFinished
                  ? `${freeRemaining} free questions remaining`
                  : `Free ${freeLimit} questions completed`}
              </span>

              <span>{unlockedQuestions} questions unlocked</span>
            </div>
          </div>
        </div>

        {/* ==================================================
            PREMIUM UNLOCK
        ================================================== */}

        {freeFinished && (hasLockedQuestions || !allCurrentQuestionsSolved) && (
          <div className="bg-gradient-to-r from-emerald-50 via-white to-blue-50 p-6 md:p-7">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
                  <Crown size={26} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900">
                      Unlock more {normalizedSubject} questions
                    </h3>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-amber-700">
                      Premium
                    </span>
                  </div>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                    You've completed your free questions. Unlock the next{" "}
                    <strong className="text-slate-700">
                      {DEFAULT_PACK_QUESTIONS}
                    </strong>{" "}
                    questions starting from{" "}
                    <strong className="text-emerald-700">
                      ₹{DEFAULT_PACK_PRICE}
                    </strong>
                    .
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Benefit text="50 more questions" />
                    <Benefit text="All chapters included" />
                    <Benefit text="Instant unlock" />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={openUnlockModal}
                disabled={paymentLoading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-7 py-4 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Crown size={18} />
                Unlock from ₹{DEFAULT_PACK_PRICE}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ==================================================
            COMPLETED
        ================================================== */}

        {allCurrentQuestionsSolved &&
          !hasLockedQuestions &&
          availableNow > 0 && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 md:p-7">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <Trophy size={26} />
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    Current questions completed 🎉
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    You've solved all currently loaded questions.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
        </div>
      )}

      {/* ==================================================
          MAIN PRACTICE CTA
      ================================================== */}

      <section className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-700 p-7 text-white shadow-xl md:p-9">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-emerald-50">
              <Sparkles size={15} />
              Ready?
            </div>

            <h2 className="mt-5 text-2xl font-black md:text-3xl">
              {solvedCount === 0
                ? `Start ${normalizedSubject} Practice`
                : remainingCount > 0
                  ? "Continue Your Practice"
                  : "Review Your Questions"}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
              Practice questions from all chapters. Each question displays its
              chapter so you always know which topic you're solving.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              {unsolvedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => startPractice("UNSOLVED")}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-black text-emerald-700 shadow-lg transition hover:-translate-y-0.5"
                >
                  <Play size={17} fill="currentColor" />

                  {solvedCount === 0 ? "Start Practice" : "Continue Practice"}

                  <ArrowRight size={17} />
                </button>
              )}

              {questions.length > 0 && (
                <button
                  type="button"
                  onClick={() => startPractice("ALL")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-black text-white transition hover:bg-white/15"
                >
                  <BookOpen size={17} />
                  Solve All Questions
                </button>
              )}

              {solvedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => startPractice("SOLVED")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-black text-white transition hover:bg-white/15"
                >
                  <CheckCircle2 size={17} />
                  Review Solved
                </button>
              )}
            </div>
          </div>

          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
        </div>

        {/* ==================================================
            SUMMARY
        ================================================== */}

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Target size={21} />
            </div>

            <div>
              <h3 className="font-black text-slate-900">Practice Summary</h3>

              <p className="text-xs text-slate-400">
                {normalizedSubject} progress
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <SummaryRow label="Questions loaded" value={availableNow} />

            <SummaryRow label="Questions unlocked" value={unlockedQuestions} />

            <SummaryRow label="Questions solved" value={solvedCount} />

            <SummaryRow label="Questions remaining" value={remainingCount} />

            <SummaryRow label="Free allowance" value={freeLimit} />

            <SummaryRow label="Current pack" value={currentPack} />

            <SummaryRow
              label="Questions attempted"
              value={questionsAttempted}
            />
          </div>

          <button
            type="button"
            onClick={() => loadPractice(true)}
            disabled={refreshing}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh Progress
          </button>
        </div>
      </section>

      {/* ==================================================
          CHAPTER INFORMATION
      ================================================== */}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <BookOpen size={22} />
          </div>

          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-600">
              Important
            </p>

            <h2 className="mt-1 text-xl font-black text-slate-900">
              Practice all chapters together
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You don't need to purchase or open chapters separately. Your{" "}
              {normalizedSubject} practice session contains questions from
              different chapters. Every question should display its chapter
              inside the solver.
            </p>
          </div>
        </div>
      </section>

      {/* ==================================================
          UNLOCK MODAL
      ================================================== */}

      {showUnlockModal && (
        <UnlockModal
          subject={normalizedSubject}
          packNumber={nextPackNumber}
          price={DEFAULT_PACK_PRICE}
          questions={DEFAULT_PACK_QUESTIONS}
          loading={paymentLoading}
          error={paymentError}
          onClose={() => {
            if (!paymentLoading) {
              setShowUnlockModal(false);

              setPaymentError("");
            }
          }}
          onUnlock={handleUnlockPack}
        />
      )}
    </div>
  );
};

// ======================================================
// STAT CARD
// ======================================================

const StatCard = ({ icon, label, value, subtext, iconClass }) => {
  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-3xl font-black text-slate-900">{value}</p>

      <p className="mt-1 text-xs text-slate-400">{subtext}</p>
    </div>
  );
};

// ======================================================
// INFO PILL
// ======================================================

const InfoPill = ({ text }) => {
  return (
    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white/80">
      {text}
    </span>
  );
};

// ======================================================
// BENEFIT
// ======================================================

const Benefit = ({ text }) => {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 shadow-sm">
      <Check size={13} className="text-emerald-600" />
      {text}
    </span>
  );
};

// ======================================================
// SUMMARY ROW
// ======================================================

const SummaryRow = ({ label, value }) => {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
      <span className="text-xs font-semibold text-slate-500">{label}</span>

      <span className="text-sm font-black text-slate-900">{value}</span>
    </div>
  );
};

// ======================================================
// UNLOCK MODAL
// ======================================================

const UnlockModal = ({
  subject,
  packNumber,
  price,
  questions,
  loading,
  error,
  onClose,
  onUnlock,
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="relative bg-gradient-to-br from-slate-950 to-emerald-900 p-7 text-white">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <X size={18} />
          </button>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
            <Crown size={28} />
          </div>

          <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
            Premium Unlock
          </p>

          <h2 className="mt-2 text-2xl font-black">
            Unlock more {subject} questions
          </h2>

          <p className="mt-2 text-sm text-slate-300">
            Pack {packNumber} · All chapters included
          </p>
        </div>

        {/* ==================================================
            BODY
        ================================================== */}

        <div className="p-7">
          {/* PACK DETAILS */}

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500">
                  Practice Pack {packNumber}
                </p>

                <p className="mt-1 text-3xl font-black text-slate-900">
                  +{questions}
                </p>

                <p className="text-xs text-slate-500">additional questions</p>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-slate-500">
                  Starting from
                </p>

                <p className="mt-1 text-3xl font-black text-emerald-600">
                  ₹{price}
                </p>
              </div>
            </div>
          </div>

          {/* BENEFITS */}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <CheckCircle2 size={18} className="text-emerald-600" />

              <span className="text-xs font-bold text-slate-600">
                All chapters
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <Zap size={18} className="text-amber-500" />

              <span className="text-xs font-bold text-slate-600">
                Instant unlock
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <Target size={18} className="text-blue-600" />

              <span className="text-xs font-bold text-slate-600">
                Progress saved
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <ShieldCheck size={18} className="text-emerald-600" />

              <span className="text-xs font-bold text-slate-600">
                Secure payment
              </span>
            </div>
          </div>

          {/* ERROR */}

          {error && (
            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <X size={18} className="mt-0.5 shrink-0 text-red-500" />

                <div>
                  <p className="text-sm font-black text-red-700">
                    Payment could not be completed
                  </p>

                  <p className="mt-1 text-xs leading-5 text-red-600">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* SECURITY NOTE */}

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <Lock size={17} className="mt-0.5 shrink-0 text-slate-500" />

              <p className="text-xs leading-5 text-slate-500">
                Your payment is processed securely through Razorpay. Your
                practice pack will be unlocked only after successful payment
                verification.
              </p>
            </div>
          </div>

          {/* BUTTONS */}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-slate-200 py-3.5 text-sm font-black text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Maybe Later
            </button>

            <button
              type="button"
              onClick={onUnlock}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <RefreshCw size={17} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard size={17} />
                  Pay ₹{price}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectPractice;
