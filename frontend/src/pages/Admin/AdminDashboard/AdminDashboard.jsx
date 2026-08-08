import {
  ArrowUpRight,
  BookOpen,
  Brain,
  CheckCircle2,
  FileQuestion,
  GraduationCap,
  Loader2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
  AlertCircle,
  Clock3,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import adminDashboardService from "../../../services/adminDashboardService";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await adminDashboardService.getDashboard();

      const data = response?.data ?? response;

      setDashboard(data);
    } catch (err) {
      console.error("ADMIN DASHBOARD ERROR:", err);

      setError(
        err?.response?.data?.message || "Unable to load admin dashboard.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const data = dashboard?.stats || {};

    return [
      {
        label: "Total Questions",
        value: data.totalQuestions || 0,
        description: "Complete question bank",
        icon: FileQuestion,
        path: "/admin/questions",
      },
      {
        label: "PYQs",
        value: data.pyqQuestions || 0,
        description: "Previous year questions",
        icon: BookOpen,
        path: "/admin/questions/pyqs",
      },
      {
        label: "Practice Questions",
        value: data.practiceQuestions || 0,
        description: "Practice preparation content",
        icon: Brain,
        path: "/admin/practice/questions",
      },
      {
        label: "Students",
        value: data.totalStudents || 0,
        description: "Registered students",
        icon: Users,
        path: "/admin/students",
      },
    ];
  }, [dashboard]);

  const subjects = dashboard?.subjects || [];

  const totalSubjectQuestions = subjects.reduce(
    (sum, item) => sum + Number(item.count || 0),
    0,
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
            <Loader2 size={28} className="animate-spin text-emerald-600" />
          </div>

          <h2 className="mt-4 text-lg font-black text-slate-900">
            Loading Dashboard
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Fetching latest platform statistics...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={26} />
          </div>

          <h2 className="mt-5 text-xl font-black text-slate-900">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>

          <button
            onClick={() => loadDashboard()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* ================================================= */}
      {/* HERO */}
      {/* ================================================= */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-7 shadow-2xl sm:p-9">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-300">
              <TrendingUp size={14} />
              NEETVault Platform Overview
            </div>

            <h1 className="max-w-3xl text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Manage the entire{" "}
              <span className="text-emerald-400">
                NEET preparation ecosystem.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Monitor questions, PYQs, practice content and student activity
              from one centralized control center.
            </p>
          </div>

          <button
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </section>

      {/* ================================================= */}
      {/* STATS */}
      {/* ================================================= */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.label}
              onClick={() => navigate(stat.path)}
              className="group rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
                  <Icon size={22} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-300 transition group-hover:text-emerald-500"
                />
              </div>

              <p className="mt-5 text-sm font-semibold text-slate-500">
                {stat.label}
              </p>

              <h2 className="mt-1 text-3xl font-black text-slate-900">
                {stat.value.toLocaleString()}
              </h2>

              <p className="mt-1 text-xs font-medium text-slate-400">
                {stat.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* ================================================= */}
      {/* PLATFORM HEALTH */}
      {/* ================================================= */}

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Active Questions */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Question Status
              </p>

              <h3 className="mt-1 text-xl font-black text-slate-900">
                Content Health
              </h3>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={21} />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <HealthRow
              label="Active Questions"
              value={dashboard?.stats?.activeQuestions || 0}
              total={dashboard?.stats?.totalQuestions || 0}
            />

            <HealthRow
              label="Inactive Questions"
              value={dashboard?.stats?.inactiveQuestions || 0}
              total={dashboard?.stats?.totalQuestions || 0}
            />
          </div>
        </div>

        {/* Students */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Student Overview
              </p>

              <h3 className="mt-1 text-xl font-black text-slate-900">
                Student Health
              </h3>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users size={21} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <MiniStat
              label="Active"
              value={dashboard?.stats?.activeStudents || 0}
            />

            <MiniStat
              label="Verified"
              value={dashboard?.stats?.verifiedStudents || 0}
            />

            <MiniStat
              label="Blocked"
              value={dashboard?.stats?.blockedStudents || 0}
            />

            <MiniStat
              label="Suspended"
              value={dashboard?.stats?.suspendedStudents || 0}
            />
          </div>
        </div>

        {/* Subjects */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
                Question Distribution
              </p>

              <h3 className="mt-1 text-xl font-black text-slate-900">
                By Subject
              </h3>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <BookOpen size={21} />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {subjects.map((item) => {
              const percentage =
                totalSubjectQuestions > 0
                  ? Math.round((item.count / totalSubjectQuestions) * 100)
                  : 0;

              return (
                <div key={item.subject}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-700">
                      {item.subject}
                    </span>

                    <span className="text-xs font-bold text-slate-400">
                      {item.count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* MANAGEMENT */}
      {/* ================================================= */}

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ManagementCard
          icon={BookOpen}
          title="PYQ Bank"
          description="Manage previous-year questions by year, subject, chapter and full paper."
          button="Manage PYQs"
          onClick={() => navigate("/admin/questions/pyqs")}
        />

        <ManagementCard
          icon={Brain}
          title="Practice Bank"
          description="Organize practice questions by subject, chapter, topic and difficulty."
          button="Manage Practice"
          onClick={() => navigate("/admin/practice/questions")}
        />

        <ManagementCard
          icon={GraduationCap}
          title="Students"
          description="Monitor registered students, preparation progress and account status."
          button="View Students"
          onClick={() => navigate("/admin/students")}
        />
      </section>

      {/* ================================================= */}
      {/* RECENT QUESTIONS */}
      {/* ================================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Question Bank
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Recently Added Questions
            </h2>
          </div>

          <button
            onClick={() => navigate("/admin/questions")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-emerald-200 hover:text-emerald-600"
          >
            View All
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          {dashboard?.recentQuestions?.length ? (
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 text-left">
                  <th className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Question
                  </th>

                  <th className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Type
                  </th>

                  <th className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Subject
                  </th>

                  <th className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Difficulty
                  </th>

                  <th className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentQuestions.map((question) => (
                  <tr
                    key={question._id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="max-w-[320px] py-4">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {question.questionText}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {question.chapter || "No chapter"}
                      </p>
                    </td>

                    <td className="py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                        {question.questionType}
                      </span>
                    </td>

                    <td className="py-4 text-sm font-semibold text-slate-600">
                      {question.subject}
                    </td>

                    <td className="py-4">
                      <DifficultyBadge difficulty={question.difficulty} />
                    </td>

                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                          question.isActive
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-red-50 text-red-500"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {question.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState
              icon={FileQuestion}
              title="No questions yet"
              description="Questions will appear here after they are added to the question bank."
            />
          )}
        </div>
      </section>

      {/* ================================================= */}
      {/* RECENT STUDENTS */}
      {/* ================================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Platform Users
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Recently Registered Students
            </h2>
          </div>

          <button
            onClick={() => navigate("/admin/students")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-emerald-200 hover:text-emerald-600"
          >
            View Students
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          {dashboard?.recentStudents?.length ? (
            dashboard.recentStudents.map((student) => (
              <div
                key={student._id}
                className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-sm font-black text-white">
                    {student.avatar ? (
                      <img
                        src={student.avatar}
                        alt={student.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      student.fullName?.charAt(0)?.toUpperCase() || "S"
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {student.fullName}
                    </p>

                    <p className="truncate text-xs text-slate-400">
                      {student.email}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                      student.status === "active"
                        ? "bg-emerald-50 text-emerald-600"
                        : student.status === "blocked"
                          ? "bg-red-50 text-red-500"
                          : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {student.status}
                  </span>

                  {student.isVerified && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                      <ShieldCheck size={12} />
                      Verified
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full">
              <EmptyState
                icon={Users}
                title="No students yet"
                description="Newly registered students will appear here."
              />
            </div>
          )}
        </div>
      </section>

      {/* ================================================= */}
      {/* FOOTER SUMMARY */}
      {/* ================================================= */}

      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center shadow-sm sm:flex-row sm:text-left">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Clock3 size={18} />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-800">
              Dashboard data is live
            </p>

            <p className="text-xs text-slate-400">
              Statistics are loaded directly from your NEETVault database.
            </p>
          </div>
        </div>

        <button
          onClick={() => loadDashboard(true)}
          className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
        >
          Refresh data
        </button>
      </div>
    </div>
  );
};

/* ===================================================== */
/* COMPONENTS */
/* ===================================================== */

const HealthRow = ({ label, value, total }) => {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div>
      <div className="mb-2 flex justify-between">
        <span className="text-sm font-semibold text-slate-600">{label}</span>

        <span className="text-sm font-black text-slate-900">{value}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      <p className="mt-1 text-right text-[10px] font-bold text-slate-400">
        {percentage}% of total
      </p>
    </div>
  );
};

const MiniStat = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>

    <p className="mt-1 text-xl font-black text-slate-900">
      {value.toLocaleString()}
    </p>
  </div>
);

const ManagementCard = ({
  icon: Icon,
  title,
  description,
  button,
  onClick,
}) => (
  <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
      <Icon size={22} />
    </div>

    <h3 className="mt-5 text-xl font-black text-slate-900">{title}</h3>

    <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>

    <button
      onClick={onClick}
      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700"
    >
      {button}
      <ArrowUpRight size={16} />
    </button>
  </div>
);

const DifficultyBadge = ({ difficulty }) => {
  const classes = {
    Easy: "bg-emerald-50 text-emerald-600",
    Medium: "bg-amber-50 text-amber-600",
    Hard: "bg-red-50 text-red-500",
  };

  return (
    <span
      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
        classes[difficulty] || "bg-slate-100 text-slate-500"
      }`}
    >
      {difficulty || "Medium"}
    </span>
  );
};

const EmptyState = ({ icon: Icon, title, description }) => (
  <div className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50">
    <div className="px-5 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm">
        <Icon size={19} className="text-slate-400" />
      </div>

      <p className="mt-3 text-sm font-bold text-slate-600">{title}</p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  </div>
);

export default AdminDashboard;
