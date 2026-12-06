import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import { 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Lightbulb, 
  CheckCircle2, 
  HelpCircle, 
  FileText, 
  Sparkles,
  ExternalLink,
  Search
} from "lucide-react";

const UPSCPage = ({ title, paperCode }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected optional subject for detailed Paper I & II view
  const [selectedOptional, setSelectedOptional] = useState(null);
  // Search query for optional subjects catalogue or GS topics
  const [searchQuery, setSearchQuery] = useState("");
  // Active paper tab for optional subjects ("PAPER_I" or "PAPER_II")
  const [activePaperTab, setActivePaperTab] = useState("PAPER_I");

  // Expanded syllabus subjects for PRELIMS_GS1 / GS papers
  const [expandedSubjects, setExpandedSubjects] = useState({});
  // Expanded topics for detailed study notes
  const [expandedTopics, setExpandedTopics] = useState({});

  // Practice MCQs modal / section state
  const [activeSectionMCQs, setActiveSectionMCQs] = useState({});
  const [mcqLoading, setMcqLoading] = useState(false);

  // Form states for answer writing / practice
  const [answerContent, setAnswerContent] = useState("");
  const [questionId, setQuestionId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const fetchPageData = async () => {
    try {
      setLoading(true);
      setError(null);
      let res;

      if (paperCode === "OPTIONAL") {
        res = await api.get(`/upsc/optional`);
        const subjects = res.data.data || res.data || [];
        setData(subjects);
        if (subjects.length > 0 && !selectedOptional) {
          setSelectedOptional(subjects[0]);
        }
      } else if (["PRELIMS_GS1", "PRELIMS_CSAT", "MAINS_GS1", "MAINS_GS2", "MAINS_GS3", "MAINS_GS4", "MAINS_ESSAY"].includes(paperCode)) {
        res = await api.get(`/upsc/syllabus?paper=${paperCode}`);
        const fetchedData = res.data.data || res.data || [];
        setData(fetchedData);
        // Auto expand all subjects and topics for GS1 so study content, concept explanations, and revision points are immediately visible
        if (fetchedData.length > 0) {
          const initialExpanded = {};
          const initialTopics = {};
          fetchedData.forEach((item, idx) => {
            initialExpanded[idx] = true;
            if (item.topics) {
              item.topics.forEach((_, tIdx) => {
                initialTopics[`${idx}-${tIdx}`] = true;
              });
            }
          });
          setExpandedSubjects(initialExpanded);
          setExpandedTopics(initialTopics);
        }
      } else if (paperCode === "CURRENT_AFFAIRS") {
        res = await api.get(`/current-affairs`);
        setData(res.data.data || res.data || []);
      } else if (paperCode === "PRELIMS_PRACTICE") {
        res = await api.get(`/upsc/practice/quiz?paperCode=${paperCode}`);
        setData(res.data.data || res.data || []);
      } else if (paperCode === "ANSWER_WRITING") {
        const qRes = await api.get(`/upsc/questions?paperCode=ANSWER_WRITING`);
        setData(qRes.data.data || qRes.data || []);
      } else if (paperCode === "MY_EVALUATIONS") {
        res = await api.get(`/upsc/evaluations`);
        setData(res.data.data || res.data || []);
      } else {
        setData([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load content.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedOptional(null);
    setSearchQuery("");
    setActivePaperTab("PAPER_I");
    setExpandedSubjects({});
    setExpandedTopics({});
    fetchPageData();
  }, [paperCode]);

  const toggleSubject = (index) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const toggleTopic = (subjIndex, topicIndex) => {
    const key = `${subjIndex}-${topicIndex}`;
    setExpandedTopics((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setSubmitMessage("");
      let resolvedQuestionId = questionId.trim();
      if (!resolvedQuestionId) {
        try {
          const qRes = await api.get(`/upsc/questions?paperCode=${paperCode === "ANSWER_WRITING" ? "MAINS_GS1" : paperCode}`);
          const fetchedList = qRes.data.data || qRes.data || [];
          if (fetchedList.length > 0 && fetchedList[0]._id) {
            resolvedQuestionId = fetchedList[0]._id;
          }
        } catch (e) {
          // ignore
        }
      }

      await api.post(`/upsc/answers/submit`, {
        questionId: resolvedQuestionId || undefined,
        answerContent,
        examinationYear: 2026,
        paperCode: paperCode === "ANSWER_WRITING" ? "MAINS_GS1" : paperCode
      });
      setSubmitMessage("Answer submitted successfully!");
      setAnswerContent("");
      fetchPageData();
    } catch (err) {
      setSubmitMessage(err.response?.data?.message || "Failed to submit answer.");
    } finally {
      setSubmitting(false);
    }
  };

  const requestEvaluation = async (answerId) => {
    try {
      await api.post(`/upsc/ai/feedback`, { answerId });
      fetchPageData();
    } catch (err) {
      alert("Failed to request AI evaluation.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Loading {title} study content from database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 p-6 rounded-xl text-center">
          <p className="text-red-600 font-semibold text-lg mb-2">Error Loading Content</p>
          <p className="text-red-500 text-sm">{error}</p>
          <button 
            onClick={fetchPageData}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const filteredSubjects = data.filter((subj) => {
    const nameStr = String(subj?.name ?? subj?.title ?? subj?.subject ?? '');
    const queryStr = String(searchQuery ?? '');
    return nameStr.toLowerCase().includes(queryStr.toLowerCase());
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-6 sm:p-8 rounded-2xl shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-800/60 px-3 py-1 text-xs font-semibold tracking-wider text-blue-200 mb-2 border border-blue-700/50">
            <Sparkles size={13} className="text-amber-400" /> UPSC CSE PREPARATION MODULE
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{title}</h1>
          <p className="text-sm text-blue-200 mt-1">
            Official UPSC Civil Services Examination Syllabus, Comprehensive Study Notes & Practice Material
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-4 py-1.5 bg-blue-800/80 text-blue-100 rounded-full text-xs font-bold border border-blue-700 tracking-wide uppercase">
            {paperCode}
          </span>
          {paperCode === "MAINS_ESSAY" && (
            <a
              href="/upsc/mains/essay/practice"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
            >
              <FileText size={14} /> Essay Practice Workspace
            </a>
          )}
        </div>
      </div>

      {paperCode === "OPTIONAL" && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
              <label className="block text-sm font-bold text-slate-800">
                Optional Subjects Catalogue ({data.length} Available):
              </label>
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject (e.g., History, Public Admin)..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {filteredSubjects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-72 overflow-y-auto p-1">
                {filteredSubjects.map((subj) => (
                  <button
                    key={subj._id}
                    onClick={() => setSelectedOptional(subj)}
                    className={`p-3 rounded-xl text-left text-sm font-semibold transition border ${
                      selectedOptional?._id === subj._id
                        ? "bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-200"
                        : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {subj.name}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 p-4 text-center">No optional subjects found matching "{searchQuery}".</p>
            )}
          </div>
        </div>
      )}

      {paperCode === "ANSWER_WRITING" && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Select Mains Question for Answer Writing</h2>
            {data.length > 0 ? (
              <div className="space-y-4">
                {data.map((q) => (
                  <div
                    key={q._id}
                    onClick={() => setQuestionId(q._id)}
                    className={`p-4 rounded-xl border transition cursor-pointer ${
                      questionId === q._id
                        ? "bg-blue-50/80 border-blue-600 ring-2 ring-blue-600/20 shadow-sm"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                        {q.paperCode || "MAINS_GS1"} • {q.subject || "General Studies"}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">ID: {q._id}</span>
                    </div>
                    <p className="font-semibold text-slate-900 text-base mb-2">{q.questionText}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                      <span>Marks: {q.marks || 10}</span>
                      <span>Exam Year: {q.examYear || 2026}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No questions available. You can enter a Question ID manually below.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Submission History & Evaluation</h2>
            <div className="space-y-4">
              {data.filter(item => item.paperCode === "MAINS_ESSAY").map((sub) => (
                <div key={sub._id} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-sm font-semibold text-slate-800 mb-2">Submitted: {new Date(sub.submittedAt).toLocaleDateString()}</p>
                  <p className="text-sm text-slate-600 mb-3">{sub.answerContent.substring(0, 100)}...</p>
                  {sub.status === "SUBMITTED" && (
                    <button
                      onClick={() => requestEvaluation(sub._id)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                    >
                      Request AI Evaluation
                    </button>
                  )}
                  {sub.status === "EVALUATED" && (
                    <p className="text-xs text-emerald-600 font-bold">Evaluated</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Submit Answer for Evaluation</h2>
            {submitMessage && (
              <div className={`p-3 mb-4 rounded-xl text-sm font-medium ${submitMessage.includes("success") ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
                {submitMessage}
              </div>
            )}
            <form onSubmit={handleAnswerSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Selected Question Database ID (_id)</label>
                <input
                  type="text"
                  value={questionId}
                  onChange={(e) => setQuestionId(e.target.value)}
                  placeholder="Click a question above or enter MongoDB ObjectId"
                  className="w-full p-3 border border-slate-200 rounded-xl font-mono text-sm bg-slate-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Your Answer Content</label>
                <textarea
                  rows="6"
                  value={answerContent}
                  onChange={(e) => setAnswerContent(e.target.value)}
                  placeholder="Write your detailed mains answer here..."
                  className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-sm transition disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Answer"}
              </button>
            </form>
          </div>
        </div>
      )}

      {paperCode === "OPTIONAL" && selectedOptional ? (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">{selectedOptional.name}</h2>
                <p className="text-sm text-slate-600">Official UPSC Civil Services Examination Optional Subject Syllabus.</p>
              </div>
              <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl">
                <button
                  onClick={() => setActivePaperTab("PAPER_I")}
                  className={`px-4 py-2 text-sm font-bold rounded-lg transition ${
                    activePaperTab === "PAPER_I"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Paper I
                </button>
                <button
                  onClick={() => setActivePaperTab("PAPER_II")}
                  className={`px-4 py-2 text-sm font-bold rounded-lg transition ${
                    activePaperTab === "PAPER_II"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Paper II
                </button>
              </div>
            </div>

            <div className="mt-4">
              {activePaperTab === "PAPER_I" ? (
                <div className="bg-blue-50/80 p-5 rounded-xl border border-blue-100">
                  <h3 className="font-bold text-blue-900 text-base mb-2">Paper I Overview</h3>
                  <p className="text-sm text-blue-800 leading-relaxed">{selectedOptional.paperI}</p>
                </div>
              ) : (
                <div className="bg-emerald-50/80 p-5 rounded-xl border border-emerald-100">
                  <h3 className="font-bold text-emerald-900 text-base mb-2">Paper II Overview</h3>
                  <p className="text-sm text-emerald-800 leading-relaxed">{selectedOptional.paperII}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {activePaperTab === "PAPER_I" ? "Paper I" : "Paper II"} Detailed Topics & Subtopics
            </h3>
            {selectedOptional.syllabus && selectedOptional.syllabus.length > 0 ? (
              <div className="space-y-4">
                {selectedOptional.syllabus
                  .filter((syl) => syl.paper === activePaperTab)
                  .map((syl, idx) => (
                    <div key={idx} className="space-y-3">
                      {syl.topics && syl.topics.length > 0 ? (
                        syl.topics.map((topic, tIdx) => (
                          <div key={tIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <p className="font-bold text-slate-900 text-base">
                              {topic.order}. {topic.name}
                            </p>
                            {topic.description && (
                              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                                {topic.description}
                              </p>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">No specific topics listed for this paper.</p>
                      )}
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No detailed topics listed.</p>
            )}
          </div>
        </div>
      ) : paperCode !== "OPTIONAL" && paperCode !== "ANSWER_WRITING" && paperCode !== "MAINS_ESSAY" ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold text-slate-800">
              {paperCode === "PRELIMS_GS1" ? "Seven Official Syllabus Areas & Study Content" : "Syllabus & Study Content"} ({filteredSubjects.length} Sections)
            </h2>
          </div>

          {data.length > 0 ? (
            <div className="space-y-4">
              {data.map((item, index) => {
                const isExpanded = expandedSubjects[index] !== false; // Default expanded for GS1
                return (
                  <div key={item._id || index} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition">
                    {/* Syllabus Subject Header */}
                    <div
                      onClick={() => toggleSubject(index)}
                      className="p-5 bg-gradient-to-r from-slate-50 to-blue-50/30 hover:from-slate-100 hover:to-blue-50/60 cursor-pointer flex justify-between items-center border-b border-slate-100 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-base shadow-sm">
                          {index + 1}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                            {item.subject}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {item.topics ? `${item.topics.length} Core Study Topics with Notes & Revision Points` : "Official Syllabus Area"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="hidden sm:inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                          {paperCode}
                        </span>
                        <button className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 shadow-xs">
                          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Topics & Study Content */}
                    {isExpanded && (
                      <div className="p-5 sm:p-6 space-y-6 bg-white">
                        {item.topics && item.topics.length > 0 ? (
                          <div className="space-y-6">
                            {item.topics.map((topic, tIdx) => {
                              const topicKey = `${index}-${tIdx}`;
                              const isTopicExpanded = expandedTopics[topicKey] !== false; // Default expanded

                              return (
                                <div key={tIdx} className="bg-slate-50/80 rounded-xl p-5 border border-slate-200 shadow-xs space-y-4">
                                  <div className="flex justify-between items-start gap-4">
                                    <div className="flex items-start gap-3">
                                      <div className="mt-1 h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                                        {topic.order || tIdx + 1}
                                      </div>
                                      <div>
                                        <h4 className="font-bold text-slate-900 text-base sm:text-lg">
                                          {topic.name}
                                        </h4>
                                        {topic.description && (
                                          <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                                            {topic.description}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => toggleTopic(index, tIdx)}
                                      className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 shrink-0"
                                    >
                                      {isTopicExpanded ? "Hide Details" : "View Study Notes"}
                                    </button>
                                  </div>

                                  {isTopicExpanded && (
                                    <div className="space-y-4 pt-3 border-t border-slate-200/80">
                                      {/* Concept Explanation */}
                                      {topic.conceptExplanation && (
                                        <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-100">
                                          <h5 className="text-xs font-black text-blue-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                                            <Lightbulb size={15} className="text-amber-500" /> Concept Explanation & Analysis
                                          </h5>
                                          <p className="text-sm text-blue-950 leading-relaxed font-normal">
                                            {topic.conceptExplanation}
                                          </p>
                                        </div>
                                      )}

                                      {/* Important Facts */}
                                      {topic.importantFacts && topic.importantFacts.length > 0 && (
                                        <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/60">
                                          <h5 className="text-xs font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                                            <Sparkles size={15} className="text-amber-600" /> Important Facts for Prelims
                                          </h5>
                                          <ul className="space-y-2">
                                            {topic.importantFacts.map((fact, fIdx) => (
                                              <li key={fIdx} className="text-sm text-amber-950 flex items-start gap-2">
                                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-2 shrink-0"></span>
                                                <span className="leading-relaxed">{fact}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {/* Revision Points */}
                                      {topic.revisionPoints && topic.revisionPoints.length > 0 && (
                                        <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200/60">
                                          <h5 className="text-xs font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                                            <CheckCircle2 size={15} className="text-emerald-600" /> Topic-wise Revision Points
                                          </h5>
                                          <ul className="space-y-2">
                                            {topic.revisionPoints.map((point, pIdx) => (
                                              <li key={pIdx} className="text-sm text-emerald-950 flex items-start gap-2">
                                                <CheckCircle2 size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                                                <span className="leading-relaxed">{point}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-500 italic">No topics listed for this section.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
              <BookOpen size={48} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-800 font-bold text-lg">No study records or syllabus sections found for {title}.</p>
              <p className="text-slate-500 text-sm mt-1">Please verify database seeding or backend routes.</p>
            </div>
          )}
        </div>
      ) : paperCode === "MAINS_ESSAY" ? (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Essay Preparation Syllabus</h2>
            <div className="space-y-4">
              {[
                { title: "Essay Writing Fundamentals", desc: "Understanding the art of essay writing, structure, and flow." },
                { title: "Understanding the UPSC Essay Paper", desc: "Decoding the requirements, marking scheme, and expectations." },
                { title: "Essay Structure and Organization", desc: "Planning, outlining, and logical progression of ideas." },
                { title: "Introduction and Thesis Development", desc: "Crafting compelling introductions and clear thesis statements." },
                { title: "Multidimensional Analysis", desc: "Analyzing topics from social, political, economic, and ethical perspectives." },
                { title: "Philosophical and Abstract Essays", desc: "Approaching abstract topics with clarity and depth." },
                { title: "Social and Political Issues", desc: "Current trends, challenges, and policy analysis." },
                { title: "Economic and Developmental Issues", desc: "Growth, sustainability, and inclusive development." },
                { title: "Environment and Technology", desc: "Climate change, digital transformation, and ethics." },
                { title: "Ethics, Governance and Society", desc: "Values, integrity, and administrative accountability." },
                { title: "Examples, Case Studies and Quotations", desc: "Enriching essays with relevant data and perspectives." },
                { title: "Conclusion Writing", desc: "Summarizing effectively and providing a forward-looking conclusion." },
                { title: "Time Management and Presentation", desc: "Structuring time and enhancing readability." },
                { title: "Common Mistakes and Improvement Strategies", desc: "Identifying pitfalls and refining writing skills." }
              ].map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <h3 className="font-bold text-slate-800">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default UPSCPage;
