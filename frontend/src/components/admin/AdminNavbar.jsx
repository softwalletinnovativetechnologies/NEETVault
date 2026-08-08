import {
  ChevronRight,
  Home,
  LayoutDashboard,
  Menu,
  ShieldCheck,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

const AdminNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // =========================================================
  // GET LOGGED-IN ADMIN
  // =========================================================

  const getStoredUser = () => {
    try {
      const possibleKeys = ["user", "authUser", "currentUser"];

      for (const key of possibleKeys) {
        const stored = localStorage.getItem(key);

        if (stored) {
          const parsed = JSON.parse(stored);

          if (parsed) {
            return parsed;
          }
        }
      }
    } catch (error) {
      console.warn("Unable to read admin user:", error);
    }

    return null;
  };

  const user = getStoredUser();

  // =========================================================
  // ADMIN NAME
  // =========================================================

  const adminName =
    user?.fullName || user?.name || user?.username || "NEETVault Admin";

  // =========================================================
  // ADMIN INITIAL
  // =========================================================

  const adminInitial = adminName?.trim()?.charAt(0)?.toUpperCase() || "A";

  // =========================================================
  // CURRENT PAGE
  // =========================================================

  const getPageTitle = () => {
    const path = location.pathname;

    if (path === "/admin") {
      return "Dashboard";
    }

    if (path.includes("/questions/full-papers")) {
      return "Full Papers";
    }

    if (path.includes("/questions/pyqs")) {
      return "PYQ Management";
    }

    if (path.includes("/questions/import")) {
      return "Import Questions";
    }

    if (path.includes("/questions/add")) {
      return "Add Question";
    }

    if (path.includes("/questions/edit")) {
      return "Edit Question";
    }

    if (path === "/admin/questions") {
      return "All Questions";
    }

    if (path.includes("/practice/questions")) {
      return "Practice Questions";
    }

    if (path.includes("/practice/pricing")) {
      return "Practice Pricing";
    }

    if (path.includes("/students")) {
      return "Students";
    }

    if (path.includes("/analytics")) {
      return "Analytics";
    }

    return "Administration";
  };

  const pageTitle = getPageTitle();

  // =========================================================
  // SIDEBAR TOGGLE
  // =========================================================

  const handleSidebarToggle = () => {
    window.dispatchEvent(new CustomEvent("toggle-admin-sidebar"));
  };

  // =========================================================
  // GO HOME
  // =========================================================

  const handleHome = () => {
    navigate("/");
  };

  // =========================================================
  // GO DASHBOARD
  // =========================================================

  const handleDashboard = () => {
    navigate("/admin");
  };

  return (
    <header
      className="
        sticky top-0 z-30
        border-b border-slate-200/80
        bg-white/90
        backdrop-blur-xl
      "
    >
      <div
        className="
          flex min-h-[76px]
          items-center justify-between
          gap-4
          px-4
          sm:px-6
          lg:px-8
        "
      >
        {/* ===================================================
            LEFT SECTION
        =================================================== */}

        <div className="flex min-w-0 items-center gap-3">
          {/* MOBILE MENU */}

          <button
            type="button"
            onClick={handleSidebarToggle}
            aria-label="Open admin menu"
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl
              border border-slate-200
              bg-white
              text-slate-600
              shadow-sm
              transition-all duration-200

              hover:border-emerald-200
              hover:bg-emerald-50
              hover:text-emerald-600

              active:scale-95

              lg:hidden
            "
          >
            <Menu size={20} />
          </button>

          {/* BRAND / TITLE */}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p
                className="
                  hidden
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.2em]
                  text-emerald-600
                  sm:block
                "
              >
                Administration
              </p>
            </div>

            <div className="flex items-center gap-2">
              <h1
                className="
                  truncate
                  text-base
                  font-black
                  tracking-tight
                  text-slate-900
                  sm:text-lg
                "
              >
                NEETVault Control Center
              </h1>

              <ChevronRight
                size={15}
                className="hidden text-slate-300 sm:block"
              />

              <span
                className="
                  hidden
                  text-sm
                  font-semibold
                  text-slate-500
                  md:block
                "
              >
                {pageTitle}
              </span>
            </div>
          </div>
        </div>

        {/* ===================================================
            RIGHT SECTION
        =================================================== */}

        <div className="flex items-center gap-2 sm:gap-3">
          {/* =================================================
              HOME BUTTON
          ================================================= */}

          <button
            type="button"
            onClick={handleHome}
            title="Go to website"
            aria-label="Go to home page"
            className="
              group
              flex h-11 w-11
              items-center justify-center
              rounded-xl
              border border-slate-200
              bg-white
              text-slate-500
              shadow-sm
              transition-all duration-200

              hover:-translate-y-0.5
              hover:border-emerald-200
              hover:bg-emerald-50
              hover:text-emerald-600
              hover:shadow-md
              
              active:scale-95
            "
          >
            <Home
              size={19}
              className="
                transition-transform duration-200
                group-hover:scale-110
              "
            />
          </button>

          {/* =================================================
              DASHBOARD BUTTON
          ================================================= */}

          <button
            type="button"
            onClick={handleDashboard}
            title="Admin Dashboard"
            aria-label="Admin Dashboard"
            className={`
              group
              hidden
              h-11
              items-center
              gap-2
              rounded-xl
              border
              px-3
              text-sm
              font-bold
              shadow-sm
              transition-all
              duration-200
              sm:flex

              ${
                location.pathname === "/admin"
                  ? `
                    border-emerald-200
                    bg-emerald-50
                    text-emerald-600
                  `
                  : `
                    border-slate-200
                    bg-white
                    text-slate-500
                    hover:border-emerald-200
                    hover:bg-emerald-50
                    hover:text-emerald-600
                  `
              }
            `}
          >
            <LayoutDashboard
              size={18}
              className="
                transition-transform duration-200
                group-hover:scale-110
              "
            />

            <span>Dashboard</span>
          </button>

          {/* DIVIDER */}

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          {/* =================================================
              ADMIN PROFILE
          ================================================= */}

          <div
            className="
              flex
              items-center
              gap-2
              rounded-2xl
              border
              border-slate-200
              bg-white
              px-2
              py-1.5
              shadow-sm
              transition-all
              duration-200

              hover:border-emerald-200
              hover:shadow-md
            "
          >
            {/* AVATAR */}

            <div
              className="
                relative
                flex h-9 w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-emerald-400
                via-teal-500
                to-cyan-600
                text-sm
                font-black
                text-white
                shadow-md
                shadow-emerald-500/20
              "
            >
              {adminInitial}

              {/* ONLINE INDICATOR */}

              <span
                className="
                  absolute
                  -bottom-0.5
                  -right-0.5
                  h-2.5
                  w-2.5
                  rounded-full
                  border-2
                  border-white
                  bg-emerald-500
                "
              />
            </div>

            {/* ADMIN INFO */}

            <div className="hidden min-w-0 pr-2 sm:block">
              <p
                className="
                  max-w-[120px]
                  truncate
                  text-xs
                  font-bold
                  text-slate-800
                "
              >
                {adminName}
              </p>

              <div className="mt-0.5 flex items-center gap-1">
                <ShieldCheck size={11} className="text-emerald-500" />

                <span
                  className="
                    text-[10px]
                    font-semibold
                    text-slate-400
                  "
                >
                  Administrator
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          MOBILE PAGE INDICATOR
      ===================================================== */}

      <div
        className="
          border-t
          border-slate-100
          px-4
          py-2
          sm:hidden
        "
      >
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
            Admin
          </span>

          <ChevronRight size={12} className="text-slate-300" />

          <span className="text-xs font-semibold text-slate-500">
            {pageTitle}
          </span>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
