import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { useNavigate } from "react-router-dom";

const CreateMockTest = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    durationMinutes: "",
    exam: "",
    questions: [],
  });
  const [exams, setExams] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [selectedExamFilter, setSelectedExamFilter] = useState("ALL");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, examRes] = await Promise.all([
          api.get("/questions"),
          api.get("/exams").catch(() => ({ data: { data: [] } }))
        ]);
        setAllQuestions(qRes.data.data || []);
        setExams(examRes.data.data || []);
      } catch (err) {
        console.error("Failed to fetch questions or exams", err);
      }
    };
    fetchData();
  }, []);

  const dummyTexts = ["ssss", "asasas", "ssdss", "q8", "q9", "q10"];

  // Filter valid, active, non-dummy questions based on exam & subject
  const filteredQuestions = allQuestions.filter((q) => {
    if (!q.isActive) return false;
    const textLower = (q.questionText || "").trim().toLowerCase();
    if (dummyTexts.includes(textLower) || /^q\d+$/i.test(textLower)) return false;

    if (formData.exam && q.exam) {
      const qExamId = typeof q.exam === 'object' ? q.exam._id : q.exam;
      if (qExamId.toString() !== formData.exam.toString()) return false;
    }

    if (selectedSubjectFilter !== "ALL" && q.subject !== selectedSubjectFilter) {
      return false;
    }

    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.questions.length < 15 || formData.questions.length > 20) {
      setMessage("Error: A mock test must contain between 15 and 20 questions.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/mock-tests/create", formData);
      setMessage("Mock test created successfully!");
      setTimeout(() => navigate("/admin/mock-tests"), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to create mock test.");
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (questionId) => {
    setFormData((prev) => {
      const exists = prev.questions.includes(questionId);
      if (!exists && prev.questions.length >= 20) {
        setMessage("Maximum 20 questions allowed per mock test.");
        return prev;
      }
      setMessage(null);
      const questions = exists
        ? prev.questions.filter((id) => id !== questionId)
        : [...prev.questions, questionId];
      return { ...prev, questions };
    });
  };

  const subjects = [...new Set(allQuestions.map(q => q.subject))].filter(Boolean);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Create Mock Test</h1>
        <div className={`px-4 py-2 rounded-lg font-bold text-sm ${formData.questions.length >= 15 && formData.questions.length <= 20 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
          Selected Questions: {formData.questions.length}/20 (Min 15 required)
        </div>
      </div>

      {message && <div className={`mb-4 p-3 rounded ${message.includes("Error") || message.includes("Failed") || message.includes("Maximum") ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{message}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => navigate("/admin/mock-tests")}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Back
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Title</label>
          <input
            type="text"
            placeholder="Mock Test Title"
            className="block w-full p-2 border rounded"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Description</label>
          <textarea
            placeholder="Description"
            className="block w-full p-2 border rounded"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Duration (minutes)</label>
            <input
              type="number"
              placeholder="Duration in minutes"
              className="block w-full p-2 border rounded"
              value={formData.durationMinutes}
              onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Target Exam</label>
            <select
              className="block w-full p-2 border rounded"
              value={formData.exam}
              onChange={(e) => {
                setFormData({ ...formData, exam: e.target.value, questions: [], autoSelectCount: "" });
              }}
              required
            >
              <option value="">Select Exam (Required)</option>
              {exams.map((ex) => (
                <option key={ex._id} value={ex._id}>{ex.name || ex.code}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <label className="block text-sm font-semibold mb-1">Generation Mode</label>
            <select
              className="block w-full p-2 border rounded bg-white"
              value={formData.autoSelectCount ? "auto" : "manual"}
              onChange={(e) => {
                if (e.target.value === "auto") {
                  setFormData(prev => ({ ...prev, autoSelectCount: "20", questions: [] }));
                } else {
                  setFormData(prev => ({ ...prev, autoSelectCount: "" }));
                }
              }}
            >
              <option value="manual">Manual Question Selection</option>
              <option value="auto">Auto-Select Random Unused Questions</option>
            </select>
          </div>
          {formData.autoSelectCount && (
            <div>
              <label className="block text-sm font-semibold mb-1">Number of Questions (15-20)</label>
              <select
                className="block w-full p-2 border rounded bg-white"
                value={formData.autoSelectCount}
                onChange={(e) => setFormData({ ...formData, autoSelectCount: e.target.value })}
              >
                <option value="15">15 Questions</option>
                <option value="16">16 Questions</option>
                <option value="17">17 Questions</option>
                <option value="18">18 Questions</option>
                <option value="19">19 Questions</option>
                <option value="20">20 Questions</option>
              </select>
            </div>
          )}
        </div>

        {!formData.autoSelectCount && (
          <div className="border-t pt-4 mt-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-bold">Select Questions ({formData.questions.length}/20)</h2>
              <div className="flex gap-2">
                <select
                  value={selectedSubjectFilter}
                  onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                  className="p-1 border rounded text-sm"
                >
                  <option value="ALL">All Subjects</option>
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-xs text-slate-500 mb-2">Showing valid, active questions. Excludes dummy & inactive questions. Must select 15 to 20 questions.</p>

            <div className="max-h-80 overflow-y-auto border rounded p-2 bg-slate-50">
              {filteredQuestions.length === 0 ? (
                <p className="text-center text-slate-500 py-4">No matching active questions found.</p>
              ) : (
                filteredQuestions.map((q) => {
                  const isSelected = formData.questions.includes(q._id);
                  return (
                    <div key={q._id} className={`flex items-start mb-2 p-2 rounded border ${isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200'}`}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleQuestion(q._id)}
                        className="mt-1 mr-3 h-4 w-4"
                      />
                      <div className="text-sm">
                        <span className="font-semibold text-slate-800">{q.subject}</span>: {q.questionText}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          className={`w-full py-3 rounded text-white font-bold ${formData.questions.length >= 15 && formData.questions.length <= 20 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-400 cursor-not-allowed'}`}
          disabled={loading || formData.questions.length < 15 || formData.questions.length > 20}
        >
          {loading ? "Creating..." : `Create Mock Test (${formData.questions.length} Questions Selected)`}
        </button>
      </form>
    </div>
  );
};

export default CreateMockTest;
