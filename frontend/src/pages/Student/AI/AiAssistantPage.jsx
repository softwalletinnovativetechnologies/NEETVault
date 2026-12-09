import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { Sparkles, Send, Bot, User, Brain, Lightbulb } from "lucide-react";
import toast from "react-hot-toast";

const AiAssistantPage = () => {
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [questionText, setQuestionText] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [asking, setAsking] = useState(false);

  const fetchInsights = async () => {
    try {
      setLoadingInsights(true);
      const res = await api.get("/ai-assistant/insights");
      setInsights(res.data.data);
    } catch (err) {
      console.error("Error fetching AI insights:", err);
      toast.error("Failed to load AI analytics insights.");
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleAskTutor = async (e) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    const userQuery = questionText.trim();
    setQuestionText("");
    const newChat = [...chatHistory, { sender: "user", text: userQuery, time: new Date() }];
    setChatHistory(newChat);

    try {
      setAsking(true);
      const res = await api.post("/ai-assistant/tutor", { 
        questionText: userQuery,
        history: chatHistory.map(m => ({ sender: m.sender, text: m.text }))
      });
      const aiAns = res.data.data.aiResponse;
      setChatHistory([...newChat, { sender: "ai", text: aiAns, time: new Date() }]);
    } catch (err) {
      console.error("Error asking AI tutor:", err);
      toast.error("Failed to generate AI tutor response.");
      setChatHistory([...newChat, { sender: "ai", text: "Sorry, I encountered an error answering your question. Please try again.", time: new Date() }]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 sm:p-8">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 p-8 text-white shadow-2xl sm:p-12">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-purple-300">
            <Sparkles size={14} /> AI Learning Assistant & Tutor
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Your Personal AI Mentor
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Leverage advanced AI analytics to identify weak topics, get custom study recommendations, and ask questions 24/7.
          </p>
        </div>
      </div>

      {/* Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
              <Brain size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Weak Topics Identified</h3>
              <p className="text-xs text-slate-500">Based on recent tests</p>
            </div>
          </div>
          {loadingInsights ? (
            <p className="text-xs text-slate-400 animate-pulse">Analyzing performance...</p>
          ) : insights?.weakTopics?.length > 0 ? (
            <ul className="space-y-2">
              {insights.weakTopics.map((topic, i) => (
                <li key={i} className="text-xs bg-rose-50 text-rose-700 px-3 py-2 rounded-xl font-medium flex items-center justify-between">
                  <span>{topic.name || topic}</span>
                  <span className="font-bold">{topic.accuracy ? `${topic.accuracy}%` : ""}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No weak topics found. Great job!</p>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Lightbulb size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">AI Recommendations</h3>
              <p className="text-xs text-slate-500">Personalized study plan insights</p>
            </div>
          </div>
          {loadingInsights ? (
            <p className="text-xs text-slate-400 animate-pulse">Generating recommendations...</p>
          ) : (
            <p className="text-sm text-slate-600 leading-relaxed">
              {insights?.recommendation || "Complete more practice tests and questions to receive personalized AI recommendations and study strategies."}
            </p>
          )}
        </div>
      </div>

      {/* AI Tutor Chat Section */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col h-[500px]">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-4">
          <div className="p-2.5 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-2xl shadow-md">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Ask AI Tutor</h3>
            <p className="text-xs text-slate-500">Ask any concept or question related to your exam preparation</p>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {chatHistory.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center p-8">
              <Sparkles size={36} className="text-purple-300 mb-3" />
              <h4 className="font-bold text-slate-700">How can I help you today?</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Ask questions like "Explain Photosynthesis" or "What are the core pillars of Indian Constitution?"
              </p>
            </div>
          ) : (
            chatHistory.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "ai" && (
                  <div className="h-8 w-8 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={16} />
                  </div>
                )}
                <div
                  className={`max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-slate-100 text-slate-800 rounded-tl-none"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.sender === "user" && (
                  <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <User size={16} />
                  </div>
                )}
              </div>
            ))
          )}
          {asking && (
            <div className="flex gap-3 items-center text-slate-400 text-xs italic">
              <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center animate-spin">
                <Sparkles size={16} />
              </div>
              AI Tutor is thinking...
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleAskTutor} className="mt-4 pt-4 border-t border-slate-100 flex gap-3">
          <input
            type="text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Ask your AI tutor a question..."
            className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={asking || !questionText.trim()}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition disabled:opacity-50"
          >
            <Send size={16} /> Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiAssistantPage;

