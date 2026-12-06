import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import { 
  BrainCircuit, 
  Bookmark, 
  BookmarkCheck, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Sparkles,
  Award,
  BookOpen,
  Target,
  Zap
} from "lucide-react";

const UPSCPrelimsPractice = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selectedSubject, setSelectedSubject] = useState("ALL");
  const [selectedTopic, setSelectedTopic] = useState("ALL");
  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
  const [selectedPyq, setSelectedPyq] = useState("ALL");

  // Interaction states
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); 
  const [submitted, setSubmitted] = useState({}); 
  const [bookmarks, setBookmarks] = useState({}); 
  const [attemptHistory, setAttemptHistory] = useState([]);

  const fetchPracticeQuestions = async () => {
    try {
      setLoading(true);
      setError(null);
      // Students only see published, active questions for their exam
      const res = await api.get(`/upsc/prelims/practice?paperCode=PRELIMS_PRACTICE&limit=100&isPublished=true&isActive=true`);
      const rawData = res.data.data?.questions || res.data.questions || [];
      const fetchedQuestions = Array.isArray(rawData) ? rawData.map(q => {
        let normalizedOptions = q.options;
        if (Array.isArray(q.options)) {
          normalizedOptions = {};
          q.options.forEach(opt => {
            if (opt && opt.label) {
              normalizedOptions[opt.label.toLowerCase()] = opt.text || opt.label;
            }
          });
        }
        return {
          ...q,
          options: normalizedOptions
        };
      }) : [];
      setQuestions(fetchedQuestions);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load UPSC Prelims Practice questions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPracticeQuestions();
  }, []);

  const filteredQuestions = questions.filter(q => {
    if (selectedSubject !== "ALL" && q.subject !== selectedSubject) return false;
    if (selectedTopic !== "ALL" && q.chapter !== selectedTopic && q.topic !== selectedTopic) return false;
    if (selectedDifficulty !== "ALL" && q.difficulty !== selectedDifficulty) return false;
    if (selectedPyq === "PYQ" && q.questionType !== "PYQ") return false;
    if (selectedPyq === "PRACTICE" && q.questionType === "PYQ") return false;
    return true;
  });

  const currentQuestion = filteredQuestions[currentIndex];

  const handleSelectOption = (questionId, optionKey) => {
    if (submitted[questionId]) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionKey }));
  };

  const handleSubmitAnswer = async (question) => {
    const qId = question._id;
    const selected = answers[qId];
    if (!selected) return;

    const isCorrect = selected === question.correctAnswer;
    setSubmitted(prev => ({ ...prev, [qId]: true }));

    const newAttempt = {
      questionId: qId,
      selectedAnswer: selected,
      correctAnswer: question.correctAnswer,
      isCorrect,
      attemptedAt: new Date().toISOString()
    };
    setAttemptHistory(prev => [newAttempt, ...prev.filter(a => a.questionId !== qId)]);

    try {
      await api.post(`/questions/attempt`, {
        questionId: qId,
        selectedAnswer: selected,
        timeTaken: 15,
        isBookmarked: !!bookmarks[qId]
      });
    } catch (e) {
      console.error("Failed to persist attempt:", e);
    }
  };

  const handleToggleBookmark = async (questionId) => {
    const currentStatus = !!bookmarks[questionId];
    const newStatus = !currentStatus;
    setBookmarks(prev => ({ ...prev, [questionId]: newStatus }));

    try {
      if (newStatus) {
        await api.patch(`/questions/bookmarks/${questionId}`, { isBookmarked: true });
      } else {
        await api.delete(`/questions/bookmarks/${questionId}`);
      }
    } catch (e) {
      console.error("Failed to update bookmark:", e);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
          <p className="mt-3 text-sm font-semibold text-slate-600">Loading UPSC Prelims Practice...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
          <XCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-3 text-lg font-black text-red-900">Failed to load practice questions</h2>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchPracticeQuestions}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <RotateCcw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-8">
      {/* Hero Section */}
      <div className="mb-16 rounded-[2.5rem] bg-slate-900 p-8 text-white shadow-2xl sm:p-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold tracking-widest text-emerald-400 uppercase">
          <Sparkles size={14} /> Daily Question Practice
        </div>
        <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl">
          Build your UPSC <br />
          <span className="text-emerald-400">preparation through practice.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-400 leading-relaxed">
          Master the UPSC Prelims with our curated question bank. Get instant explanations, track your accuracy, and monitor your progress topic-wise.
        </p>
        <div className="mt-10 flex flex-wrap gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
              <Target size={24} />
            </div>
            <div>
              <p className="font-bold text-white">Topic-wise Practice</p>
              <p className="text-sm text-slate-400">Focused learning modules</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
              <Zap size={24} />
            </div>
            <div>
              <p className="font-bold text-white">Instant Explanations</p>
              <p className="text-sm text-slate-400">Detailed solution insights</p>
            </div>
          </div>
        </div>
      </div>

      {/* Paper Selection */}
      <div className="mb-16">
        <p className="text-sm font-black uppercase tracking-widest text-emerald-600 mb-3">Choose your paper</p>
        <h2 className="text-3xl font-black text-slate-900 mb-2">What do you want to practice?</h2>
        <p className="text-slate-600 mb-10 text-lg">Select a paper to begin your focused practice session.</p>
        
        <div className="grid gap-8 lg:grid-cols-2">
          {/* GS1 Card */}
          <button
            onClick={() => window.location.href = "/upsc/prelims/gs1"}
            className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-8 text-left shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-black text-emerald-700 uppercase tracking-wider">GS1 Category</span>
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <BookOpen size={24} />
              </div>
            </div>
            <h3 className="text-3xl font-black text-slate-900">GS Paper I</h3>
            <p className="mt-3 text-slate-600 leading-relaxed">General Studies including History, Geography, Polity, Economy, Environment, Science and Current Affairs.</p>
            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available Practice</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{questions.filter(q => q.paperCode?.includes('GS1')).length} Questions</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white transition group-hover:bg-emerald-600">
                <ChevronRight size={24} />
              </div>
            </div>
          </button>

          {/* CSAT Card */}
          <button
            onClick={() => window.location.href = "/upsc/prelims/csat"}
            className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-8 text-left shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="rounded-full bg-blue-100 px-4 py-1.5 text-xs font-black text-blue-700 uppercase tracking-wider">CSAT Category</span>
              <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Award size={24} />
              </div>
            </div>
            <h3 className="text-3xl font-black text-slate-900">CSAT Paper II</h3>
            <p className="mt-3 text-slate-600 leading-relaxed">Comprehension, logical reasoning, analytical ability, numeracy and decision-making skills.</p>
            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available Practice</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{questions.filter(q => q.paperCode?.includes('CSAT')).length} Questions</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white transition group-hover:bg-blue-600">
                <ChevronRight size={24} />
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="rounded-[2rem] bg-slate-50 p-10 border border-slate-100">
        <h3 className="text-2xl font-black text-slate-900 mb-3">Practice smarter, not just longer.</h3>
        <p className="text-slate-600 max-w-3xl text-lg">
          Every question you solve helps us build a detailed profile of your preparation. Track your accuracy, monitor topic-wise progress, review your question history, and gain actionable insights into your UPSC preparation analytics.
        </p>
      </div>
    </div>
  );
};

export default UPSCPrelimsPractice;
