import {
  BarChart3,
  BookOpen,
  Brain,
  ChevronRight,
  ClipboardList,
  Database,
  FileQuestion,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Sparkles,
  Users,
  WalletCards,
  X,
  Settings,
  BookCheck,
  Megaphone,
  Activity,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

const navigation = [
  // ==========================================
  // OVERVIEW
  // ==========================================
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },

  // ==========================================
  // QUESTION MANAGEMENT
  // ==========================================
  {
    title: "Question Management",
    items: [
      {
        label: "All Questions",
        path: "/admin/questions",
        icon: FileQuestion,
      },
      {
        label: "Add Question",
        path: "/admin/questions/add",
        icon: ClipboardList,
      },
      {
        label: "Import Questions",
        path: "/admin/questions/import",
        icon: Database,
      },
    ],
  },

  // ==========================================
  // PYQ BANK
  // ==========================================
  {
    title: "PYQ Bank",
    items: [
      {
        label: "PYQ Management",
        path: "/admin/questions/pyqs",
        icon: BookOpen,
      },
      {
        label: "Full Papers",
        path: "/admin/questions/full-papers",
        icon: GraduationCap,
      },
    ],
  },

  // ==========================================
  // PRACTICE
  // ==========================================
  {
    title: "Practice",
    items: [
      {
        label: "Practice Questions",
        path: "/admin/practice/questions",
        icon: Brain,
      },
      {
        label: "Practice Pricing",
        path: "/admin/practice/pricing",
        icon: WalletCards,
      },
    ],
  },

  // ==========================================
  // PLATFORM
  // ==========================================
  {
    title: "Platform",
    items: [
      {
        label: "Students",
        path: "/admin/students",
        icon: Users,
      },
      {
        label: "Analytics",
        path: "/admin/analytics",
        icon: BarChart3,
      },
      {
        label: "Exam Management",
        path: "/admin/exams",
        icon: Settings,
      },
      {
        label: "Mock Test Management",
        path: "/admin/mock-tests",
        icon: ClipboardList,
      },
      {
        label: "Create Mock Test",
        path: "/admin/mock-tests/create",
        icon: Sparkles,
      },
      {
        label: "Test Attempts",
        path: "/admin/mock-tests/attempts",
        icon: BookCheck,
      },
      {
        label: "Student Test Results",
        path: "/admin/mock-tests/results",
        icon: BarChart3,
      },
      {
        label: "Syllabus Management",
        path: "/admin/syllabus",
        icon: BookCheck,
      },
      {
        label: "Announcements",
        path: "/admin/announcements",
        icon: Megaphone,
      },
      {
        label: "Reports",
        path: "/admin/reports",
        icon: BarChart3,
      },
      {
        label: "Activity Logs",
        path: "/admin/activity-logs",
        icon: Activity,
      },
    ],
  },
];

const AdminSidebar = ({ mobileOpen, setMobileOpen }) => {
  const navigate = useNavigate();

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout from the Admin Console?",
    );

    if (!confirmed) return;

    // ------------------------------------------
    // Remove authentication data
    // ------------------------------------------

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Some projects store auth information
    // under these keys as well.
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");

    // Clear temporary session information.
    sessionStorage.clear();

    // Close mobile sidebar
    if (setMobileOpen) {
      setMobileOpen(false);
    }

    // Notify other browser tabs/components
    window.dispatchEvent(new Event("storage"));

    // Redirect to login
    navigate("/login", {
      replace: true,
    });
  };

  return (
    <>
      {/* ==========================================
          MOBILE OVERLAY
      ========================================== */}

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* ==========================================
          SIDEBAR
      ========================================== */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-72 flex-col
          border-r border-white/10
          bg-slate-950
          shadow-2xl shadow-slate-950/30
          transition-transform duration-300 ease-out
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* ========================================
            LOGO
        ======================================== */}

        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            {/* Logo Icon */}
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-2xl
                bg-gradient-to-br from-emerald-400 to-teal-500
                shadow-lg shadow-emerald-500/20
              "
            >
              <ShieldCheck size={24} className="text-white" />
            </div>

            {/* Logo Text */}
            <div>
              <h1 className="text-lg font-black tracking-tight text-white">
                NEET<span className="text-emerald-400">Vault</span>
              </h1>

              <p
                className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.2em] text-slate-500
                "
              >
                Admin Console
              </p>
            </div>
          </div>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="
              rounded-xl p-2
              text-slate-400
              transition
              hover:bg-white/10
              hover:text-white
              lg:hidden
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* ========================================
            ADMIN IDENTITY
        ======================================== */}

        <div className="mx-4 mt-5 shrink-0">
          <div
            className="
              rounded-2xl
              border border-white/10
              bg-white/[0.04]
              p-4
              transition-all duration-300
              hover:border-emerald-500/20
              hover:bg-white/[0.06]
            "
          >
            <div className="flex items-center gap-3">
              {/* Admin Avatar */}
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl
                  bg-gradient-to-br
                  from-emerald-400
                  to-cyan-500
                  text-sm font-black text-white
                  shadow-lg shadow-emerald-500/10
                "
              >
                A
              </div>

              {/* Admin Info */}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  NEETVault Admin
                </p>

                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className="
                      h-1.5 w-1.5 rounded-full
                      bg-emerald-400
                      shadow-sm shadow-emerald-400
                    "
                  />

                  <span className="text-xs text-slate-400">Administrator</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================
            NAVIGATION
        ======================================== */}

        <nav
          className="
            mt-5 flex-1 overflow-y-auto
            px-4 pb-4
            scrollbar-thin
            scrollbar-track-transparent
            scrollbar-thumb-slate-800
          "
        >
          {navigation.map((section) => (
            <div key={section.title} className="mb-6">
              {/* Section Title */}
              <p
                className="
                  mb-2 px-3
                  text-[10px] font-bold
                  uppercase tracking-[0.2em]
                  text-slate-600
                "
              >
                {section.title}
              </p>

              {/* Section Items */}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/admin"}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) => `
                        group flex items-center justify-between
                        rounded-xl px-3 py-3
                        text-sm font-semibold
                        transition-all duration-200

                        ${
                          isActive
                            ? `
                              bg-gradient-to-r
                              from-emerald-500/20
                              to-teal-500/10
                              text-emerald-300
                              shadow-inner
                            `
                            : `
                              text-slate-400
                              hover:bg-white/[0.05]
                              hover:text-white
                            `
                        }
                      `}
                    >
                      {({ isActive }) => (
                        <>
                          {/* Left Side */}
                          <div className="flex items-center gap-3">
                            {/* Icon Box */}
                            <div
                              className={`
                                flex h-9 w-9
                                items-center justify-center
                                rounded-lg
                                transition-all duration-200

                                ${
                                  isActive
                                    ? `
                                      bg-emerald-500
                                      text-white
                                      shadow-lg
                                      shadow-emerald-500/20
                                    `
                                    : `
                                      bg-white/[0.04]
                                      text-slate-500
                                      group-hover:bg-white/[0.08]
                                      group-hover:text-slate-300
                                    `
                                }
                              `}
                            >
                              <Icon size={17} />
                            </div>

                            {/* Label */}
                            <span>{item.label}</span>
                          </div>

                          {/* Arrow */}
                          <ChevronRight
                            size={15}
                            className={`
                              transition-all duration-200

                              ${
                                isActive
                                  ? "translate-x-0 text-emerald-400"
                                  : `
                                    -translate-x-1
                                    opacity-0
                                    group-hover:translate-x-0
                                    group-hover:opacity-100
                                    group-hover:text-slate-300
                                  `
                              }
                            `}
                          />
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* ========================================
            BOTTOM AREA
        ======================================== */}

        <div className="shrink-0 border-t border-white/10 p-4">
          {/* ======================================
              LOGOUT BUTTON
          ====================================== */}

          <button
            type="button"
            onClick={handleLogout}
            className="
              group mb-3 flex w-full items-center
              gap-3 rounded-xl px-3 py-3
              text-left text-sm font-semibold
              text-red-400
              transition-all duration-200

              hover:bg-red-500/10
              hover:text-red-300
            "
          >
            {/* Logout Icon */}
            <div
              className="
                flex h-9 w-9
                items-center justify-center
                rounded-lg
                bg-red-500/10
                text-red-400
                transition-all duration-200

                group-hover:bg-red-500/20
                group-hover:text-red-300
                group-hover:shadow-lg
                group-hover:shadow-red-500/10
              "
            >
              <LogOut size={17} />
            </div>

            {/* Logout Text */}
            <span>Logout</span>

            {/* Arrow */}
            <ChevronRight
              size={15}
              className="
                ml-auto
                opacity-0
                -translate-x-1
                transition-all duration-200
                group-hover:translate-x-0
                group-hover:opacity-100
              "
            />
          </button>

          {/* ======================================
              CONTROL CENTER
          ====================================== */}

          <div
            className="
              rounded-2xl
              border border-emerald-500/5
              bg-gradient-to-br
              from-emerald-500/10
              to-teal-500/5
              p-4
            "
          >
            <div className="flex items-center gap-2 text-emerald-400">
              <Sparkles size={16} />

              <span className="text-xs font-bold">
                NEETVault Control Center
              </span>
            </div>

            <p
              className="
                mt-2
                text-[11px]
                leading-5
                text-slate-500
              "
            >
              Manage questions, PYQs, practice content and student preparation.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
