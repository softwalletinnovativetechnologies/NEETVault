import {
  Search,
  Moon,
  Sun,
  Flame,
  ChevronDown,
  Home,
  ArrowLeft,
  User,
  LayoutDashboard,
  LogOut,
  Settings,
  X,
  Command,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../../contexts/AuthContext";

// ======================================================
// TOP NAVBAR
// ======================================================

const TopNavbar = ({ streak: streakProp }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  // ====================================================
  // STATES
  // ====================================================

  const [searchQuery, setSearchQuery] = useState("");

  const [showUserMenu, setShowUserMenu] = useState(false);

  const [showSearchMobile, setShowSearchMobile] = useState(false);

  // ====================================================
  // REFS
  // ====================================================

  const userMenuRef = useRef(null);

  const searchInputRef = useRef(null);

  // ====================================================
  // USER DATA
  // ====================================================

  const userName = user?.fullName || user?.name || "Student";

  const userEmail = user?.email || "";

  const userRole = user?.role || "student";

  const userAvatar =
    user?.avatar || user?.profileImage || user?.profilePhoto || "";

  const userInitial = userName?.trim()?.charAt(0)?.toUpperCase() || "S";

  // ====================================================
  // DYNAMIC STREAK
  // ====================================================
  //
  // Priority:
  //
  // 1. streak passed from dashboard
  // 2. user.streak
  // 3. user.currentStreak
  // 4. user.studyStreak
  // 5. 0
  //
  // ====================================================

  const streak = Number(
    streakProp ?? user?.streak ?? user?.currentStreak ?? user?.studyStreak ?? 0,
  );

  // ====================================================
  // ROLE LABEL
  // ====================================================

  const roleLabel =
    userRole === "admin"
      ? "Administrator"
      : userRole === "mentor"
        ? "Mentor"
        : "Student";

  // ====================================================
  // CLOSE MENU WHEN ROUTE CHANGES
  // ====================================================

  useEffect(() => {
    setShowUserMenu(false);
    setShowSearchMobile(false);
  }, [location.pathname]);

  // ====================================================
  // OUTSIDE CLICK
  // ====================================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // ====================================================
  // KEYBOARD SHORTCUTS
  // ====================================================

  useEffect(() => {
    const handleKeyDown = (event) => {
      // Escape
      if (event.key === "Escape") {
        setShowUserMenu(false);
        setShowSearchMobile(false);
      }

      // Ctrl + K / Cmd + K
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();

        searchInputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // ====================================================
  // HOME
  // ====================================================

  const goHome = () => {
    navigate("/");
  };

  // ====================================================
  // BACK
  // ====================================================

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // ====================================================
  // DASHBOARD
  // ====================================================

  const goDashboard = () => {
    navigate("/dashboard");
  };

  // ====================================================
  // PROFILE
  // ====================================================

  const goProfile = () => {
    navigate("/profile");
  };

  // ====================================================
  // SEARCH
  // ====================================================

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      toast.error("Please enter something to search.");

      return;
    }

    navigate(`/search?q=${encodeURIComponent(query)}`);

    setSearchQuery("");

    setShowSearchMobile(false);
  };

  // ====================================================
  // USER MENU
  // ====================================================

  const handleUserMenu = () => {
    setShowUserMenu((previous) => !previous);
  };

  // ====================================================
  // LOGOUT
  // ====================================================

  const handleLogout = async () => {
    try {
      if (typeof logout === "function") {
        await logout();
      }

      setShowUserMenu(false);

      toast.success("Logged out successfully.");

      navigate("/login");
    } catch (error) {
      console.error("Logout Error:", error);

      toast.error("Unable to logout. Please try again.");
    }
  };

  // ====================================================
  // UI
  // ====================================================

  return (
    <header
      className="
        sticky
        top-0
        z-40
        w-full
        border-b
        border-slate-200
        bg-white/95
        backdrop-blur-xl
        transition-colors
        dark:border-slate-800
        dark:bg-slate-950/95
      "
    >
      <div
        className="
          flex
          min-h-[76px]
          items-center
          gap-3
          px-4
          sm:px-6
          lg:px-8
        "
      >
        {/* =================================================
            LEFT SIDE
        ================================================== */}

        <div className="flex shrink-0 items-center gap-2">
          {/* BACK BUTTON */}

          <button
            type="button"
            onClick={goBack}
            title="Go Back"
            className="
              hidden
              h-11
              w-11
              items-center
              justify-center
              rounded-xl
              border
              border-slate-200
              bg-white
              text-slate-600
              transition
              hover:border-emerald-200
              hover:bg-emerald-50
              hover:text-emerald-600
              sm:flex
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-300
              dark:hover:bg-slate-800
            "
          >
            <ArrowLeft size={19} />
          </button>

          {/* HOME BUTTON */}

          <button
            type="button"
            onClick={goHome}
            title="NEETVault Home"
            className="
              flex
              h-11
              items-center
              gap-2
              rounded-xl
              border
              border-slate-200
              bg-white
              px-3
              text-sm
              font-bold
              text-slate-700
              transition
              hover:border-emerald-200
              hover:bg-emerald-50
              hover:text-emerald-600
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-300
              dark:hover:bg-slate-800
            "
          >
            <Home size={18} />

            <span className="hidden xl:block">Home</span>
          </button>
        </div>

        {/* =================================================
            DESKTOP SEARCH
        ================================================== */}

        <form
          onSubmit={handleSearch}
          className="
            relative
            hidden
            min-w-0
            flex-1
            lg:block
            lg:max-w-xl
            xl:max-w-2xl
          "
        >
          <Search
            size={19}
            className="
              pointer-events-none
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-slate-400
            "
          />

          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search questions, lectures..."
            className="
              w-full
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              py-3
              pl-11
              pr-16
              text-sm
              font-medium
              text-slate-800
              outline-none
              transition
              placeholder:text-slate-400
              focus:border-emerald-400
              focus:bg-white
              focus:ring-4
              focus:ring-emerald-500/10
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-white
              dark:focus:bg-slate-900
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              right-3
              top-1/2
              hidden
              -translate-y-1/2
              items-center
              gap-1
              rounded-md
              border
              border-slate-200
              bg-white
              px-2
              py-1
              text-[10px]
              font-bold
              text-slate-400
              xl:flex
              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <Command size={11} />K
          </div>
        </form>

        {/* =================================================
            MOBILE SEARCH BUTTON
        ================================================== */}

        <button
          type="button"
          onClick={() => setShowSearchMobile((previous) => !previous)}
          className="
            ml-auto
            flex
            h-11
            w-11
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-slate-100
            text-slate-600
            transition
            hover:bg-emerald-50
            hover:text-emerald-600
            lg:hidden
            dark:bg-slate-800
            dark:text-slate-300
          "
        >
          {showSearchMobile ? <X size={20} /> : <Search size={20} />}
        </button>

        {/* =================================================
            RIGHT SIDE
        ================================================== */}

        <div
          className="
            ml-auto
            flex
            shrink-0
            items-center
            gap-2
            sm:gap-3
            lg:gap-4
          "
        >
          {/* =================================================
              DYNAMIC STREAK
          ================================================== */}

          <div
            className="
              flex
              items-center
              gap-2
              rounded-xl
              border
              border-orange-100
              bg-orange-50
              px-3
              py-2
              dark:border-orange-900/40
              dark:bg-orange-950/30
            "
            title={`${streak} day learning streak`}
          >
            <Flame size={19} className="text-orange-500" />

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-orange-400">
                Streak
              </p>

              <p className="text-sm font-black text-orange-600 dark:text-orange-400">
                {streak} Days
              </p>
            </div>
          </div>

          {/* =================================================
              USER MENU
          ================================================== */}

          <div ref={userMenuRef} className="relative">
            <button
              type="button"
              onClick={handleUserMenu}
              className="
                flex
                items-center
                gap-2
                rounded-xl
                border
                border-slate-200
                bg-white
                px-2
                py-1.5
                transition
                hover:bg-slate-50
                sm:px-3
                dark:border-slate-700
                dark:bg-slate-900
                dark:hover:bg-slate-800
              "
            >
              {/* AVATAR */}

              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="
                    h-9
                    w-9
                    rounded-full
                    object-cover
                  "
                />
              ) : (
                <div
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-full
                    bg-gradient-to-br
                    from-emerald-400
                    to-teal-600
                    text-sm
                    font-black
                    text-white
                  "
                >
                  {userInitial}
                </div>
              )}

              {/* USER NAME */}

              <div className="hidden text-left md:block">
                <h3
                  className="
                    max-w-[120px]
                    truncate
                    text-xs
                    font-black
                    text-slate-800
                    dark:text-white
                  "
                >
                  {userName}
                </h3>

                <p
                  className="
                    max-w-[120px]
                    truncate
                    text-[10px]
                    font-medium
                    text-slate-400
                  "
                >
                  {roleLabel}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`
                  hidden
                  text-slate-400
                  transition
                  sm:block
                  ${showUserMenu ? "rotate-180" : ""}
                `}
              />
            </button>

            {/* =================================================
                USER DROPDOWN
            ================================================== */}

            {showUserMenu && (
              <div
                className="
                  absolute
                  right-0
                  top-14
                  w-72
                  overflow-hidden
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  shadow-2xl
                  dark:border-slate-700
                  dark:bg-slate-900
                "
              >
                {/* USER INFORMATION */}

                <div
                  className="
                    border-b
                    border-slate-100
                    bg-slate-50
                    p-4
                    dark:border-slate-800
                    dark:bg-slate-950
                  "
                >
                  <div className="flex items-center gap-3">
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt={userName}
                        className="
                          h-11
                          w-11
                          rounded-full
                          object-cover
                        "
                      />
                    ) : (
                      <div
                        className="
                          flex
                          h-11
                          w-11
                          items-center
                          justify-center
                          rounded-full
                          bg-gradient-to-br
                          from-emerald-400
                          to-teal-600
                          font-black
                          text-white
                        "
                      >
                        {userInitial}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p
                        className="
                          truncate
                          text-sm
                          font-black
                          text-slate-800
                          dark:text-white
                        "
                      >
                        {userName}
                      </p>

                      <p
                        className="
                          truncate
                          text-xs
                          text-slate-400
                        "
                      >
                        {userEmail}
                      </p>
                    </div>
                  </div>
                </div>

                {/* MENU */}

                <div className="p-2">
                  <DropdownItem
                    icon={LayoutDashboard}
                    label="Dashboard"
                    onClick={() => {
                      setShowUserMenu(false);
                      goDashboard();
                    }}
                  />

                  <DropdownItem
                    icon={User}
                    label="My Profile"
                    onClick={() => {
                      setShowUserMenu(false);
                      goProfile();
                    }}
                  />
                </div>

                {/* LOGOUT */}

                <div
                  className="
                    border-t
                    border-slate-100
                    p-2
                    dark:border-slate-800
                  "
                >
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-xl
                      px-3
                      py-3
                      text-sm
                      font-bold
                      text-red-500
                      transition
                      hover:bg-red-50
                      dark:hover:bg-red-950/20
                    "
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =================================================
          MOBILE SEARCH
      ================================================== */}

      {showSearchMobile && (
        <div
          className="
            border-t
            border-slate-100
            p-3
            lg:hidden
            dark:border-slate-800
          "
        >
          <form onSubmit={handleSearch} className="relative">
            <Search
              size={18}
              className="
                absolute
                left-4
                top-1/2
                -translate-y-1/2
                text-slate-400
              "
            />

            <input
              autoFocus
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search questions, lectures..."
              className="
                w-full
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                py-3
                pl-11
                pr-4
                text-sm
                outline-none
                focus:border-emerald-400
                focus:ring-4
                focus:ring-emerald-500/10
                dark:border-slate-700
                dark:bg-slate-900
                dark:text-white
              "
            />
          </form>
        </div>
      )}
    </header>
  );
};

// ======================================================
// DROPDOWN ITEM
// ======================================================

const DropdownItem = ({ icon: Icon, label, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        flex
        w-full
        items-center
        gap-3
        rounded-xl
        px-3
        py-3
        text-left
        text-sm
        font-bold
        text-slate-700
        transition
        hover:bg-slate-50
        hover:text-emerald-600
        dark:text-slate-300
        dark:hover:bg-slate-800
      "
    >
      <Icon size={18} className="text-slate-400" />

      {label}
    </button>
  );
};

export default TopNavbar;
