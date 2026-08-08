import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  Filter,
  FlaskConical,
  GraduationCap,
  Layers,
  Pencil,
  RefreshCw,
  Search,
  Target,
  ToggleLeft,
  ToggleRight,
  X,
  Zap,
} from "lucide-react";

import questionService from "../../../services/questionService";

const SUBJECTS = ["Biology", "Physics", "Chemistry"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

const PracticeQuestions = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [chapterFilter, setChapterFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");
  const [accessFilter, setAccessFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [actionLoading, setActionLoading] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // =========================================================
  // FETCH PRACTICE QUESTIONS
  // =========================================================

  const fetchQuestions = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const response = await questionService.getQuestions({
        questionType: "PRACTICE",
      });

      /*
       * Supports common API response formats:
       *
       * {
       *   success: true,
       *   data: [...]
       * }
       *
       * OR
       *
       * {
       *   success: true,
       *   data: {
       *      questions: [...]
       *   }
       * }
       */

      const rawData = response?.data;

      let list = [];

      if (Array.isArray(rawData)) {
        list = rawData;
      } else if (Array.isArray(rawData?.questions)) {
        list = rawData.questions;
      } else if (Array.isArray(rawData?.items)) {
        list = rawData.items;
      } else if (Array.isArray(response?.questions)) {
        list = response.questions;
      } else if (Array.isArray(response?.items)) {
        list = response.items;
      }

      // Safety: only practice questions
      const practiceQuestions = list.filter(
        (question) =>
          String(question?.questionType || "").toUpperCase() === "PRACTICE",
      );

      setQuestions(practiceQuestions);
    } catch (error) {
      console.error("Practice questions fetch error:", error);

      toast.error(
        error?.response?.data?.message || "Unable to load practice questions.",
      );

      setQuestions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  // =========================================================
  // UNIQUE CHAPTERS
  // =========================================================

  const chapters = useMemo(() => {
    const chapterSet = new Set();

    questions.forEach((question) => {
      if (question?.chapter) {
        chapterSet.add(question.chapter);
      }
    });

    return Array.from(chapterSet).sort((a, b) => a.localeCompare(b));
  }, [questions]);

  // =========================================================
  // STATISTICS
  // =========================================================

  const stats = useMemo(() => {
    const total = questions.length;

    const biology = questions.filter((q) => q.subject === "Biology").length;

    const physics = questions.filter((q) => q.subject === "Physics").length;

    const chemistry = questions.filter((q) => q.subject === "Chemistry").length;

    const free = questions.filter((q) => q.isFreePractice === true).length;

    const paid = questions.filter((q) => q.isFreePractice !== true).length;

    const active = questions.filter((q) => q.isActive !== false).length;

    const inactive = questions.filter((q) => q.isActive === false).length;

    return {
      total,
      biology,
      physics,
      chemistry,
      free,
      paid,
      active,
      inactive,
    };
  }, [questions]);

  // =========================================================
  // FILTER QUESTIONS
  // =========================================================

  const filteredQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return questions.filter((question) => {
      const matchesSearch =
        !query ||
        question?.questionText?.toLowerCase().includes(query) ||
        question?.chapter?.toLowerCase().includes(query) ||
        question?.topic?.toLowerCase().includes(query) ||
        question?.subject?.toLowerCase().includes(query);

      const matchesSubject =
        subjectFilter === "ALL" || question?.subject === subjectFilter;

      const matchesChapter =
        chapterFilter === "ALL" || question?.chapter === chapterFilter;

      const matchesDifficulty =
        difficultyFilter === "ALL" || question?.difficulty === difficultyFilter;

      const matchesAccess =
        accessFilter === "ALL" ||
        (accessFilter === "FREE" && question?.isFreePractice === true) ||
        (accessFilter === "PAID" && question?.isFreePractice !== true);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && question?.isActive !== false) ||
        (statusFilter === "INACTIVE" && question?.isActive === false);

      return (
        matchesSearch &&
        matchesSubject &&
        matchesChapter &&
        matchesDifficulty &&
        matchesAccess &&
        matchesStatus
      );
    });
  }, [
    questions,
    search,
    subjectFilter,
    chapterFilter,
    difficultyFilter,
    accessFilter,
    statusFilter,
  ]);

  // =========================================================
  // PAGINATION
  // =========================================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / itemsPerPage),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedQuestions = useMemo(() => {
    const start = (safeCurrentPage - 1) * itemsPerPage;

    return filteredQuestions.slice(start, start + itemsPerPage);
  }, [filteredQuestions, safeCurrentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    subjectFilter,
    chapterFilter,
    difficultyFilter,
    accessFilter,
    statusFilter,
  ]);

  // =========================================================
  // RESET FILTERS
  // =========================================================

  const resetFilters = () => {
    setSearch("");
    setSubjectFilter("ALL");
    setChapterFilter("ALL");
    setDifficultyFilter("ALL");
    setAccessFilter("ALL");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  // =========================================================
  // ACTIVATE / DEACTIVATE
  // =========================================================

  const toggleQuestionStatus = async (question) => {
    if (!question?._id) return;

    const id = question._id;
    const isActive = question.isActive !== false;

    try {
      setActionLoading(id);

      if (isActive) {
        await questionService.deactivateQuestion(id);
        toast.success("Question deactivated successfully.");
      } else {
        await questionService.activateQuestion(id);
        toast.success("Question activated successfully.");
      }

      await fetchQuestions(false);
    } catch (error) {
      console.error("Status update error:", error);

      toast.error(
        error?.response?.data?.message || "Unable to update question status.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // =========================================================
  // DIFFICULTY BADGE
  // =========================================================

  const difficultyClass = (difficulty) => {
    if (difficulty === "Easy") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

    if (difficulty === "Hard") {
      return "bg-red-50 text-red-700 border-red-200";
    }

    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  // =========================================================
  // SUBJECT ICON
  // =========================================================

  const SubjectIcon = ({ subject }) => {
    if (subject === "Biology") {
      return <Brain size={16} />;
    }

    if (subject === "Physics") {
      return <Zap size={16} />;
    }

    return <FlaskConical size={16} />;
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-500" />

          <p className="mt-4 text-sm font-semibold text-slate-600">
            Loading practice questions...
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <button
            onClick={() => navigate("/admin")}
            className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-600"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <BookOpen size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Practice Questions
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage NEET practice questions across Biology, Physics and
                Chemistry.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => fetchQuestions(false)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* =====================================================
          HERO
      ====================================================== */}

      <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-800 p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Target size={14} />
              Practice Question Bank
            </div>

            <h2 className="text-3xl font-black sm:text-4xl">
              Build a stronger NEET practice library.
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
              Manage subject-wise practice content, difficulty, access type and
              question availability from one place.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[500px]">
            <MiniStat label="Total" value={stats.total} />

            <MiniStat label="Free" value={stats.free} />

            <MiniStat label="Paid" value={stats.paid} />

            <MiniStat label="Active" value={stats.active} />
          </div>
        </div>
      </div>

      {/* =====================================================
          SUBJECT CARDS
      ====================================================== */}

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <SubjectCard
          title="Biology"
          count={stats.biology}
          icon={<Brain size={21} />}
          onClick={() => {
            setSubjectFilter("Biology");
            setCurrentPage(1);
          }}
        />

        <SubjectCard
          title="Physics"
          count={stats.physics}
          icon={<Zap size={21} />}
          onClick={() => {
            setSubjectFilter("Physics");
            setCurrentPage(1);
          }}
        />

        <SubjectCard
          title="Chemistry"
          count={stats.chemistry}
          icon={<FlaskConical size={21} />}
          onClick={() => {
            setSubjectFilter("Chemistry");
            setCurrentPage(1);
          }}
        />
      </div>

      {/* =====================================================
          SEARCH + FILTERS
      ====================================================== */}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4">
          {/* Search */}

          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, subject, chapter or topic..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
            />
          </div>

          {/* Filters */}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <FilterSelect
              value={subjectFilter}
              onChange={setSubjectFilter}
              icon={<Layers size={16} />}
              options={[
                { value: "ALL", label: "All Subjects" },
                ...SUBJECTS.map((subject) => ({
                  value: subject,
                  label: subject,
                })),
              ]}
            />

            <FilterSelect
              value={chapterFilter}
              onChange={setChapterFilter}
              icon={<BookOpen size={16} />}
              options={[
                { value: "ALL", label: "All Chapters" },
                ...chapters.map((chapter) => ({
                  value: chapter,
                  label: chapter,
                })),
              ]}
            />

            <FilterSelect
              value={difficultyFilter}
              onChange={setDifficultyFilter}
              icon={<Target size={16} />}
              options={[
                { value: "ALL", label: "All Difficulty" },
                ...DIFFICULTIES.map((difficulty) => ({
                  value: difficulty,
                  label: difficulty,
                })),
              ]}
            />

            <FilterSelect
              value={accessFilter}
              onChange={setAccessFilter}
              icon={<GraduationCap size={16} />}
              options={[
                { value: "ALL", label: "All Access" },
                { value: "FREE", label: "Free Practice" },
                { value: "PAID", label: "Practice Pack" },
              ]}
            />

            <FilterSelect
              value={statusFilter}
              onChange={setStatusFilter}
              icon={<CheckCircle size={16} />}
              options={[
                { value: "ALL", label: "All Status" },
                { value: "ACTIVE", label: "Active" },
                { value: "INACTIVE", label: "Inactive" },
              ]}
            />
          </div>

          {/* Filter footer */}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Filter size={16} />

              <span>
                Showing{" "}
                <strong className="text-slate-800">
                  {filteredQuestions.length}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-800">{questions.length}</strong>{" "}
                questions
              </span>
            </div>

            <button
              onClick={resetFilters}
              className="flex items-center justify-center gap-2 text-sm font-bold text-slate-500 transition hover:text-emerald-600"
            >
              <X size={15} />
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================
          QUESTION TABLE
      ====================================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-black text-slate-900">
              Practice Question Bank
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {filteredQuestions.length} matching questions
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CheckCircle size={15} className="text-emerald-500" />
            {stats.active} active
          </div>
        </div>

        {paginatedQuestions.length === 0 ? (
          <EmptyState
            hasFilters={
              Boolean(search) ||
              subjectFilter !== "ALL" ||
              chapterFilter !== "ALL" ||
              difficultyFilter !== "ALL" ||
              accessFilter !== "ALL" ||
              statusFilter !== "ALL"
            }
            resetFilters={resetFilters}
          />
        ) : (
          <>
            {/* Desktop */}

            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1050px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-black uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Question</th>

                    <th className="px-5 py-4">Subject</th>

                    <th className="px-5 py-4">Chapter</th>

                    <th className="px-5 py-4">Difficulty</th>

                    <th className="px-5 py-4">Access</th>

                    <th className="px-5 py-4">Status</th>

                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedQuestions.map((question, index) => (
                    <QuestionRow
                      key={question._id || index}
                      question={question}
                      onView={() => setSelectedQuestion(question)}
                      onEdit={() =>
                        navigate(`/admin/questions/edit/${question._id}`)
                      }
                      onToggle={() => toggleQuestionStatus(question)}
                      actionLoading={actionLoading}
                      SubjectIcon={SubjectIcon}
                      difficultyClass={difficultyClass}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet */}

            <div className="divide-y divide-slate-100 lg:hidden">
              {paginatedQuestions.map((question, index) => (
                <MobileQuestionCard
                  key={question._id || index}
                  question={question}
                  onView={() => setSelectedQuestion(question)}
                  onEdit={() =>
                    navigate(`/admin/questions/edit/${question._id}`)
                  }
                  onToggle={() => toggleQuestionStatus(question)}
                  actionLoading={actionLoading}
                  SubjectIcon={SubjectIcon}
                  difficultyClass={difficultyClass}
                />
              ))}
            </div>
          </>
        )}

        {/* Pagination */}

        {filteredQuestions.length > itemsPerPage && (
          <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page <strong className="text-slate-800">{safeCurrentPage}</strong>{" "}
              of <strong className="text-slate-800">{totalPages}</strong>
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-emerald-500 px-3 text-sm font-bold text-white">
                {safeCurrentPage}
              </div>

              <button
                disabled={safeCurrentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================
          VIEW QUESTION MODAL
      ====================================================== */}

      {selectedQuestion && (
        <QuestionModal
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
        />
      )}
    </div>
  );
};

// ===========================================================
// MINI STAT
// ===========================================================

const MiniStat = ({ label, value }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-1 text-xs font-semibold text-slate-300">{label}</p>
    </div>
  );
};

// ===========================================================
// SUBJECT CARD
// ===========================================================

const SubjectCard = ({ title, count, icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
            {icon}
          </div>

          <div>
            <p className="text-sm font-bold text-slate-500">Subject</p>

            <h3 className="font-black text-slate-900">{title}</h3>
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-black text-slate-900">{count}</p>

          <p className="text-xs text-slate-400">Questions</p>
        </div>
      </div>
    </button>
  );
};

// ===========================================================
// FILTER SELECT
// ===========================================================

const FilterSelect = ({ value, onChange, options, icon }) => {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400">
        {icon}
      </div>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

// ===========================================================
// QUESTION ROW
// ===========================================================

const QuestionRow = ({
  question,
  onView,
  onEdit,
  onToggle,
  actionLoading,
  SubjectIcon,
  difficultyClass,
}) => {
  const isActive = question?.isActive !== false;

  return (
    <tr className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50/70">
      <td className="max-w-[380px] px-5 py-5">
        <button onClick={onView} className="text-left">
          <p className="line-clamp-2 text-sm font-bold leading-6 text-slate-800 transition hover:text-emerald-600">
            {question?.questionText || "Untitled question"}
          </p>

          {question?.topic && (
            <p className="mt-1 text-xs text-slate-400">
              Topic: {question.topic}
            </p>
          )}
        </button>
      </td>

      <td className="px-5 py-5">
        <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
          <SubjectIcon subject={question?.subject} />
          {question?.subject || "-"}
        </span>
      </td>

      <td className="px-5 py-5">
        <div className="max-w-[180px]">
          <p className="truncate text-sm font-semibold text-slate-700">
            {question?.chapter || "-"}
          </p>
        </div>
      </td>

      <td className="px-5 py-5">
        <span
          className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${difficultyClass(
            question?.difficulty,
          )}`}
        >
          {question?.difficulty || "Medium"}
        </span>
      </td>

      <td className="px-5 py-5">
        {question?.isFreePractice ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            Free
          </span>
        ) : (
          <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
            Practice Pack
          </span>
        )}
      </td>

      <td className="px-5 py-5">
        {isActive ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Inactive
          </span>
        )}
      </td>

      <td className="px-5 py-5">
        <div className="flex justify-end gap-2">
          <ActionButton title="View" onClick={onView}>
            <Eye size={16} />
          </ActionButton>

          <ActionButton title="Edit" onClick={onEdit}>
            <Pencil size={16} />
          </ActionButton>

          <ActionButton
            title={isActive ? "Deactivate" : "Activate"}
            onClick={onToggle}
            disabled={actionLoading === question?._id}
          >
            {actionLoading === question?._id ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : isActive ? (
              <ToggleRight size={17} className="text-emerald-600" />
            ) : (
              <ToggleLeft size={17} className="text-slate-400" />
            )}
          </ActionButton>
        </div>
      </td>
    </tr>
  );
};

// ===========================================================
// MOBILE CARD
// ===========================================================

const MobileQuestionCard = ({
  question,
  onView,
  onEdit,
  onToggle,
  actionLoading,
  SubjectIcon,
  difficultyClass,
}) => {
  const isActive = question?.isActive !== false;

  return (
    <div className="p-5">
      <div className="flex items-start justify-between gap-4">
        <button onClick={onView} className="flex-1 text-left">
          <p className="text-sm font-bold leading-6 text-slate-800">
            {question?.questionText || "Untitled question"}
          </p>
        </button>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${difficultyClass(
            question?.difficulty,
          )}`}
        >
          {question?.difficulty || "Medium"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700">
          <SubjectIcon subject={question?.subject} />
          {question?.subject || "-"}
        </span>

        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
          {question?.chapter || "No chapter"}
        </span>

        <span
          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
            question?.isFreePractice
              ? "bg-emerald-50 text-emerald-700"
              : "bg-violet-50 text-violet-700"
          }`}
        >
          {question?.isFreePractice ? "Free" : "Practice Pack"}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span
          className={`text-xs font-bold ${
            isActive ? "text-emerald-600" : "text-slate-400"
          }`}
        >
          ● {isActive ? "Active" : "Inactive"}
        </span>

        <div className="flex gap-2">
          <ActionButton title="View" onClick={onView}>
            <Eye size={16} />
          </ActionButton>

          <ActionButton title="Edit" onClick={onEdit}>
            <Pencil size={16} />
          </ActionButton>

          <ActionButton
            title={isActive ? "Deactivate" : "Activate"}
            onClick={onToggle}
            disabled={actionLoading === question?._id}
          >
            {actionLoading === question?._id ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : isActive ? (
              <ToggleRight size={17} className="text-emerald-600" />
            ) : (
              <ToggleLeft size={17} className="text-slate-400" />
            )}
          </ActionButton>
        </div>
      </div>
    </div>
  );
};

// ===========================================================
// ACTION BUTTON
// ===========================================================

const ActionButton = ({ children, onClick, title, disabled = false }) => {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
};

// ===========================================================
// EMPTY STATE
// ===========================================================

const EmptyState = ({ hasFilters, resetFilters }) => {
  return (
    <div className="px-6 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <BookOpen size={28} />
      </div>

      <h3 className="mt-5 text-lg font-black text-slate-800">
        No practice questions found
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "No questions match the selected filters. Try changing or clearing the filters."
          : "There are currently no practice questions available in the question bank."}
      </p>

      {hasFilters && (
        <button
          onClick={resetFilters}
          className="mt-5 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
};

// ===========================================================
// QUESTION MODAL
// ===========================================================

const QuestionModal = ({ question, onClose }) => {
  const options = Array.isArray(question?.options) ? question.options : [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-emerald-500">
              Practice Question
            </p>

            <h3 className="mt-1 text-lg font-black text-slate-900">
              Question Preview
            </h3>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          {/* Metadata */}

          <div className="mb-6 flex flex-wrap gap-2">
            <Badge>{question?.subject || "Subject"}</Badge>

            <Badge>{question?.chapter || "Chapter"}</Badge>

            <Badge>{question?.difficulty || "Medium"}</Badge>

            <Badge>
              {question?.isFreePractice ? "Free Practice" : "Practice Pack"}
            </Badge>
          </div>

          {/* Question */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-base font-bold leading-7 text-slate-900">
              {question?.questionText || "Question text unavailable."}
            </p>
          </div>

          {/* Options */}

          <div className="mt-6">
            <h4 className="mb-3 text-sm font-black text-slate-800">
              Answer Options
            </h4>

            <div className="grid gap-3">
              {options.map((option, index) => {
                const isCorrect = option?.label === question?.correctAnswer;

                return (
                  <div
                    key={option?.label || index}
                    className={`rounded-xl border p-4 ${
                      isCorrect
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black ${
                          isCorrect
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {option?.label}
                      </div>

                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">
                          {option?.text}
                        </p>

                        {isCorrect && (
                          <p className="mt-1 text-xs font-bold text-emerald-600">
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

          {/* Explanation */}

          {question?.explanation && (
            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-center gap-2">
                <CircleAlert size={18} className="text-blue-600" />

                <h4 className="text-sm font-black text-blue-900">
                  Explanation
                </h4>
              </div>

              <p className="mt-3 text-sm leading-7 text-blue-900/80">
                {question.explanation}
              </p>
            </div>
          )}

          {/* Footer */}

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <InfoItem label="Marks" value={question?.marks ?? 4} />

            <InfoItem label="Negative" value={question?.negativeMarks ?? 1} />

            <InfoItem label="Order" value={question?.practiceOrder ?? 0} />

            <InfoItem
              label="Status"
              value={question?.isActive === false ? "Inactive" : "Active"}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ===========================================================
// BADGE
// ===========================================================

const Badge = ({ children }) => {
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
      {children}
    </span>
  );
};

// ===========================================================
// INFO ITEM
// ===========================================================

const InfoItem = ({ label, value }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-black text-slate-800">{value}</p>
    </div>
  );
};

export default PracticeQuestions;
