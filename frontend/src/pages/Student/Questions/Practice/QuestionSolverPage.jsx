import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";

import questionService from "../../../../services/questionService";
import QuestionSolver from "../QuestionSolver";

const QuestionSolverPage = () => {
  const { questionId } = useParams();
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD SINGLE QUESTION
  // ==========================================

  useEffect(() => {
    const loadQuestion = async () => {
      if (!questionId) {
        setError("Question ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await questionService.getQuestion(questionId);

        /*
         * ApiResponse structure:
         *
         * {
         *   success: true,
         *   message: "...",
         *   data: {...}
         * }
         */

        const questionData = response?.data?.data || response?.data || response;

        if (!questionData?._id) {
          throw new Error("Question data not found.");
        }

        setQuestion(questionData);
      } catch (err) {
        console.error("Failed to load question:", err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load this question.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadQuestion();
  }, [questionId]);

  // ==========================================
  // BACK
  // ==========================================

  const handleBack = () => {
    navigate("/questions/bookmarks");
  };

  // ==========================================
  // COMPLETE
  // ==========================================

  const handleComplete = () => {
    navigate("/questions/bookmarks");
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
            <RefreshCw size={28} className="animate-spin text-emerald-600" />
          </div>

          <p className="text-sm font-bold text-slate-500">
            Loading question...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error || !question) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-[2rem] border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <span className="text-2xl font-black">!</span>
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            Unable to open question
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "Question not found."}
          </p>

          <button
            type="button"
            onClick={handleBack}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-emerald-700"
          >
            <ArrowLeft size={17} />
            Back to Bookmarks
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // QUESTION SOLVER
  // ==========================================

  return (
    <QuestionSolver
      questions={[question]}
      startIndex={0}
      onBack={handleBack}
      onComplete={handleComplete}
    />
  );
};

export default QuestionSolverPage;
