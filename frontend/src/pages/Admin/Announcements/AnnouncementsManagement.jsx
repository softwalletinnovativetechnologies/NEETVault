import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const AnnouncementsManagement = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", examCode: "ALL", targetAudience: "student" });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await api.get("/announcements");
      setList(res.data.data.announcements || []);
    } catch { toast.error("Failed."); } finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/announcements", form);
      toast.success("Broadcasted!");
      setModal(false);
      setForm({ title: "", content: "", examCode: "ALL", targetAudience: "student" });
      fetchAll();
    } catch { toast.error("Failed."); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete?")) return;
    try {
      await api.delete(`/announcements/${id}`);
      toast.success("Deleted.");
      fetchAll();
    } catch { toast.error("Failed."); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <Megaphone className="text-emerald-500" size={28} /> Announcements
          </h1>
          <p className="text-sm text-slate-500 mt-1">Broadcast announcements with instant notifications.</p>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg">
          <Plus size={18} /> New
        </button>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-black text-slate-900">Broadcast Announcement</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Title</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm" placeholder="Title..." />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Content</label>
                <textarea required rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm" placeholder="Details..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Exam</label>
                  <select value={form.examCode} onChange={(e) => setForm({ ...form, examCode: e.target.value })} className="w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm">
                    <option value="ALL">All</option>
                    <option value="NEET_UG">NEET UG</option>
                    <option value="JEE_MAIN">JEE Main</option>
                    <option value="UPSC_CSE">UPSC CSE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Audience</label>
                  <select value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className="w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm">
                    <option value="student">Students</option>
                    <option value="all">Everyone</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="px-5 py-2.5 rounded-xl font-bold bg-slate-100">Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl font-bold text-white bg-emerald-600">Broadcast</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading...</div>
        ) : list.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No announcements.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {list.map((item) => (
              <div key={item._id} className="p-6 flex justify-between items-center gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-lg">{item.examCode}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1 max-w-2xl">{item.content}</p>
                </div>
                <button onClick={() => handleDelete(item._id)} className="p-2.5 rounded-xl text-red-500 hover:bg-red-50">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default AnnouncementsManagement;
