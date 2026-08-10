import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock3,
  CreditCard,
  Flag,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";

import questionService from "../../../services/questionService";

const QuestionSolver = ({
  questions = [],
  startIndex = 0,
  onBack,
  onComplete,

  // Optional:
  // Parent component can pass current access object.
  // Example:
  // access={access}
  access = null,

  // Optional callback after successful payment
  onPaymentSuccess,
}) => {
  // ======================================================
  // SAFE START INDEX
  // ======================================================

  const safeStartIndex =
    questions.length > 0
      ? Math.min(
          Math.max(Number(startIndex) || 0, 0),
          questions.length - 1,
        )
      : 0;

  // ======================================================
  // CURRENT QUESTION
  // ======================================================

  const [currentIndex, setCurrentIndex] =
    useState(safeStartIndex);

  // ======================================================
  // ANSWERS
  // ======================================================

  const [answers, setAnswers] = useState({});

  // ======================================================
  // RESULTS
  // ======================================================

  const [results, setResults] = useState({});

  // ======================================================
  // BOOKMARKS
  // ======================================================

  const [bookmarks, setBookmarks] = useState({});

  // ======================================================
  // QUESTION TIMES
  // ======================================================

  const [questionTimes, setQuestionTimes] =
    useState({});

  // ======================================================
  // TIMER
  // ======================================================

  const [seconds, setSeconds] = useState(0);

  // ======================================================
  // SUBMITTING
  // ======================================================

  const [submitting, setSubmitting] =
    useState(false);

  // ======================================================
  // COMPLETED
  // ======================================================

  const [completed, setCompleted] =
    useState(false);

  // ======================================================
  // NORMAL ERROR
  // ======================================================

  const [error, setError] = useState("");

  // ======================================================
  // PAYMENT MODAL
  // ======================================================

  const [showPaymentModal, setShowPaymentModal] =
    useState(false);

  // ======================================================
  // PAYMENT LOADING
  // ======================================================

  const [paymentLoading, setPaymentLoading] =
    useState(false);

  // ======================================================
  // PAYMENT ERROR
  // ======================================================

  const [paymentError, setPaymentError] =
    useState("");

  // ======================================================
  // PAYMENT ORDER
  // ======================================================

  const [paymentOrder, setPaymentOrder] =
    useState(null);

  // ======================================================
  // LOCAL ACCESS
  // ======================================================

  const [localAccess, setLocalAccess] =
    useState(access);

  // Keep local access synchronized
  useEffect(() => {
    if (access) {
      setLocalAccess(access);
    }
  }, [access]);

  // ======================================================
  // CURRENT QUESTION
  // ======================================================

  const question = questions[currentIndex];

  const questionId = question?._id;

  // ======================================================
  // SUBJECT
  // ======================================================

  const subject =
    question?.subject ||
    localAccess?.subject ||
    "";

  // ======================================================
  // CURRENT ANSWER
  // ======================================================

  const selectedAnswer = questionId
    ? answers[questionId] || ""
    : "";

  // ======================================================
  // CURRENT RESULT
  // ======================================================

  const result = questionId
    ? results[questionId] || null
    : null;

  // ======================================================
  // CURRENT BOOKMARK
  // ======================================================

  const bookmarked = questionId
    ? Boolean(bookmarks[questionId])
    : false;

  // ======================================================
  // NEXT PACK NUMBER
  // ======================================================

  const nextPackNumber =
    Number(localAccess?.currentPack || 0) + 1;

  // ======================================================
  // TIMER
  // ======================================================

  useEffect(() => {
    if (
      !questionId ||
      completed ||
      result
    ) {
      return undefined;
    }

    const timer = setInterval(() => {
      setSeconds(
        (previous) => previous + 1,
      );
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [
    questionId,
    completed,
    result,
  ]);

  // ======================================================
  // RESET QUESTION TIMER
  // ======================================================

  useEffect(() => {
    if (!questionId) {
      setSeconds(0);
      return;
    }

    setSeconds(
      questionTimes[questionId] || 0,
    );
  }, [questionId]);

  // ======================================================
  // FORMAT TIME
  // ======================================================

  const formatTime = (value = 0) => {
    const safeValue = Math.max(
      Number(value) || 0,
      0,
    );

    const hours = Math.floor(
      safeValue / 3600,
    );

    const minutes = Math.floor(
      (safeValue % 3600) / 60,
    );

    const remaining =
      safeValue % 60;

    if (hours > 0) {
      return `${String(hours).padStart(
        2,
        "0",
      )}:${String(minutes).padStart(
        2,
        "0",
      )}:${String(remaining).padStart(
        2,
        "0",
      )}`;
    }

    return `${String(minutes).padStart(
      2,
      "0",
    )}:${String(remaining).padStart(
      2,
      "0",
    )}`;
  };

  // ======================================================
  // TOTAL TIME
  // ======================================================

  const totalTime = useMemo(() => {
    return Object.values(
      questionTimes,
    ).reduce(
      (total, value) =>
        total + (Number(value) || 0),
      0,
    );
  }, [questionTimes]);

  // ======================================================
  // SESSION STATS
  // ======================================================

  const sessionStats = useMemo(() => {
    const resultList =
      Object.values(results);

    const attempted =
      resultList.length;

    const correct =
      resultList.filter(
        (item) => item?.isCorrect,
      ).length;

    const wrong =
      resultList.filter(
        (item) =>
          item &&
          !item.isCorrect,
      ).length;

    const skipped = Math.max(
      questions.length -
        attempted,
      0,
    );

    const score =
      resultList.reduce(
        (total, item) =>
          total +
          Number(
            item?.marksObtained || 0,
          ),
        0,
      );

    const accuracy =
      attempted > 0
        ? Math.round(
            (correct / attempted) *
              100,
          )
        : 0;

    return {
      totalQuestions:
        questions.length,

      attempted,

      correct,

      wrong,

      skipped,

      score,

      accuracy,

      totalTime,
    };
  }, [
    results,
    questions.length,
    totalTime,
  ]);

  // ======================================================
  // PROGRESS
  // ======================================================

  const progress = useMemo(() => {
    if (!questions.length) {
      return 0;
    }

    return Math.round(
      ((currentIndex + 1) /
        questions.length) *
        100,
    );
  }, [
    currentIndex,
    questions.length,
  ]);

  // ======================================================
  // ANSWERED COUNT
  // ======================================================

  const answeredCount =
    Object.keys(results).length;

  // ======================================================
  // BOOKMARK COUNT
  // ======================================================

  const bookmarkedCount =
    Object.values(bookmarks).filter(
      Boolean,
    ).length;

  // ======================================================
  // SAVE CURRENT TIME
  // ======================================================

  const saveCurrentTime = () => {
    if (!questionId) {
      return;
    }

    setQuestionTimes(
      (previous) => ({
        ...previous,
        [questionId]: seconds,
      }),
    );
  };

  // ======================================================
  // SELECT ANSWER
  // ======================================================

  const handleSelectAnswer = (
    label,
  ) => {
    if (
      result ||
      submitting
    ) {
      return;
    }

    setAnswers(
      (previous) => ({
        ...previous,
        [questionId]: label,
      }),
    );

    setError("");
  };

  // ======================================================
  // TOGGLE BOOKMARK
  // ======================================================

  const toggleBookmark =
    async () => {
      if (
        !questionId ||
        submitting
      ) {
        return;
      }

      const newBookmarkState =
        !bookmarked;

      try {
        setError("");

        setBookmarks(
          (previous) => ({
            ...previous,
            [questionId]:
              newBookmarkState,
          }),
        );

        await questionService.updateBookmark(
          questionId,
          newBookmarkState,
        );
      } catch (
        bookmarkError
      ) {
        console.error(
          "Bookmark update failed:",
          bookmarkError,
        );

        setBookmarks(
          (previous) => ({
            ...previous,
            [questionId]:
              bookmarked,
          }),
        );

        setError(
          bookmarkError?.response
            ?.data?.message ||
            "Unable to update bookmark.",
        );
      }
    };

  // ======================================================
  // OPEN PAYMENT MODAL
  // ======================================================

  const openPaymentModal =
    () => {
      setPaymentError("");
      setPaymentOrder(null);
      setShowPaymentModal(true);
    };

  // ======================================================
  // CLOSE PAYMENT MODAL
  // ======================================================

  const closePaymentModal =
    () => {
      if (paymentLoading) {
        return;
      }

      setShowPaymentModal(false);
      setPaymentError("");
    };

  // ======================================================
  // CREATE PAYMENT ORDER + RAZORPAY
  // ======================================================

  const startPayment =
    async () => {
      if (paymentLoading) {
        return;
      }

      try {
        setPaymentLoading(true);
        setPaymentError("");

        // ----------------------------------------------
        // SECURITY
        // ----------------------------------------------

        if (!subject) {
          throw new Error(
            "Subject information is missing.",
          );
        }

        // ----------------------------------------------
        // RAZORPAY SCRIPT CHECK
        // ----------------------------------------------

        if (!window.Razorpay) {
          throw new Error(
            "Razorpay Checkout is not loaded. Please refresh the page and try again.",
          );
        }

        // ----------------------------------------------
        // CREATE ORDER
        // ----------------------------------------------

        const response =
          await questionService.createPracticePaymentOrder(
            {
              subject,
              packNumber:
                nextPackNumber,
            },
          );

        /*
         * ApiResponse structure:
         *
         * response.data.data
         *
         * But this handles both:
         *
         * response.data.data
         * response.data
         * response
         */

        const order =
          response?.data?.data ||
          response?.data ||
          response;

        if (
          !order?.orderId
        ) {
          throw new Error(
            "Payment order could not be created.",
          );
        }

        setPaymentOrder(order);

        // ----------------------------------------------
        // RAZORPAY OPTIONS
        // ----------------------------------------------

        const options = {
          key:
            order.razorpayKey,

          amount:
            order.amountInPaise,

          currency:
            order.currency ||
            "INR",

          name: "NEETVault",

          description:
            `${
              order.pack?.name ||
              `Practice Pack ${nextPackNumber}`
            } - ${subject}`,

          order_id:
            order.orderId,

          prefill: {
            name: "",
            email: "",
            contact: "",
          },

          notes: {
            subject,
            packNumber:
              String(
                nextPackNumber,
              ),
          },

          theme: {
            color: "#10b981",
          },

          modal: {
            confirm_close: true,
            escape: true,
            backdropclose: false,
          },

          retry: {
            enabled: true,
          },

          // --------------------------------------------
          // PAYMENT SUCCESS
          // --------------------------------------------

          handler:
            async (
              razorpayResponse,
            ) => {
              try {
                setPaymentLoading(
                  true,
                );

                setPaymentError(
                  "",
                );

                const verifyResponse =
                  await questionService.verifyPracticePayment(
                    {
                      razorpay_order_id:
                        razorpayResponse.razorpay_order_id,

                      razorpay_payment_id:
                        razorpayResponse.razorpay_payment_id,

                      razorpay_signature:
                        razorpayResponse.razorpay_signature,
                    },
                  );

                console.log(
                  "PRACTICE PAYMENT VERIFIED:",
                  verifyResponse,
                );

                // --------------------------------------
                // GET VERIFIED DATA
                // --------------------------------------

                const verified =
                  verifyResponse?.data
                    ?.data ||
                  verifyResponse?.data ||
                  verifyResponse;

                // --------------------------------------
                // UPDATE ACCESS LOCALLY
                // --------------------------------------

                if (
                  verified?.access
                ) {
                  setLocalAccess(
                    verified.access,
                  );
                }

                // --------------------------------------
                // CLOSE MODAL
                // --------------------------------------

                setShowPaymentModal(
                  false,
                );

                setPaymentError(
                  "",
                );

                // --------------------------------------
                // PAYMENT SUCCESS CALLBACK
                // --------------------------------------

                if (
                  onPaymentSuccess
                ) {
                  await onPaymentSuccess(
                    verified,
                  );
                }

                /*
                 * IMPORTANT:
                 *
                 * We DO NOT change the current question.
                 *
                 * The student can now submit
                 * the same selected answer again.
                 */

                setError("");

                // --------------------------------------
                // USER FEEDBACK
                // --------------------------------------

                window.setTimeout(
                  () => {
                    alert(
                      "Payment successful! 🎉 Your next practice pack has been unlocked.",
                    );
                  },
                  100,
                );
              } catch (
                verificationError
              ) {
                console.error(
                  "Payment verification failed:",
                  verificationError,
                );

                setPaymentError(
                  verificationError
                    ?.response?.data
                    ?.message ||
                    verificationError
                      ?.message ||
                    "Payment verification failed. Please contact support if the amount was deducted.",
                );
              } finally {
                setPaymentLoading(
                  false,
                );
              }
            },
        };

        // ----------------------------------------------
        // CREATE RAZORPAY INSTANCE
        // ----------------------------------------------

        const razorpay =
          new window.Razorpay(
            options,
          );

        // ----------------------------------------------
        // PAYMENT FAILED
        // ----------------------------------------------

        razorpay.on(
          "payment.failed",
          (
            response,
          ) => {
            console.error(
              "RAZORPAY PAYMENT FAILED:",
              response,
            );

            setPaymentError(
              response?.error
                ?.description ||
                "Payment failed. Please try again.",
            );

            setPaymentLoading(
              false,
            );
          },
        );

        // ----------------------------------------------
        // OPEN CHECKOUT
        // ----------------------------------------------

        razorpay.open();
      } catch (paymentCreateError) {
        console.error(
          "CREATE PAYMENT ORDER ERROR:",
          paymentCreateError,
        );

        setPaymentError(
          paymentCreateError
            ?.response?.data
            ?.message ||
            paymentCreateError
              ?.message ||
            "Unable to start payment. Please try again.",
        );

        setPaymentLoading(
          false,
        );
      }
    };

  // ======================================================
  // SUBMIT CURRENT ANSWER
  // ======================================================

  const submitAnswer =
    async () => {
      if (
        !question ||
        !selectedAnswer ||
        submitting ||
        result
      ) {
        return;
      }

      try {
        setError("");
        setSubmitting(true);

        saveCurrentTime();

        const response =
          await questionService.submitAttempt(
            {
              questionId:
                question._id,

              selectedAnswer,

              timeTaken:
                seconds,

              isBookmarked:
                bookmarked,
            },
          );

        const attemptResult =
          response?.data ||
          response;

        if (
          !attemptResult ||
          typeof attemptResult !==
            "object"
        ) {
          throw new Error(
            "Invalid answer response received.",
          );
        }

        setResults(
          (previous) => ({
            ...previous,
            [question._id]:
              attemptResult,
          }),
        );
      } catch (
        submitError
      ) {
        console.error(
          "Failed to submit answer:",
          submitError,
        );

        const status =
          submitError?.response
            ?.status;

        const message =
          submitError?.response
            ?.data?.message ||
          submitError?.response
            ?.data?.error ||
          submitError?.message ||
          "";

        // ==================================================
        // IMPORTANT:
        // PRACTICE LIMIT REACHED
        // ==================================================

        if (
          status === 403 &&
          (
            message
              .toLowerCase()
              .includes(
                "practice limit",
              ) ||
            message
              .toLowerCase()
              .includes(
                "unlock",
              ) ||
            message
              .toLowerCase()
              .includes(
                "practice access",
              )
          )
        ) {
          setError("");

          setPaymentError("");

          setPaymentOrder(
            null,
          );

          setShowPaymentModal(
            true,
          );

          return;
        }

        // ==================================================
        // NORMAL ERROR
        // ==================================================

        setError(
          message ||
            "Unable to submit answer. Please try again.",
        );
      } finally {
        setSubmitting(false);
      }
    };

  // ======================================================
  // GO TO QUESTION
  // ======================================================

  const goToQuestion =
    (index) => {
      if (
        index < 0 ||
        index >=
          questions.length ||
        index === currentIndex
      ) {
        return;
      }

      saveCurrentTime();

      setCurrentIndex(index);
      setError("");
    };

  // ======================================================
  // NEXT
  // ======================================================

  const nextQuestion =
    () => {
      if (
        currentIndex >=
        questions.length - 1
      ) {
        finishSession();
        return;
      }

      saveCurrentTime();

      setCurrentIndex(
        (previous) =>
          previous + 1,
      );

      setError("");
    };

  // ======================================================
  // PREVIOUS
  // ======================================================

  const previousQuestion =
    () => {
      if (currentIndex <= 0) {
        return;
      }

      saveCurrentTime();

      setCurrentIndex(
        (previous) =>
          previous - 1,
      );

      setError("");
    };

  // ======================================================
  // FINISH SESSION
  // ======================================================

  const finishSession =
    () => {
      if (questionId) {
        setQuestionTimes(
          (previous) => ({
            ...previous,
            [questionId]:
              seconds,
          }),
        );
      }

      const currentQuestionTime =
        questionId
          ? seconds -
            (questionTimes[
              questionId
            ] || 0)
          : 0;

      const finalTotalTime =
        totalTime +
        Math.max(
          currentQuestionTime,
          0,
        );

      const finalStats = {
        ...sessionStats,
        totalTime:
          finalTotalTime,
      };

      setCompleted(true);

      if (onComplete) {
        onComplete(
          finalStats,
        );
      }
    };

  // ======================================================
  // RESTART
  // ======================================================

  const restartPractice =
    () => {
      setCurrentIndex(
        safeStartIndex,
      );

      setAnswers({});
      setResults({});
      setBookmarks({});
      setQuestionTimes({});
      setSeconds(0);
      setSubmitting(false);
      setCompleted(false);
      setError("");

      setShowPaymentModal(
        false,
      );

      setPaymentError("");

      setPaymentOrder(null);
    };

  // ======================================================
  // NO QUESTIONS
  // ======================================================

  if (
    !question &&
    !completed
  ) {
    return (
      <div className="flex min-h-[520px] items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="max-w-md">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100 text-slate-400">
            <Flag size={32} />
          </div>

          <h2 className="mt-6 text-2xl font-black text-slate-900">
            No questions
            available
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            There are currently
            no questions
            available for this
            practice session.
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-emerald-700"
          >
            <ArrowLeft
              size={17}
            />
            Back to Practice
          </button>
        </div>
      </div>
    );
  }

  // ======================================================
  // COMPLETED SCREEN
  // ======================================================

  if (completed) {
    return (
      <div className="min-h-full">
        <div className="mx-auto max-w-5xl">
          <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-8 text-white shadow-xl md:p-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/10">
              <Trophy
                size={38}
                className="text-amber-300"
              />
            </div>

            <div className="mt-7 text-center">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-emerald-300">
                Practice Session
                Completed
              </p>

              <h1 className="mt-3 text-3xl font-black md:text-5xl">
                Excellent Work!
                🎉
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                You have completed
                this practice
                session. Review
                your performance
                and continue
                strengthening your
                preparation.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-600">
                Correct
              </p>

              <p className="mt-2 text-3xl font-black text-emerald-700">
                {sessionStats.correct}
              </p>

              <p className="mt-1 text-xs font-semibold text-emerald-600">
                Correct answers
              </p>
            </div>

            <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
              <p className="text-xs font-black uppercase tracking-wider text-red-500">
                Wrong
              </p>

              <p className="mt-2 text-3xl font-black text-red-600">
                {sessionStats.wrong}
              </p>

              <p className="mt-1 text-xs font-semibold text-red-500">
                Incorrect answers
              </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <p className="text-xs font-black uppercase tracking-wider text-blue-600">
                Skipped
              </p>

              <p className="mt-2 text-3xl font-black text-blue-700">
                {sessionStats.skipped}
              </p>

              <p className="mt-1 text-xs font-semibold text-blue-600">
                Unattempted
              </p>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-purple-50 p-6">
              <p className="text-xs font-black uppercase tracking-wider text-purple-600">
                Score
              </p>

              <p className="mt-2 text-3xl font-black text-purple-700">
                {sessionStats.score}
              </p>

              <p className="mt-1 text-xs font-semibold text-purple-600">
                Marks obtained
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm md:p-9">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                  Overall Accuracy
                </p>

                <p className="mt-2 text-4xl font-black text-slate-900">
                  {sessionStats.accuracy}
                  %
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-4">
                <Clock3
                  size={20}
                  className="text-slate-500"
                />

                <div>
                  <p className="text-xs font-bold text-slate-400">
                    Total Time
                  </p>

                  <p className="text-lg font-black text-slate-800">
                    {formatTime(
                      sessionStats.totalTime,
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Performance
                </span>

                <span>
                  {
                    sessionStats.accuracy
                  }
                  %
                </span>
              </div>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                  style={{
                    width: `${Math.min(
                      sessionStats.accuracy,
                      100,
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">
                  Total Questions
                </p>

                <p className="mt-1 text-xl font-black text-slate-800">
                  {
                    sessionStats.totalQuestions
                  }
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">
                  Attempted
                </p>

                <p className="mt-1 text-xl font-black text-slate-800">
                  {
                    sessionStats.attempted
                  }
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">
                  Bookmarked
                </p>

                <p className="mt-1 text-xl font-black text-slate-800">
                  {
                    bookmarkedCount
                  }
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-black text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
              >
                <ArrowLeft
                  size={17}
                />
                Back to
                Practice
              </button>

              <button
                type="button"
                onClick={
                  restartPractice
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-emerald-700"
              >
                <RotateCcw
                  size={17}
                />
                Practice Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ======================================================
  // MAIN SOLVER
  // ======================================================

  return (
    <div className="min-h-full">

      {/* ==================================================
          TOP HEADER
      ================================================== */}

      <div className="mb-5 rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-black text-slate-600 transition hover:text-emerald-600"
          >
            <ArrowLeft
              size={18}
            />
            Back to Practice
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-black text-slate-600">
              Question{" "}
              <span className="text-slate-900">
                {currentIndex + 1}
              </span>{" "}
              /{" "}
              {questions.length}
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-black text-emerald-700">
              <Clock3
                size={17}
              />
              {formatTime(seconds)}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-400">
            <span>
              Session Progress
            </span>

            <span>
              {progress}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* ==================================================
          QUESTION NAVIGATOR
      ================================================== */}

      <div className="mb-5 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-black text-slate-800">
              Question
              Navigator
            </p>

            <p className="mt-1 text-xs font-medium text-slate-400">
              Move between
              questions and
              track your
              progress.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-[11px] font-bold text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Answered
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              Current
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
              Unanswered
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15">
          {questions.map(
            (item, index) => {
              const itemId =
                item._id;

              const answered =
                Boolean(
                  results[itemId],
                );

              const current =
                index ===
                currentIndex;

              const bookmarkedQuestion =
                Boolean(
                  bookmarks[
                    itemId
                  ],
                );

              return (
                <button
                  type="button"
                  key={itemId}
                  onClick={() =>
                    goToQuestion(
                      index,
                    )
                  }
                  className={`relative flex h-10 w-full items-center justify-center rounded-xl text-xs font-black transition ${
                    current
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                      : answered
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {index + 1}

                  {bookmarkedQuestion && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-white">
                      <Bookmark
                        size={9}
                        fill="currentColor"
                      />
                    </span>
                  )}
                </button>
              );
            },
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-slate-400">
          <span>
            Answered:{" "}
            <span className="text-emerald-600">
              {
                answeredCount
              }
            </span>
          </span>

          <span>
            Remaining:{" "}
            <span className="text-slate-700">
              {Math.max(
                questions.length -
                  answeredCount,
                0,
              )}
            </span>
          </span>

          <span>
            Bookmarked:{" "}
            <span className="text-amber-600">
              {
                bookmarkedCount
              }
            </span>
          </span>
        </div>
      </div>

      {/* ==================================================
          QUESTION CARD
      ================================================== */}

      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-10">

        {/* META */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">

            {question.subject && (
              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700">
                {question.subject}
              </span>
            )}

            {question.chapter && (
              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-black text-blue-700">
                {question.chapter}
              </span>
            )}

            {question.questionType && (
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-600">
                {
                  question.questionType
                }
              </span>
            )}

            {question.examYear && (
              <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-black text-purple-700">
                NEET{" "}
                {
                  question.examYear
                }
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={
              toggleBookmark
            }
            disabled={Boolean(
              result,
            )}
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
              bookmarked
                ? "bg-amber-100 text-amber-600"
                : "bg-slate-100 text-slate-500 hover:bg-amber-50 hover:text-amber-500"
            } ${
              result
                ? "cursor-not-allowed opacity-70"
                : ""
            }`}
            title={
              bookmarked
                ? "Bookmarked"
                : "Bookmark question"
            }
          >
            <Bookmark
              size={20}
              fill={
                bookmarked
                  ? "currentColor"
                  : "none"
              }
            />
          </button>
        </div>

        {/* QUESTION LABEL */}

        <div className="mt-8 flex items-center gap-2">
          <span className="rounded-lg bg-slate-900 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-white">
            Question{" "}
            {currentIndex + 1}
          </span>

          {result && (
            <span
              className={`rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] ${
                result.isCorrect
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {result.isCorrect
                ? "Correct"
                : "Incorrect"}
            </span>
          )}
        </div>

        {/* QUESTION */}

        <h1 className="mt-5 text-xl font-black leading-9 text-slate-900 md:text-2xl">
          {
            question.questionText
          }
        </h1>

        {/* OPTIONS */}

        <div className="mt-8 grid gap-4">
          {question.options?.map(
            (option) => {
              const isSelected =
                selectedAnswer ===
                option.label;

              const isCorrect =
                result?.correctAnswer ===
                option.label;

              const isWrongSelected =
                Boolean(result) &&
                isSelected &&
                !result.isCorrect;

              return (
                <button
                  type="button"
                  key={
                    option.label
                  }
                  disabled={Boolean(
                    result,
                  )}
                  onClick={() =>
                    handleSelectAnswer(
                      option.label,
                    )
                  }
                  className={`group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 ${
                    isCorrect
                      ? "border-emerald-500 bg-emerald-50 shadow-sm"
                      : isWrongSelected
                        ? "border-red-500 bg-red-50 shadow-sm"
                        : isSelected
                          ? "border-blue-500 bg-blue-50 shadow-sm"
                          : "border-slate-200 bg-slate-50 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black transition ${
                      isCorrect
                        ? "bg-emerald-500 text-white"
                        : isWrongSelected
                          ? "bg-red-500 text-white"
                          : isSelected
                            ? "bg-blue-500 text-white"
                            : "bg-white text-slate-700 shadow-sm"
                    }`}
                  >
                    {
                      option.label
                    }
                  </span>

                  <span className="pt-1 text-sm font-medium leading-7 text-slate-700 md:text-base">
                    {option.text}
                  </span>
                </button>
              );
            },
          )}
        </div>

        {/* ==================================================
            NORMAL ERROR
        ================================================== */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <XCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-500"
              />

              <div>
                <p className="text-sm font-black text-red-700">
                  Submission
                  failed
                </p>

                <p className="mt-1 text-sm leading-6 text-red-600">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            RESULT
        ================================================== */}

        {result && (
          <div
            className={`mt-8 rounded-2xl border p-6 ${
              result.isCorrect
                ? "border-emerald-200 bg-emerald-50"
                : "border-red-200 bg-red-50"
            }`}
          >
            <div className="flex items-start gap-3">
              {result.isCorrect ? (
                <CheckCircle2
                  size={28}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
              ) : (
                <XCircle
                  size={28}
                  className="mt-0.5 shrink-0 text-red-600"
                />
              )}

              <div className="min-w-0">
                <h3 className="text-lg font-black text-slate-800">
                  {result.isCorrect
                    ? "Correct Answer 🎉"
                    : "Incorrect Answer"}
                </h3>

                {!result.isCorrect && (
                  <p className="mt-2 text-sm font-bold text-slate-700">
                    Correct Answer:{" "}
                    <span className="text-emerald-700">
                      {
                        result.correctAnswer
                      }
                    </span>
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-lg px-3 py-1.5 text-xs font-black ${
                      Number(
                        result.marksObtained ||
                          0,
                      ) >= 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    Marks:{" "}
                    {Number(
                      result.marksObtained ||
                        0,
                    ) > 0
                      ? "+"
                      : ""}
                    {
                      result.marksObtained
                    }
                  </span>

                  <span className="rounded-lg bg-white/70 px-3 py-1.5 text-xs font-black text-slate-600">
                    Time:{" "}
                    {formatTime(
                      seconds,
                    )}
                  </span>
                </div>
              </div>
            </div>

            {result.explanation && (
              <div className="mt-5 rounded-xl border border-white/70 bg-white/70 p-5">
                <p className="text-sm font-black text-slate-800">
                  Explanation
                </p>

                <p className="mt-2 text-sm leading-7 text-slate-600">
                  {
                    result.explanation
                  }
                </p>
              </div>
            )}
          </div>
        )}

        {/* ==================================================
            NAVIGATION
        ================================================== */}

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={
              previousQuestion
            }
            disabled={
              currentIndex === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-black text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft
              size={17}
            />
            Previous
          </button>

          <div className="flex flex-col gap-3 sm:flex-row">
            {!result ? (
              <button
                type="button"
                onClick={
                  submitAnswer
                }
                disabled={
                  !selectedAnswer ||
                  submitting
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Submitting..."
                  : "Submit Answer"}
              </button>
            ) : (
              <button
                type="button"
                onClick={
                  nextQuestion
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700"
              >
                {currentIndex >=
                questions.length - 1
                  ? "View Result"
                  : "Next Question"}

                <ArrowRight
                  size={18}
                />
              </button>
            )}
          </div>
        </div>

        {answeredCount > 0 && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={
                finishSession
              }
              className="text-xs font-black text-slate-400 transition hover:text-emerald-600"
            >
              Finish Practice
            </button>
          </div>
        )}
      </div>

      {/* ====================================================
          PAYMENT MODAL
      ==================================================== */}

      {showPaymentModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">

          {/* BACKDROP */}

          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-md"
            onClick={
              closePaymentModal
            }
          />

          {/* MODAL */}

          <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white shadow-2xl">

            {/* =================================================
                MODAL HEADER
            ================================================= */}

            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600 px-7 py-7 text-white">

              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />

              <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/5" />

              <button
                type="button"
                disabled={
                  paymentLoading
                }
                onClick={
                  closePaymentModal
                }
                className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>

              <div className="relative">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 shadow-lg backdrop-blur">
                  <Lock
                    size={27}
                  />
                </div>

                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-emerald-100">
                  <Sparkles
                    size={14}
                  />
                  Practice Access
                </div>

                <h2 className="mt-2 text-2xl font-black">
                  Keep Practicing 🚀
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-white/85">
                  You've completed
                  all your currently
                  unlocked questions.
                  Unlock the next
                  pack to continue
                  your preparation.
                </p>
              </div>
            </div>

            {/* =================================================
                MODAL BODY
            ================================================= */}

            <div className="p-7">

              {/* CURRENT STATUS */}

              <div className="mb-5 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <Zap size={20} />
                  </div>

                  <div>
                    <p className="font-black text-slate-900">
                      Your current
                      access is
                      completed
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      You've reached
                      the questions
                      currently
                      unlocked for
                      this subject.
                    </p>
                  </div>
                </div>
              </div>

              {/* =================================================
                  PACK CARD
              ================================================= */}

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">

                <div className="p-5">

                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <div className="text-xs font-black uppercase tracking-[0.15em] text-emerald-600">
                        Next Practice
                        Pack
                      </div>

                      <h3 className="mt-1 text-xl font-black text-slate-900">
                        {paymentOrder?.pack
                          ?.name ||
                          `Practice Pack ${nextPackNumber}`}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        Subject:
                        <span className="ml-1 font-bold text-slate-700">
                          {subject ||
                            "Practice"}
                        </span>
                      </p>
                    </div>

                    <div className="text-right">
                      {paymentOrder?.amount ? (
                        <>
                          <div className="text-3xl font-black text-slate-900">
                            ₹
                            {paymentOrder.amount}
                          </div>

                          <div className="text-xs font-semibold text-slate-500">
                            One-time
                            payment
                          </div>
                        </>
                      ) : (
                        <div className="text-right">
                          <div className="text-sm font-bold text-slate-400">
                            Price
                          </div>

                          <div className="mt-1 text-sm font-semibold text-slate-500">
                            Shown at
                            checkout
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PACK QUESTION COUNT */}

                  {paymentOrder?.pack
                    ?.questionLimit && (
                    <div className="mt-5 rounded-xl bg-white p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-500">
                          Questions
                        </span>

                        <span className="text-lg font-black text-slate-900">
                          {
                            paymentOrder
                              .pack
                              .questionLimit
                          }
                        </span>
                      </div>
                    </div>
                  )}

                  {/* FEATURES */}

                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-white p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-emerald-500"
                        />
                        More Questions
                      </div>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-emerald-500"
                        />
                        All Chapters
                      </div>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-emerald-500"
                        />
                        Progress Tracking
                      </div>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-emerald-500"
                        />
                        Performance Analytics
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* =================================================
                  PAYMENT ERROR
              ================================================= */}

              {paymentError && (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">

                  <div className="flex items-start gap-3">

                    <XCircle
                      size={20}
                      className="mt-0.5 shrink-0 text-red-500"
                    />

                    <div>
                      <p className="text-sm font-black text-red-700">
                        Payment issue
                      </p>

                      <p className="mt-1 text-sm leading-6 text-red-600">
                        {paymentError}
                      </p>
                    </div>

                  </div>
                </div>
              )}

              {/* =================================================
                  PAYMENT BUTTON
              ================================================= */}

              <button
                type="button"
                disabled={
                  paymentLoading
                }
                onClick={
                  startPayment
                }
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-4 font-black text-white shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >

                {paymentLoading ? (
                  <>
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                    Processing
                    Payment...
                  </>
                ) : (
                  <>
                    <CreditCard
                      size={19}
                    />

                    Unlock Next
                    Pack

                    <ArrowRight
                      size={18}
                    />
                  </>
                )}

              </button>

              {/* =================================================
                  SECURITY
              ================================================= */}

              <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-slate-400">

                <ShieldCheck
                  size={15}
                  className="text-emerald-500"
                />

                Secure payment
                powered by
                Razorpay

              </div>

              <p className="mt-2 text-center text-[11px] leading-5 text-slate-400">
                Your payment is
                securely processed.
                NEETVault does not
                store your card or
                UPI details.
              </p>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionSolver;