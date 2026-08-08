import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  Pencil,
  MoreVertical,
  Users,
  UserCheck,
  UserX,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Target,
  Trophy,
  Flame,
  BookOpen,
  Clock,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Ban,
} from "lucide-react";
import toast from "react-hot-toast";

import studentAdminService from "../../../services/studentAdminService";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    blocked: 0,
    suspended: 0,
    completedProfiles: 0,
    incompleteProfiles: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [currentClass, setCurrentClass] = useState("ALL");
  const [targetYear, setTargetYear] = useState("ALL");
  const [preparationLevel, setPreparationLevel] = useState("ALL");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [openMenu, setOpenMenu] = useState(null);

  // =====================================================
  // FETCH STUDENTS
  // =====================================================

  const fetchStudents = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const response = await studentAdminService.getStudents({
          page,
          limit: 10,
          search,
          status,
          currentClass,
          targetYear,
          preparationLevel,
        });

        const data = response?.data || {};

        setStudents(data.students || []);

        setPagination(
          data.pagination || {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
          },
        );
      } catch (error) {
        console.error(error);

        toast.error(
          error.response?.data?.message || "Unable to load students.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status, currentClass, targetYear, preparationLevel],
  );

  // =====================================================
  // FETCH STATS
  // =====================================================

  const fetchStats = useCallback(async () => {
    try {
      const response = await studentAdminService.getStats();

      setStats(
        response?.data || {
          total: 0,
          active: 0,
          blocked: 0,
          suspended: 0,
          completedProfiles: 0,
          incompleteProfiles: 0,
        },
      );
    } catch (error) {
      console.error(error);
    }
  }, []);

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // =====================================================
  // SEARCH DEBOUNCE
  // =====================================================

  useEffect(() => {
    setPage(1);
  }, [search, status, currentClass, targetYear, preparationLevel]);

  // =====================================================
  // REFRESH
  // =====================================================

  const handleRefresh = async () => {
    await Promise.all([fetchStudents(false), fetchStats()]);

    toast.success("Student data refreshed.");
  };

  // =====================================================
  // VIEW STUDENT
  // =====================================================

  const handleViewStudent = async (studentId) => {
    try {
      setOpenMenu(null);
      setDetailsLoading(true);

      const response = await studentAdminService.getStudent(studentId);

      setSelectedStudent(response?.data || null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to fetch student details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const handleStatusChange = async (studentId, nextStatus) => {
    try {
      await studentAdminService.updateStatus(studentId, nextStatus);

      toast.success(`Student ${nextStatus} successfully.`);

      setOpenMenu(null);

      await Promise.all([fetchStudents(false), fetchStats()]);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update student status.",
      );
    }
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (studentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this student and their profile?",
    );

    if (!confirmed) return;

    try {
      await studentAdminService.deleteStudent(studentId);

      toast.success("Student deleted successfully.");

      setOpenMenu(null);

      await Promise.all([fetchStudents(false), fetchStats()]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete student.");
    }
  };

  // =====================================================
  // RESET FILTERS
  // =====================================================

  const resetFilters = () => {
    setSearch("");
    setStatus("ALL");
    setCurrentClass("ALL");
    setTargetYear("ALL");
    setPreparationLevel("ALL");
    setPage(1);
  };

  const hasFilters = useMemo(
    () =>
      search ||
      status !== "ALL" ||
      currentClass !== "ALL" ||
      targetYear !== "ALL" ||
      preparationLevel !== "ALL",
    [search, status, currentClass, targetYear, preparationLevel],
  );

  // =====================================================
  // HELPERS
  // =====================================================

  const getStudentData = (item) => {
    const user = item?.user || {};
    const profile = item?.profile || {};

    return {
      id: user?._id,
      name: profile?.fullName || user?.fullName || "Unnamed Student",

      email: user?.email || "No email",

      phone: user?.phone || "No phone",

      avatar: profile?.avatar || user?.avatar || "",

      status: user?.status || "active",

      className: profile?.currentClass || "—",

      targetYear: profile?.targetYear || "—",

      level: profile?.preparationLevel || "—",

      progress: Number(item?.overallProgress ?? 0),

      profileCompleted: Boolean(item?.profileCompleted),

      streak: Number(item?.streak ?? 0),

      questions: Number(item?.questionsSolved ?? 0),

      averageScore: Number(item?.averageScore ?? 0),

      studyTime: Number(item?.totalStudyTime ?? 0),

      createdAt: user?.createdAt,
    };
  };

  const getInitials = (name) => {
    return (
      name
        ?.split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase() || "S"
    );
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadge = (value) => {
    const styles = {
      active: "bg-emerald-50 text-emerald-700 border-emerald-200",
      blocked: "bg-red-50 text-red-700 border-red-200",
      suspended: "bg-amber-50 text-amber-700 border-amber-200",
    };

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${
          styles[value] || "bg-slate-50 text-slate-600 border-slate-200"
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        {value}
      </span>
    );
  };

  // =====================================================
  // STAT CARD
  // =====================================================

  const StatCard = ({ title, value, icon: Icon, description, type }) => {
    const iconStyles = {
      blue: "bg-blue-50 text-blue-600",
      green: "bg-emerald-50 text-emerald-600",
      orange: "bg-orange-50 text-orange-600",
      red: "bg-red-50 text-red-600",
    };

    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>

            <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
              {value}
            </h3>

            <p className="mt-2 text-xs text-slate-400">{description}</p>
          </div>

          <div
            className={`rounded-xl p-3 ${iconStyles[type] || iconStyles.blue}`}
          >
            <Icon size={22} />
          </div>
        </div>
      </div>
    );
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-[70vh] space-y-6">
        <div className="h-10 w-72 animate-pulse rounded-xl bg-slate-200" />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>

        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white shadow-lg shadow-blue-600/20">
              <Users size={24} />
            </div>

            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900">
                Students
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage registered students, profiles and learning performance.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
        >
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* ================================================= */}
      {/* STATS */}
      {/* ================================================= */}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={stats.total}
          icon={Users}
          description="Registered student accounts"
          type="blue"
        />

        <StatCard
          title="Active Students"
          value={stats.active}
          icon={UserCheck}
          description="Currently active accounts"
          type="green"
        />

        <StatCard
          title="Incomplete Profiles"
          value={stats.incompleteProfiles}
          icon={AlertCircle}
          description="Profiles requiring completion"
          type="orange"
        />

        <StatCard
          title="Blocked / Suspended"
          value={Number(stats.blocked || 0) + Number(stats.suspended || 0)}
          icon={ShieldAlert}
          description="Restricted student accounts"
          type="red"
        />
      </div>

      {/* ================================================= */}
      {/* FILTER PANEL */}
      {/* ================================================= */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row">
          {/* SEARCH */}

          <div className="relative min-w-0 flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or mobile..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* STATUS */}

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
            <option value="suspended">Suspended</option>
          </select>

          {/* CLASS */}

          <select
            value={currentClass}
            onChange={(e) => setCurrentClass(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Classes</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
            <option value="Dropper">Dropper</option>
          </select>

          {/* YEAR */}

          <select
            value={targetYear}
            onChange={(e) => setTargetYear(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Target Years</option>

            {[2026, 2027, 2028, 2029, 2030].map((year) => (
              <option key={year} value={year}>
                NEET {year}
              </option>
            ))}
          </select>

          {/* LEVEL */}

          <select
            value={preparationLevel}
            onChange={(e) => setPreparationLevel(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Levels</option>

            <option value="Beginner">Beginner</option>

            <option value="Intermediate">Intermediate</option>

            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {hasFilters && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-xs font-medium text-slate-500">
              Filters are active
            </p>

            <button
              onClick={resetFilters}
              className="text-sm font-bold text-blue-600 hover:text-blue-700"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* ================================================= */}
      {/* TABLE */}
      {/* ================================================= */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-black text-slate-900">Registered Students</h2>

            <p className="mt-1 text-xs text-slate-400">
              {pagination.total} students found
            </p>
          </div>

          <div className="hidden items-center gap-2 text-xs font-medium text-slate-400 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live data
          </div>
        </div>

        {students.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center px-6 text-center">
            <div className="rounded-2xl bg-slate-100 p-5 text-slate-400">
              <Users size={38} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-800">
              No students found
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              No student matches the current search or filter criteria.
            </p>

            {hasFilters && (
              <button
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Student
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Contact
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Academic
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Preparation
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Progress
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-wider text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {students.map((item) => {
                  const student = getStudentData(item);

                  return (
                    <tr
                      key={student.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      {/* STUDENT */}

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          {student.avatar ? (
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="h-11 w-11 rounded-xl object-cover ring-2 ring-slate-100"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-black text-white shadow-md">
                              {getInitials(student.name)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate font-bold text-slate-800">
                              {student.name}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-400">
                              Joined {formatDate(student.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CONTACT */}

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Mail size={14} className="text-slate-400" />
                          {student.email}
                        </p>

                        <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                          <Phone size={13} />
                          {student.phone}
                        </p>
                      </td>

                      {/* ACADEMIC */}

                      <td className="px-6 py-5">
                        <p className="font-bold text-slate-700">
                          {student.className}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          NEET {student.targetYear}
                        </p>
                      </td>

                      {/* PREPARATION */}

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700">
                          {student.level}
                        </span>

                        <p className="mt-2 text-xs text-slate-400">
                          {student.streak} day streak
                        </p>
                      </td>

                      {/* PROGRESS */}

                      <td className="px-6 py-5">
                        <div className="w-32">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-600">
                              {Math.min(Math.max(student.progress, 0), 100)}%
                            </span>

                            {student.profileCompleted ? (
                              <CheckCircle2
                                size={14}
                                className="text-emerald-500"
                              />
                            ) : (
                              <AlertCircle
                                size={14}
                                className="text-orange-500"
                              />
                            )}
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all"
                              style={{
                                width: `${Math.min(
                                  Math.max(student.progress, 0),
                                  100,
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td className="px-6 py-5">
                        {getStatusBadge(student.status)}
                      </td>

                      {/* ACTIONS */}

                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewStudent(student.id)}
                            className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                            title="View student"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            onClick={() => handleViewStudent(student.id)}
                            className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                            title="Edit student"
                          >
                            <Pencil size={17} />
                          </button>

                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenMenu(
                                  openMenu === student.id ? null : student.id,
                                )
                              }
                              className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100"
                            >
                              <MoreVertical size={17} />
                            </button>

                            {openMenu === student.id && (
                              <div className="absolute right-0 top-12 z-30 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl">
                                {student.status !== "active" && (
                                  <button
                                    onClick={() =>
                                      handleStatusChange(student.id, "active")
                                    }
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-emerald-600 hover:bg-emerald-50"
                                  >
                                    <UserCheck size={16} />
                                    Activate
                                  </button>
                                )}

                                {student.status === "active" && (
                                  <button
                                    onClick={() =>
                                      handleStatusChange(student.id, "blocked")
                                    }
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                                  >
                                    <Ban size={16} />
                                    Block Student
                                  </button>
                                )}

                                <button
                                  onClick={() =>
                                    handleStatusChange(student.id, "suspended")
                                  }
                                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-amber-600 hover:bg-amber-50"
                                >
                                  <ShieldAlert size={16} />
                                  Suspend
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                <button
                                  onClick={() => handleDelete(student.id)}
                                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                                >
                                  <UserX size={16} />
                                  Delete Student
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ================================================= */}
        {/* PAGINATION */}
        {/* ================================================= */}

        {pagination.totalPages > 0 && (
          <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-700">
                {(pagination.page - 1) * pagination.limit + 1}
              </span>{" "}
              to{" "}
              <span className="font-bold text-slate-700">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-700">
                {pagination.total}
              </span>{" "}
              students
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
                {pagination.page}
              </div>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, pagination.totalPages))
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================================================= */}
      {/* STUDENT DETAILS DRAWER */}
      {/* ================================================= */}

      {(selectedStudent || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => !detailsLoading && setSelectedStudent(null)}
          />

          <div className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            {/* DRAWER HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                  Student Details
                </p>

                <h2 className="mt-1 text-xl font-black text-slate-900">
                  Complete Profile
                </h2>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-xl bg-slate-100 p-2.5 text-slate-500 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex flex-1 items-center justify-center">
                <RefreshCw size={30} className="animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6">
                {(() => {
                  const user = selectedStudent?.user || {};

                  const profile = selectedStudent?.profile || {};

                  return (
                    <div className="space-y-6">
                      {/* PROFILE HERO */}

                      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-6 text-white">
                        <div className="flex items-center gap-4">
                          {profile.avatar || user.avatar ? (
                            <img
                              src={profile.avatar || user.avatar}
                              alt=""
                              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/30"
                            />
                          ) : (
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-xl font-black backdrop-blur">
                              {getInitials(profile.fullName || user.fullName)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-xl font-black">
                              {profile.fullName || user.fullName}
                            </h3>

                            <p className="mt-1 text-sm text-white/70">
                              {user.email}
                            </p>

                            <div className="mt-3">
                              {getStatusBadge(user.status)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* PERSONAL */}

                      <DetailSection title="Personal Information" icon={Users}>
                        <DetailItem
                          icon={Mail}
                          label="Email"
                          value={user.email}
                        />

                        <DetailItem
                          icon={Phone}
                          label="Mobile"
                          value={user.phone}
                        />

                        <DetailItem
                          icon={Users}
                          label="Gender"
                          value={profile.gender}
                        />

                        <DetailItem
                          icon={CalendarDays}
                          label="Date of Birth"
                          value={formatDate(profile.dob)}
                        />
                      </DetailSection>

                      {/* ACADEMIC */}

                      <DetailSection
                        title="Academic Information"
                        icon={GraduationCap}
                      >
                        <DetailItem
                          icon={GraduationCap}
                          label="Current Class"
                          value={profile.currentClass}
                        />

                        <DetailItem
                          icon={BookOpen}
                          label="Board"
                          value={profile.board}
                        />

                        <DetailItem
                          icon={BookOpen}
                          label="School"
                          value={profile.school}
                        />

                        <DetailItem
                          icon={MapPin}
                          label="Location"
                          value={`${profile.city || "—"}, ${
                            profile.state || "—"
                          }`}
                        />

                        <DetailItem
                          icon={Target}
                          label="NEET Target Year"
                          value={profile.targetYear}
                        />
                      </DetailSection>

                      {/* PREPARATION */}

                      <DetailSection title="Preparation" icon={BookOpen}>
                        <DetailItem
                          icon={BookOpen}
                          label="Preparation Level"
                          value={profile.preparationLevel}
                        />

                        <DetailItem
                          icon={Clock}
                          label="Daily Study Hours"
                          value={
                            profile.studyHours
                              ? `${profile.studyHours} hours`
                              : "—"
                          }
                        />

                        <DetailItem
                          icon={BookOpen}
                          label="Preparing Since"
                          value={profile.preparationSince}
                        />

                        <DetailItem
                          icon={CheckCircle2}
                          label="Coaching"
                          value={profile.coaching ? "Yes" : "No"}
                        />

                        <DetailItem
                          icon={BarChart3}
                          label="Strong Subject"
                          value={profile.strongSubject}
                        />

                        <DetailItem
                          icon={Target}
                          label="Weak Subject"
                          value={profile.weakSubject}
                        />
                      </DetailSection>

                      {/* GOALS */}

                      <DetailSection title="Goals" icon={Target}>
                        <DetailItem
                          icon={Target}
                          label="Target Score"
                          value={profile.targetScore}
                        />

                        <DetailItem
                          icon={Trophy}
                          label="Target Rank"
                          value={profile.targetRank}
                        />

                        <DetailItem
                          icon={BookOpen}
                          label="Daily Questions"
                          value={profile.dailyQuestionGoal}
                        />

                        <DetailItem
                          icon={BookOpen}
                          label="Language"
                          value={profile.preferredLanguage}
                        />
                      </DetailSection>

                      {/* PERFORMANCE */}

                      <DetailSection title="Performance" icon={BarChart3}>
                        <DetailItem
                          icon={BarChart3}
                          label="Overall Progress"
                          value={`${selectedStudent?.profile?.overallProgress || 0}%`}
                        />

                        <DetailItem
                          icon={Flame}
                          label="Current Streak"
                          value={`${selectedStudent?.profile?.streak || 0} days`}
                        />

                        <DetailItem
                          icon={BookOpen}
                          label="Questions Solved"
                          value={selectedStudent?.profile?.questionsSolved || 0}
                        />

                        <DetailItem
                          icon={Target}
                          label="Mock Tests"
                          value={
                            selectedStudent?.profile?.mockTestsAttempted || 0
                          }
                        />

                        <DetailItem
                          icon={Trophy}
                          label="Average Score"
                          value={selectedStudent?.profile?.averageScore || 0}
                        />

                        <DetailItem
                          icon={Clock}
                          label="Total Study Time"
                          value={selectedStudent?.profile?.totalStudyTime || 0}
                        />
                      </DetailSection>

                      {/* ACCOUNT */}

                      <DetailSection title="Account" icon={ShieldAlert}>
                        <DetailItem
                          icon={CheckCircle2}
                          label="Verified"
                          value={user.isVerified ? "Yes" : "No"}
                        />

                        <DetailItem
                          icon={CalendarDays}
                          label="Registered"
                          value={formatDate(user.createdAt)}
                        />

                        <DetailItem
                          icon={CalendarDays}
                          label="Last Login"
                          value={formatDate(user.lastLogin)}
                        />
                      </DetailSection>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// =====================================================
// DETAIL SECTION
// =====================================================

const DetailSection = ({ title, icon: Icon, children }) => {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Icon size={17} />
        </div>

        <h3 className="font-black text-slate-800">{title}</h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
};

// =====================================================
// DETAIL ITEM
// =====================================================

const DetailItem = ({ icon: Icon, label, value }) => {
  return (
    <div className="rounded-xl bg-slate-50 p-3.5">
      <div className="flex items-center gap-2">
        <Icon size={14} className="text-slate-400" />

        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-2 break-words text-sm font-bold text-slate-700">
        {value || "—"}
      </p>
    </div>
  );
};

export default Students;
