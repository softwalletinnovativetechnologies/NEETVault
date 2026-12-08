import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Target,
  TrendingUp,
  Award,
  Filter,
  CheckSquare,
  Sparkles,
} from "lucide-react";
import studyPlannerService from "../../../services/studyPlannerService";
import { useAuth } from "../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../config/examConfig";

const StudyPlannerPage = () => {
  const { user } = useAuth();
  const activeExamCode = user?.activeExam?.code || "NEET_UG";
  const config = EXAM_CONFIG[activeExamCode] || EXAM_CONFIG.NEET_UG;
  const subjects = config.subjects.map((s) => s.name);

  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("schedule");
  const [filterSubject, setFilterSubject] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    planType: "DAILY",
    subject: subjects[0] || "Physics",
    topic: "",
    plannedDate: new Date().toISOString().split("T")[0],
    startTime: "09:00",
    durationMinutes: 60,
    priority: "MEDIUM",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksRes, summaryRes] = await Promise.all([
        studyPlannerService.getTasks(),
        studyPlannerService.getPlannerSummary(),
      ]);
      setTasks(tasksRes?.data || []);
      setSummary(summaryRes?.data || null);
    } catch (e) {
      console.error("Failed to load study planner data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeExamCode]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setFormData({
      title: "",
      description: "",
      planType: "DAILY",
      subject: subjects[0] || "Physics",
      topic: "",
      plannedDate: new Date().toISOString().split("T")[0],
      startTime: "09:00",
      durationMinutes: 60,
      priority: "MEDIUM",
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      planType: task.planType || "DAILY",
      subject: task.subject || subjects[0],
      topic: task.topic || "",
      plannedDate: task.plannedDate ? task.plannedDate.split("T")[0] : new Date().toISOString().split("T")[0],
      startTime: task.startTime || "09:00",
      durationMinutes: task.durationMinutes || 60,
      priority: task.priority || "MEDIUM",
    });
    setShowModal(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await studyPlannerService.updateTask(editingTask._id, formData);
      } else {
        await studyPlannerService.createTask(formData);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to save task.");
    }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm("Are you sure you want to delete this study task?")) return;
    try {
      await studyPlannerService.deleteTask(id);
      loadData();
    } catch (err) {
      alert("Failed to delete task.");
    }
  };

  const handleToggleStatus = async (task) => {
    const nextStatus = task.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    try {
      await studyPlannerService.updateTask(task._id, { status: nextStatus });
      loadData();
    } catch (err) {
      alert("Failed to update task status.");
    }
  };

  const handleReschedule = async (task) => {
    const newDate = prompt("Enter new planned date (YYYY-MM-DD):", task.plannedDate?.split("T")[0]);
    if (!newDate) return;
    try {
      await studyPlannerService.rescheduleTask(task._id, { newDate });
      loadData();
    } catch (err) {
      alert("Failed to reschedule task.");
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  const todaySchedule = tasks.filter((t) => {
    if (!t.plannedDate) return false;
    return t.plannedDate.split("T")[0] === todayStr && t.status !== "COMPLETED";
  });

  const upcomingTasks = tasks.filter((t) => {
    if (!t.plannedDate) return false;
    return t.plannedDate.split("T")[0] > todayStr && t.status !== "COMPLETED";
  });

  const completedTasks = tasks.filter((t) => t.status === "COMPLETED");

  const filteredTasks = tasks.filter((t) => {
    if (filterSubject && t.subject !== filterSubject) return false;
    if (activeTab === "schedule") return t.plannedDate?.split("T")[0] === todayStr && t.status !== "COMPLETED";
    if (activeTab === "upcoming") return t.plannedDate?.split("T")[0] > todayStr && t.status !== "COMPLETED";
    if (activeTab === "completed") return t.status === "COMPLETED";
    return true;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md mb-3">
              <Sparkles size={14} className="text-blue-200" />
              Smart Study Planner & Schedule Manager
            </div>
            <h1 className="text-3xl font-black tracking-tight">Study Planner</h1>
            <p className="text-blue-100 text-sm mt-1 max-w-xl">
              Organize your daily and weekly study targets tailored for {config.title}.
            </p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-blue-700 shadow-lg hover:bg-blue-50 transition transform active:scale-95 shrink-0"
          >
            <Plus size={18} />
            Create Study Task
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Tasks</span>
              <Target size={20} className="text-blue-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{summary.totalTasks || 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Completed</span>
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{summary.completedTasks || 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Pending</span>
              <Clock size={20} className="text-amber-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{summary.pendingTasks || 0}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Completion Rate</span>
              <TrendingUp size={20} className="text-indigo-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{summary.completionRate || 0}%</p>
          </div>
        </div>
      )}

      {/* Tabs & Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {[
            { id: "schedule", label: "Today's Schedule" },
            { id: "upcoming", label: "Upcoming Tasks" },
            { id: "completed", label: "Completed" },
            { id: "all", label: "All Tasks" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-2xl px-5 py-2.5 text-xs font-extrabold transition shrink-0 ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="w-full sm:w-48 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500 shadow-sm"
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-500 mt-3">Loading study tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="py-20 text-center rounded-3xl border border-slate-200 bg-white shadow-sm">
          <Calendar size={40} className="mx-auto text-slate-300 mb-3" />
          <h4 className="text-base font-bold text-slate-700">No tasks found</h4>
          <p className="text-xs text-slate-400 mt-1">Get ahead of your schedule by creating a new study task.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <div
              key={task._id}
              className={`rounded-3xl border bg-white p-6 shadow-sm flex flex-col justify-between transition ${
                task.status === "COMPLETED" ? "border-emerald-200 bg-emerald-50/20" : "border-slate-200/80 hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-xl bg-blue-50 px-3 py-1 text-[11px] font-extrabold text-blue-700">
                    {task.subject}
                  </span>
                  <span className={`rounded-xl px-2.5 py-1 text-[10px] font-bold ${
                    task.priority === "HIGH" ? "bg-rose-50 text-rose-600" :
                    task.priority === "MEDIUM" ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-600"
                  }`}>
                    {task.priority} Priority
                  </span>
                </div>

                <h3 className={`text-lg font-bold mb-1 ${task.status === "COMPLETED" ? "line-through text-slate-400" : "text-slate-900"}`}>
                  {task.title}
                </h3>
                <p className="text-xs font-bold text-indigo-600 mb-2">Topic: {task.topic}</p>

                {task.description && (
                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {task.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500 mt-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1">
                    <Calendar size={13} className="text-slate-400" />
                    <span>{new Date(task.plannedDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={13} className="text-slate-400" />
                    <span>{task.durationMinutes} mins</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-5 mt-5 border-t border-slate-100">
                <button
                  onClick={() => handleToggleStatus(task)}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    task.status === "COMPLETED"
                      ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  {task.status === "COMPLETED" ? "Completed" : "Mark Done"}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleReschedule(task)}
                    title="Reschedule"
                    className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    title="Edit"
                    className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    title="Delete"
                    className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-900 mb-6">
              {editingTask ? "Edit Study Task" : "Create Study Task"}
            </h3>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Task Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Revise Mechanics Formulas & PYQs"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Subject</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  >
                    {subjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Topic / Chapter</label>
                  <input
                    type="text"
                    required
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    placeholder="e.g. Work, Energy and Power"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Plan Type</label>
                  <select
                    value={formData.planType}
                    onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  >
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Planned Date</label>
                  <input
                    type="date"
                    required
                    value={formData.plannedDate}
                    onChange={(e) => setFormData({ ...formData, plannedDate: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Duration (Mins)</label>
                  <input
                    type="number"
                    min="5"
                    required
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 60 })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Description (Optional)</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add details, subtopics or goals for this study task..."
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-2xl bg-blue-600 px-8 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition"
                >
                  {editingTask ? "Update Task" : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyPlannerPage;
