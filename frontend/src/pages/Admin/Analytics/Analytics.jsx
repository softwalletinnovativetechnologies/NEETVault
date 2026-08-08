import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Users,
  UserCheck,
  FileQuestion,
  Target,
  Flame,
  Clock3,
  Trophy,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  GraduationCap,
  Brain,
  BookOpen,
  Activity,
  ChevronDown,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts";

import analyticsAdminService from "../../../services/analyticsAdminService";

// ============================================================
// CONSTANTS
// ============================================================

const PERIODS = [
  { label: "7 Days", value: 7 },
  { label: "30 Days", value: 30 },
  { label: "90 Days", value: 90 },
  { label: "365 Days", value: 365 },
];

const CHART_COLORS = [
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
];

const EMPTY_DATA = [];

// ============================================================
// HELPERS
// ============================================================

const formatNumber = (value) => {
  const number = Number(value || 0);

  return new Intl.NumberFormat("en-IN").format(number);
};

const formatHours = (minutes) => {
  const value = Number(minutes || 0);

  if (value <= 0) return "0 hrs";

  const hours = value / 60;

  if (hours < 1) {
    return `${Math.round(value)} min`;
  }

  return `${hours.toFixed(1)} hrs`;
};

const getInitials = (name = "Student") => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const normalizeDistribution = (data = [], emptyLabel = "Unknown") => {
  return data
    .filter((item) => item && item._id !== null)
    .map((item) => ({
      name:
        item._id === "" || item._id === undefined
          ? emptyLabel
          : String(item._id),
      value: Number(item.count || 0),
    }));
};

const normalizeRegistrationTrend = (data = []) => {
  return data.map((item) => ({
    date: item._id,
    registrations: Number(item.count || 0),
  }));
};

// ============================================================
// CUSTOM TOOLTIP
// ============================================================

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">
      {label && (
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
      )}

      {payload.map((entry, index) => (
        <div
          key={`${entry.dataKey}-${index}`}
          className="flex items-center justify-between gap-6 py-1"
        >
          <span className="text-sm text-slate-600 dark:text-slate-300">
            {entry.name || entry.dataKey}
          </span>

          <span className="font-bold text-slate-900 dark:text-white">
            {formatNumber(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

// ============================================================
// CHART CARD
// ============================================================

const ChartCard = ({
  title,
  description,
  icon: Icon,
  children,
  className = "",
}) => {
  return (
    <section
      className={`group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {Icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-transform duration-500 group-hover:scale-110 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Icon size={21} />
            </div>
          )}

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              {title}
            </h3>

            {description && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {children}
    </section>
  );
};

// ============================================================
// EMPTY CHART
// ============================================================

const EmptyChart = ({ message = "No data available yet." }) => {
  return (
    <div className="flex h-[300px] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
        <BarChart3 className="text-slate-400" size={26} />
      </div>

      <p className="font-semibold text-slate-600 dark:text-slate-300">
        {message}
      </p>

      <p className="mt-1 text-sm text-slate-400">
        Analytics will appear when data is available.
      </p>
    </div>
  );
};

// ============================================================
// STAT CARD
// ============================================================

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass,
  delay = 0,
}) => {
  return (
    <div
      style={{
        animationDelay: `${delay}ms`,
      }}
      className="animate-[fadeInUp_0.7s_ease-out_both] rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            {value}
          </h3>

          {subtitle && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconClass}`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ==========================================================
  // FETCH ANALYTICS
  // ==========================================================

  const fetchAnalytics = async (selectedDays = days) => {
    try {
      setError("");

      if (!analytics) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const response = await analyticsAdminService.getAnalytics(selectedDays);

      const payload = response?.data ?? response;

      setAnalytics(payload);
    } catch (err) {
      console.error("Admin analytics error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load analytics.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(days);
  }, [days]);

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const overview = analytics?.overview || {};

  const students = overview.students || {};

  const questions = overview.questions || {};

  const attempts = overview.attempts || {};

  const performance = overview.performance || {};

  const studentDistribution = analytics?.studentDistribution || {};

  const questionDistribution = analytics?.questionDistribution || {};

  const registrationTrend = useMemo(
    () =>
      normalizeRegistrationTrend(analytics?.registrationTrend || EMPTY_DATA),
    [analytics],
  );

  const classDistribution = useMemo(
    () => normalizeDistribution(studentDistribution.classDistribution),
    [studentDistribution],
  );

  const targetYearDistribution = useMemo(
    () => normalizeDistribution(studentDistribution.targetYearDistribution),
    [studentDistribution],
  );

  const preparationDistribution = useMemo(
    () =>
      normalizeDistribution(studentDistribution.preparationLevelDistribution),
    [studentDistribution],
  );

  const genderDistribution = useMemo(
    () => normalizeDistribution(studentDistribution.genderDistribution),
    [studentDistribution],
  );

  const subjectDistribution = useMemo(
    () => normalizeDistribution(questionDistribution.bySubject),
    [questionDistribution],
  );

  const typeDistribution = useMemo(
    () => normalizeDistribution(questionDistribution.byType),
    [questionDistribution],
  );

  const difficultyDistribution = useMemo(
    () => normalizeDistribution(questionDistribution.byDifficulty),
    [questionDistribution],
  );

  const scoreDistribution = useMemo(() => {
    return (analytics?.performance?.scoreDistribution || []).map((item) => ({
      range: String(item._id),
      students: Number(item.count || 0),
    }));
  }, [analytics]);

  const progressDistribution = useMemo(() => {
    return (analytics?.performance?.progressDistribution || []).map((item) => ({
      range: String(item._id),
      students: Number(item.count || 0),
    }));
  }, [analytics]);

  const topStudents = analytics?.topStudents || [];

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
        <div className="mx-auto max-w-[1700px] animate-pulse space-y-6">
          <div className="h-36 rounded-3xl bg-slate-200 dark:bg-slate-800" />

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 rounded-3xl bg-slate-200 dark:bg-slate-800"
              />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-[400px] rounded-3xl bg-slate-200 dark:bg-slate-800"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (error && !analytics) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xl dark:border-red-900/50 dark:bg-slate-900">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-500/10">
            <AlertCircle size={30} className="text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Unable to load analytics
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {error}
          </p>

          <button
            onClick={() => fetchAnalytics(days)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 transition-colors duration-500 sm:p-6 lg:p-8 dark:bg-slate-950">
      <div className="mx-auto max-w-[1700px] space-y-6">
        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <header className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-white via-white to-emerald-50 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                <Activity size={14} />
                LIVE PLATFORM ANALYTICS
              </div>

              <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Admin Analytics
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                Monitor student growth, question performance, engagement and
                NEET preparation activity from one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Period */}

              <div className="relative">
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {PERIODS.map((period) => (
                    <option key={period.value} value={period.value}>
                      {period.label}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              {/* Refresh */}

              <button
                onClick={() => fetchAnalytics(days)}
                disabled={refreshing}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>
        </header>

        {/* ================================================== */}
        {/* ERROR BANNER */}
        {/* ================================================== */}

        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* ================================================== */}
        {/* OVERVIEW */}
        {/* ================================================== */}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Students"
            value={formatNumber(students.total)}
            subtitle={`${formatNumber(
              students.completedProfiles,
            )} profiles completed`}
            icon={Users}
            iconClass="bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
            delay={0}
          />

          <StatCard
            title="Active Students"
            value={formatNumber(students.active)}
            subtitle={`${formatNumber(students.blocked)} blocked`}
            icon={UserCheck}
            iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
            delay={80}
          />

          <StatCard
            title="Total Questions"
            value={formatNumber(questions.total)}
            subtitle={`${formatNumber(attempts.total)} attempts recorded`}
            icon={FileQuestion}
            iconClass="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
            delay={160}
          />

          <StatCard
            title="Average Score"
            value={formatNumber(performance.averageScore)}
            subtitle="Across student profiles"
            icon={Target}
            iconClass="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
            delay={240}
          />
        </div>

        {/* SECONDARY METRICS */}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Questions Solved"
            value={formatNumber(performance.totalQuestionsSolved)}
            subtitle="Total student progress"
            icon={BookOpen}
            iconClass="bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400"
          />

          <StatCard
            title="Average Streak"
            value={`${Number(performance.averageStreak || 0).toFixed(1)} days`}
            subtitle="Student engagement"
            icon={Flame}
            iconClass="bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
          />

          <StatCard
            title="Study Time"
            value={formatHours(performance.totalStudyTime)}
            subtitle="Combined student study time"
            icon={Clock3}
            iconClass="bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400"
          />

          <StatCard
            title="Mock Tests"
            value={formatNumber(performance.totalMockTests)}
            subtitle="Total attempts"
            icon={Trophy}
            iconClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
          />
        </div>

        {/* ================================================== */}
        {/* REGISTRATION + GENDER */}
        {/* ================================================== */}

        <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
          <ChartCard
            title="Student Registration Trend"
            description={`New student registrations over the last ${days} days`}
            icon={TrendingUp}
          >
            {registrationTrend.length ? (
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={registrationTrend}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="registrationGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#10b981"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10b981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis
                      dataKey="date"
                      tick={{
                        fontSize: 11,
                      }}
                      tickLine={false}
                      axisLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{
                        fontSize: 11,
                      }}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Area
                      type="monotone"
                      dataKey="registrations"
                      name="Registrations"
                      stroke="#10b981"
                      strokeWidth={3}
                      fill="url(#registrationGradient)"
                      animationDuration={1600}
                      animationEasing="ease-out"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart message="No registration data available." />
            )}
          </ChartCard>

          <ChartCard
            title="Student Gender Distribution"
            description="Current registered student mix"
            icon={Users}
          >
            {genderDistribution.length ? (
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={70}
                      outerRadius={110}
                      paddingAngle={4}
                      animationBegin={100}
                      animationDuration={1300}
                      animationEasing="ease-out"
                    >
                      {genderDistribution.map((_, index) => (
                        <Cell
                          key={index}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip content={<ChartTooltip />} />

                    <Legend verticalAlign="bottom" iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>

        {/* ================================================== */}
        {/* CLASS + PREPARATION */}
        {/* ================================================== */}

        <div className="grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="Students by Class"
            description="Academic class distribution"
            icon={GraduationCap}
          >
            {classDistribution.length ? (
              <div className="h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={classDistribution}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis dataKey="name" tickLine={false} axisLine={false} />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="value"
                      name="Students"
                      fill="#3b82f6"
                      radius={[10, 10, 0, 0]}
                      animationDuration={1300}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          <ChartCard
            title="Preparation Level"
            description="Student preparation maturity"
            icon={Brain}
          >
            {preparationDistribution.length ? (
              <div className="h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={preparationDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={65}
                      outerRadius={110}
                      paddingAngle={4}
                      animationBegin={100}
                      animationDuration={1400}
                      animationEasing="ease-out"
                    >
                      {preparationDistribution.map((_, index) => (
                        <Cell
                          key={index}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip content={<ChartTooltip />} />

                    <Legend verticalAlign="bottom" iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>

        {/* ================================================== */}
        {/* TARGET YEAR + QUESTIONS SUBJECT */}
        {/* ================================================== */}

        <div className="grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="NEET Target Year"
            description="Students grouped by target examination year"
            icon={Target}
          >
            {targetYearDistribution.length ? (
              <div className="h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={targetYearDistribution}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis dataKey="name" tickLine={false} axisLine={false} />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="value"
                      name="Students"
                      fill="#8b5cf6"
                      radius={[10, 10, 0, 0]}
                      animationDuration={1400}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          <ChartCard
            title="Questions by Subject"
            description="Active questions across NEET subjects"
            icon={BookOpen}
          >
            {subjectDistribution.length ? (
              <div className="h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={subjectDistribution}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis dataKey="name" tickLine={false} axisLine={false} />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="value"
                      name="Questions"
                      fill="#10b981"
                      radius={[10, 10, 0, 0]}
                      animationDuration={1400}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>

        {/* ================================================== */}
        {/* PYQ / PRACTICE + DIFFICULTY */}
        {/* ================================================== */}

        <div className="grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="PYQ vs Practice"
            description="Question bank composition"
            icon={FileQuestion}
          >
            {typeDistribution.length ? (
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={70}
                      outerRadius={112}
                      paddingAngle={5}
                      animationBegin={100}
                      animationDuration={1400}
                      animationEasing="ease-out"
                    >
                      {typeDistribution.map((_, index) => (
                        <Cell
                          key={index}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip content={<ChartTooltip />} />

                    <Legend verticalAlign="bottom" iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          <ChartCard
            title="Question Difficulty"
            description="Difficulty distribution of active questions"
            icon={BarChart3}
          >
            {difficultyDistribution.length ? (
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={difficultyDistribution}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis dataKey="name" tickLine={false} axisLine={false} />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="value"
                      name="Questions"
                      fill="#f59e0b"
                      radius={[10, 10, 0, 0]}
                      animationDuration={1400}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>

        {/* ================================================== */}
        {/* SCORE + PROGRESS */}
        {/* ================================================== */}

        <div className="grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="Student Score Distribution"
            description="Students grouped by average NEET score"
            icon={Target}
          >
            {scoreDistribution.length ? (
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={scoreDistribution}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis dataKey="range" tickLine={false} axisLine={false} />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="students"
                      name="Students"
                      fill="#6366f1"
                      radius={[10, 10, 0, 0]}
                      animationDuration={1500}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>

          <ChartCard
            title="Profile Progress"
            description="Student profile and learning progress distribution"
            icon={TrendingUp}
          >
            {progressDistribution.length ? (
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={progressDistribution}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(148,163,184,0.18)"
                    />

                    <XAxis dataKey="range" tickLine={false} axisLine={false} />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="students"
                      name="Students"
                      fill="#06b6d4"
                      radius={[10, 10, 0, 0]}
                      animationDuration={1500}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </ChartCard>
        </div>

        {/* ================================================== */}
        {/* TOP STUDENTS */}
        {/* ================================================== */}

        <ChartCard
          title="Top Performing Students"
          description="Students ranked by average score, progress and questions solved"
          icon={Trophy}
        >
          {topStudents.length ? (
            <div className="space-y-4">
              {topStudents.map((student, index) => {
                const profile = student || {};
                const user = profile.user || {};

                return (
                  <div
                    key={profile._id || user._id || index}
                    className="group flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition-all duration-300 hover:border-emerald-200 hover:bg-emerald-50/40 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-emerald-500/30 dark:hover:bg-emerald-500/5"
                  >
                    {/* Rank */}

                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                          index === 0
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            : index === 1
                              ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                              : index === 2
                                ? "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400"
                                : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                        }`}
                      >
                        #{index + 1}
                      </div>

                      {/* Avatar */}

                      {user.avatar || profile.avatar ? (
                        <img
                          src={user.avatar || profile.avatar}
                          alt={user.fullName || profile.fullName || "Student"}
                          className="h-11 w-11 rounded-full object-cover ring-2 ring-white dark:ring-slate-900"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                          {getInitials(user.fullName || profile.fullName)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h4 className="truncate font-bold text-slate-900 dark:text-white">
                          {user.fullName || profile.fullName || "Student"}
                        </h4>

                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {user.email || "No email"}
                        </p>
                      </div>
                    </div>

                    {/* Metrics */}

                    <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          Score
                        </p>

                        <p className="mt-1 font-black text-emerald-600 dark:text-emerald-400">
                          {formatNumber(profile.averageScore)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          Progress
                        </p>

                        <p className="mt-1 font-black text-blue-600 dark:text-blue-400">
                          {formatNumber(profile.overallProgress)}%
                        </p>
                      </div>

                      <div className="rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          Questions
                        </p>

                        <p className="mt-1 font-black text-violet-600 dark:text-violet-400">
                          {formatNumber(profile.questionsSolved)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          Streak
                        </p>

                        <p className="mt-1 font-black text-orange-600 dark:text-orange-400">
                          {formatNumber(profile.streak)} days
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyChart message="No student performance data available." />
          )}
        </ChartCard>
      </div>

      {/* ==================================================== */}
      {/* SMALL FOOTER */}
      {/* ==================================================== */}

      <div className="mx-auto mt-6 flex max-w-[1700px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Activity size={15} className="text-emerald-500" />
          Analytics are generated from live platform data.
        </div>

        <button
          onClick={() => fetchAnalytics(days)}
          className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          Refresh data
        </button>
      </div>
    </div>
  );
};

export default Analytics;
