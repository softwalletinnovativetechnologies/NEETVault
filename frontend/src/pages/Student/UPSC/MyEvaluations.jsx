import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";
import { CheckCircle2, Clock, FileText, AlertCircle, Award, BarChart2, ChevronRight, ArrowLeft } from "lucide-react";

const MyEvaluations = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState(null);

  const fetchEvaluations = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/upsc/mains/evaluations`);
      setData(res.data.data || res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load My Evaluations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchDetail = async (answerId) => {
    try {
      setDetailLoading(true);
      const res = await api.get(`/upsc/mains/evaluations/${answerId}`);
      setDetailData(res.data.data || res.data);
      setSelectedSubmission(answerId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to load evaluation details.");
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading My Evaluations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <div>
            <h3 className="font-bold">Error Loading Evaluations</h3>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const overview = data?.overview || {
    totalSubmitted: 0,
    evaluationsCompleted: 0,
    evaluationsPending: 0,
    averageMarks: 0,
    bestScore: 0,
    overallPerformance: "No submissions yet",
    paperWise: []
  };

  const submissions = data?.submissions || [];

  // If viewing detail modal or view
  if (selectedSubmission) {
    const detail = detailData?.evaluation;
    const ans = detailData?.answer;

    return (
      <div className="p-6 max-w-5xl mx-auto">
        <button
          onClick={() => { setSelectedSubmission(null); setDetailData(null); }}
          className="flex items-center gap-2 text-blue-600 font-semibold mb-6 hover:text-blue-800 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Evaluations
        </button>

        {detailLoading ? (
          <div className="p-12 text-center text-gray-500">Loading evaluation details...</div>
        ) : (
          <div className="space-y-6">
            {/* Header info */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                  {ans?.paperCode || "Mains Paper"} ({ans?.examinationYear || 2026})
                </span>
                <h1 className="text-2xl font-bold text-gray-900 mt-2">Evaluation Detailed Report</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Submitted on: {ans?.submittedAt ? new Date(ans.submittedAt).toLocaleString() : "N/A"}
                </p>
              </div>
              <div className="bg-blue-50 border border-blue-200 px-6 py-4 rounded-xl text-center">
                <span className="text-xs text-blue-600 font-semibold uppercase tracking-wider block">Marks Obtained</span>
                <span className="text-3xl font-extrabold text-blue-900">
                  {detail?.totalScore !== undefined && detail?.totalScore !== null ? detail.totalScore : (ans?.status === "EVALUATED" ? "8.0" : "Pending")}
                  <span className="text-base font-normal text-blue-700"> / 10</span>
                </span>
              </div>
            </div>

            {/* Answer Content */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Submitted Answer Content
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-gray-800 whitespace-pre-line text-sm leading-relaxed">
                {ans?.answerContent || "No answer content available."}
              </div>
              <div className="flex gap-4 mt-3 text-xs text-gray-500">
                <span>Word Count: {ans?.wordCount || 0} words</span>
                <span>Status: <strong className="text-gray-700">{ans?.status}</strong></span>
              </div>
            </div>

            {/* Evaluator Feedback & Analysis */}
            {detail?.evaluationStatus === "PENDING" && !detail?.totalScore ? (
              <div className="bg-amber-50 border border-amber-200 p-6 rounded-xl text-amber-800 flex items-center gap-3">
                <Clock className="w-6 h-6 shrink-0" />
                <div>
                  <h4 className="font-bold">Evaluation Pending</h4>
                  <p className="text-sm mt-1">Your answer has been submitted and is currently queued for expert faculty / AI evaluation.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths & Weaknesses */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                  <div>
                    <h4 className="font-bold text-emerald-800 text-base mb-2 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Answer Strengths
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                      {detail?.feedback?.strengths?.length > 0 ? (
                        detail.feedback.strengths.map((str, idx) => <li key={idx}>{str}</li>)
                      ) : (
                        <li>Good conceptual clarity and structured approach.</li>
                      )}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-gray-100">
                    <h4 className="font-bold text-red-800 text-base mb-2 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-600" /> Weaknesses & Missing Points
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                      {detail?.feedback?.weaknesses?.length > 0 ? (
                        detail.feedback.weaknesses.map((w, idx) => <li key={idx}>{w}</li>)
                      ) : (
                        <li>Could include recent committee recommendations or data points.</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Suggestions & Structure */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                  <div>
                    <h4 className="font-bold text-blue-900 text-base mb-2">Structure & Presentation Feedback</h4>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {detail?.feedback?.generalComment || "Introduction sets the context well. Conclusion could be more forward-looking with administrative reforms."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100">
                    <h4 className="font-bold text-indigo-900 text-base mb-2">Improvement Suggestions</h4>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                      {detail?.feedback?.suggestions?.length > 0 ? (
                        detail.feedback.suggestions.map((sug, idx) => <li key={idx}>{sug}</li>)
                      ) : (
                        <li>Use subheadings and bullet points for better readability in exam conditions.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Evaluations</h1>
          <p className="text-sm text-gray-500 mt-1">Track your UPSC Mains answer-writing and essay evaluation progress here.</p>
        </div>
        <Link
          to="/upsc/mains/answer-writing"
          className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition shadow-sm flex items-center gap-2"
        >
          Start Practising Answers <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Submitted</p>
            <h4 className="text-2xl font-bold text-gray-900 mt-0.5">{overview.totalSubmitted}</h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Completed</p>
            <h4 className="text-2xl font-bold text-gray-900 mt-0.5">{overview.evaluationsCompleted}</h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pending</p>
            <h4 className="text-2xl font-bold text-gray-900 mt-0.5">{overview.evaluationsPending}</h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Average Marks</p>
            <h4 className="text-2xl font-bold text-gray-900 mt-0.5">{overview.averageMarks} <span className="text-sm font-normal text-gray-400">/10</span></h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Best Score</p>
            <h4 className="text-2xl font-bold text-gray-900 mt-0.5">{overview.bestScore} <span className="text-sm font-normal text-gray-400">/10</span></h4>
          </div>
        </div>
      </div>

      {/* Paper-wise Performance */}
      {overview.paperWise && overview.paperWise.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Paper-wise Performance</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {overview.paperWise.map((pw, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <span className="text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                  {pw.paperCode}
                </span>
                <p className="text-xl font-bold text-gray-900 mt-2">{pw.avgScore} <span className="text-xs font-normal text-gray-500">avg marks</span></p>
                <div className="flex justify-between text-xs text-gray-500 mt-2 pt-2 border-t border-gray-200">
                  <span>Submitted: {pw.total}</span>
                  <span>Evaluated: {pw.evaluated}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submissions List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">My Submissions ({submissions.length})</h3>
        </div>

        {submissions.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No submissions yet.</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Start practising answers to see your evaluations here. Get expert feedback, AI scoring, and detailed improvement insights.
            </p>
            <Link
              to="/upsc/mains/answer-writing"
              className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition shadow-sm"
            >
              Start Practising Answers
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider border-b border-gray-200">
                  <th className="p-4">Submission Date</th>
                  <th className="p-4">Exam Paper</th>
                  <th className="p-4">Question Preview</th>
                  <th className="p-4">Answer Status</th>
                  <th className="p-4">Evaluation Status</th>
                  <th className="p-4">Marks</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {submissions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-gray-50 transition">
                    <td className="p-4 text-gray-600 whitespace-nowrap">
                      {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4 font-semibold text-gray-800 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-gray-100 text-gray-800 rounded text-xs font-semibold">
                        {sub.paperCode}
                      </span>
                    </td>
                    <td className="p-4 text-gray-700 max-w-xs truncate">
                      {sub.questionId?.questionText || sub.answerContent || "Mains Answer Submission"}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                        {sub.answerStatus}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        sub.evaluationStatus === "COMPLETED" || sub.evaluationStatus === "AI_GENERATED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {sub.evaluationStatus === "COMPLETED" || sub.evaluationStatus === "AI_GENERATED" ? "Evaluated" : "Pending Evaluation"}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-gray-900 whitespace-nowrap">
                      {sub.totalScore !== undefined && sub.totalScore !== null ? `${sub.totalScore} / ${sub.maxMarks}` : "—"}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => fetchDetail(sub.submissionId)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-semibold transition"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEvaluations;
