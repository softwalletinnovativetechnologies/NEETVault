import {
  ArrowRight,
  BookOpen,
  Brain,
  Sparkles,
  Trophy,
  FileText,
  Crown,
  LogOut,
  User,
  HeartPulse,
  Atom,
  Zap,
  Landmark,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { EXAM_CONFIG } from "../../config/examConfig";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

const ExamLanding = () => {
  const { examCode } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [userMenu, setUserMenu] = useState(false);

  const isLoggedIn = Boolean(user);
  const userName = user?.fullName || user?.name || "Student";
  const userInitial = userName.trim().charAt(0).toUpperCase() || "S";

  const examData = EXAM_CONFIG[examCode];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [examCode]);

  if (!examData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7faf9] px-5 text-center">
        <h1 className="text-3xl font-black text-slate-900">Examination Not Found</h1>
        <p className="mt-3 text-sm text-slate-500">
          The examination you are looking for does not exist or has been removed.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-500"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const handleProtectedAction = (destination = "/dashboard") => {
    if (!isLoggedIn) {
      navigate("/login", {
        state: {
          from: window.location.pathname,
          intendedDestination: destination,
        },
      });
      return;
    }
    navigate(destination);
  };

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

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7faf9] text-slate-900">
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
        <nav className="mx-auto max-w-7xl rounded-2xl border border-white/70 bg-white/90 px-4 shadow-[0_20px_60px_rgba(15,23,42,0.10)] backdrop-blur-2xl sm:px-6">
          <div className="flex h-[70px] items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-700 text-white shadow-lg">
                <span className="text-lg font-black">N</span>
              </div>
              <div className="hidden text-left sm:block">
                <div className="text-lg font-black tracking-tight">
                  NEET<span className="text-emerald-500">Vault</span>
                </div>
                <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-slate-400">
                  Multi-Exam Portal
                </div>
              </div>
            </Link>
            <div className="hidden items-center gap-7 lg:flex">
              <Link to="/" className="text-sm font-bold text-slate-600 hover:text-emerald-600 transition">
                Home
              </Link>
              <Link to="/#examinations" className="text-sm font-bold text-slate-600 hover:text-emerald-600 transition">
                All Examinations
              </Link>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              {!isLoggedIn ? (
                <>
                  <button onClick={() => navigate("/login")} className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100">
                    Sign In
                  </button>
                  <button onClick={() => navigate("/register")} className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-600">
                    Sign Up
                  </button>
                </>
              ) : (
                <button onClick={() => handleProtectedAction("/dashboard")} className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white">
                  Dashboard
                </button>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="pt-28">
        <section className="relative overflow-hidden bg-[#061b1b] py-20 text-white">
          <div className="absolute inset-0">
            <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="absolute right-0 top-32 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
              <Sparkles size={14} />
              Public Examination Portal
            </div>
            <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl">
              {examData.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              {examData.description} Explore structured preparation, subject modules, previous year questions, and smart practice tailored for {examData.title}.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => handleProtectedAction("/dashboard")}
                className="inline-flex items-center gap-3 rounded-2xl bg-emerald-500 px-6 py-4 text-sm font-black text-white shadow-xl hover:bg-emerald-400"
              >
                Start Practicing {examData.title}
                <ArrowRight size={18} />
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-black text-white backdrop-blur transition hover:bg-white/10"
              >
                Explore Other Exams
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">
              EXPLORE MORE EXAMINATIONS
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Choose Your Preparation Journey
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
              Explore multiple examination preparation programs on NEETVault. Choose your target examination and access its dedicated preparation portal.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                code: "NEET_UG",
                title: "Prepare for NEET UG",
                description: "Master Biology, Physics and Chemistry with NCERT-focused practice, previous year questions and exam-oriented preparation.",
                button: "Explore NEET UG",
                icon: HeartPulse,
                gradient: "from-emerald-500 to-teal-600",
              },
              {
                code: "JEE_MAIN",
                title: "Prepare for JEE Main",
                description: "Strengthen Physics, Chemistry and Mathematics through concept-based practice, previous year questions and mock tests.",
                button: "Explore JEE Main",
                icon: Atom,
                gradient: "from-blue-500 to-indigo-600",
              },
              {
                code: "JEE_ADVANCED",
                title: "Prepare for JEE Advanced",
                description: "Develop advanced problem-solving skills and master challenging Physics, Chemistry and Mathematics concepts.",
                button: "Explore JEE Advanced",
                icon: Zap,
                gradient: "from-violet-500 to-purple-600",
              },
              {
                code: "UPSC_CSE",
                title: "Prepare for UPSC CSE",
                description: "Prepare for Civil Services through History, Geography, Economy, Polity, General Studies and comprehensive PYQ practice.",
                button: "Explore UPSC CSE",
                icon: Landmark,
                gradient: "from-amber-500 to-orange-600",
              },
            ]
              .filter((exam) => exam.code !== examCode)
              .map((exam) => {
                const Icon = exam.icon;
                return (
                  <div
                    key={exam.code}
                    className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-emerald-300 hover:shadow-xl"
                  >
                    <div>
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${exam.gradient} text-white shadow-lg`}
                      >
                        <Icon size={24} />
                      </div>
                      <h3 className="mt-6 text-xl font-black text-slate-900">{exam.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-slate-500">
                        {exam.description}
                      </p>
                    </div>
                    <div className="mt-8 border-t border-slate-100 pt-5">
                      <Link
                        to={`/exams/${exam.code}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-xs font-black text-white transition group-hover:bg-emerald-600"
                      >
                        {exam.button}
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        <section className="bg-slate-900 px-5 py-20 text-white">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400">
                PREPARATION ECOSYSTEM
              </span>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                Built for {examData.title} Aspirants
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
                Access curated question banks, previous-year question papers, smart analytics, and test series in a unified portal.
              </p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur">
                <FileText size={22} className="text-emerald-400" />
                <h3 className="mt-5 text-lg font-black">Previous Year Questions</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Solve authentic PYQs with detailed step-by-step solutions and explanations.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur">
                <Brain size={22} className="text-emerald-400" />
                <h3 className="mt-5 text-lg font-black">Smart Practice</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Chapter-wise and topic-wise practice questions calibrated to real exam difficulty.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur">
                <Trophy size={22} className="text-emerald-400" />
                <h3 className="mt-5 text-lg font-black">Mock Tests & Analytics</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Test your preparation under exam conditions and track your accuracy and speed.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-20">
          <div className="mx-auto max-w-7xl rounded-[34px] bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-950 p-10 text-white shadow-2xl sm:p-14">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-emerald-100">
                  <Crown size={14} />
                  Get Started Today
                </span>
                <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                  Ready to crack {examData.title}?
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/80">
                  Create your free account and start your preparation journey with {examData.title} practice modules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleProtectedAction("/dashboard")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-black text-slate-950 shadow-xl transition hover:-translate-y-0.5"
              >
                {isLoggedIn ? "Go to Dashboard" : "Sign In & Start"}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#041313] px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl flex flex-col justify-between gap-6 sm:flex-row items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-black">
              N
            </div>
            <div>
              <p className="text-lg font-black">
                NEET<span className="text-emerald-400">Vault</span>
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Multi-Exam Learning Ecosystem
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} NEETVault. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ExamLanding;
