import React, { useState, useEffect } from "react";
import { syllabusService } from "../../../services/syllabusService";

export default function StudentSyllabus() {
  const [syllabusData, setSyllabusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Expanded state for subjects and chapters: { [id]: boolean }
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [expandedChapters, setExpandedChapters] = useState({});

  useEffect(() => {
    fetchStudentSyllabus();
  }, []);

  const fetchStudentSyllabus = async () => {
    try {
      setLoading(true);
      const res = await syllabusService.getStudentSyllabus();
      const data = res.data || res;
      setSyllabusData(data);

      // Auto-expand all subjects and chapters by default for best user experience
      if (data && data.subjects) {
        const subExp = {};
        const chapExp = {};
        data.subjects.forEach((subj) => {
          subExp[subj._id] = true;
          subj.chapters.forEach((chap) => {
            chapExp[chap._id] = true;
          });
        });
        setExpandedSubjects(subExp);
        setExpandedChapters(chapExp);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load syllabus. Please ensure you have an active examination selected.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSubjectExpand = (id) => {
    setExpandedSubjects((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleChapterExpand = (id) => {
    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleTopic = async (topicId, currentStatus) => {
    try {
      setError("");
      const newStatus = !currentStatus;
      await syllabusService.toggleTopicProgress(topicId, newStatus);

      // Optimistically update local state
      setSyllabusData((prev) => {
        if (!prev) return prev;
        let totalCompletedDelta = newStatus ? 1 : -1;

        const updatedSubjects = prev.subjects.map((subj) => {
          let subjCompletedDelta = 0;
          let subjMatched = false;

          const updatedChapters = subj.chapters.map((chap) => {
            let chapMatched = false;
            let chapCompletedDeltaLocal = 0;

            const updatedTopics = chap.topics.map((top) => {
              if (top._id === topicId) {
                chapMatched = true;
                subjMatched = true;
                chapCompletedDeltaLocal = newStatus ? 1 : -1;
                return { ...top, isCompleted: newStatus };
              }
              return top;
            });

            if (chapMatched) {
              const newChapCompleted = chap.completedTopics + chapCompletedDeltaLocal;
              const newChapPercentage = chap.totalTopics > 0 ? Math.round((newChapCompleted / chap.totalTopics) * 100) : 0;
              return {
                ...chap,
                completedTopics: newChapCompleted,
                completionPercentage: newChapPercentage,
                topics: updatedTopics,
              };
            }
            return chap;
          });

          if (subjMatched) {
            const newSubjCompleted = subj.completedTopics + totalCompletedDelta;
            const newSubjPercentage = subj.totalTopics > 0 ? Math.round((newSubjCompleted / subj.totalTopics) * 100) : 0;
            return {
              ...subj,
              completedTopics: newSubjCompleted,
              completionPercentage: newSubjPercentage,
              chapters: updatedChapters,
            };
          }
          return subj;
        });

        const newOverallCompleted = prev.overallStats.completedTopics + totalCompletedDelta;
        const newOverallPercentage = prev.overallStats.totalTopics > 0 ? Math.round((newOverallCompleted / prev.overallStats.totalTopics) * 100) : 0;

        return {
          ...prev,
          overallStats: {
            ...prev.overallStats,
            completedTopics: newOverallCompleted,
            remainingTopics: prev.overallStats.totalTopics - newOverallCompleted,
            completionPercentage: newOverallPercentage,
          },
          subjects: updatedSubjects,
        };
      });

      setSuccessMessage(newStatus ? "Topic marked as completed!" : "Topic marked as pending.");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update topic progress.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error && !syllabusData) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-xl shadow-sm text-red-700 space-y-3">
          <h2 className="text-lg font-bold">Unable to Load Syllabus</h2>
          <p className="text-sm">{error}</p>
          <button
            onClick={fetchStudentSyllabus}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const stats = syllabusData?.overallStats || { totalTopics: 0, completedTopics: 0, remainingTopics: 0, completionPercentage: 0 };
  const activeExam = syllabusData?.activeExam;
  const subjects = syllabusData?.subjects || [];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header & Overall Progress Card */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 text-white p-6 md:p-8 rounded-2xl shadow-lg space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Syllabus Tracker</h1>
            <p className="text-indigo-200 text-sm mt-1">
              Active Examination: <span className="font-semibold text-white">{activeExam?.name} ({activeExam?.code})</span>
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 text-right">
            <span className="text-xs uppercase tracking-wider text-indigo-200 block">Overall Completion</span>
            <span className="text-2xl font-black text-white">{stats.completionPercentage}%</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-indigo-200 font-medium">
            <span>Completed: <strong className="text-white">{stats.completedTopics}</strong> topics</span>
            <span>Remaining: <strong className="text-white">{stats.remainingTopics}</strong> topics</span>
            <span>Total: <strong className="text-white">{stats.totalTopics}</strong> topics</span>
          </div>
          <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden p-0.5">
            <div
              className="bg-gradient-to-r from-emerald-400 to-teal-300 h-full rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${stats.completionPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md text-green-700 text-sm flex justify-between items-center shadow-sm">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")} className="text-green-500 hover:text-green-700 font-bold">&times;</button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md text-red-700 text-sm flex justify-between items-center shadow-sm">
          <span>{error}</span>
          <button onClick={() => setError("")} className="text-red-500 hover:text-red-700 font-bold">&times;</button>
        </div>
      )}

      {/* Subject Cards & Chapter/Topic Tree */}
      <div className="space-y-6">
        {subjects.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center space-y-3">
            <p className="text-gray-500 font-medium">No syllabus content available for this examination yet.</p>
            <p className="text-xs text-gray-400">Please check back later or contact your administrator.</p>
          </div>
        ) : (
          subjects.map((subj) => {
            const isSubjExpanded = expandedSubjects[subj._id];
            return (
              <div key={subj._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all">
                {/* Subject Header */}
                <div
                  onClick={() => toggleSubjectExpand(subj._id)}
                  className="p-5 bg-gray-50/80 hover:bg-gray-100/80 cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-gray-400">{isSubjExpanded ? "▼" : "▶"}</span>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">{subj.name}</h2>
                      {subj.description && <p className="text-xs text-gray-500 mt-0.5">{subj.description}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                      <span className="text-xs text-gray-500 block">Progress</span>
                      <span className="text-sm font-bold text-indigo-600">
                        {subj.completedTopics} / {subj.totalTopics} topics ({subj.completionPercentage}%)
                      </span>
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-2 overflow-hidden hidden sm:block">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${subj.completionPercentage}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Subject Chapters */}
                {isSubjExpanded && (
                  <div className="p-6 space-y-4 divide-y divide-gray-100">
                    {subj.chapters.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-4">No chapters found for this subject.</p>
                    ) : (
                      subj.chapters.map((chap) => {
                        const isChapExpanded = expandedChapters[chap._id];
                        return (
                          <div key={chap._id} className="pt-4 first:pt-0 space-y-3">
                            {/* Chapter Header */}
                            <div
                              onClick={() => toggleChapterExpand(chap._id)}
                              className="flex justify-between items-center cursor-pointer p-3 rounded-xl hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-semibold text-gray-400">{isChapExpanded ? "▼" : "▶"}</span>
                                <div>
                                  <h3 className="font-semibold text-gray-800 text-sm md:text-base">{chap.name}</h3>
                                  {chap.description && <p className="text-xs text-gray-400">{chap.description}</p>}
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                <span className="text-xs font-semibold text-gray-500">
                                  {chap.completedTopics}/{chap.totalTopics} ({chap.completionPercentage}%)
                                </span>
                                <div className="w-16 bg-gray-200 rounded-full h-1.5 overflow-hidden hidden xs:block">
                                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${chap.completionPercentage}%` }}></div>
                                </div>
                              </div>
                            </div>

                            {/* Chapter Topics Checklist */}
                            {isChapExpanded && (
                              <div className="pl-8 pr-2 space-y-2 pb-2">
                                {chap.topics.length === 0 ? (
                                  <p className="text-gray-400 text-xs py-2">No topics found in this chapter.</p>
                                ) : (
                                  chap.topics.map((top) => (
                                    <div
                                      key={top._id}
                                      onClick={() => handleToggleTopic(top._id, top.isCompleted)}
                                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                                        top.isCompleted
                                          ? "bg-emerald-50/50 border-emerald-200 text-emerald-900"
                                          : "bg-white border-gray-200 hover:border-gray-300 text-gray-800"
                                      }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <input
                                          type="checkbox"
                                          checked={top.isCompleted}
                                          onChange={() => {}} // handled by parent div click
                                          className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
                                        />
                                        <div>
                                          <span className={`text-sm font-medium ${top.isCompleted ? "line-through text-emerald-800/70" : "text-gray-900"}`}>
                                            {top.name}
                                          </span>
                                          {top.description && <p className="text-xs text-gray-400 mt-0.5">{top.description}</p>}
                                        </div>
                                      </div>

                                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${top.isCompleted ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"}`}>
                                        {top.isCompleted ? "Completed" : "Pending"}
                                      </span>
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
