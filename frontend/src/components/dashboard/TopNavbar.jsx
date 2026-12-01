import {
  ChevronDown,
  Home,
  ArrowLeft,
  User,
  LayoutDashboard,
  LogOut,
  BookOpen,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../../contexts/AuthContext";

// ======================================================
// TOP NAVBAR
// ======================================================

const TopNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  // ====================================================
  // STATES
  // ====================================================

  const [showUserMenu, setShowUserMenu] = useState(false);

  // ====================================================
  // REFS
  // ====================================================

  const userMenuRef = useRef(null);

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
  // ROLE LABEL
  // ====================================================

  const roleLabel =
    userRole === "admin"
      ? "Administrator"
      : userRole === "mentor"
        ? "Mentor"
        : "Student";

  // ====================================================
  // CLOSE USER MENU WHEN ROUTE CHANGES
  // ====================================================

  useEffect(() => {
    setShowUserMenu(false);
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
  // ESCAPE KEY
  // ====================================================

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowUserMenu(false);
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
            CENTER SPACE
        ================================================== */}

        <div className="flex-1" />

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
          "
        >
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

              {/* DROPDOWN ICON */}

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

                      <p
                        className="
                          mt-0.5
                          text-[10px]
                          font-bold
                          uppercase
                          tracking-wider
                          text-emerald-500
                        "
                      >
                        {roleLabel}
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
                    icon={BookOpen}
                    label="Switch Exam"
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate("/select-exam");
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
