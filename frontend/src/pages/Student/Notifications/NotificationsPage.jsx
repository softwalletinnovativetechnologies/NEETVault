import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { Bell, Check, Trash2, ExternalLink, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("ALL");
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterType !== "ALL") params.type = filterType;
      const res = await api.get("/notifications", { params });
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      toast.error("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [filterType]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      toast.success("Notification marked as read.");
    } catch (err) {
      toast.error("Failed to update status.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error("Failed to mark all as read.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
      toast.success("Notification deleted.");
    } catch (err) {
      toast.error("Failed to delete notification.");
    }
  };
  return (
    <div className="mx-auto max-w-5xl space-y-8 p-6 sm:p-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-8 text-white shadow-2xl sm:p-12">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-400">
              <Bell size={14} /> Notification Center
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Updates & Reminders
            </h1>
            <p className="mt-2 text-sm text-slate-300 max-w-xl">
              Stay on top of your study schedule, mock tests, and AI feedback with real-time notifications.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition"
              >
                <Check size={16} /> Mark All Read ({unreadCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {["ALL", "REMINDER", "TEST_REMINDER", "AI_FEEDBACK", "ANNOUNCEMENT"].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition whitespace-nowrap ${
              filterType === type
                ? "bg-slate-900 text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {type === "ALL" ? "All Notifications" : type.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-3xl border border-slate-200 bg-white">
          <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <Bell size={48} className="text-slate-300 mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No notifications found</h3>
          <p className="text-xs text-slate-500 mt-1">You are all caught up! Check back later for reminders and updates.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((item) => (
            <div
              key={item._id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border p-6 transition shadow-sm ${
                item.isRead ? "bg-white border-slate-200" : "bg-indigo-50/40 border-indigo-200"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  item.type === "REMINDER" ? "bg-amber-100 text-amber-600" :
                  item.type === "TEST_REMINDER" ? "bg-emerald-100 text-emerald-600" :
                  item.type === "AI_FEEDBACK" ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"
                }`}>
                  {item.type === "AI_FEEDBACK" ? <Sparkles size={20} /> : <Bell size={20} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">{item.title}</h4>
                    {!item.isRead && (
                      <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.message}</p>
                  <p className="mt-2 text-[11px] font-semibold text-slate-400">
                    {new Date(item.createdAt).toLocaleString()} • <span className="uppercase">{item.examCode || "NEET_UG"}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center">
                {item.actionUrl && (
                  <button
                    onClick={() => navigate(item.actionUrl)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                  >
                    View <ExternalLink size={13} />
                  </button>
                )}
                {!item.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(item._id)}
                    title="Mark as Read"
                    className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                  >
                    <Check size={16} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item._id)}
                  title="Delete"
                  className="p-2.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;


