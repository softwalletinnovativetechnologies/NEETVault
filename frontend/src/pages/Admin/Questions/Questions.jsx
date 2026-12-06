import { useEffect, useMemo, useState } from "react";

import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Eye,
  FileQuestion,
  Filter,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Upload,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import questionService from "../../../services/questionService";

const Questions = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [questionType, setQuestionType] = useState("ALL");
  const [subject, setSubject] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // =====================================================
  // FETCH QUESTIONS
  // =====================================================

  const fetchQuestions = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const params = {};

      if (questionType !== "ALL") {
        params.questionType = questionType;
      }

      if (subject !== "ALL") {
        params.subject = subject;
      }

      if (status !== "ALL") {
        if (status === "ACTIVE") {
          params.isActive = true;
        } else if (status === "INACTIVE") {
          params.isActive = false;
        } else if (status === "PUBLISHED") {
          params.isPublished = true;
        } else if (status === "UNPUBLISHED") {
          params.isPublished = false;
        }
      }

      if (difficulty !== "ALL") {
        params.difficulty = difficulty;
      }

      const response = await questionService.getQuestions(params);

      console.log("========== QUESTIONS API ==========");
      console.log(response);

      let result = [];

      if (Array.isArray(response?.data?.data)) {
        result = response.data.data;
      } else if (Array.isArray(response?.data?.questions)) {
        result = response.data.questions;
      } else if (Array.isArray(response?.data)) {
        result = response.data;
      } else if (Array.isArray(response?.questions)) {
        result = response.questions;
      }

      setQuestions(result);
    } catch (error) {
      console.error("Questions API Error:", error);

      setQuestions([]);

      toast.error(
        error?.response?.data?.message ||
          "Unable to load questions. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =====================================================
  // INITIAL + FILTER FETCH
  // =====================================================

  useEffect(() => {
    fetchQuestions();
  }, [questionType, subject, difficulty, status]);

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredQuestions = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return questions;
    }

    return questions.filter((question) => {
      const searchableText = [
        question.questionText,
        question.chapter,
        question.topic,
        question.subject,
        question.exam,
        question.examYear,
        question.questionType,
        question.difficulty,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(value);
    });
  }, [questions, search]);

  // =====================================================
  // STATS
  // =====================================================

  const stats = useMemo(() => {
    const total = questions.length;

    const pyqs = questions.filter(
      (question) => question.questionType === "PYQ",
    ).length;

    const practice = questions.filter(
      (question) => question.questionType === "PRACTICE",
    ).length;

    const active = questions.filter(
      (question) => question.isActive !== false,
    ).length;

    const inactive = questions.filter(
      (question) => question.isActive === false,
    ).length;

    return {
      total,
      pyqs,
      practice,
      active,
      inactive,
    };
  }, [questions]);

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = async () => {
    setRefreshing(true);

    await fetchQuestions({
      silent: true,
    });
  };

  // =====================================================
  // RESET FILTERS
  // =====================================================

  const resetFilters = () => {
    setSearch("");
    setQuestionType("ALL");
    setSubject("ALL");
    setDifficulty("ALL");
    setStatus("ALL");
  };

  // =====================================================
  // EDIT QUESTION
  // =====================================================

  const handleEditQuestion = (question) => {
    if (!question?._id) {
      toast.error("Question ID not found.");
      return;
    }

    navigate(`/admin/questions/edit/${question._id}`);
  };

  // =====================================================
  // VIEW QUESTION
  // =====================================================

  const handleViewQuestion = (question) => {
    if (!question?._id) {
      toast.error("Question ID not found.");
      return;
    }

    setSelectedQuestion(question);
  };

  // =====================================================
  // ACTIVATE / DEACTIVATE
  // =====================================================

  const handleToggleStatus = async (question) => {
    try {
      if (!question?._id) {
        toast.error("Question ID not found.");
        return;
      }

      if (question.isActive !== false) {
        await questionService.deactivateQuestion(question._id);

        toast.success("Question deactivated successfully.");
      } else {
        await questionService.activateQuestion(question._id);

        toast.success("Question activated successfully.");
      }

      await fetchQuestions({
        silent: true,
      });
    } catch (error) {
      console.error("Status update error:", error);

      toast.error(
        error?.response?.data?.message || "Unable to update question status.",
      );
    }
  };

  return (
    <div className="space-y-7">
      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 shadow-2xl sm:p-8">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-300">
              <FileQuestion size={14} />
              Question Management
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Question Bank
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Manage NEET previous year questions and practice questions from
              one centralized question bank.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/questions/import")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
            >
              <Upload size={17} />
              Import Questions
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/questions/add")}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <Plus size={18} />
              Add Question
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={FileQuestion}
          label="Total"
          value={stats.total}
          description="All questions"
        />

        <StatCard
          icon={BookOpen}
          label="PYQs"
          value={stats.pyqs}
          description="Previous year questions"
        />

        <StatCard
          icon={BookOpen}
          label="Practice"
          value={stats.practice}
          description="Practice questions"
        />

        <StatCard
          icon={CheckCircle2}
          label="Active"
          value={stats.active}
          description="Visible to students"
        />

        <StatCard
          icon={XCircle}
          label="Inactive"
          value={stats.inactive}
          description="Hidden questions"
        />
      </section>

      {/* =====================================================
          FILTER PANEL
      ===================================================== */}

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <SlidersHorizontal size={18} />
          </div>

          <div>
            <h2 className="text-sm font-black text-slate-800">
              Question Filters
            </h2>

            <p className="text-xs font-medium text-slate-400">
              Find questions quickly using filters and search.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
          {/* SEARCH */}

          <div className="relative w-full xl:flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search question, chapter, topic, subject..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <FilterSelect
              value={questionType}
              onChange={setQuestionType}
              options={[
                ["ALL", "All Types"],
                ["PYQ", "PYQs"],
                ["PRACTICE", "Practice"],
              ]}
            />

            <FilterSelect
              value={subject}
              onChange={setSubject}
              options={[
                ["ALL", "All Subjects"],
                ["Biology", "Biology"],
                ["Physics", "Physics"],
                ["Chemistry", "Chemistry"],
              ]}
            />

            <FilterSelect
              value={difficulty}
              onChange={setDifficulty}
              options={[
                ["ALL", "All Difficulty"],
                ["Easy", "Easy"],
                ["Medium", "Medium"],
                ["Hard", "Hard"],
              ]}
            />

            <FilterSelect
              value={status}
              onChange={setStatus}
              options={[
                ["ALL", "All Status"],
                ["ACTIVE", "Active"],
                ["INACTIVE", "Inactive"],
                ["PUBLISHED", "Published"],
                ["UNPUBLISHED", "Unpublished"],
              ]}
            />

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <XCircle size={16} />
              Reset
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          QUESTION TABLE
      ===================================================== */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">Question List</h2>

            <p className="mt-1 text-xs font-medium text-slate-400">
              Showing {filteredQuestions.length} question
              {filteredQuestions.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500">
            <Filter size={14} />
            Live Results
          </div>
        </div>

        {loading ? (
          <LoadingState />
        ) : filteredQuestions.length === 0 ? (
          <EmptyState
            onAdd={() => navigate("/admin/questions/add")}
            onReset={resetFilters}
            hasFilters={
              search ||
              questionType !== "ALL" ||
              subject !== "ALL" ||
              difficulty !== "ALL" ||
              status !== "ALL"
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <TableHeader>Question</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Subject</TableHeader>
                  <TableHeader>Chapter</TableHeader>
                  <TableHeader>Difficulty</TableHeader>
                  <TableHeader>Year</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader align="right">Actions</TableHeader>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredQuestions.map((question) => (
                  <tr
                    key={question._id}
                    className="group transition hover:bg-slate-50/70"
                  >
                    {/* QUESTION */}

                    <td className="max-w-md px-6 py-5">
                      <p className="line-clamp-2 text-sm font-bold leading-6 text-slate-800">
                        {question.questionText || "Untitled question"}
                      </p>

                      {question.topic && (
                        <p className="mt-1 text-xs font-medium text-slate-400">
                          Topic: {question.topic}
                        </p>
                      )}
                    </td>

                    {/* TYPE */}

                    <td className="px-6 py-5">
                      <TypeBadge type={question.questionType} />
                    </td>

                    {/* SUBJECT */}

                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-slate-700">
                        {question.subject || "—"}
                      </span>
                    </td>

                    {/* CHAPTER */}

                    <td className="px-6 py-5">
                      <span className="text-sm text-slate-500">
                        {question.chapter || "—"}
                      </span>
                    </td>

                    {/* DIFFICULTY */}

                    <td className="px-6 py-5">
                      <DifficultyBadge difficulty={question.difficulty} />
                    </td>

                    {/* YEAR */}

                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-slate-700">
                        {question.examYear || "—"}
                      </span>
                    </td>

                    {/* STATUS */}

                    <td className="px-6 py-5">
                      <StatusBadge active={question.isActive !== false} />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        {/* VIEW */}

                        <button
                          type="button"
                          onClick={() => handleViewQuestion(question)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          title="View Question"
                        >
                          <Eye size={16} />
                          View
                        </button>

                        {/* EDIT */}

                        <button
                          type="button"
                          onClick={() => handleEditQuestion(question)}
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-800"
                          title="Edit Question"
                        >
                          <Edit3 size={16} />
                          Edit
                        </button>

                        {/* ACTIVATE / DEACTIVATE */}

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(question)}
                          className={`rounded-xl border p-2.5 transition ${
                            question.isActive !== false
                              ? "border-slate-200 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={
                            question.isActive !== false
                              ? "Deactivate Question"
                              : "Activate Question"
                          }
                        >
                          {question.isActive !== false ? (
                            <XCircle size={17} />
                          ) : (
                            <CheckCircle2 size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* =====================================================
          QUESTION PREVIEW MODAL
      ===================================================== */}

      {selectedQuestion && (
        <QuestionPreview
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
          onEdit={() => {
            const id = selectedQuestion._id;

            setSelectedQuestion(null);

            if (id) {
              navigate(`/admin/questions/edit/${id}`);
            }
          }}
        />
      )}
    </div>
  );
};

// =====================================================
// TABLE HEADER
// =====================================================

const TableHeader = ({ children, align = "left" }) => {
  return (
    <th
      className={`px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
};

// =====================================================
// STAT CARD
// =====================================================

const StatCard = ({ icon: Icon, label, value, description }) => {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
          <Icon size={21} />
        </div>

        <div className="h-2 w-2 rounded-full bg-emerald-400" />
      </div>

      <p className="mt-5 text-sm font-semibold text-slate-500">{label}</p>

      <h3 className="mt-1 text-3xl font-black text-slate-900">{value}</h3>

      <p className="mt-1 text-xs font-medium text-slate-400">{description}</p>
    </div>
  );
};

// =====================================================
// FILTER SELECT
// =====================================================

const FilterSelect = ({ value, onChange, options }) => {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 min-w-[145px] appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-4 pr-10 text-sm font-semibold text-slate-600 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
      >
        {options.map(([optionValue, label]) => (
          <option key={optionValue} value={optionValue}>
            {label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
};

// =====================================================
// TYPE BADGE
// =====================================================

const TypeBadge = ({ type }) => {
  if (type === "PYQ") {
    return (
      <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-black text-blue-700">
        PYQ
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1.5 text-xs font-black text-purple-700">
      Practice
    </span>
  );
};

// =====================================================
// DIFFICULTY BADGE
// =====================================================

const DifficultyBadge = ({ difficulty }) => {
  const styles = {
    Easy: "bg-emerald-50 text-emerald-700",
    Medium: "bg-amber-50 text-amber-700",
    Hard: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-black ${
        styles[difficulty] || "bg-slate-100 text-slate-500"
      }`}
    >
      {difficulty || "Medium"}
    </span>
  );
};

// =====================================================
// STATUS BADGE
// =====================================================

const StatusBadge = ({ active }) => {
  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Inactive
    </span>
  );
};

// =====================================================
// LOADING
// =====================================================

const LoadingState = () => {
  return (
    <div className="space-y-3 p-6">
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="h-16 animate-pulse rounded-2xl bg-slate-100"
        />
      ))}
    </div>
  );
};

// =====================================================
// EMPTY
// =====================================================

const EmptyState = ({ onAdd, onReset, hasFilters }) => {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-500">
        <FileQuestion size={28} />
      </div>

      <h3 className="mt-5 text-xl font-black text-slate-900">
        No questions found
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
        {hasFilters
          ? "No questions match your current search or filters."
          : "Your question bank is currently empty."}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={17} />
            Clear Filters
          </button>
        )}

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600"
        >
          <Plus size={17} />
          Add Question
        </button>
      </div>
    </div>
  );
};

// =====================================================
// QUESTION PREVIEW
// =====================================================

const QuestionPreview = ({ question, onClose, onEdit }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Question Preview
            </h2>

            <p className="mt-1 text-xs font-medium text-slate-400">
              {question.subject || "Subject"} • {question.chapter || "Chapter"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-100 p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <XCircle size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* META */}

          <div className="flex flex-wrap gap-2">
            <TypeBadge type={question.questionType} />

            <DifficultyBadge difficulty={question.difficulty} />

            {question.examYear && (
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                {question.exam} {question.examYear}
              </span>
            )}
          </div>

          {/* QUESTION */}

          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-400">
              Question
            </p>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-base font-bold leading-7 text-slate-800">
                {question.questionText}
              </p>
            </div>
          </div>

          {/* OPTIONS */}

          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-400">
              Answer Options
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {(question.options || []).map((option) => {
                const correct = option.label === question.correctAnswer;

                return (
                  <div
                    key={option.label}
                    className={`rounded-2xl border p-4 ${
                      correct
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black ${
                          correct
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {option.label}
                      </div>

                      <div>
                        <p className="text-sm font-semibold leading-6 text-slate-700">
                          {option.text}
                        </p>

                        {correct && (
                          <p className="mt-1 text-xs font-black text-emerald-600">
                            Correct Answer
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EXPLANATION */}

          {question.explanation && (
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-400">
                Explanation
              </p>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                <p className="text-sm leading-7 text-slate-700">
                  {question.explanation}
                </p>
              </div>
            </div>
          )}

          {/* MARKING */}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoBox label="Marks" value={`+${question.marks ?? 4}`} />

            <InfoBox
              label="Negative"
              value={`-${question.negativeMarks ?? 1}`}
            />

            <InfoBox
              label="Free Practice"
              value={question.isFreePractice ? "Yes" : "No"}
            />

            <InfoBox
              label="Status"
              value={question.isActive === false ? "Inactive" : "Active"}
            />
          </div>

          {/* EDIT FROM PREVIEW */}

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600"
            >
              <Edit3 size={17} />
              Edit Question
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// =====================================================
// INFO BOX
// =====================================================

const InfoBox = ({ label, value }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-black text-slate-800">{value}</p>
    </div>
  );
};

export default Questions;
