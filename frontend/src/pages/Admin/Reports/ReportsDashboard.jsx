import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { BarChart3, Download, Search, Users, FileText, CheckCircle2, Clock } from "lucide-react";
import toast from "react-hot-toast";

const ReportsDashboard = () => {
  const [reportType, setReportType] = useState("users");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/reports", { params: { reportType, search, page, limit: 15 } });
      setReportData(res.data.data);
    } catch {
      toast.error("Failed to generate report.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(); }, [reportType, search, page]);

  const handleExportCSV = async () => {
    try {
      const res = await api.get(`/admin/reports/export/csv`, { params: { reportType }, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `neetvault_${reportType}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("CSV report exported.");
    } catch {
      toast.error("Failed to export CSV.");
    }
  };

  const renderTableHeaders = () => {
    if (reportType === "users") {
      return (
        <>
          <th className="p-4">ID</th>
          <th className="p-4">Full Name</th>
          <th className="p-4">Email</th>
          <th className="p-4">Role</th>
          <th className="p-4">Created At</th>
        </>
      );
    } else if (reportType === "attempts") {
      return (
        <>
          <th className="p-4">ID</th>
          <th className="p-4">Student Name</th>
          <th className="p-4">Student Email</th>
          <th className="p-4">Mock Test</th>
          <th className="p-4">Score</th>
          <th className="p-4">Submission Status</th>
          <th className="p-4">Submitted At</th>
        </>
      );
    } else if (reportType === "questions") {
      return (
        <>
          <th className="p-4">ID</th>
          <th className="p-4">Subject</th>
          <th className="p-4">Chapter</th>
          <th className="p-4">Difficulty</th>
          <th className="p-4">Exam Code</th>
          <th className="p-4">Question Text</th>
        </>
      );
    } else if (reportType === "mockTests") {
      return (
        <>
          <th className="p-4">ID</th>
          <th className="p-4">Title</th>
          <th className="p-4">Duration (Minutes)</th>
          <th className="p-4">Total Marks</th>
          <th className="p-4">Passing Marks</th>
          <th className="p-4">Active Status</th>
        </>
      );
    }
  };

  const renderTableRow = (row) => {
    if (reportType === "users") {
      return (
        <>
          <td className="p-4 font-mono text-xs text-slate-500">{row._id}</td>
          <td className="p-4 font-bold text-slate-900">{row.fullName || "-"}</td>
          <td className="p-4 text-slate-600">{row.email || "-"}</td>
          <td className="p-4"><span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 capitalize">{row.role || "-"}</span></td>
          <td className="p-4 text-slate-500">{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "-"}</td>
        </>
      );
    } else if (reportType === "attempts") {
      const isSub = row.isSubmitted;
      return (
        <>
          <td className="p-4 font-mono text-xs text-slate-500">{row._id}</td>
          <td className="p-4 font-bold text-slate-900">{row.student?.fullName || row.studentName || "N/A"}</td>
          <td className="p-4 text-slate-600">{row.student?.email || row.studentEmail || "N/A"}</td>
          <td className="p-4 text-slate-800 font-medium">{row.mockTest?.title || row.test?.title || row.mockTestTitle || "N/A"}</td>
          <td className="p-4 font-bold text-slate-900">{row.score ?? 0}</td>
          <td className="p-4">
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isSub === true ? "bg-emerald-50 text-emerald-600" : isSub === false ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-600"}`}>
              {isSub === true ? "Submitted" : (isSub === false ? "In Progress" : "Not Specified")}
            </span>
          </td>
          <td className="p-4 text-slate-500">{row.submittedAt ? new Date(row.submittedAt).toLocaleString() : "-"}</td>
        </>
      );
    } else if (reportType === "questions") {
      const qText = row.questionText || row.text || "";
      return (
        <>
          <td className="p-4 font-mono text-xs text-slate-500">{row._id}</td>
          <td className="p-4 font-bold text-slate-900">{row.subject || "-"}</td>
          <td className="p-4 text-slate-600">{row.chapter || "-"}</td>
          <td className="p-4">
            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${row.difficulty === "Easy" ? "bg-green-50 text-green-600" : row.difficulty === "Hard" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"}`}>
              {row.difficulty || "Medium"}
            </span>
          </td>
          <td className="p-4 font-mono text-xs text-slate-600">{row.examCode || "NEET_UG"}</td>
          <td className="p-4 text-slate-800 max-w-xs truncate" title={qText}>
            {qText ? (qText.length > 60 ? qText.substring(0, 60) + "..." : qText) : "-"}
          </td>
        </>
      );
    } else if (reportType === "mockTests") {
      const totalMarks = (row.questions?.length || 0) * (row.markingScheme?.correctMarks || 4);
      return (
        <>
          <td className="p-4 font-mono text-xs text-slate-500">{row._id}</td>
          <td className="p-4 font-bold text-slate-900">{row.title || "Untitled"}</td>
          <td className="p-4 text-slate-600">{row.durationMinutes || 0} mins</td>
          <td className="p-4 font-semibold text-slate-800">{totalMarks}</td>
          <td className="p-4 text-slate-500 italic">Not configured</td>
          <td className="p-4">
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${row.isActive ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
              {row.isActive ? "Active" : "Inactive"}
            </span>
          </td>
        </>
      );
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <BarChart3 className="text-emerald-500" size={28} /> Reports Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">Generate database reports with filtering and CSV export.</p>
        </div>
        <button onClick={handleExportCSV} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg">
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { key: "users", label: "Users", icon: Users },
          { key: "attempts", label: "Attempts", icon: Clock },
          { key: "questions", label: "Questions", icon: FileText },
          { key: "mockTests", label: "Tests", icon: CheckCircle2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = reportType === tab.key;
          return (
            <button key={tab.key} onClick={() => { setReportType(tab.key); setPage(1); }} className={`flex items-center gap-3 p-4 rounded-2xl border transition text-left ${active ? "bg-emerald-500 text-white border-emerald-500 shadow-lg" : "bg-white text-slate-700 border-slate-100"}`}>
              <div className={`p-2.5 rounded-xl ${active ? "bg-white/25 text-white" : "bg-emerald-50 text-emerald-600"}`}><Icon size={20} /></div>
              <div><p className="text-xs font-semibold uppercase">Report</p><p className="text-sm font-bold">{tab.label}</p></div>
            </button>
          );
        })}
      </div>

      {reportData?.summary && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(reportData.summary).map(([k, v]) => (
            <div key={k} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs font-bold uppercase text-slate-500">{k}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{typeof v === "object" ? JSON.stringify(v) : v}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-100">
        <Search size={18} className="text-slate-400" />
        <input type="text" placeholder="Search records..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none" />
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading...</div>
        ) : !reportData?.data || reportData.data.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  {renderTableHeaders()}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reportData.data.map((row) => (
                  <tr key={row._id} className="hover:bg-slate-50 transition">
                    {renderTableRow(row)}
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
export default ReportsDashboard;
