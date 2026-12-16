import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  HeartPulse,
  Layers3,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Microscope,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  User,
  X,
  Atom,
  Mail,
  Phone,
  MessageCircle,
  Clock3,
  BookMarked,
  FileText,
  Crown,
  Zap,
  Users,
  Landmark,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../contexts/AuthContext";
import { EXAM_CONFIG } from "../../config/examConfig";

// ======================================================
// DATA
// ======================================================

const examinations = [
  {
    code: "NEET_UG",
    name: "Prepare for NEET UG",
    subtitle: "Medical Entrance",
    description:
      "Master Biology, Physics and Chemistry with NCERT-focused practice, previous year questions and mock tests.",
    buttonText: "Explore NEET UG",
    icon: HeartPulse,
    gradient: "from-emerald-500 to-teal-600",
    soft: "bg-emerald-50 text-emerald-600",
    subjects: ["Biology", "Physics", "Chemistry"],
    questions: "1,800+",
  },
  {
    code: "JEE_MAIN",
    name: "Prepare for JEE Main",
    subtitle: "Engineering Entrance",
    description:
      "Build strong concepts in Physics, Chemistry and Mathematics with focused practice and exam-oriented preparation.",
    buttonText: "Explore JEE Main",
    icon: Atom,
    gradient: "from-blue-500 to-indigo-600",
    soft: "bg-blue-50 text-blue-600",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    questions: "1,500+",
  },
  {
    code: "JEE_ADVANCED",
    name: "Prepare for JEE Advanced",
    subtitle: "Advanced Engineering",
    description:
      "Develop advanced problem-solving skills and strengthen your preparation with challenging subject-wise practice.",
    buttonText: "Explore JEE Advanced",
    icon: Zap,
    gradient: "from-violet-500 to-purple-600",
    soft: "bg-violet-50 text-violet-600",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    questions: "1,200+",
  },
  {
    code: "UPSC_CSE",
    name: "Prepare for UPSC CSE",
    subtitle: "Civil Services Examination",
    description:
      "Prepare for UPSC Prelims and Mains with General Studies, CSAT, previous year questions and structured practice.",
    buttonText: "Explore UPSC CSE",
    icon: Landmark,
    gradient: "from-amber-500 to-orange-600",
    soft: "bg-amber-50 text-amber-600",
    subjects: ["General Studies", "CSAT", "Prelims & Mains", "Answer Writing"],
    questions: "2,000+",
  },
];

const subjects = [
  {
    name: "Biology",
    subtitle: "Botany + Zoology",
    description:
      "Master NCERT concepts with structured practice across every Biology chapter.",
    icon: HeartPulse,
    gradient: "from-emerald-500 to-teal-600",
    soft: "bg-emerald-50 text-emerald-600",
    questions: "600+",
  },
  {
    name: "Chemistry",
    subtitle: "Physical + Organic + Inorganic",
    description:
      "Build strong Chemistry fundamentals through targeted NEET practice.",
    icon: Atom,
    gradient: "from-blue-500 to-indigo-600",
    soft: "bg-blue-50 text-blue-600",
    questions: "600+",
  },
  {
    name: "Physics",
    subtitle: "Concepts + Numericals",
    description:
      "Improve numerical accuracy and conceptual understanding with focused practice.",
    icon: Microscope,
    gradient: "from-violet-500 to-purple-600",
    soft: "bg-violet-50 text-violet-600",
    questions: "600+",
  },
];

const ecosystemItems = [
  {
    icon: BookOpen,
    title: "Smart Practice",
    description:
      "Practice subject-wise questions with a clean, distraction-free solving experience.",
  },
  {
    icon: FileText,
    title: "Previous Year Questions",
    description:
      "Work through previous-year questions and understand real examination patterns.",
  },
  {
    icon: Brain,
    title: "Concept First",
    description:
      "Learn from explanations and use every attempt as an opportunity to improve.",
  },
  {
    icon: Target,
    title: "Structured Preparation",
    description:
      "Move from daily practice to stronger subject coverage with a clear preparation flow.",
  },
  {
    icon: Trophy,
    title: "Progress That Matters",
    description:
      "Your solved questions, accuracy and preparation activity stay connected to your journey.",
  },
  {
    icon: Crown,
    title: "Premium Unlocks",
    description:
      "Start free and unlock additional practice whenever you are ready to go further.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Sign up and build your examination preparation profile in a few simple steps.",
    icon: User,
  },
  {
    number: "02",
    title: "Choose your subject",
    description:
      "Choose subjects according to your selected examination.",
    icon: Layers3,
  },
  {
    number: "03",
    title: "Practice consistently",
    description:
      "Solve questions, learn from mistakes and keep building your accuracy.",
    icon: Zap,
  },
  {
    number: "04",
    title: "Unlock more",
    description:
      "Use the free access first and unlock additional practice when required.",
    icon: Lock,
  },
];

const faqs = [
  {
    question: "What is NEETVault?",
    answer:
      "NEETVault is a dedicated NEET preparation platform where students can practice questions, solve previous-year questions and build a structured preparation routine.",
  },
  {
    question: "Can I start practicing for free?",
    answer:
      "Yes. NEETVault follows a freemium model, so students can begin with free practice and unlock additional content when they need more questions.",
  },
  {
    question: "Which subjects are available?",
    answer:
      "Biology, Chemistry and Physics are available for NEET preparation.",
  },
  {
    question: "Can I practice previous-year questions?",
    answer:
      "Yes. The PYQ section is designed for year-wise and subject-wise previous-year question practice.",
  },
  {
    question: "Do I need an account to practice?",
    answer:
      "Yes. Your practice progress, attempts, bookmarks and access are connected to your student account.",
  },
  {
    question: "How can I contact NEETVault?",
    answer:
      "You can contact Softwallet Innovative Technologies through the phone numbers or email provided in the Contact section.",
  },
];

// ======================================================
// HOME
// ======================================================

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const isLoggedIn = Boolean(user);
  const [selectedExplorerExam, setSelectedExplorerExam] = useState("NEET_UG");
  const [openFaq, setOpenFaq] = useState(null);
  const [contactSending, setContactSending] = useState(false);

  const userName = useMemo(
    () => user?.fullName || user?.name || "Student",
    [user],
  );

  const userInitial = userName.trim().charAt(0).toUpperCase() || "S";

  // ====================================================
  // CLOSE MENUS ON ROUTE CHANGE
  // ====================================================

  useEffect(() => {
    setMobileMenu(false);
    setUserMenu(false);
  }, [location.pathname]);

  // ====================================================
  // SCROLL TO SECTION
  // ====================================================

  const scrollToSection = (id) => {
    setMobileMenu(false);

    const element = document.getElementById(id);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // ====================================================
  // PROTECTED ACTION
  // ====================================================

  const handleProtectedAction = (destination = "/dashboard") => {
    setMobileMenu(false);
    setUserMenu(false);

    if (!isLoggedIn) {
      navigate("/login", {
        state: {
          from: location.pathname,
          intendedDestination: destination,
        },
      });

      return;
    }

    navigate(destination);
  };

  // ====================================================
  // START EXPLORING / PREPARING ACTION
  // ====================================================

  const handleStartExploring = () => {
    setMobileMenu(false);
    setUserMenu(false);

    if (!isLoggedIn) {
      navigate("/login", {
        state: {
          from: location.pathname,
          intendedDestination: "/dashboard",
        },
      });
      return;
    }

    navigate("/dashboard");
  };

  // ====================================================
  // LOGIN
  // ====================================================

  const handleLogin = () => {
    setMobileMenu(false);
    navigate("/login");
  };

  // ====================================================
  // SIGN UP
  // ====================================================

  const handleSignup = () => {
    setMobileMenu(false);
    navigate("/register");
  };

  // ====================================================
  // LOGOUT
  // ====================================================

  const handleLogout = async () => {
    try {
      if (typeof logout === "function") {
        await logout();
      }

      setUserMenu(false);

      toast.success("Logged out successfully.");

      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);

      toast.error("Unable to logout. Please try again.");
    }
  };

  // ====================================================
  // CONTACT FORM
  // ====================================================

  const handleContactSubmit = () => {
    setContactSending(true);

    setTimeout(() => {
      setContactSending(false);
    }, 2500);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7faf9] text-slate-900">
      {/* ==================================================
          NAVBAR
      ================================================== */}

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
        <nav
          className="
            mx-auto
            max-w-7xl
            rounded-2xl
            border
            border-white/70
            bg-white/90
            px-4
            shadow-[0_20px_60px_rgba(15,23,42,0.10)]
            backdrop-blur-2xl
            sm:px-6
          "
        >
          <div className="flex h-[70px] items-center justify-between">
            {/* LOGO */}

            <button
              type="button"
              onClick={() => scrollToSection("home")}
              className="flex items-center gap-3"
            >
              <div
                className="
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-2xl
                  bg-gradient-to-br
                  from-emerald-400
                  to-teal-700
                  text-white
                  shadow-lg
                  shadow-emerald-500/20
                "
              >
                <span className="text-lg font-black">N</span>
              </div>

              <div className="hidden text-left sm:block">
                <div className="text-lg font-black tracking-tight">
                  NEET<span className="text-emerald-500">Vault</span>
                </div>

                <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-slate-400">
                  NEET Preparation
                </div>
              </div>
            </button>

            {/* DESKTOP NAV */}

            <div className="hidden items-center gap-7 lg:flex">
              <NavLink label="Home" onClick={() => scrollToSection("home")} />

              <NavLink
                label="Features"
                onClick={() => scrollToSection("features")}
              />

              <NavLink
                label="How It Works"
                onClick={() => scrollToSection("how-it-works")}
              />

              <NavLink
                label="Contact"
                onClick={() => scrollToSection("contact")}
              />
            </div>

            {/* AUTH DESKTOP */}

            <div className="hidden items-center gap-2 sm:flex">
              {!isLoggedIn ? (
                <>
                  <button
                    type="button"
                    onClick={handleLogin}
                    className="
                      rounded-xl
                      px-4
                      py-2.5
                      text-sm
                      font-bold
                      text-slate-700
                      transition
                      hover:bg-slate-100
                    "
                  >
                    Sign In
                  </button>

                  <button
                    type="button"
                    onClick={handleSignup}
                    className="
                      rounded-xl
                      bg-slate-950
                      px-5
                      py-2.5
                      text-sm
                      font-bold
                      text-white
                      shadow-lg
                      shadow-slate-950/10
                      transition
                      hover:-translate-y-0.5
                      hover:bg-emerald-600
                    "
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenu((value) => !value)}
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
                      shadow-sm
                    "
                  >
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
                        to-teal-700
                        text-sm
                        font-black
                        text-white
                      "
                    >
                      {userInitial}
                    </div>

                    <div className="hidden text-left md:block">
                      <p className="max-w-[110px] truncate text-xs font-black">
                        {userName}
                      </p>

                      <p className="text-[10px] text-slate-400">Student</p>
                    </div>

                    <ChevronDown
                      size={15}
                      className={
                        userMenu
                          ? "rotate-180 text-slate-400 transition"
                          : "text-slate-400 transition"
                      }
                    />
                  </button>

                  {userMenu && (
                    <div
                      className="
                        absolute
                        right-0
                        top-14
                        w-60
                        overflow-hidden
                        rounded-2xl
                        border
                        border-slate-200
                        bg-white
                        p-2
                        shadow-2xl
                      "
                    >
                      <div className="border-b border-slate-100 p-3">
                        <p className="truncate text-sm font-black">
                          {userName}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                          {user?.email || ""}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleProtectedAction("/dashboard")}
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
                          text-slate-700
                          hover:bg-emerald-50
                          hover:text-emerald-600
                        "
                      >
                        <User size={17} />
                        Dashboard
                      </button>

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
                          hover:bg-red-50
                        "
                      >
                        <LogOut size={17} />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() => setMobileMenu((value) => !value)}
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                bg-slate-100
                lg:hidden
              "
            >
              {mobileMenu ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>

          {/* MOBILE MENU */}

          {mobileMenu && (
            <div className="border-t border-slate-100 py-4 lg:hidden">
              <div className="space-y-1">
                <MobileNavLink
                  label="Home"
                  onClick={() => scrollToSection("home")}
                />

                <MobileNavLink
                  label="Features"
                  onClick={() => scrollToSection("features")}
                />

                <MobileNavLink
                  label="How It Works"
                  onClick={() => scrollToSection("how-it-works")}
                />

                <MobileNavLink
                  label="Contact"
                  onClick={() => scrollToSection("contact")}
                />
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                {!isLoggedIn ? (
                  <>
                    <button
                      type="button"
                      onClick={handleLogin}
                      className="
                        flex-1
                        rounded-xl
                        border
                        border-slate-200
                        py-3
                        text-sm
                        font-bold
                      "
                    >
                      Sign In
                    </button>

                    <button
                      type="button"
                      onClick={handleSignup}
                      className="
                        flex-1
                        rounded-xl
                        bg-slate-950
                        py-3
                        text-sm
                        font-bold
                        text-white
                      "
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleProtectedAction("/dashboard")}
                      className="
                        flex-1
                        rounded-xl
                        bg-emerald-600
                        py-3
                        text-sm
                        font-bold
                        text-white
                      "
                    >
                      Dashboard
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="
                        flex-1
                        rounded-xl
                        bg-red-50
                        py-3
                        text-sm
                        font-bold
                        text-red-500
                      "
                    >
                      Logout
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* ==================================================
          HERO
      ================================================== */}

      <main id="home">
        <section className="relative min-h-[820px] overflow-hidden bg-[#061b1b] pt-28">
          {/* BACKGROUND */}

          <div className="absolute inset-0">
            <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="absolute right-0 top-32 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
            {/* LEFT */}

            <div>
              <div
                className="
                  mb-6
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-emerald-400/20
                  bg-emerald-400/10
                  px-4
                  py-2
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.18em]
                  text-emerald-300
                "
              >
                <Sparkles size={14} />
                Multi-Exam Preparation Platform
              </div>

              <h1
                className="
                  max-w-4xl
                  text-5xl
                  font-black
                  leading-[0.98]
                  tracking-[-0.05em]
                  text-white
                  sm:text-6xl
                  lg:text-7xl
                "
              >
                One Platform.
                <br />
                <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                  Multiple Examinations.
                </span>
                <br />
                <span className="text-white">Smarter Preparation.</span>
              </h1>

              <p
                className="
                  mt-7
                  max-w-2xl
                  text-base
                  leading-8
                  text-slate-300
                  sm:text-lg
                "
              >
                NEETVault unites rigorous practice, previous-year questions, mock tests and structured preparation across medical, engineering and civil services examinations.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    if (!isLoggedIn) {
                      navigate("/login", {
                        state: {
                          from: location.pathname,
                          intendedDestination: "/dashboard",
                        },
                      });
                    } else {
                      navigate("/dashboard");
                    }
                  }}
                  className="
                    group
                    inline-flex
                    items-center
                    justify-center
                    gap-3
                    rounded-2xl
                    bg-emerald-500
                    px-6
                    py-4
                    text-sm
                    font-black
                    text-white
                    shadow-2xl
                    shadow-emerald-500/20
                    transition
                    hover:-translate-y-1
                    hover:bg-emerald-400
                  "
                >
                  <Play size={17} fill="currentColor" />
                  Start Practicing
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                </button>
              </div>

              {/* TRUST */}

              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-bold text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  Free to start
                </div>

                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400" />
                  Secure student access
                </div>

                <div className="flex items-center gap-2">
                  <BookMarked size={16} className="text-emerald-400" />
                  Examination-focused practice
                </div>
              </div>
            </div>

            {/* RIGHT PREMIUM VISUAL */}

            <div className="relative">
              <div
                className="
                  relative
                  mx-auto
                  max-w-[520px]
                  rounded-[34px]
                  border
                  border-white/10
                  bg-white/[0.06]
                  p-3
                  shadow-2xl
                  backdrop-blur-xl
                "
              >
                <div className="rounded-[28px] bg-[#f8fbfa] p-5 sm:p-7">
                  {/* MINI HEADER */}

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">
                        NEETVault
                      </p>

                      <h3 className="mt-1 text-xl font-black text-slate-900">
                        Your preparation,
                        <br />
                        your pace.
                      </h3>
                    </div>

                    <div
                      className="
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        bg-emerald-100
                        text-emerald-600
                      "
                    >
                      <GraduationCap size={24} />
                    </div>
                  </div>

                  {/* SUBJECT CARDS */}

                  <div className="mt-7 space-y-3">
                    {subjects.map((subject, index) => {
                      const Icon = subject.icon;

                      return (
                        <button
                          key={subject.name}
                          type="button"
                          onClick={() => handleProtectedAction("/dashboard")}
                          className="
                              group
                              flex
                              w-full
                              items-center
                              gap-4
                              rounded-2xl
                              border
                              border-slate-200
                              bg-white
                              p-4
                              text-left
                              shadow-sm
                              transition
                              hover:-translate-y-1
                              hover:shadow-lg
                            "
                        >
                          <div
                            className={`
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                bg-gradient-to-br
                                ${subject.gradient}
                                text-white
                              `}
                          >
                            <Icon size={20} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-black text-slate-900">
                                {subject.name}
                              </p>

                              <span className="text-[10px] font-bold text-slate-400">
                                {subject.questions}
                              </span>
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                              {subject.subtitle}
                            </p>
                          </div>

                          <ChevronRight
                            size={17}
                            className="
                                text-slate-300
                                transition
                                group-hover:translate-x-1
                                group-hover:text-emerald-500
                              "
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* BOTTOM */}

                  <div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                        <Target size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-black">Build consistency</p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          One question at a time.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* FLOATING BADGE */}

              <div
                className="
                  absolute
                  -bottom-5
                  -left-2
                  hidden
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/10
                  px-5
                  py-4
                  text-white
                  shadow-2xl
                  backdrop-blur-xl
                  sm:block
                "
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                    <Trophy size={19} />
                  </div>

                  <div>
                    <p className="text-xs font-black">Stay consistent</p>

                    <p className="text-[10px] text-slate-400">
                      Progress starts with practice
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            STATS
        ================================================== */}

        <section className="relative -mt-8 z-10 px-5">
          <div className="mx-auto grid max-w-6xl grid-cols-2 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 md:grid-cols-4">
            <Stat value="5,000+" label="Practice Questions" />

            <Stat value="4" label="Target Exams" />

            <Stat value="PYQs" label="Previous Years" />

            <Stat value="24/7" label="Study Access" />
          </div>
        </section>


        {/* ==================================================
            FEATURES
        ================================================== */}

        <section id="features" className="scroll-mt-28 px-5 py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow="WHY NEETVAULT"
              title="Everything you need to make practice count."
              description="Instead of jumping between disconnected resources, keep your preparation journey organized in one focused learning environment."
            />

            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {ecosystemItems.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="
                        group
                        rounded-3xl
                        border
                        border-slate-200
                        bg-white
                        p-7
                        shadow-sm
                        transition
                        duration-300
                        hover:-translate-y-2
                        hover:border-emerald-200
                        hover:shadow-xl
                      "
                  >
                    <div
                      className="
                          flex
                          h-12
                          w-12
                          items-center
                          justify-center
                          rounded-2xl
                          bg-emerald-50
                          text-emerald-600
                          transition
                          group-hover:bg-emerald-500
                          group-hover:text-white
                        "
                    >
                      <Icon size={21} />
                    </div>

                    <div className="mt-6">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
                        0{index + 1}
                      </span>

                      <h3 className="mt-2 text-lg font-black">{item.title}</h3>

                      <p className="mt-3 text-sm leading-7 text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================================================
            EXAMINATIONS
        ================================================== */}

        <section id="examinations" className="scroll-mt-28 bg-slate-950 px-5 py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              dark
              eyebrow="TARGET EXAMINATIONS"
              title="Choose your battlefield."
              description="NEETVault supports all major medical, engineering, and civil services entrance examinations with dedicated subject modules."
            />

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-2">
              {examinations.map((exam) => {
                const Icon = exam.icon;

                return (
                  <button
                    type="button"
                    key={exam.code}
                    onClick={() => navigate(`/exams/${exam.code}`)}
                    className="
                      group
                      overflow-hidden
                      rounded-[30px]
                      border
                      border-white/10
                      bg-white/[0.05]
                      text-left
                      transition
                      duration-300
                      hover:-translate-y-2
                      hover:border-emerald-400/30
                      hover:bg-white/[0.08]
                      p-8
                    "
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`
                          flex
                          h-14
                          w-14
                          items-center
                          justify-center
                          rounded-2xl
                          bg-gradient-to-br
                          ${exam.gradient}
                          text-white
                          shadow-lg
                        `}
                      >
                        <Icon size={25} />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-black tracking-wider text-slate-300 uppercase">
                          {exam.subtitle}
                        </span>
                        <ArrowRight
                          size={20}
                          className="
                            text-slate-500
                            transition
                            group-hover:translate-x-1
                            group-hover:text-emerald-400
                          "
                        />
                      </div>
                    </div>

                    <h3 className="mt-6 text-3xl font-black text-white">
                      {exam.name}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-400">
                      {exam.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {exam.subjects.map((subj) => (
                        <span
                          key={subj}
                          className="rounded-xl bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-300 border border-white/5"
                        >
                          {subj}
                        </span>
                      ))}
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                      <div>
                        <p className="text-xl font-black text-white">
                          {exam.questions}
                        </p>
                        <p className="text-xs text-slate-500">
                          curated questions & PYQs
                        </p>
                      </div>

                      <span className="rounded-xl bg-emerald-500/20 px-4 py-2 text-xs font-black text-emerald-300 transition group-hover:bg-emerald-500 group-hover:text-white">
                        Select Exam
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================================================
            HOW IT WORKS
        ================================================== */}

        <section id="how-it-works" className="scroll-mt-28 px-5 py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow="YOUR JOURNEY"
              title="Simple enough to start. Powerful enough to stay."
              description="NEETVault is designed around the way a student actually prepares — choose, practice, review and continue."
            />

            <div className="relative mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <div className="absolute left-[12%] right-[12%] top-12 hidden h-px bg-gradient-to-r from-emerald-200 via-teal-300 to-blue-200 lg:block" />

              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="
                      relative
                      rounded-3xl
                      border
                      border-slate-200
                      bg-white
                      p-7
                      shadow-sm
                    "
                  >
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-xl">
                      <Icon size={22} />
                    </div>

                    <p className="mt-6 text-xs font-black tracking-[0.2em] text-emerald-500">
                      STEP {step.number}
                    </p>

                    <h3 className="mt-2 text-lg font-black">{step.title}</h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================================================
            PREMIUM CTA
        ================================================== */}

        <section className="px-5 pb-28">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[34px] bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-950 px-7 py-14 shadow-2xl sm:px-12 lg:px-16">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-emerald-100">
                  <Crown size={14} />
                  Start your preparation journey
                </div>

                <h2 className="mt-5 max-w-3xl text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Your examination preparation deserves a better system.
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/80 sm:text-base">
                  Start with free practice, build consistency and unlock more
                  when you are ready.
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartExploring}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-3
                  rounded-2xl
                  bg-white
                  px-7
                  py-4
                  text-sm
                  font-black
                  text-slate-950
                  shadow-xl
                  transition
                  hover:-translate-y-1
                "
              >
                {isLoggedIn ? "Go to Dashboard" : "Start Preparing"}

                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* ==================================================
            FAQ
        ================================================== */}

        <section className="bg-white px-5 py-28">
          <div className="mx-auto max-w-4xl">
            <SectionHeading
              eyebrow="FAQ"
              title="Questions students usually ask."
              description="Everything you need to know before getting started."
            />

            <div className="mt-12 space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;

                return (
                  <div
                    key={faq.question}
                    className="
                      overflow-hidden
                      rounded-2xl
                      border
                      border-slate-200
                      bg-slate-50/50
                    "
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="
                        flex
                        w-full
                        items-center
                        justify-between
                        gap-5
                        px-5
                        py-5
                        text-left
                      "
                    >
                      <span className="text-sm font-black text-slate-800 sm:text-base">
                        {faq.question}
                      </span>

                      <ChevronDown
                        size={19}
                        className={`
                          shrink-0
                          text-slate-400
                          transition
                          ${isOpen ? "rotate-180" : ""}
                        `}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-200 px-5 pb-5 pt-4">
                        <p className="text-sm leading-7 text-slate-500">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================================================
            CONTACT
        ================================================== */}

        <section id="contact" className="scroll-mt-28 bg-[#061b1b] px-5 py-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              {/* CONTACT INFO */}

              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
                  <MessageCircle size={14} />
                  Contact NEETVault
                </div>

                <h2 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl">
                  Have a question?
                  <br />
                  <span className="text-emerald-400">We are here.</span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                  Need help with your account, practice access or anything
                  related to NEETVault? Reach out to our team.
                </p>

                <div className="mt-9 space-y-3">
                  <ContactCard
                    icon={Phone}
                    title="Call us"
                    value="9596393658"
                    href="tel:+919596393658"
                  />

                  <ContactCard
                    icon={Phone}
                    title="Call us"
                    value="7599741491"
                    href="tel:+917599741491"
                  />

                  <ContactCard
                    icon={Mail}
                    title="Email us"
                    value="info@softwalletinnovativetechnologies.cloud"
                    href="mailto:info@softwalletinnovativetechnologies.cloud"
                  />
                </div>
              </div>

              {/* CONTACT FORM */}

              <div className="rounded-[30px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-7">
                <div className="rounded-[24px] bg-white p-5 sm:p-7">
                  <div className="mb-7">
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500">
                      Send a message
                    </p>

                    <h3 className="mt-2 text-2xl font-black text-slate-900">
                      Let's talk.
                    </h3>
                  </div>

                  <form
                    action="https://formsubmit.co/info@softwalletinnovativetechnologies.cloud"
                    method="POST"
                    onSubmit={handleContactSubmit}
                    className="space-y-4"
                  >
                    {/* FORMSUBMIT SETTINGS */}

                    <input
                      type="hidden"
                      name="_subject"
                      value="New NEETVault Contact Enquiry"
                    />

                    <input type="hidden" name="_template" value="table" />

                    <input type="hidden" name="_captcha" value="false" />

                    <input
                      type="hidden"
                      name="_cc"
                      value="info@softwalletinnovativetechnologies.cloud"
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <InputField
                        label="Your Name"
                        name="name"
                        placeholder="Enter your name"
                        required
                      />

                      <InputField
                        label="Phone Number"
                        name="phone"
                        type="tel"
                        placeholder="Enter phone number"
                        required
                      />
                    </div>

                    <InputField
                      label="Email Address"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      required
                    />

                    <InputField
                      label="Subject"
                      name="subject"
                      placeholder="How can we help?"
                      required
                    />

                    <div>
                      <label className="mb-2 block text-xs font-black text-slate-700">
                        Message
                      </label>

                      <textarea
                        name="message"
                        rows="5"
                        required
                        placeholder="Write your message..."
                        className="
                          w-full
                          resize-none
                          rounded-2xl
                          border
                          border-slate-200
                          bg-slate-50
                          px-4
                          py-3
                          text-sm
                          outline-none
                          transition
                          placeholder:text-slate-400
                          focus:border-emerald-400
                          focus:bg-white
                          focus:ring-4
                          focus:ring-emerald-500/10
                        "
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactSending}
                      className="
                        flex
                        w-full
                        items-center
                        justify-center
                        gap-3
                        rounded-2xl
                        bg-slate-950
                        px-5
                        py-4
                        text-sm
                        font-black
                        text-white
                        transition
                        hover:bg-emerald-600
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >
                      {contactSending ? "Sending..." : "Send Message"}

                      <ArrowRight size={18} />
                    </button>

                    <p className="text-center text-[11px] text-slate-400">
                      Your message will be securely delivered to our team.
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ==================================================
          FOOTER
      ================================================== */}

      <footer className="bg-[#041313] px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 font-black">
                  N
                </div>

                <div>
                  <p className="text-xl font-black">
                    NEET<span className="text-emerald-400">Vault</span>
                  </p>

                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    Student Portal
                  </p>
                </div>
              </div>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-500">
                A multi-examination learning ecosystem designed to help students
                prepare smarter, practice better and achieve their academic goals.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-black">Explore</h4>

              <div className="mt-5 space-y-3 text-sm text-slate-500">
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="block hover:text-emerald-400"
                >
                  Features
                </button>

                <button
                  type="button"
                  onClick={() => handleProtectedAction("/dashboard")}
                  className="block hover:text-emerald-400"
                >
                  Start Practice
                </button>

                <button
                  type="button"
                  onClick={() => handleProtectedAction("/questions/pyq")}
                  className="block hover:text-emerald-400"
                >
                  Previous Year Questions
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-black">Contact</h4>

              <div className="mt-5 space-y-3 text-sm text-slate-500">
                <a
                  href="tel:+919596393658"
                  className="block hover:text-emerald-400"
                >
                  9596393658
                </a>

                <a
                  href="tel:+917599741491"
                  className="block hover:text-emerald-400"
                >
                  7599741491
                </a>

                <a
                  href="mailto:info@softwalletinnovativetechnologies.cloud"
                  className="block break-all hover:text-emerald-400"
                >
                  info@softwalletinnovativetechnologies.cloud
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 text-xs text-slate-600 sm:flex-row">
            <p>© {new Date().getFullYear()} NEETVault. All rights reserved.</p>

            <p>Developed by Softwallet Innovative Technologies Pvt. Ltd.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ======================================================
// NAV LINK
// ======================================================

const NavLink = ({ label, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        relative
        text-sm
        font-bold
        text-slate-600
        transition
        hover:text-emerald-600
      "
    >
      {label}
    </button>
  );
};

// ======================================================
// MOBILE NAV LINK
// ======================================================

const MobileNavLink = ({ label, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        flex
        w-full
        items-center
        justify-between
        rounded-xl
        px-3
        py-3
        text-left
        text-sm
        font-bold
        text-slate-700
        hover:bg-emerald-50
        hover:text-emerald-600
      "
    >
      {label}

      <ChevronRight size={16} />
    </button>
  );
};

// ======================================================
// STAT
// ======================================================

const Stat = ({ value, label }) => {
  return (
    <div className="border-b border-slate-100 px-5 py-6 text-center last:border-0 sm:px-7 md:border-b-0 md:border-r md:last:border-r-0">
      <p className="text-2xl font-black text-slate-950">{value}</p>

      <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
    </div>
  );
};

// ======================================================
// SECTION HEADING
// ======================================================

const SectionHeading = ({ eyebrow, title, description, dark = false }) => {
  return (
    <div className="max-w-3xl">
      <div
        className={
          dark
            ? "text-xs font-black uppercase tracking-[0.2em] text-emerald-400"
            : "text-xs font-black uppercase tracking-[0.2em] text-emerald-500"
        }
      >
        {eyebrow}
      </div>

      <h2
        className={
          dark
            ? "mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl"
            : "mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl"
        }
      >
        {title}
      </h2>

      <p
        className={
          dark
            ? "mt-5 text-sm leading-7 text-slate-400 sm:text-base"
            : "mt-5 text-sm leading-7 text-slate-500 sm:text-base"
        }
      >
        {description}
      </p>
    </div>
  );
};

// ======================================================
// CONTACT CARD
// ======================================================

const ContactCard = ({ icon: Icon, title, value, href }) => {
  return (
    <a
      href={href}
      className="
        flex
        items-center
        gap-4
        rounded-2xl
        border
        border-white/10
        bg-white/[0.05]
        p-4
        transition
        hover:border-emerald-400/30
        hover:bg-white/[0.08]
      "
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
          {title}
        </p>

        <p className="mt-1 break-all text-sm font-bold text-white">{value}</p>
      </div>
    </a>
  );
};

// ======================================================
// INPUT
// ======================================================

const InputField = ({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
}) => {
  return (
    <div>
      <label className="mb-2 block text-xs font-black text-slate-700">
        {label}
      </label>

      <input
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        className="
          w-full
          rounded-2xl
          border
          border-slate-200
          bg-slate-50
          px-4
          py-3
          text-sm
          outline-none
          transition
          placeholder:text-slate-400
          focus:border-emerald-400
          focus:bg-white
          focus:ring-4
          focus:ring-emerald-500/10
        "
      />
    </div>
  );
};

export default Home;
