import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";

import {
  ArrowLeft,
  Atom,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  FileQuestion,
  FileText,
  FlaskConical,
  Leaf,
  Sigma,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Landmark,
  Globe,
  TrendingUp,
  ShieldCheck,
  Cpu,
  Users,
  Trees,
  CloudRain,
} from "lucide-react";

import questionService from "../../../services/questionService";
import { useAuth } from "../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../config/examConfig";
import QuestionSolver from "./QuestionSolver";

// ==========================================
// SUBJECT CONFIG
// ==========================================

const subjectConfig = {
  Biology: {
    icon: Leaf,
    description:
      "Master NCERT-based concepts and previous year Biology questions.",
  },

  Physics: {
    icon: Atom,
    description: "Strengthen numerical and conceptual Physics preparation.",
  },

  Chemistry: {
    icon: FlaskConical,
    description: "Practice Physical, Organic and Inorganic Chemistry PYQs.",
  },

  Mathematics: {
    icon: Sigma,
    description: "Practice JEE Main Mathematics previous year questions.",
  },

  History: {
    icon: Landmark,
    description: "Ancient, Medieval, Modern Indian History and Art & Culture PYQs.",
  },
  Geography: {
    icon: Globe,
    description: "Physical, Indian, and World Geography PYQs.",
  },
  Economy: {
    icon: TrendingUp,
    description: "Indian Economy, Growth, Budget, and Banking PYQs.",
  },
  Polity: {
    icon: ShieldCheck,
    description: "Indian Constitution, Governance, Polity, and IR PYQs.",
  },
  "General Science": {
    icon: Cpu,
    description: "Science & Technology, Space, Biotech, and General Science PYQs.",
  },
  "Social Development": {
    icon: Users,
    description: "Society, Social Justice, Ethics, and Governance PYQs.",
  },
  Biodiversity: {
    icon: Trees,
    description: "Ecology, Environment, Biodiversity, and Wildlife PYQs.",
  },
  "Climate Change": {
    icon: CloudRain,
    description: "Climate Change, Global Warming, and Disaster Management PYQs.",
  },
};

// ==========================================
// PYQ BANK
// ==========================================

const PYQBank = () => {
  // ==========================================
  // ROUTER & AUTH
  // ==========================================
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const urlSubject = searchParams.get("subject") || "";
  const urlYear = searchParams.get("year") || "";

  const { user } = useAuth();
  const isUpscRoute = location.pathname.startsWith("/upsc");
  const activeExamCode = isUpscRoute 
    ? "UPSC_CSE" 
    : (user?.activeExam?.code && user.activeExam.code !== "UPSC_CSE" ? user.activeExam.code : "NEET_UG");
  const config = EXAM_CONFIG[activeExamCode] || EXAM_CONFIG.NEET_UG;

  const isJeeAdvancedRoute = activeExamCode === "JEE_ADVANCED";
  const isJeemainRoute = activeExamCode === "JEE_MAIN";
  const examTitlePrefix = isJeeAdvancedRoute ? "JEE Advanced" : (isJeemainRoute ? "JEE Main" : (isUpscRoute ? "UPSC CSE" : "NEET"));
  const fullPapersHeading = isJeeAdvancedRoute ? "Full JEE Advanced Papers" : (isJeemainRoute ? "Full JEE Main Papers" : (isUpscRoute ? "Full UPSC Papers" : "Full NEET Papers"));

  // Diagnostic logging
  console.log("=== PROMPT 49 PYQ DIAGNOSTIC ===", {
    pathname: location.pathname,
    search: location.search,
    urlSubject,
    urlYear,
    examCode: activeExamCode,
  });

  // ==========================================
  // DATA
  // ==========================================

  const [subjects, setSubjects] = useState([]);
  const [years, setYears] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [questions, setQuestions] = useState([]);

  // ==========================================
  // FILTERS
  // ==========================================

  const [selectedSubject, setSelectedSubject] = useState(urlSubject);
  const [selectedYear, setSelectedYear] = useState(urlYear);
  const [selectedChapter, setSelectedChapter] = useState("");
  const [search, setSearch] = useState("");

  // ==========================================
  // VIEW
  // ==========================================

  const [view, setView] = useState(urlSubject || urlYear ? "questions" : "home");
  const [solverOpen, setSolverOpen] = useState(false);

  // ==========================================
  // PAGINATION
  // ==========================================

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);

  const QUESTIONS_PER_PAGE = 200;

  // ==========================================
  // LOADING
  // ==========================================

  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [chaptersLoading, setChaptersLoading] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // LOAD SUBJECTS + YEARS
  // ==========================================

  useEffect(() => {
    const loadFilters = async () => {
      try {
        setLoading(true);
        setError("");

        const [subjectsResponse, yearsResponse] = await Promise.all([
          questionService.getPYQSubjects({ examCode: activeExamCode }),
          questionService.getPYQYears({ examCode: activeExamCode }),
        ]);

        const subjectsData = subjectsResponse?.data ?? [];
        const yearsData = yearsResponse?.data ?? [];

        let subjectsArray = [];
        let countsMap = {};

        if (Array.isArray(subjectsData)) {
          subjectsArray = subjectsData;
        } else if (subjectsData && typeof subjectsData === 'object') {
          if (Array.isArray(subjectsData.subjects)) {
            subjectsArray = subjectsData.subjects;
          }
          if (subjectsData.counts && typeof subjectsData.counts === 'object') {
            countsMap = subjectsData.counts;
          }
        }

        const defaultSubjects = config.subjects.map((s) => s.name);
        const sourceSubjects = subjectsArray.length > 0 ? subjectsArray : defaultSubjects;
        const mergedSubjects = defaultSubjects.map(sub => {
          return {
            name: sub,
            count: countsMap[sub] !== undefined ? countsMap[sub] : (sourceSubjects.includes(sub) ? 1 : 0)
          };
        });

        setSubjects(mergedSubjects);

        setYears(
          Array.isArray(yearsData)
            ? yearsData
            : Array.isArray(yearsData?.years)
              ? yearsData.years
              : [],
        );
      } catch (err) {
        console.error("PYQ FILTER ERROR:", err);

        const defaultSubjects = config.subjects.map((s) => s.name);
        setSubjects(defaultSubjects);

        setError(
          err?.response?.data?.message ||
            "Unable to load Previous Year Question data.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadFilters();
  }, [activeExamCode, config]);

  // ==========================================
  // LOAD CHAPTERS
  // ==========================================
  // SYNCHRONIZE URL WITH STATE & FETCH
  // ==========================================

  useEffect(() => {
    const sub = searchParams.get("subject") || "";
    const yr = searchParams.get("year") || "";

    const decodedSub = decodeURIComponent(sub).trim();

    setSelectedSubject(decodedSub);
    setSelectedYear(yr);

    if (decodedSub) {
      setView("questions");
      loadChapters({ subject: decodedSub, year: yr });
      loadQuestions({ subject: decodedSub, year: yr, chapter: "", pageNumber: 1 });
    } else if (yr) {
      setView("questions");
      openFullPaper(yr, false);
    } else {
      setView("home");
      setQuestions([]);
      setChapters([]);
    }
  }, [searchParams]);
  // ==========================================

  const loadChapters = async ({ subject = "", year = "" } = {}) => {
    if (!subject) {
      setChapters([]);
      return;
    }

    try {
      setChaptersLoading(true);

      const response = await questionService.getPYQChapters({
        subject,
        year,
        examCode: activeExamCode,
      });

      const data = response?.data ?? [];

      const chapterData = Array.isArray(data)
        ? data
        : Array.isArray(data?.chapters)
          ? data.chapters
          : [];

      setChapters(chapterData);
    } catch (err) {
      console.error("PYQ CHAPTER ERROR:", err);

      setChapters([]);
    } finally {
      setChaptersLoading(false);
    }
  };

  // ==========================================
  // LOAD QUESTIONS
  // ==========================================

  const loadQuestions = async ({
    subject = "",
    year = "",
    chapter = "",
    pageNumber = 1,
  } = {}) => {
    try {
      setQuestionsLoading(true);
      setError("");
      setSolverOpen(false);

      const response = await questionService.getPYQs({
        subject,
        year,
        chapter,
        page: pageNumber,
        limit: QUESTIONS_PER_PAGE,
        examCode: activeExamCode,
      });

      const data = response?.data ?? {};

      // ==========================================
      // HANDLE DIFFERENT BACKEND RESPONSE SHAPES
      // ==========================================

      let loadedQuestions = [];

      if (Array.isArray(data)) {
        loadedQuestions = data;
      } else if (Array.isArray(data.questions)) {
        loadedQuestions = data.questions;
      } else if (Array.isArray(data.results)) {
        loadedQuestions = data.results;
      } else if (Array.isArray(data.items)) {
        loadedQuestions = data.items;
      }

      const pagination = data?.pagination || {};

      setQuestions(loadedQuestions);

      setSelectedSubject(subject);
      setSelectedYear(year);
      setSelectedChapter(chapter);

      setPage(Number(pagination.page) || pageNumber);

      setTotalPages(
        Number(pagination.totalPages) || Number(pagination.pages) || 1,
      );

      setTotalQuestions(
        Number(pagination.total) ||
          Number(pagination.totalQuestions) ||
          loadedQuestions.length,
      );

      setView("questions");
    } catch (err) {
      console.error("PYQ LOAD ERROR:", err);

      setQuestions([]);

      setError(
        err?.response?.data?.message ||
          "Unable to load Previous Year Questions.",
      );
    } finally {
      setQuestionsLoading(false);
    }
  };

  // ==========================================
  // SUBJECT CHANGE (URL NAVIGATION)
  // ==========================================

  const handleSubjectChange = (subject) => {
    setSelectedChapter("");
    setPage(1);
    setSearch("");
    setError("");

    if (!subject) {
      setSearchParams({});
      return;
    }

    setSearchParams({ subject });
  };

  // ==========================================
  // YEAR CHANGE (URL NAVIGATION)
  // ==========================================

  const handleYearChange = (year) => {
    setSelectedChapter("");
    setPage(1);
    setSearch("");
    setError("");

    const params = {};
    if (selectedSubject) params.subject = selectedSubject;
    if (year) params.year = year;

    if (Object.keys(params).length === 0) {
      setSearchParams({});
    } else {
      setSearchParams(params);
    }
  };

  // ==========================================
  // CHAPTER CHANGE
  // ==========================================

  const handleChapterChange = async (chapter) => {
    setSelectedChapter(chapter);
    setPage(1);
    setSearch("");

    await loadQuestions({
      subject: selectedSubject,
      year: selectedYear,
      chapter,
      pageNumber: 1,
    });
  };

  // ==========================================
  // FULL PAPER
  // ==========================================

  const openFullPaper = async (year, updateUrl = true) => {
    if (updateUrl) {
      setSearchParams({ year });
      return;
    }

    try {
      setQuestionsLoading(true);
      setError("");
      setSolverOpen(false);

      const response = await questionService.getPYQFullPaper(year);

      const data = response?.data ?? {};

      let loadedQuestions = [];

      if (Array.isArray(data)) {
        loadedQuestions = data;
      } else if (Array.isArray(data.questions)) {
        loadedQuestions = data.questions;
      } else if (Array.isArray(data.items)) {
        loadedQuestions = data.items;
      }

      setQuestions(loadedQuestions);
      setSelectedSubject("");
      setSelectedYear(year);
      setSelectedChapter("");

      setTotalQuestions(loadedQuestions.length);
      setTotalPages(1);
      setPage(1);
      setView("questions");
    } catch (err) {
      console.error("FULL PAPER ERROR:", err);

      setError(
        err?.response?.data?.message || `Unable to load ${examTitlePrefix} ${year} paper.`,
      );
    } finally {
      setQuestionsLoading(false);
    }
  };

  // ==========================================
  // PAGINATION
  // ==========================================

  const goToPage = async (newPage) => {
    if (newPage < 1) return;

    if (totalPages > 0 && newPage > totalPages) return;

    await loadQuestions({
      subject: selectedSubject,
      year: selectedYear,
      chapter: selectedChapter,
      pageNumber: newPage,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // RESET
  // ==========================================

  const goBack = () => {
    setSearchParams({});
    setView("home");
    setSolverOpen(false);

    setQuestions([]);
    setSelectedSubject("");
    setSelectedYear("");
    setSelectedChapter("");

    setChapters([]);
    setSearch("");

    setPage(1);
    setTotalPages(1);
    setTotalQuestions(0);

    setError("");
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const visibleQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return questions;
    }

    return questions.filter((question) => {
      const text = question?.questionText?.toLowerCase() || "";

      const chapter = question?.chapter?.toLowerCase() || "";

      const subject = question?.subject?.toLowerCase() || "";

      return (
        text.includes(query) ||
        chapter.includes(query) ||
        subject.includes(query)
      );
    });
  }, [questions, search]);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
            <RefreshCw size={28} className="animate-spin text-emerald-600" />
          </div>

          <p className="mt-4 text-sm font-bold text-slate-600">
            Loading PYQ Bank...
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Preparing your previous year questions
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // SOLVER
  // ==========================================

  if (view === "questions" && solverOpen) {
    return (
      <div className="min-h-[calc(100vh-80px)]">
        <QuestionSolver
          questions={questions}
          onBack={() => setSolverOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* ========================================
          TEMPORARY VISIBLE DEBUG SECTION (Prompt 50 Requirement 4)
      ======================================== */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs font-mono text-amber-900 shadow-sm">
        <div className="font-bold uppercase tracking-wider text-amber-800 mb-1 flex items-center justify-between">
          <span>🔍 PYQ Forensic Debugger (Prompt 50)</span>
          <span className="bg-amber-200 px-2 py-0.5 rounded text-[10px]">Active Runtime Diagnostic</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
          <div><span className="text-amber-700">Pathname:</span> {location.pathname}</div>
          <div><span className="text-amber-700">Search:</span> {location.search || "(none)"}</div>
          <div><span className="text-amber-700">Resolved Subject:</span> {selectedSubject || "(None)"}</div>
          <div><span className="text-amber-700">Exam Code:</span> {activeExamCode}</div>
          <div><span className="text-amber-700">Selected View:</span> {view}</div>
          <div><span className="text-amber-700">Loading Status:</span> {questionsLoading ? "Loading..." : (loading ? "Filter Loading..." : "Idle")}</div>
          <div><span className="text-amber-700">Question Count:</span> {questions.length} (Total: {totalQuestions})</div>
          <div><span className="text-amber-700">API/Render Error:</span> {error || "None"}</div>
        </div>
      </div>
      {/* ========================================
          HERO
      ======================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
            <BookOpen size={14} />
            NEETVault PYQ Bank
          </div>

          <div className="mt-5 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-black tracking-tight md:text-5xl">
                Previous Year
                <span className="text-emerald-400"> Questions</span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                {isJeeAdvancedRoute
                  ? "Practice authentic JEE Advanced previous year questions by subject, year and chapter, or attempt an entire paper in exam mode."
                  : isJeemainRoute
                    ? "Practice authentic JEE Main previous year questions by subject, year and chapter, or attempt an entire paper in exam mode."
                    : isUpscRoute
                      ? "Practice authentic UPSC CSE previous year questions by subject, year and chapter, or attempt an entire paper in exam mode."
                      : "Practice authentic NEET previous year questions by subject, year and chapter, or attempt an entire paper in exam mode."}
              </p>
            </div>

            <div className="hidden h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.06] lg:flex">
              <FileQuestion size={45} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
      </section>

      {/* ========================================
          ERROR
      ======================================== */}

      {error && (
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-5 py-4">
          <div>
            <p className="text-sm font-bold text-red-700">
              Something went wrong
            </p>

            <p className="mt-1 text-sm text-red-600">{error}</p>
          </div>

          <button
            type="button"
            onClick={() => setError("")}
            className="text-xs font-bold text-red-600"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================
          HOME
      ======================================== */}

      {view === "home" && (
        <>
          {/* SUBJECTS */}

          <section>
            <div className="mb-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">
                    Subject-wise PYQs
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Choose a subject and start targeted preparation.
                  </p>
                </div>

                <span className="hidden rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500 sm:block">
                  {subjects.length} Subjects
                </span>
              </div>
            </div>

            {subjects.length === 0 ? (
              <EmptyState
                title="No PYQ subjects available"
                description="PYQs will appear here once the admin adds them to the question bank."
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {subjects.map((item) => {
                  const subject = typeof item === 'object' ? item.name : item;
                  const count = typeof item === 'object' ? (item.count || 0) : null;
                  const config = subjectConfig[subject];

                  const Icon = config?.icon || BookOpen;

                  return (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => handleSubjectChange(subject)}
                      className="group rounded-[2rem] border border-slate-200 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                          <Icon size={27} />
                        </div>

                        {count !== null && (
                          <span className="rounded-xl bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                            {count} {count === 1 ? 'Question' : 'Questions'}
                          </span>
                        )}

                        <ChevronRight
                          size={21}
                          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                        />
                      </div>

                      <h3 className="mt-6 text-xl font-black text-slate-900">
                        {subject}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {subject === "Mathematics"
                          ? (isJeeAdvancedRoute
                              ? "Practice JEE Advanced Mathematics previous year questions."
                              : "Practice JEE Main Mathematics previous year questions.")
                          : (config?.description ||
                              "Practice previous year questions.")}
                      </p>

                      <div className="mt-6 inline-flex items-center gap-2 text-sm font-black text-emerald-600">
                        Explore Questions
                        <ArrowRightIcon />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* FULL PAPERS */}

          <section>
            <div className="mb-5">
              <h2 className="text-2xl font-black text-slate-900">
                {fullPapersHeading}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Attempt complete previous year papers.
              </p>
            </div>

            {years.length === 0 ? (
              <EmptyState
                title="No previous year papers available"
                description="Complete papers will appear here after PYQs are imported."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {years.map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => openFullPaper(year)}
                    className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <CalendarDays size={22} />
                      </div>

                      <div>
                        <p className="text-lg font-black text-slate-900">
                          {examTitlePrefix} {year}
                        </p>

                        <p className="mt-0.5 text-xs font-semibold text-slate-400">
                          Complete Paper
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={19}
                      className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* ========================================
          QUESTION LIST
      ======================================== */}

      {view === "questions" && (
        <section className="space-y-5">
          {/* TOP BAR */}

          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={goBack}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
                >
                  <ArrowLeft size={20} />
                </button>

                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    {selectedSubject ? selectedSubject : `${examTitlePrefix} ${selectedYear}`}
                  </h2>

                  <p className="mt-1 text-xs font-semibold text-slate-400">
                    {selectedChapter
                      ? selectedChapter
                      : selectedSubject
                        ? selectedYear
                          ? `${examTitlePrefix} ${selectedYear} • Subject-wise PYQs`
                          : "Subject-wise PYQs"
                        : "Complete Previous Year Paper"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-700">
                  <FileText size={17} />
                  {totalQuestions} Questions
                </div>

                {questions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSolverOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
                  >
                    <Play size={16} fill="currentColor" />
                    Start Solving
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* FILTER BAR */}

          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
              {/* SEARCH */}

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search questions..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              {/* SUBJECT */}

              <SelectBox
                value={selectedSubject}
                options={subjects}
                placeholder="All Subjects"
                onChange={handleSubjectChange}
              />

              {/* YEAR */}

              <SelectBox
                value={selectedYear}
                options={years}
                placeholder="All Years"
                onChange={handleYearChange}
              />

              {/* CHAPTER */}

              <div className="relative">
                <select
                  value={selectedChapter}
                  disabled={!selectedSubject || chaptersLoading}
                  onChange={(event) => handleChapterChange(event.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-10 text-sm font-bold text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {chaptersLoading
                      ? "Loading chapters..."
                      : selectedSubject
                        ? "All Chapters"
                        : "Select Subject First"}
                  </option>

                  {chapters.map((chapter) => (
                    <option key={chapter} value={chapter}>
                      {chapter}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              {/* REFRESH */}

              <button
                type="button"
                onClick={() =>
                  loadQuestions({
                    subject: selectedSubject,
                    year: selectedYear,
                    chapter: selectedChapter,
                    pageNumber: page,
                  })
                }
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>

          {/* LOADING */}

          {questionsLoading && (
            <div className="flex min-h-[35vh] items-center justify-center rounded-[2rem] border border-slate-200 bg-white">
              <div className="text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-emerald-600"
                />

                <p className="mt-4 text-sm font-bold text-slate-600">
                  Loading questions...
                </p>
              </div>
            </div>
          )}

          {/* QUESTIONS */}

          {!questionsLoading && visibleQuestions.length > 0 && (
            <div className="space-y-4">
              {visibleQuestions.map((question, index) => (
                <article
                  key={question._id || index}
                  className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-200 hover:shadow-lg md:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white">
                        #{ (page - 1) * QUESTIONS_PER_PAGE + index + 1 }
                      </span>

                      {question.examYear && (
                        <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-[11px] font-black text-purple-700">
                          {isUpscRoute ? "UPSC CSE" : (isJeeAdvancedRoute ? "JEE Advanced" : (isJeemainRoute ? "JEE Main" : "NEET"))} {question.examYear} · Q{question.questionNumber || '—'}
                        </span>
                      )}

                      <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-black text-emerald-700">
                        {question.subject}
                      </span>

                      {question.chapter && (
                        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-black text-blue-700">
                          {question.chapter}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-6 text-base font-bold leading-8 text-slate-800 md:text-lg">
                    {question.questionText}
                  </h3>

                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    {question.options?.map((option, optionIndex) => (
                      <div
                        key={option.label || optionIndex}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700"
                      >
                        <span className="mr-2 font-black text-emerald-600">
                          {option.label ||
                            String.fromCharCode(65 + optionIndex)}
                          .
                        </span>

                        {option.text}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* EMPTY */}

          {!questionsLoading && visibleQuestions.length === 0 && (
            <EmptyState
              title="No PYQs found"
              description={
                search
                  ? "No questions match your search."
                  : "There are currently no PYQs available for this selection."
              }
              action={search ? () => setSearch("") : undefined}
              actionLabel={search ? "Clear Search" : undefined}
            />
          )}

          {/* PAGINATION */}

          {!questionsLoading && questions.length > 0 && totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
              <p className="text-sm font-semibold text-slate-500">
                Showing{" "}
                <span className="font-black text-slate-900">
                  {(page - 1) * QUESTIONS_PER_PAGE + 1}
                </span>
                {" - "}
                <span className="font-black text-slate-900">
                  {Math.min(page * QUESTIONS_PER_PAGE, totalQuestions)}
                </span>{" "}
                of{" "}
                <span className="font-black text-slate-900">
                  {totalQuestions}
                </span>{" "}
                questions
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-black text-emerald-700">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========================================
          INFO
      ======================================== */}

      {view === "home" && (
        <section className="rounded-[2rem] border border-emerald-100 bg-gradient-to-r from-emerald-50 to-cyan-50 p-6 md:p-7">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
              <Sparkles size={21} />
            </div>

            <div>
              <h3 className="font-black text-slate-900">Practice smarter</h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Solve previous year questions regularly, identify weak chapters
                and revisit your bookmarked questions for stronger retention.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

// ==========================================
// SELECT BOX
// ==========================================

const SelectBox = ({ value, options, placeholder, onChange }) => {
  const safeOptions = Array.isArray(options) ? options : [];

  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-10 text-sm font-bold text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
      >
        <option value="">{placeholder}</option>

        {safeOptions.map((option, index) => {
          if (option === null || option === undefined) return null;

          const optionValue = typeof option === "string" ? option : (option?.name ?? String(option));
          const optionLabel = typeof option === "string" ? option : (option?.name ?? String(option));
          const optionCount = typeof option === "object" && option !== null && option.count !== undefined ? ` (${option.count})` : "";
          const uniqueKey = typeof option === "string" ? option : (option?.name ?? `option-${index}`);

          return (
            <option key={uniqueKey} value={optionValue}>
              {optionLabel}{optionCount}
            </option>
          );
        })}
      </select>

      <ChevronDown
        size={17}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
};

// ==========================================
// EMPTY STATE
// ==========================================

const EmptyState = ({ title, description, action, actionLabel }) => {
  return (
    <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <FileQuestion size={28} />
      </div>

      <h3 className="mt-5 text-xl font-black text-slate-900">{title}</h3>

      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
        {description}
      </p>

      {action && (
        <button
          type="button"
          onClick={action}
          className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

// ==========================================
// ARROW ICON
// ==========================================

const ArrowRightIcon = () => <ChevronRight size={16} />;

export default PYQBank;
