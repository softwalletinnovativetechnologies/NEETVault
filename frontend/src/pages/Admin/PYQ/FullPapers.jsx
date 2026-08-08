import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Atom,
  FlaskConical,
  CalendarDays,
  FileText,
  Loader2,
  RefreshCw,
  ArrowLeft,
  Layers3,
  Eye,
} from "lucide-react";

import questionService from "../../../services/questionService";

/* =========================================================
   CONSTANTS
========================================================= */

const SUBJECT_ORDER = ["Biology", "Physics", "Chemistry"];

const SUBJECT_CONFIG = {
  Biology: {
    icon: BookOpen,
    description: "Biology PYQs",
  },

  Physics: {
    icon: Atom,
    description: "Physics PYQs",
  },

  Chemistry: {
    icon: FlaskConical,
    description: "Chemistry PYQs",
  },
};

/* =========================================================
   FULL PAPERS
========================================================= */

const FullPapers = () => {
  const navigate = useNavigate();

  /* =======================================================
     STATE
  ======================================================= */

  const [papers, setPapers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");

  const [selectedYear, setSelectedYear] = useState("ALL");

  const [selectedSubject, setSelectedSubject] = useState("ALL");

  /* =======================================================
     CURRENT YEAR
  ======================================================= */

  const currentYear = new Date().getFullYear();

  /* =======================================================
     LAST 10 YEARS
     
     Example in 2026:
     2026
     2025
     2024
     ...
     2017
  ======================================================= */

  const availableYears = useMemo(() => {
    return Array.from({ length: 10 }, (_, index) => currentYear - index);
  }, [currentYear]);

  /* =======================================================
     FETCH FULL PAPERS
  ======================================================= */

  const fetchPapers = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await questionService.getPYQFullPaperStructure();

      console.log("========== FULL PAPERS API ==========");
      console.log("FULL PAPERS RESPONSE:", response);

      /*
        Backend response can be:

        {
          success: true,
          data: [...]
        }

        OR

        {
          success: true,
          data: {
            papers: [...]
          }
        }
      */

      const responseData = response?.data;

      let normalizedData = [];

      if (Array.isArray(responseData)) {
        normalizedData = responseData;
      } else if (Array.isArray(responseData?.papers)) {
        normalizedData = responseData.papers;
      } else if (Array.isArray(responseData?.data)) {
        normalizedData = responseData.data;
      }

      /*
        Normalize every paper so frontend never crashes
      */

      const normalizedPapers = normalizedData.map((paper) => {
        const subjects = Array.isArray(paper?.subjects) ? paper.subjects : [];

        const normalizedSubjects = subjects.map((subject) => ({
          subject: subject?.subject || "",
          questionCount: Number(
            subject?.questionCount ||
              subject?.count ||
              subject?.totalQuestions ||
              0,
          ),
        }));

        const calculatedTotal = normalizedSubjects.reduce(
          (total, subject) => total + Number(subject.questionCount || 0),
          0,
        );

        return {
          ...paper,

          year: paper?.year ?? paper?.examYear ?? "",

          subjects: normalizedSubjects,

          totalQuestions: Number(paper?.totalQuestions) || calculatedTotal || 0,
        };
      });

      console.log("NORMALIZED FULL PAPERS:", normalizedPapers);

      setPapers(normalizedPapers);
    } catch (error) {
      console.error("❌ Full papers fetch error:", error);

      setPapers([]);

      toast.error(
        error?.response?.data?.message || "Unable to load full papers.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    fetchPapers();
  }, []);

  /* =======================================================
     DATABASE YEARS
     
     These are actual years present in database.
     Used internally if needed.
  ======================================================= */

  const databaseYears = useMemo(() => {
    return [
      ...new Set(
        papers
          .map((paper) => Number(paper?.year))
          .filter((year) => Number.isFinite(year)),
      ),
    ].sort((a, b) => b - a);
  }, [papers]);

  /* =======================================================
     TOTAL PYQ QUESTIONS
  ======================================================= */

  const totalQuestions = useMemo(() => {
    return papers.reduce((total, paper) => {
      const paperTotal = Number(paper?.totalQuestions || 0);

      if (paperTotal > 0) {
        return total + paperTotal;
      }

      const subjectTotal = Array.isArray(paper?.subjects)
        ? paper.subjects.reduce(
            (subjectSum, subject) =>
              subjectSum + Number(subject?.questionCount || 0),
            0,
          )
        : 0;

      return total + subjectTotal;
    }, 0);
  }, [papers]);

  /* =======================================================
     FILTERED PAPERS
  ======================================================= */

  const filteredPapers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return papers
      .filter((paper) => {
        /* YEAR FILTER */

        if (selectedYear !== "ALL") {
          if (String(paper?.year) !== String(selectedYear)) {
            return false;
          }
        }

        return true;
      })
      .map((paper) => {
        const subjects = Array.isArray(paper?.subjects) ? paper.subjects : [];

        const filteredSubjects = subjects.filter((item) => {
          /* SUBJECT FILTER */

          if (selectedSubject !== "ALL" && item?.subject !== selectedSubject) {
            return false;
          }

          /* SEARCH FILTER */

          if (!query) {
            return true;
          }

          const yearMatch = String(paper?.year || "")
            .toLowerCase()
            .includes(query);

          const subjectMatch = String(item?.subject || "")
            .toLowerCase()
            .includes(query);

          return yearMatch || subjectMatch;
        });

        return {
          ...paper,
          subjects: filteredSubjects,
        };
      })
      .filter((paper) => paper.subjects.length > 0);
  }, [papers, selectedYear, selectedSubject, search]);

  /* =======================================================
     FILTERED QUESTION COUNT
  ======================================================= */

  const filteredQuestionCount = useMemo(() => {
    return filteredPapers.reduce((total, paper) => {
      return (
        total +
        paper.subjects.reduce(
          (subjectTotal, subject) =>
            subjectTotal + Number(subject?.questionCount || 0),
          0,
        )
      );
    }, 0);
  }, [filteredPapers]);

  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  const clearFilters = () => {
    setSearch("");
    setSelectedYear("ALL");
    setSelectedSubject("ALL");
  };

  /* =======================================================
     VIEW QUESTIONS
  ======================================================= */

  const handleViewQuestions = (year, subject) => {
    navigate(
      `/admin/questions?type=PYQ&year=${encodeURIComponent(
        year,
      )}&subject=${encodeURIComponent(subject)}`,
    );
  };

  /* =======================================================
     RESET TO QUESTION BANK
  ======================================================= */

  const handleBackToQuestionBank = () => {
    navigate("/admin/questions");
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* =================================================
            HERO
        ================================================= */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-7 text-white shadow-xl sm:p-9">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative">
            <button
              type="button"
              onClick={handleBackToQuestionBank}
              className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft size={17} />
              Back to Question Bank
            </button>

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Layers3 size={14} />
                  PYQ Full Papers
                </div>

                <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                  Previous Year Papers
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Browse NEET previous year questions organized automatically by
                  examination year and subject.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchPapers(true)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />

                {refreshing ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>
        </section>

        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={CalendarDays}
            label="Available Years"
            value={availableYears.length}
            description="Last 10 years"
          />

          <StatCard
            icon={FileText}
            label="PYQ Questions"
            value={totalQuestions}
            description="Questions in database"
          />

          <StatCard
            icon={Layers3}
            label="Subjects"
            value={3}
            description="Biology • Physics • Chemistry"
          />
        </section>

        {/* =================================================
            FILTERS
        ================================================= */}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            {/* SEARCH */}

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search year or subject..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            {/* YEAR */}

            <div className="relative min-w-[190px]">
              <CalendarDays
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm font-semibold outline-none transition focus:border-emerald-500 focus:bg-white"
              >
                <option value="ALL">All Years</option>

                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* SUBJECT */}

            <div className="relative min-w-[190px]">
              <Filter
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm font-semibold outline-none transition focus:border-emerald-500 focus:bg-white"
              >
                <option value="ALL">All Subjects</option>

                {SUBJECT_ORDER.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* CLEAR FILTERS */}

            {(search ||
              selectedYear !== "ALL" ||
              selectedSubject !== "ALL") && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* FILTER SUMMARY */}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span>
              Showing{" "}
              <span className="font-black text-slate-800">
                {filteredPapers.length}
              </span>{" "}
              year
              {filteredPapers.length !== 1 ? "s" : ""}
            </span>

            <span className="text-slate-300">•</span>

            <span>
              <span className="font-black text-slate-800">
                {filteredQuestionCount}
              </span>{" "}
              matching questions
            </span>

            {databaseYears.length > 0 && (
              <>
                <span className="text-slate-300">•</span>

                <span>
                  Database years:{" "}
                  <span className="font-black text-slate-800">
                    {databaseYears.join(", ")}
                  </span>
                </span>
              </>
            )}
          </div>
        </section>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (
          <div className="flex min-h-[350px] items-center justify-center rounded-3xl border border-slate-200 bg-white">
            <div className="text-center">
              <Loader2
                size={38}
                className="mx-auto animate-spin text-emerald-500"
              />

              <p className="mt-4 text-sm font-semibold text-slate-600">
                Loading previous year papers...
              </p>
            </div>
          </div>
        )}

        {/* =================================================
            EMPTY STATE
        ================================================= */}

        {!loading && filteredPapers.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <FileText size={30} className="text-slate-400" />
            </div>

            <h3 className="mt-5 text-lg font-black text-slate-900">
              No PYQ papers found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              No previous year questions match the selected filters. Add PYQs
              from the Add Question or Import Questions section.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
              >
                Reset Filters
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/questions/add")}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Add PYQ
              </button>
            </div>
          </div>
        )}

        {/* =================================================
            PAPERS
        ================================================= */}

        {!loading &&
          filteredPapers.map((paper) => {
            const paperQuestionCount = paper.subjects.reduce(
              (total, subject) => total + Number(subject?.questionCount || 0),
              0,
            );

            return (
              <section
                key={String(paper.year)}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                {/* YEAR HEADER */}

                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-5 py-5 sm:px-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg">
                        <CalendarDays size={22} />
                      </div>

                      <div>
                        <h2 className="text-xl font-black text-slate-900">
                          NEET {paper.year}
                        </h2>

                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                          {paperQuestionCount} questions available
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
                      {paperQuestionCount} Questions
                    </div>
                  </div>
                </div>

                {/* SUBJECT CARDS */}

                <div className="grid gap-4 p-5 sm:p-6 lg:grid-cols-3">
                  {SUBJECT_ORDER.map((subject) => {
                    const subjectData = paper.subjects?.find(
                      (item) => item?.subject === subject,
                    );

                    if (!subjectData) {
                      return (
                        <EmptySubjectCard key={subject} subject={subject} />
                      );
                    }

                    return (
                      <SubjectCard
                        key={subject}
                        subject={subject}
                        count={subjectData.questionCount}
                        onClick={() => handleViewQuestions(paper.year, subject)}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
      </div>
    </div>
  );
};

/* =========================================================
   STAT CARD
========================================================= */

const StatCard = ({ icon: Icon, label, value, description }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black text-slate-900">{value}</p>

          {description && (
            <p className="mt-1 text-xs font-medium text-slate-400">
              {description}
            </p>
          )}
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   SUBJECT CARD
========================================================= */

const SubjectCard = ({ subject, count, onClick }) => {
  const config = SUBJECT_CONFIG[subject];

  const Icon = config?.icon || BookOpen;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-2xl border border-slate-200 bg-white p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-500/10"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition group-hover:bg-emerald-50 group-hover:text-emerald-600">
          <Icon size={23} />
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition group-hover:bg-emerald-50 group-hover:text-emerald-600">
          <ChevronRight size={18} />
        </div>
      </div>

      <h3 className="mt-5 text-lg font-black text-slate-900">{subject}</h3>

      <p className="mt-1 text-xs font-medium text-slate-500">
        {config?.description}
      </p>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className="text-2xl font-black text-emerald-600">
            {Number(count || 0)}
          </p>

          <p className="text-xs font-semibold text-slate-400">Questions</p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition group-hover:text-emerald-600">
          <Eye size={15} />
          View
        </span>
      </div>
    </button>
  );
};

/* =========================================================
   EMPTY SUBJECT CARD
========================================================= */

const EmptySubjectCard = ({ subject }) => {
  const config = SUBJECT_CONFIG[subject];

  const Icon = config?.icon || BookOpen;

  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 opacity-70">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-300">
        <Icon size={23} />
      </div>

      <h3 className="mt-5 font-black text-slate-500">{subject}</h3>

      <p className="mt-1 text-xs text-slate-400">No questions added yet.</p>
    </div>
  );
};

export default FullPapers;
