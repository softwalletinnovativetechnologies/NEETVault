import { useEffect, useMemo, useState } from "react";

import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Eye,
  FileQuestion,
  Filter,
  History,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Upload,
  X,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import questionService from "../../../services/questionService";

const PYQManagement = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");

  const [subject, setSubject] = useState("ALL");
  const [year, setYear] = useState("ALL");
  const [difficulty, setDifficulty] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // =====================================================
  // RESPONSE NORMALIZER
  // =====================================================

  const extractQuestions = (response) => {
    if (Array.isArray(response?.data?.data)) {
      return response.data.data;
    }

    if (Array.isArray(response?.data?.questions)) {
      return response.data.questions;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    if (Array.isArray(response?.questions)) {
      return response.questions;
    }

    return [];
  };

  // =====================================================
  // FETCH PYQs
  // =====================================================

  const fetchPYQs = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const params = {
        questionType: "PYQ",
      };

      if (subject !== "ALL") {
        params.subject = subject;
      }

      if (year !== "ALL") {
        params.examYear = Number(year);
      }

      if (difficulty !== "ALL") {
        params.difficulty = difficulty;
      }

      if (status !== "ALL") {
        params.isActive = status === "ACTIVE";
      }

      console.log("========== PYQ API ==========");
      console.log("PARAMS:", params);

      const response = await questionService.getPYQs(params);

      console.log("PYQ RESPONSE:", response);

      const result = extractQuestions(response);

      setQuestions(result);
    } catch (error) {
      console.error("PYQ API ERROR:", error);

      setQuestions([]);

      toast.error(
        error?.response?.data?.message ||
          "Unable to load PYQs. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =====================================================
  // LOAD
  // =====================================================

  useEffect(() => {
    fetchPYQs();
  }, [subject, year, difficulty, status]);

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
        question.paperCode,
        question.questionNumber,
        question.difficulty,
      ]
        .filter((item) => item !== undefined && item !== null && item !== "")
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

    const biology = questions.filter((q) => q.subject === "Biology").length;

    const physics = questions.filter((q) => q.subject === "Physics").length;

    const chemistry = questions.filter((q) => q.subject === "Chemistry").length;

    const active = questions.filter((q) => q.isActive !== false).length;

    const inactive = questions.filter((q) => q.isActive === false).length;

    return {
      total,
      biology,
      physics,
      chemistry,
      active,
      inactive,
    };
  }, [questions]);

  // =====================================================
  // AVAILABLE YEARS
  // =====================================================

  const availableYears = useMemo(() => {
    const years = questions
      .map((question) => question.examYear)
      .filter(Boolean)
      .map(Number);

    return [...new Set(years)].sort((a, b) => b - a);
  }, [questions]);

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = async () => {
    setRefreshing(true);

    await fetchPYQs({
      silent: true,
    });
  };

  // =====================================================
  // RESET
  // =====================================================

  const resetFilters = () => {
    setSearch("");
    setSubject("ALL");
    setYear("ALL");
    setDifficulty("ALL");
    setStatus("ALL");
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = (question) => {
    if (!question?._id) {
      toast.error("Question ID not found.");
      return;
    }

    navigate(`/admin/questions/edit/${question._id}`);
  };

  // =====================================================
  // ADD PYQ
  // =====================================================

  const handleAddPYQ = () => {
    navigate("/admin/questions/add?type=PYQ");
  };

  // =====================================================
  // IMPORT PYQ
  // =====================================================

  const handleImport = () => {
    navigate("/admin/questions/import?type=PYQ");
  };

  // =====================================================
  // STATUS
  // =====================================================

  const handleToggleStatus = async (question) => {
    try {
      if (!question?._id) {
        toast.error("Question ID not found.");
        return;
      }

      if (question.isActive !== false) {
        await questionService.deactivateQuestion(question._id);

        toast.success("PYQ deactivated successfully.");
      } else {
        await questionService.activateQuestion(question._id);

        toast.success("PYQ activated successfully.");
      }

      await fetchPYQs({
        silent: true,
      });
    } catch (error) {
      console.error("PYQ STATUS ERROR:", error);

      toast.error(
        error?.response?.data?.message || "Unable to update PYQ status.",
      );
    }
  };

  // =====================================================
  // VIEW
  // =====================================================

  const handleView = (question) => {
    setSelectedQuestion(question);
  };

  return (
    <div className="space-y-7">
      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 shadow-2xl sm:p-8">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-300">
              <History size={14} />
              PYQ Bank
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              PYQ Management
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Manage NEET Previous Year Questions, papers, subjects, chapters
              and question metadata from one centralized control center.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleImport}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
            >
              <Upload size={17} />
              Import PYQs
            </button>

            <button
              type="button"
              onClick={handleAddPYQ}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <Plus size={18} />
              Add PYQ
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          STAT CARDS
      ===================================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <StatCard
          icon={FileQuestion}
          label="Total PYQs"
          value={stats.total}
          description="All previous year questions"
        />

        <StatCard
          icon={BookOpen}
          label="Biology"
          value={stats.biology}
          description="Biology PYQs"
        />

        <StatCard
          icon={BookOpen}
          label="Physics"
          value={stats.physics}
          description="Physics PYQs"
        />

        <StatCard
          icon={BookOpen}
          label="Chemistry"
          value={stats.chemistry}
          description="Chemistry PYQs"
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
          FILTERS
      ===================================================== */}

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <SlidersHorizontal size={18} />
          </div>

          <div>
            <h2 className="text-sm font-black text-slate-800">PYQ Filters</h2>

            <p className="text-xs font-medium text-slate-400">
              Search and filter previous year questions.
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, chapter, paper code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <FilterSelect
              value={year}
              onChange={setYear}
              options={[
                ["ALL", "All Years"],
                ...availableYears.map((item) => [String(item), String(item)]),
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
          TABLE
      ===================================================== */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Previous Year Questions
            </h2>

            <p className="mt-1 text-xs font-medium text-slate-400">
              Showing {filteredQuestions.length} PYQ
              {filteredQuestions.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-600">
            <Filter size={14} />
            PYQ Only
          </div>
        </div>

        {loading ? (
          <LoadingState />
        ) : filteredQuestions.length === 0 ? (
          <EmptyState
            onAdd={handleAddPYQ}
            onReset={resetFilters}
            hasFilters={
              search ||
              subject !== "ALL" ||
              year !== "ALL" ||
              difficulty !== "ALL" ||
              status !== "ALL"
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1350px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <TableHeader>Question</TableHeader>
                  <TableHeader>Year</TableHeader>
                  <TableHeader>Paper</TableHeader>
                  <TableHeader>Q. No.</TableHeader>
                  <TableHeader>Subject</TableHeader>
                  <TableHeader>Chapter</TableHeader>
                  <TableHeader>Difficulty</TableHeader>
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

                    <td className="max-w-sm px-6 py-5">
                      <p className="line-clamp-2 text-sm font-bold leading-6 text-slate-800">
                        {question.questionText || "Untitled question"}
                      </p>

                      {question.topic && (
                        <p className="mt-1 text-xs font-medium text-slate-400">
                          Topic: {question.topic}
                        </p>
                      )}
                    </td>

                    {/* YEAR */}

                    <td className="px-6 py-5">
                      <span className="inline-flex rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-black text-blue-700">
                        {question.examYear || "—"}
                      </span>
                    </td>

                    {/* PAPER */}

                    <td className="px-6 py-5">
                      <span className="text-sm font-semibold text-slate-600">
                        {question.paperCode || question.exam || "NEET"}
                      </span>
                    </td>

                    {/* QUESTION NUMBER */}

                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-slate-700">
                        {question.questionNumber ?? "—"}
                      </span>
                    </td>

                    {/* SUBJECT */}

                    <td className="px-6 py-5">
                      <SubjectBadge subject={question.subject} />
                    </td>

                    {/* CHAPTER */}

                    <td className="max-w-[180px] px-6 py-5">
                      <span className="line-clamp-2 text-sm text-slate-500">
                        {question.chapter || "—"}
                      </span>
                    </td>

                    {/* DIFFICULTY */}

                    <td className="px-6 py-5">
                      <DifficultyBadge difficulty={question.difficulty} />
                    </td>

                    {/* STATUS */}

                    <td className="px-6 py-5">
                      <StatusBadge active={question.isActive !== false} />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleView(question)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          title="View PYQ"
                        >
                          <Eye size={16} />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(question)}
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                          title="Edit PYQ"
                        >
                          <Edit3 size={16} />
                          Edit
                        </button>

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
                              ? "Deactivate PYQ"
                              : "Activate PYQ"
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
          VIEW MODAL
      ===================================================== */}

      {selectedQuestion && (
        <PYQPreview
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
        onChange={(e) => onChange(e.target.value)}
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
// SUBJECT BADGE
// =====================================================

const SubjectBadge = ({ subject }) => {
  const styles = {
    Biology: "bg-emerald-50 text-emerald-700",
    Physics: "bg-blue-50 text-blue-700",
    Chemistry: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-black ${
        styles[subject] || "bg-slate-100 text-slate-500"
      }`}
    >
      {subject || "—"}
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
        <History size={28} />
      </div>

      <h3 className="mt-5 text-xl font-black text-slate-900">No PYQs found</h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
        {hasFilters
          ? "No previous year questions match your current filters."
          : "Your PYQ bank is currently empty."}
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
          Add PYQ
        </button>
      </div>
    </div>
  );
};

// =====================================================
// PYQ PREVIEW
// =====================================================

const PYQPreview = ({ question, onClose, onEdit }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* HEADER */}

        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                PYQ
              </span>

              {question.examYear && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
                  {question.examYear}
                </span>
              )}
            </div>

            <h2 className="mt-2 text-xl font-black text-slate-900">
              PYQ Preview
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
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* PAPER INFORMATION */}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoBox label="Exam" value={question.exam || "NEET"} />

            <InfoBox label="Year" value={question.examYear || "—"} />

            <InfoBox label="Paper Code" value={question.paperCode || "—"} />

            <InfoBox
              label="Question No."
              value={question.questionNumber ?? "—"}
            />
          </div>

          {/* QUESTION */}

          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-400">
              Question
            </p>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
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
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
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

          {/* META */}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoBox label="Subject" value={question.subject || "—"} />

            <InfoBox label="Chapter" value={question.chapter || "—"} />

            <InfoBox
              label="Difficulty"
              value={question.difficulty || "Medium"}
            />

            <InfoBox
              label="Status"
              value={question.isActive === false ? "Inactive" : "Active"}
            />
          </div>

          {/* ACTIONS */}

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600"
            >
              <Edit3 size={17} />
              Edit PYQ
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

      <p className="mt-1 truncate text-sm font-black text-slate-800">{value}</p>
    </div>
  );
};

export default PYQManagement;
