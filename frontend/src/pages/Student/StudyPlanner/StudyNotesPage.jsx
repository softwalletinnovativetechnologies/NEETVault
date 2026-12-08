import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Search,
  Tag,
  Sparkles,
} from "lucide-react";
import studyPlannerService from "../../../services/studyPlannerService";
import { useAuth } from "../../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../../config/examConfig";

const StudyNotesPage = () => {
  const { user } = useAuth();
  const activeExamCode = user?.activeExam?.code || "NEET_UG";
  const config = EXAM_CONFIG[activeExamCode] || EXAM_CONFIG.NEET_UG;
  const subjects = config.subjects.map((s) => s.name);

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSubject, setFilterSubject] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    subject: subjects[0] || "Physics",
    topic: "",
    content: "",
    tags: "",
  });

  const loadNotes = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterSubject) params.subject = filterSubject;
      if (searchQuery) params.search = searchQuery;
      const res = await studyPlannerService.getNotes(params);
      setNotes(res?.data || []);
    } catch (e) {
      console.error("Failed to load study notes", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [activeExamCode, filterSubject, searchQuery]);

  const handleOpenCreate = () => {
    setEditingNote(null);
    setFormData({
      title: "",
      subject: subjects[0] || "Physics",
      topic: "",
      content: "",
      tags: "",
    });
    setShowModal(true);
  };

  const handleOpenEdit = (note) => {
    setEditingNote(note);
    setFormData({
      title: note.title || "",
      subject: note.subject || subjects[0],
      topic: note.topic || "",
      content: note.content || "",
      tags: Array.isArray(note.tags) ? note.tags.join(", ") : "",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await studyPlannerService.updateNote(editingNote._id, formData);
      } else {
        await studyPlannerService.createNote(formData);
      }
      setShowModal(false);
      loadNotes();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to save note.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this study note?")) return;
    try {
      await studyPlannerService.deleteNote(id);
      loadNotes();
    } catch (err) {
      alert("Failed to delete note.");
    }
  };
  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md mb-3">
              <Sparkles size={14} className="text-blue-200" />
              Private Study Notes & Concept Vault
            </div>
            <h1 className="text-3xl font-black tracking-tight">Your Personal Notes</h1>
            <p className="text-blue-100 text-sm mt-1 max-w-xl">
              Create, categorize, search and maintain private study notes tailored for {config.title}.
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-blue-700 shadow-lg hover:bg-blue-50 transition transform active:scale-95 shrink-0"
          >
            <Plus size={18} />
            Create Note
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search notes by title, topic or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 shadow-sm"
          />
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

      {/* Notes Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-500 mt-3">Loading notes...</p>
        </div>
      ) : notes.length === 0 ? (
        <div className="py-20 text-center rounded-3xl border border-slate-200 bg-white shadow-sm">
          <BookOpen size={40} className="mx-auto text-slate-300 mb-3" />
          <h4 className="text-base font-bold text-slate-700">No study notes found</h4>
          <p className="text-xs text-slate-400 mt-1">Create your first private study note to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map((note) => (
            <div key={note._id} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-xl bg-blue-50 px-3 py-1 text-[11px] font-extrabold text-blue-700">
                    {note.subject}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-1">{note.title}</h3>
                <p className="text-xs font-bold text-indigo-600 mb-3">Topic: {note.topic}</p>

                <p className="text-xs text-slate-600 line-clamp-4 whitespace-pre-wrap leading-relaxed">
                  {note.content}
                </p>

                {note.tags && note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {note.tags.map((tag, i) => (
                      <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                        <Tag size={10} /> {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-6 mt-6 border-t border-slate-100">
                <button
                  onClick={() => handleOpenEdit(note)}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                >
                  <Edit3 size={14} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(note._id)}
                  className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 transition"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}


      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl">
            <h3 className="text-xl font-black text-slate-900 mb-6">
              {editingNote ? "Edit Study Note" : "Create Study Note"}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Note Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Electromagnetic Induction Summary"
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
                    placeholder="e.g. Magnetism"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Content</label>
                <textarea
                  rows={6}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write your study notes, formulas, or key concepts here..."
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="e.g. formulas, important, revision"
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
                  {editingNote ? "Update Note" : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyNotesPage;
