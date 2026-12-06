import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import {
  BookOpen,
  Calendar,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  FileText,
  Layers,
  ArrowLeft,
  Sparkles,
  Info,
  CheckCircle,
  Tag
} from "lucide-react";

const CurrentAffairsPage = () => {
  const [activeTab, setActiveTab] = useState("daily"); // "daily" | "editorials" | "archives"
  const [categories, setCategories] = useState([]);
  const [archives, setArchives] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedGsPaper, setSelectedGsPaper] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonthYear, setSelectedMonthYear] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected Article for Detail View
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [bookmarks, setBookmarks] = useState({});

  const gsPapers = ["All", "GS Paper I", "GS Paper II", "GS Paper III", "GS Paper IV", "Prelims Only"];

  const fetchCategoriesAndArchives = async () => {
    try {
      const [catRes, archRes] = await Promise.all([
        api.get("/current-affairs/categories"),
        api.get("/current-affairs/archives"),
      ]);
      setCategories(catRes.data.data || []);
      setArchives(archRes.data.data || []);
    } catch (err) {
      console.error("Failed to load metadata", err);
    }
  };

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (selectedCategory && selectedCategory !== "All") params.category = selectedCategory;
      if (selectedGsPaper && selectedGsPaper !== "All") params.gsPaper = selectedGsPaper;
      if (selectedDate) params.date = selectedDate;
      if (selectedMonthYear) params.monthYear = selectedMonthYear;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (activeTab === "editorials") params.isEditorial = "true";

      const res = await api.get("/current-affairs", { params });
      const data = res.data.data;
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load current affairs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategoriesAndArchives();
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [activeTab, selectedCategory, selectedGsPaper, selectedDate, selectedMonthYear]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchArticles();
  };

  const toggleBookmark = (articleId) => {
    setBookmarks((prev) => ({
      ...prev,
      [articleId]: !prev[articleId],
    }));
  };

  if (selectedArticle) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8 animate-fadeIn">
        <button
          onClick={() => setSelectedArticle(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft size={16} /> Back to Current Affairs
        </button>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 sm:p-10 text-white">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest text-blue-300">
              <span className="rounded-lg bg-blue-500/20 px-3 py-1 text-blue-200 border border-blue-400/30">
                {selectedArticle.category}
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1 text-white">
                {selectedArticle.relevantGsPaper}
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Calendar size={14} />
                {new Date(selectedArticle.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-black leading-tight sm:text-3xl lg:text-4xl text-white">
              {selectedArticle.title}
            </h1>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-300">
              <span>Source: <strong className="text-white">{selectedArticle.sourceName}</strong></span>
              <a
                href={selectedArticle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-blue-300 hover:text-blue-200 transition"
              >
                Original Source Link <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* Summary */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-6">
              <h3 className="text-xs font-black uppercase tracking-wider text-blue-900">Executive Summary</h3>
              <p className="mt-2 text-base leading-relaxed text-slate-800 font-medium">
                {selectedArticle.summary}
              </p>
            </div>

            {/* Detailed Explanation */}
            <div className="space-y-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <BookOpen size={18} className="text-blue-600" /> Detailed Explanation
              </h3>
              <div className="prose max-w-none text-slate-700 leading-relaxed space-y-4 whitespace-pre-line text-sm sm:text-base">
                {selectedArticle.detailedExplanation}
              </div>
            </div>

            {/* Editorial Specific Analysis */}
            {selectedArticle.isEditorial && selectedArticle.editorialDetails && (
              <div className="space-y-6 rounded-2xl border border-indigo-100 bg-indigo-50/30 p-6">
                <h3 className="text-base font-black text-indigo-900 flex items-center gap-2">
                  <Sparkles size={20} className="text-indigo-600" /> Editorial Comprehensive Breakdown
                </h3>

                {selectedArticle.editorialDetails.background && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-800">Background</h4>
                    <p className="mt-1 text-sm text-slate-700">{selectedArticle.editorialDetails.background}</p>
                  </div>
                )}

                {selectedArticle.editorialDetails.keyArguments?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-800">Key Arguments</h4>
                    <ul className="mt-2 space-y-1.5 list-disc list-inside text-sm text-slate-700">
                      {selectedArticle.editorialDetails.keyArguments.map((arg, idx) => (
                        <li key={idx}>{arg}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedArticle.editorialDetails.challenges?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-800">Challenges</h4>
                    <ul className="mt-2 space-y-1.5 list-disc list-inside text-sm text-slate-700">
                      {selectedArticle.editorialDetails.challenges.map((chal, idx) => (
                        <li key={idx}>{chal}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedArticle.editorialDetails.governmentPerspective && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-800">Government Perspective</h4>
                    <p className="mt-1 text-sm text-slate-700">{selectedArticle.editorialDetails.governmentPerspective}</p>
                  </div>
                )}

                {selectedArticle.editorialDetails.wayForward && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-800">Way Forward</h4>
                    <p className="mt-1 text-sm text-slate-700">{selectedArticle.editorialDetails.wayForward}</p>
                  </div>
                )}

                {selectedArticle.editorialDetails.practiceQuestions?.length > 0 && (
                  <div className="rounded-xl bg-white p-5 border border-indigo-100 shadow-sm">
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-900">Mains Practice Questions</h4>
                    <ol className="mt-3 space-y-2 list-decimal list-inside text-sm font-bold text-slate-800">
                      {selectedArticle.editorialDetails.practiceQuestions.map((q, idx) => (
                        <li key={idx} className="leading-relaxed">{q}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {/* UPSC Relevance & Prelims Facts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              {selectedArticle.upscRelevance && (
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle size={16} className="text-emerald-600" /> UPSC Relevance
                  </h4>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed font-medium">
                    {selectedArticle.upscRelevance}
                  </p>
                </div>
              )}

              {selectedArticle.prelimsFacts?.length > 0 && (
                <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <Layers size={16} className="text-amber-600" /> Prelims High-Yield Facts
                  </h4>
                  <ul className="mt-2 space-y-1.5 list-disc list-inside text-sm text-slate-700">
                    {selectedArticle.prelimsFacts.map((fact, idx) => (
                      <li key={idx}>{fact}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Keywords */}
            {selectedArticle.keywords?.length > 0 && (
              <div className="pt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1"><Tag size={12} /> Keywords:</span>
                {selectedArticle.keywords.map((kw, idx) => (
                  <span key={idx} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 sm:p-10 text-white shadow-2xl">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-200 backdrop-blur-md mb-4">
            <Sparkles size={14} className="text-blue-400" /> UPSC CSE Current Affairs Module
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Daily & Monthly Current Affairs
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            Prepare for UPSC Civil Services with national and international developments, government schemes, economy, environment, and expert editorial analysis. Verified sources with complete prelims facts & mains linkages.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="mt-6 flex items-center gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search articles, keywords, schemes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 pl-11 text-sm text-white placeholder-slate-400 backdrop-blur-md focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <button
          onClick={() => { setActiveTab("daily"); setSelectedMonthYear(""); }}
          className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-black transition ${
            activeTab === "daily" && !selectedMonthYear
              ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <BookOpen size={16} /> Daily Feed
        </button>
        <button
          onClick={() => { setActiveTab("editorials"); setSelectedMonthYear(""); }}
          className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-black transition ${
            activeTab === "editorials"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <FileText size={16} /> Editorial Analysis
        </button>
        <div className="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 px-3 py-1.5">
          <Calendar size={16} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500">Monthly Archive:</span>
          <select
            value={selectedMonthYear}
            onChange={(e) => { setSelectedMonthYear(e.target.value); setActiveTab("archives"); }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Month</option>
            {archives.map((arch) => (
              <option key={arch._id} value={arch._id}>
                {arch._id} ({arch.count} articles)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filters & Category Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Categories */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2 mb-4">
              <Filter size={14} /> Categories ({categories.length})
            </h3>
            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedCategory("All")}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-black transition ${
                  selectedCategory === "All"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>All Categories</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.category}
                  onClick={() => setSelectedCategory(cat.category)}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    selectedCategory === cat.category
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-left truncate pr-2">{cat.category}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                    selectedCategory === cat.category ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sub Filters (GS Paper & Date) */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500">GS Paper:</span>
              <select
                value={selectedGsPaper}
                onChange={(e) => setSelectedGsPaper(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {gsPapers.map((paper) => (
                  <option key={paper} value={paper}>{paper}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500">Date:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate("")}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Clear Date
                </button>
              )}
            </div>
          </div>

          {/* Loading & Error States */}
          {loading && (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-500 font-bold shadow-sm">
              Loading Current Affairs...
            </div>
          )}

          {error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-600 font-bold shadow-sm">
              Error: {error}
            </div>
          )}

          {/* Articles List / Empty State */}
          {!loading && !error && articles.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Info size={28} />
              </div>
              <h3 className="text-lg font-black text-slate-900">Current Affairs</h3>
              <p className="max-w-md mx-auto text-sm text-slate-500 leading-relaxed">
                Prepare for UPSC with national and international developments, government schemes, economy, environment and editorial analysis.
              </p>
              <p className="text-sm font-bold text-slate-700 pt-2">
                No current-affairs articles are available at the moment for this filter.
              </p>
            </div>
          )}

          {!loading && !error && articles.length > 0 && (
            <div className="space-y-4">
              {articles.map((article) => {
                const isBookmarked = bookmarks[article._id];
                return (
                  <div
                    key={article._id}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-xl hover:border-blue-200"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-blue-50 px-3 py-1 text-blue-700 font-black">
                          {article.category}
                        </span>
                        <span className="rounded-lg bg-slate-100 px-3 py-1 text-slate-600">
                          {article.relevantGsPaper}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Calendar size={13} />
                          {new Date(article.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                        <button
                          onClick={() => toggleBookmark(article._id)}
                          className={`rounded-xl p-1.5 transition ${
                            isBookmarked ? "bg-amber-50 text-amber-600" : "text-slate-400 hover:bg-slate-100"
                          }`}
                          title="Bookmark Article"
                        >
                          {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                        </button>
                      </div>
                    </div>

                    <h2
                      onClick={() => setSelectedArticle(article)}
                      className="cursor-pointer text-lg sm:text-xl font-black text-slate-900 group-hover:text-blue-600 transition leading-snug"
                    >
                      {article.title}
                    </h2>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
                      {article.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                      <div className="text-xs text-slate-400">
                        Source: <strong className="text-slate-700">{article.sourceName}</strong>
                      </div>
                      <div className="flex items-center gap-3">
                        <a
                          href={article.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition"
                        >
                          Source Link <ExternalLink size={13} />
                        </a>
                        <button
                          onClick={() => setSelectedArticle(article)}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-4 py-2 text-xs font-black text-blue-600 transition hover:bg-blue-600 hover:text-white"
                        >
                          Read Detailed Analysis <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrentAffairsPage;
