import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { Activity, Search, ShieldAlert, Clock, User } from "lucide-react";
import toast from "react-hot-toast";

const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activityType, setActivityType] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 20 };
      if (search) params.search = search;
      if (activityType !== "ALL") params.activityType = activityType;
      const res = await api.get("/admin/activity-logs", { params });
      setLogs(res.data.data.logs || []);
      setPagination(res.data.data.pagination || {});
    } catch {
      toast.error("Failed to fetch activity logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, [search, activityType, page]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <Activity className="text-emerald-500" size={28} /> System Activity Logs
          </h1>
          <p className="text-sm text-slate-500 mt-1">Audit trail of critical user actions, events, and administrative operations.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-100 flex-1 w-full">
          <Search size={18} className="text-slate-400" />
          <input type="text" placeholder="Search activity descriptions..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none" />
        </div>
        <select value={activityType} onChange={(e) => { setActivityType(e.target.value); setPage(1); }} className="bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-100 text-sm font-semibold text-slate-700 focus:outline-none">
          <option value="ALL">All Activity Types</option>
          <option value="ANNOUNCEMENT_CREATED">Announcement Created</option>
          <option value="REPORT_GENERATED">Report Generated</option>
          <option value="REPORT_CSV_EXPORTED">CSV Exported</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading activity logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No activity logs recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">User</th>
                  <th className="p-4">Activity Type</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50 transition">
                    <td className="p-4 text-slate-500 flex items-center gap-2"><Clock size={15} /> {new Date(log.createdAt).toLocaleString()}</td>
                    <td className="p-4 font-bold text-slate-900 flex items-center gap-2"><User size={15} className="text-emerald-500" /> {log.user?.fullName || "System"} <span className="text-xs text-slate-400 font-normal">({log.user?.email || "-"})</span></td>
                    <td className="p-4"><span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-lg">{log.activityType}</span></td>
                    <td className="p-4 text-slate-700">{log.description}</td>
                    <td className="p-4 text-slate-400 font-mono text-xs">{log.ipAddress || "N/A"}</td>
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

export default ActivityLogsPage;
