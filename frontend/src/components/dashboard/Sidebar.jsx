import {
  LayoutDashboard,
  BrainCircuit,
  FileQuestion,
  Bookmark,
  ChartNoAxesCombined,
  UserRound,
  LogOut,
  ChevronRight,
  BarChart3,
  BookOpenText,
  CheckSquare,
  Bell,
  Sparkles,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";

const getMenus = (activeExamCode) => {
  const isUPSC = activeExamCode === "UPSC_CSE";

  const overview = {
    section: "OVERVIEW",
    items: [
      { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
      { title: "Switch Exam", icon: BookOpenText, path: "/select-exam" },
    ],
  };

  const upscPrelims = isUPSC ? {
    section: "UPSC PRELIMS",
    items: [
      { title: "GS Paper I", icon: BookOpenText, path: "/upsc/prelims/gs1" },
      { title: "CSAT Paper II", icon: BookOpenText, path: "/upsc/prelims/csat" },
      { title: "Prelims Practice", icon: BrainCircuit, path: "/upsc/prelims/practice" },
      { title: "Prelims Mock Tests", icon: BrainCircuit, path: "/upsc/prelims/mock-tests" },
      { title: "Previous Year Questions", icon: FileQuestion, path: "/upsc/prelims/pyq" },
    ],
  } : null;

  const upscMains = isUPSC ? {
    section: "UPSC MAINS",
    items: [
      { title: "Essay Writing", icon: BookOpenText, path: "/upsc/mains/essay" },
      { title: "General Studies I", icon: BookOpenText, path: "/upsc/mains/gs1" },
      { title: "General Studies II", icon: BookOpenText, path: "/upsc/mains/gs2" },
      { title: "General Studies III", icon: BookOpenText, path: "/upsc/mains/gs3" },
      { title: "General Studies IV", icon: BookOpenText, path: "/upsc/mains/gs4" },
      { title: "Optional Subjects", icon: BookOpenText, path: "/upsc/mains/optional" },
      { title: "Answer Writing", icon: CheckSquare, path: "/upsc/mains/answer-writing" },
      { title: "My Evaluations", icon: ChartNoAxesCombined, path: "/upsc/mains/evaluations" },
    ],
  } : null;

  const studyPlannerMenu = {
    section: "STUDY PLANNER & NOTES",
    items: [
      { title: "Study Planner", icon: CheckSquare, path: "/study-planner" },
      { title: "Study Notes", icon: BookOpenText, path: "/study-planner/notes" },
      { title: "Bookmarks", icon: Bookmark, path: "/questions/bookmarks" },
    ],
  };

  const preparation = {
    section: "PREPARATION",
    items: isUPSC
      ? [
          { title: "Syllabus Tracker", icon: CheckSquare, path: "/syllabus" },
          { title: "Current Affairs", icon: BookOpenText, path: "/current-affairs" },
        ]
      : [
          { title: "Syllabus Tracker", icon: CheckSquare, path: "/syllabus" },
          { title: "Practice", icon: BrainCircuit, path: "/questions/practice" },
          { title: "Mock Tests", icon: BrainCircuit, path: "/mock-tests" },
          { title: "Previous Year Questions", icon: FileQuestion, path: "/questions/pyq" },
        ],
  };

  const progress = {
    section: "PROGRESS",
    items: [
      { title: "My Progress", icon: ChartNoAxesCombined, path: "/progress" },
      { title: "Analytics", icon: BarChart3, path: "/analytics" },
    ],
  };

  const notificationsAndAI = {
    section: "NOTIFICATIONS & AI",
    items: [
      { title: "Notifications", icon: Bell, path: "/notifications" },
      { title: "AI Assistant", icon: Sparkles, path: "/ai-assistant" },
    ],
  };

  const account = {
    section: "ACCOUNT",
    items: [{ title: "Profile", icon: UserRound, path: "/profile" }],
  };

  const menus = [overview];
  if (upscPrelims) menus.push(upscPrelims);
  if (upscMains) menus.push(upscMains);
  menus.push(preparation, progress, notificationsAndAI, account);
  menus.push(studyPlannerMenu);
  return menus;
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const activeExamCode = user?.activeExam?.code;
  const menus = getMenus(activeExamCode);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true,
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <aside className="flex h-screen w-[280px] shrink-0 flex-col overflow-hidden bg-[#080d20] text-white">
      {/* ==========================================
          BRAND
      ========================================== */}

      <div className="shrink-0 border-b border-white/5 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-lg shadow-emerald-500/20">
            <span className="text-lg font-black text-white">N</span>
          </div>

          <div>
            <h1 className="text-2xl font-black tracking-tight">
              NEET
              <span className="text-emerald-400">Vault</span>
            </h1>

            <p className="mt-0.5 text-[10px] font-bold tracking-[0.18em] text-slate-400">
              STUDENT PORTAL
            </p>
          </div>
        </div>
      </div>

      {/* ==========================================
          USER PROFILE
      ========================================== */}

      <div className="shrink-0 px-4 pt-5">
        <div className="rounded-2xl border border-white/5 bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            {/* Avatar */}

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 text-sm font-black text-white shadow-lg shadow-emerald-500/20">
              {user?.fullName?.charAt(0)?.toUpperCase() || "S"}
            </div>

            {/* User information */}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {user?.fullName || "Student"}
              </p>

              <p className="mt-0.5 truncate text-xs text-slate-400">
                {activeExamCode === "UPSC_CSE" ? "UPSC CSE Preparation" : (activeExamCode || "NEET Preparation")}
              </p>
            </div>

            {/* Online indicator */}

            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
          </div>
        </div>
      </div>

      {/* ==========================================
          NAVIGATION
      ========================================== */}

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 [scrollbar-color:#334155_transparent] [scrollbar-width:thin]">
        <nav className="space-y-7">
          {menus.map((group) => {
            // Safety guard.
            // Every menu group should have an items array.
            if (!group || !Array.isArray(group.items)) {
              return null;
            }

            return (
              <div key={group.section}>
                {/* Section title */}

                <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-slate-500">
                  {group.section}
                </p>

                {/* Menu items */}

                <div className="space-y-1.5">
                  {group.items.map((menu) => {
                    const Icon = menu.icon;

                    return (
                      <NavLink
                        key={menu.title}
                        to={menu.path}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-all duration-200 ${
                            isActive
                              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20"
                              : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {/* Icon */}

                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                                isActive
                                  ? "bg-white/15"
                                  : "bg-white/[0.04] group-hover:bg-white/[0.08]"
                              }`}
                            >
                              <Icon size={19} strokeWidth={2} />
                            </span>

                            {/* Label */}

                            <span className="min-w-0 flex-1 text-sm font-semibold">
                              {menu.title}
                            </span>

                            {/* Arrow */}

                            <ChevronRight
                              size={16}
                              className={`shrink-0 transition-transform duration-200 ${
                                isActive
                                  ? "translate-x-0 opacity-100"
                                  : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                              }`}
                            />
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* ==========================================
          LOGOUT
      ========================================== */}

      <div className="shrink-0 border-t border-white/5 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="group flex w-full items-center gap-3 rounded-2xl border border-red-500/10 bg-red-500/10 px-4 py-3.5 text-red-300 transition-all duration-200 hover:border-red-500/20 hover:bg-red-500/15 hover:text-red-200"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
            <LogOut size={19} />
          </span>

          <span className="font-semibold">Logout</span>
        </button>

        <p className="mt-3 text-center text-[10px] text-slate-600">
          NEETVault Student Portal
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
