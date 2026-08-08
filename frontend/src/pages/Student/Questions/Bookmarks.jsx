import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileQuestion,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import questionService from "../../../services/questionService";

const Bookmarks = () => {
  const navigate = useNavigate();

  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [removingId, setRemovingId] = useState(null);

  // ==========================================
  // LOAD BOOKMARKS
  // ==========================================

  const loadBookmarks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await questionService.getMyBookmarks();

      const data =
        response?.data?.bookmarks ??
        response?.data?.results ??
        response?.data ??
        [];

      setBookmarks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Bookmarks loading failed:", err);

      setError(
        err?.response?.data?.message || "Unable to load your bookmarks.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookmarks();
  }, []);

  // ==========================================
  // NORMALIZE BOOKMARK
  // ==========================================

  const getQuestion = (bookmark) => {
    return bookmark?.question || bookmark?.questionId || bookmark;
  };

  const getQuestionId = (bookmark) => {
    const question = getQuestion(bookmark);

    return question?._id || bookmark?._id || null;
  };

  const getSubject = (bookmark) => {
    const question = getQuestion(bookmark);

    return question?.subject || "Unknown";
  };

  const getChapter = (bookmark) => {
    const question = getQuestion(bookmark);

    return question?.chapter || "General";
  };

  const getQuestionText = (bookmark) => {
    const question = getQuestion(bookmark);

    return (
      question?.questionText ||
      question?.question ||
      "Question content unavailable"
    );
  };

  const getQuestionType = (bookmark) => {
    const question = getQuestion(bookmark);

    return question?.questionType || "PRACTICE";
  };

  const getExamYear = (bookmark) => {
    const question = getQuestion(bookmark);

    return question?.examYear || null;
  };

  // ==========================================
  // SUBJECTS
  // ==========================================

  const subjects = useMemo(() => {
    const values = bookmarks
      .map(getSubject)
      .filter((value) => value && value !== "Unknown");

    return ["All", ...new Set(values)];
  }, [bookmarks]);

  // ==========================================
  // FILTER
  // ==========================================

  const filteredBookmarks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookmarks.filter((bookmark) => {
      const questionText = getQuestionText(bookmark).toLowerCase();

      const chapter = getChapter(bookmark).toLowerCase();

      const currentSubject = getSubject(bookmark);

      const matchesSearch =
        !query ||
        questionText.includes(query) ||
        chapter.includes(query) ||
        currentSubject.toLowerCase().includes(query);

      const matchesSubject = subject === "All" || currentSubject === subject;

      return matchesSearch && matchesSubject;
    });
  }, [bookmarks, search, subject]);

  // ==========================================
  // REMOVE BOOKMARK
  // ==========================================

  const removeBookmark = async (bookmark) => {
    const questionId = getQuestionId(bookmark);

    if (!questionId) return;

    /*
     * We deliberately do not make a fake local-only
     * removal. The bookmark must be removed from the
     * backend so that it remains consistent across
     * devices/sessions.
     *
     * This requires a backend DELETE endpoint.
     */

    try {
      setRemovingId(questionId);

      /*
       * This endpoint should be implemented by the
       * bookmark backend:
       *
       * DELETE /questions/bookmarks/:questionId
       */

      await questionService.removeBookmark(questionId);

      setBookmarks((previous) =>
        previous.filter((item) => getQuestionId(item) !== questionId),
      );
    } catch (err) {
      console.error("Bookmark removal failed:", err);

      setError(
        err?.response?.data?.message || "Unable to remove this bookmark.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  // ==========================================
  // OPEN QUESTION
  // ==========================================

  const openQuestion = (bookmark) => {
    const questionId = getQuestionId(bookmark);

    if (!questionId) return;

    navigate(`/questions/${questionId}`);
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
            <RefreshCw size={25} className="animate-spin text-emerald-600" />
          </div>

          <p className="text-sm font-semibold text-slate-500">
            Loading your bookmarks...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error && !bookmarks.length) {
    return (
      <div className="mx-auto max-w-3xl py-12">
        <div className="rounded-[2rem] border border-red-100 bg-red-50 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <Bookmark size={25} />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            Bookmarks unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>

          <button
            type="button"
            onClick={loadBookmarks}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* ========================================
          HERO
      ======================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-900 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-amber-300">
            <Bookmark size={14} fill="currentColor" />
            Saved Questions
          </div>

          <div className="mt-5 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-black tracking-tight md:text-5xl">
                Your bookmarked
                <span className="text-emerald-400"> questions</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 md:text-base">
                Keep important questions saved for revision and revisit them
                whenever you need focused practice.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 backdrop-blur">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                <Bookmark size={21} />
              </div>

              <div>
                <p className="text-2xl font-black">{bookmarks.length}</p>

                <p className="text-xs text-slate-400">Saved questions</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
      </section>

      {/* ========================================
          SEARCH + FILTER
      ======================================== */}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search saved questions, chapters or subjects..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {subjects.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSubject(item)}
                className={`whitespace-nowrap rounded-xl px-4 py-3 text-sm font-bold transition ${
                  subject === item
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================
          ERROR BANNER
      ======================================== */}

      {error && bookmarks.length > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-5 py-4">
          <p className="text-sm font-semibold text-red-700">{error}</p>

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
          EMPTY STATE
      ======================================== */}

      {bookmarks.length === 0 ? (
        <section className="rounded-[2rem] border border-dashed border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-amber-500">
            <Bookmark size={34} strokeWidth={1.8} />
          </div>

          <h2 className="mt-6 text-2xl font-black text-slate-900">
            No bookmarks yet
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-500">
            While solving Practice or PYQ questions, use the bookmark button to
            save questions that you want to revise later.
          </p>

          <button
            type="button"
            onClick={() => navigate("/questions/practice")}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            Start Practice
            <ArrowRight size={17} />
          </button>
        </section>
      ) : filteredBookmarks.length === 0 ? (
        <section className="rounded-[2rem] border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Search size={27} />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            No matching questions
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try another search term or subject.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSubject("All");
            }}
            className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Clear Filters
          </button>
        </section>
      ) : (
        /* ========================================
           QUESTION GRID
        ======================================== */

        <section className="grid gap-5 xl:grid-cols-2">
          {filteredBookmarks.map((bookmark, index) => {
            const questionId = getQuestionId(bookmark);

            const currentSubject = getSubject(bookmark);

            const currentChapter = getChapter(bookmark);

            const type = getQuestionType(bookmark);

            const year = getExamYear(bookmark);

            return (
              <article
                key={questionId || bookmark?._id || index}
                className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl md:p-7"
              >
                {/* Top */}

                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-emerald-700">
                      {currentSubject}
                    </span>

                    <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-black text-blue-700">
                      {currentChapter}
                    </span>

                    {type === "PYQ" && (
                      <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-[11px] font-black text-purple-700">
                        PYQ
                        {year ? ` ${year}` : ""}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    title="Remove bookmark"
                    disabled={removingId === questionId}
                    onClick={() => removeBookmark(bookmark)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {removingId === questionId ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>

                {/* Question */}

                <div className="mt-6 flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-black text-slate-500">
                    {index + 1}
                  </div>

                  <p className="text-[15px] font-bold leading-7 text-slate-800">
                    {getQuestionText(bookmark)}
                  </p>
                </div>

                {/* Footer */}

                <div className="mt-7 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <BookOpen size={15} />
                    Saved for revision
                  </div>

                  <button
                    type="button"
                    onClick={() => openQuestion(bookmark)}
                    disabled={!questionId}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Practice Question
                    <ArrowRight size={16} />
                  </button>
                </div>

                <div className="pointer-events-none absolute -bottom-16 -right-16 h-32 w-32 rounded-full bg-emerald-500/5 blur-2xl transition group-hover:bg-emerald-500/10" />
              </article>
            );
          })}
        </section>
      )}

      {/* ========================================
          REVISION TIP
      ======================================== */}

      {bookmarks.length > 0 && (
        <section className="rounded-[2rem] border border-emerald-100 bg-gradient-to-r from-emerald-50 to-cyan-50 p-6 md:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
              <Sparkles size={21} />
            </div>

            <div>
              <h3 className="font-black text-slate-900">Smart Revision Tip</h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Revisit your saved questions regularly instead of only solving
                new questions. Consistent revision improves retention.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Bookmarks;
