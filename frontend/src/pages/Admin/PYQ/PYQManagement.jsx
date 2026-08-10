import { useEffect, useMemo, useState } from "react";

import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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

  // =====================================================
  // QUESTIONS
  // =====================================================

  const [questions, setQuestions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // =====================================================
  // FILTERS
  // =====================================================

  const [search, setSearch] = useState("");

  const [subject, setSubject] = useState("ALL");

  const [year, setYear] = useState("ALL");

  const [difficulty, setDifficulty] = useState("ALL");

  const [status, setStatus] = useState("ALL");

  // =====================================================
  // AVAILABLE YEARS
  // =====================================================

  const [availableYears, setAvailableYears] = useState([]);

  // =====================================================
  // PAGINATION
  // =====================================================

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize, setPageSize] = useState(25);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 25,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // =====================================================
  // STATS
  // =====================================================

  const [subjectStats, setSubjectStats] = useState({
    biology: 0,
    physics: 0,
    chemistry: 0,
  });

  // =====================================================
  // VIEW MODAL
  // =====================================================

  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // =====================================================
  // RESPONSE HELPERS
  // =====================================================

  const getResponseData = (response) => {
    if (!response) {
      return null;
    }

    // ApiResponse wrapped by axios
    if (response?.data?.data !== undefined) {
      return response.data.data;
    }

    // Axios response
    if (response?.data !== undefined) {
      return response.data;
    }

    return response;
  };

  const extractQuestions = (response) => {
    const data = getResponseData(response);

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.questions)) {
      return data.questions;
    }

    if (Array.isArray(response?.questions)) {
      return response.questions;
    }

    return [];
  };

  const extractPagination = (response) => {
    const data = getResponseData(response);

    if (data?.pagination) {
      return data.pagination;
    }

    return {
      total: 0,
      page: currentPage,
      limit: pageSize,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    };
  };

  // =====================================================
  // FETCH ALL AVAILABLE YEARS
  // =====================================================

  const fetchPYQYears = async () => {
    try {
      /*
       * Your questionService should expose:
       *
       * getPYQYears()
       *
       * which calls:
       *
       * GET /api/v1/questions/pyq/years
       */

      if (typeof questionService.getPYQYears !== "function") {
        console.warn("questionService.getPYQYears() is not available.");

        return;
      }

      const response = await questionService.getPYQYears();

      const data = getResponseData(response);

      let years = [];

      if (Array.isArray(data)) {
        years = data;
      } else if (Array.isArray(data?.years)) {
        years = data.years;
      }

      years = years
        .map(Number)
        .filter(
          (item) =>
            Number.isInteger(item) &&
            item >= 2010 &&
            item <= new Date().getFullYear(),
        )
        .sort((a, b) => b - a);

      setAvailableYears([...new Set(years)]);
    } catch (error) {
      console.error("PYQ YEARS ERROR:", error);

      /*
       * We don't show a toast here because
       * questions can still load.
       */
    }
  };

  // =====================================================
  // FETCH PYQs
  // =====================================================

  const fetchPYQs = async ({ silent = false, page = currentPage } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const params = {
        questionType: "PYQ",

        // IMPORTANT:
        // Server-side pagination
        page,

        limit: pageSize,
      };

      // =================================================
      // SUBJECT
      // =================================================

      if (subject && subject !== "ALL") {
        params.subject = subject;
      }

      // =================================================
      // YEAR
      // =================================================

      /*
       * IMPORTANT:
       *
       * Backend expects:
       *
       * ?year=2024
       *
       * NOT:
       *
       * ?examYear=2024
       */

      if (year && year !== "ALL") {
        params.year = Number(year);
      }

      // =================================================
      // DIFFICULTY
      // =================================================

      if (difficulty && difficulty !== "ALL") {
        params.difficulty = difficulty;
      }

      // =================================================
      // STATUS
      // =================================================

      if (status && status !== "ALL") {
        params.isActive = status === "ACTIVE";
      }

      // =================================================
      // SEARCH
      // =================================================

      if (search && search.trim()) {
        params.search = search.trim();
      }

      console.log("====================================");

      console.log("PYQ API REQUEST:", params);

      console.log("====================================");

      const response = await questionService.getPYQs(params);

      console.log("PYQ API RESPONSE:", response);

      // =================================================
      // QUESTIONS
      // =================================================

      const result = extractQuestions(response);

      const pyqsOnly = result.filter(
        (question) => !question.questionType || question.questionType === "PYQ",
      );

      setQuestions(pyqsOnly);

      // =================================================
      // PAGINATION
      // =================================================

      const serverPagination = extractPagination(response);

      const safeTotal = Number(serverPagination?.total) || 0;

      const safePage = Number(serverPagination?.page) || page;

      const safeLimit = Number(serverPagination?.limit) || pageSize;

      const calculatedTotalPages = Math.ceil(safeTotal / safeLimit);

      setPagination({
        total: safeTotal,

        page: safePage,

        limit: safeLimit,

        totalPages:
          Number(serverPagination?.totalPages) || calculatedTotalPages,

        hasNextPage: Boolean(serverPagination?.hasNextPage),

        hasPreviousPage: Boolean(serverPagination?.hasPreviousPage),
      });
    } catch (error) {
      console.error("PYQ API ERROR:", error);

      setQuestions([]);

      setPagination({
        total: 0,
        page: 1,
        limit: pageSize,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      });

      if (!silent) {
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load PYQs.",
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =====================================================
  // FETCH SUBJECT TOTALS
  // =====================================================

  const fetchSubjectStats = async () => {
    try {
      /*
       * We fetch only 1 question for each subject.
       *
       * Backend pagination tells us the TOTAL number.
       *
       * This avoids downloading hundreds/thousands
       * of questions just to calculate statistics.
       */

      const subjects = ["Biology", "Physics", "Chemistry"];

      const requests = subjects.map(async (currentSubject) => {
        try {
          const params = {
            questionType: "PYQ",

            subject: currentSubject,

            page: 1,

            limit: 1,
          };

          /*
           * Respect year filter
           */

          if (year && year !== "ALL") {
            params.year = Number(year);
          }

          /*
           * Respect difficulty filter
           */

          if (difficulty && difficulty !== "ALL") {
            params.difficulty = difficulty;
          }

          /*
           * Respect status filter
           */

          if (status && status !== "ALL") {
            params.isActive = status === "ACTIVE";
          }

          /*
           * Search
           */

          if (search && search.trim()) {
            params.search = search.trim();
          }

          const response = await questionService.getPYQs(params);

          const data = getResponseData(response);

          const total = Number(data?.pagination?.total) || 0;

          return {
            subject: currentSubject,

            total,
          };
        } catch (error) {
          console.error(`Stats error for ${currentSubject}:`, error);

          return {
            subject: currentSubject,

            total: 0,
          };
        }
      });

      const results = await Promise.all(requests);

      const nextStats = {
        biology: 0,
        physics: 0,
        chemistry: 0,
      };

      results.forEach((item) => {
        if (item.subject === "Biology") {
          nextStats.biology = item.total;
        }

        if (item.subject === "Physics") {
          nextStats.physics = item.total;
        }

        if (item.subject === "Chemistry") {
          nextStats.chemistry = item.total;
        }
      });

      setSubjectStats(nextStats);
    } catch (error) {
      console.error("SUBJECT STATS ERROR:", error);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchPYQYears();
  }, []);

  // =====================================================
  // FETCH QUESTIONS WHEN FILTER/PAGE CHANGES
  // =====================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPYQs();
    }, 350);

    return () => clearTimeout(timer);
  }, [currentPage, pageSize, subject, year, difficulty, status, search]);

  // =====================================================
  // FETCH SUBJECT STATS
  // =====================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubjectStats();
    }, 350);

    return () => clearTimeout(timer);
  }, [subject, year, difficulty, status, search]);

  // =====================================================
  // FALLBACK YEARS
  // =====================================================

  /*
   * If getPYQYears() failed or isn't available,
   * use years from currently loaded records.
   *
   * This is only a fallback.
   */

  const fallbackYears = useMemo(() => {
    const years = questions
      .map((question) => question.examYear)
      .filter((value) => value !== undefined && value !== null && value !== "")
      .map(Number)
      .filter((value) => Number.isInteger(value));

    return [...new Set(years)].sort((a, b) => b - a);
  }, [questions]);

  const yearsForDropdown =
    availableYears.length > 0 ? availableYears : fallbackYears;

  // =====================================================
  // DISPLAY TOTAL
  // =====================================================

  const totalQuestions = Number(pagination.total) || 0;

  const totalPages = Math.max(Number(pagination.totalPages) || 0, 1);

  // =====================================================
  // CURRENT PAGE RANGE
  // =====================================================

  const startQuestion =
    totalQuestions === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endQuestion =
    totalQuestions === 0 ? 0 : Math.min(currentPage * pageSize, totalQuestions);

  // =====================================================
  // PAGE NUMBERS
  // =====================================================

  const paginationPages = useMemo(() => {
    const pages = [];

    if (totalPages <= 7) {
      for (let page = 1; page <= totalPages; page++) {
        pages.push(page);
      }

      return pages;
    }

    pages.push(1);

    if (currentPage > 4) {
      pages.push("LEFT_DOTS");
    }

    const start = Math.max(2, currentPage - 1);

    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    if (currentPage < totalPages - 3) {
      pages.push("RIGHT_DOTS");
    }

    pages.push(totalPages);

    return pages;
  }, [currentPage, totalPages]);

  // =====================================================
  // STATS
  // =====================================================

  const stats = useMemo(() => {
    const total = totalQuestions;

    const biology = subjectStats.biology;

    const physics = subjectStats.physics;

    const chemistry = subjectStats.chemistry;

    /*
     * For status cards:
     * total currently represents
     * filtered server-side total.
     */

    return {
      total,
      biology,
      physics,
      chemistry,
    };
  }, [totalQuestions, subjectStats]);

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = async () => {
    setRefreshing(true);

    await Promise.all([
      fetchPYQYears(),

      fetchPYQs({
        silent: true,
      }),

      fetchSubjectStats(),
    ]);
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

    setCurrentPage(1);
  };

  // =====================================================
  // PAGE SIZE
  // =====================================================

  const handlePageSizeChange = (value) => {
    const newSize = Number(value);

    setPageSize(newSize);

    setCurrentPage(1);
  };

  // =====================================================
  // PAGE NAVIGATION
  // =====================================================

  const goToPage = (page) => {
    const safePage = Math.min(Math.max(Number(page), 1), totalPages);

    setCurrentPage(safePage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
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
  // IMPORT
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

      await fetchSubjectStats();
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

  // =====================================================
  // RENDER
  // =====================================================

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

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FileQuestion}
          label="Total PYQs"
          value={stats.total}
          description="Total matching questions"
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
              onChange={(e) => {
                setSearch(e.target.value);

                setCurrentPage(1);
              }}
              placeholder="Search question, chapter, paper code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {/* YEAR */}

            <FilterSelect
              value={year}
              onChange={(value) => {
                setYear(value);

                setCurrentPage(1);
              }}
              options={[
                ["ALL", "All Years"],

                ...yearsForDropdown.map((item) => [String(item), String(item)]),
              ]}
            />

            {/* SUBJECT */}

            <FilterSelect
              value={subject}
              onChange={(value) => {
                setSubject(value);

                setCurrentPage(1);
              }}
              options={[
                ["ALL", "All Subjects"],

                ["Biology", "Biology"],

                ["Physics", "Physics"],

                ["Chemistry", "Chemistry"],
              ]}
            />

            {/* DIFFICULTY */}

            <FilterSelect
              value={difficulty}
              onChange={(value) => {
                setDifficulty(value);

                setCurrentPage(1);
              }}
              options={[
                ["ALL", "All Difficulty"],

                ["Easy", "Easy"],

                ["Medium", "Medium"],

                ["Hard", "Hard"],
              ]}
            />

            {/* STATUS */}

            <FilterSelect
              value={status}
              onChange={(value) => {
                setStatus(value);

                setCurrentPage(1);
              }}
              options={[
                ["ALL", "All Status"],

                ["ACTIVE", "Active"],

                ["INACTIVE", "Inactive"],
              ]}
            />

            {/* RESET */}

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <XCircle size={16} />
              Reset
            </button>

            {/* REFRESH */}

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
          QUESTIONS TABLE
      ===================================================== */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* HEADER */}

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Previous Year Questions
            </h2>

            <p className="mt-1 text-xs font-medium text-slate-400">
              {totalQuestions === 0
                ? "No questions found"
                : `Showing ${startQuestion} - ${endQuestion} of ${totalQuestions} PYQs`}
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-600">
            <Filter size={14} />
            PYQ Only
          </div>
        </div>

        {/* LOADING */}

        {loading ? (
          <LoadingState />
        ) : questions.length === 0 ? (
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
          <>
            {/* TABLE */}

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
                  {questions.map((question) => (
                    <tr
                      key={question._id}
                      className="group transition hover:bg-slate-50/70"
                    >
                      {/* QUESTION */}

                      <td className="max-w-sm px-6 py-5">
                        <p className="line-clamp-2 text-sm font-bold leading-6 text-slate-800">
                          {question.questionText ||
                            question.question ||
                            "Untitled question"}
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
                          >
                            <Eye size={16} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEdit(question)}
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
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

            {/* =================================================
                PAGINATION
            ================================================= */}

            <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/50 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
              {/* RESULT */}

              <div className="text-sm font-medium text-slate-500">
                Showing{" "}
                <span className="font-black text-slate-800">
                  {startQuestion}
                </span>{" "}
                -{" "}
                <span className="font-black text-slate-800">{endQuestion}</span>{" "}
                of{" "}
                <span className="font-black text-slate-800">
                  {totalQuestions}
                </span>{" "}
                questions
              </div>

              {/* PAGE SIZE */}

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-400">
                  Per page
                </span>

                <div className="relative">
                  <select
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(e.target.value)}
                    className="h-10 appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-9 text-sm font-bold text-slate-600 outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
                  >
                    <option value={25}>25</option>

                    <option value={50}>50</option>

                    <option value={75}>75</option>

                    <option value={100}>100</option>
                  </select>

                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              {/* PAGINATION */}

              <div className="flex items-center justify-center gap-2">
                {/* PREVIOUS */}

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={goToPreviousPage}
                  className={`inline-flex h-10 items-center gap-1 rounded-xl border px-3 text-sm font-bold transition ${
                    currentPage === 1
                      ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-300"
                      : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  <ChevronLeft size={16} />

                  <span className="hidden sm:inline">Previous</span>
                </button>

                {/* PAGE NUMBERS */}

                <div className="hidden items-center gap-1 md:flex">
                  {paginationPages.map((page) => {
                    if (page === "LEFT_DOTS") {
                      return (
                        <span
                          key="left-dots"
                          className="px-2 text-sm font-bold text-slate-400"
                        >
                          ...
                        </span>
                      );
                    }

                    if (page === "RIGHT_DOTS") {
                      return (
                        <span
                          key="right-dots"
                          className="px-2 text-sm font-bold text-slate-400"
                        >
                          ...
                        </span>
                      );
                    }

                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => goToPage(page)}
                        className={`h-10 min-w-10 rounded-xl px-3 text-sm font-black transition ${
                          currentPage === page
                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                {/* MOBILE */}

                <div className="flex h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-black text-slate-600 md:hidden">
                  {currentPage} / {totalPages}
                </div>

                {/* NEXT */}

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={goToNextPage}
                  className={`inline-flex h-10 items-center gap-1 rounded-xl border px-3 text-sm font-bold transition ${
                    currentPage >= totalPages
                      ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-300"
                      : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                  }`}
                >
                  <span className="hidden sm:inline">Next</span>

                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* =====================================================
          PREVIEW MODAL
      ===================================================== */}

      {selectedQuestion && (
        <PYQPreview
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
          onEdit={() => {
            const id = selectedQuestion?._id;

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
                {question.questionText ||
                  question.question ||
                  "Question unavailable"}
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

          {/* ACTION */}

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
