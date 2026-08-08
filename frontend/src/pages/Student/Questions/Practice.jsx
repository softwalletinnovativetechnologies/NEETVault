import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  FlaskConical,
  Leaf,
  Atom,
  Sparkles,
  Target,
} from "lucide-react";

import questionService from "../../../services/questionService";

const subjects = [
  {
    name: "Biology",
    short: "BIO",
    icon: Leaf,
    description: "Practice NCERT-focused Biology questions chapter by chapter.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    name: "Physics",
    short: "PHY",
    icon: Atom,
    description:
      "Build concepts and improve your Physics problem-solving accuracy.",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    name: "Chemistry",
    short: "CHE",
    icon: FlaskConical,
    description:
      "Strengthen Physical, Organic and Inorganic Chemistry through practice.",
    gradient: "from-violet-500 to-purple-600",
  },
];

const Practice = () => {
  const navigate = useNavigate();

  const [counts, setCounts] = useState({
    Biology: 0,
    Physics: 0,
    Chemistry: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadQuestionCounts = async () => {
      try {
        setLoading(true);

        const results = await Promise.all(
          subjects.map(async (subject) => {
            const response = await questionService.getQuestions({
              questionType: "PRACTICE",
              subject: subject.name,
            });

            const questions = response?.data?.questions || response?.data || [];

            return {
              subject: subject.name,
              count: Array.isArray(questions) ? questions.length : 0,
            };
          }),
        );

        const updatedCounts = {
          Biology: 0,
          Physics: 0,
          Chemistry: 0,
        };

        results.forEach((item) => {
          updatedCounts[item.subject] = item.count;
        });

        setCounts(updatedCounts);
      } catch (error) {
        console.error("Practice questions loading failed:", error);
      } finally {
        setLoading(false);
      }
    };

    loadQuestionCounts();
  }, []);

  return (
    <div className="space-y-7">
      {/* =====================================================
          HERO
      ====================================================== */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071827] via-[#0d3140] to-[#087f73] p-7 text-white shadow-xl sm:p-9 lg:p-11">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-300">
            <Sparkles size={15} />
            DAILY QUESTION PRACTICE
          </div>

          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
            Build your NEET
            <span className="block text-emerald-300">
              preparation through practice.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Choose a subject, focus on your chapters and solve questions
            consistently. Your answers, accuracy and progress will be tracked
            automatically.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm">
              <Target size={17} />
              Chapter-wise practice
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm">
              <CheckCircle2 size={17} />
              Instant explanations
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          SUBJECTS
      ====================================================== */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[0.2em] text-emerald-600">
            CHOOSE YOUR SUBJECT
          </p>

          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
            What do you want to practice?
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Select a subject to continue with chapter-wise question practice.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {subjects.map((subject) => {
            const Icon = subject.icon;

            return (
              <button
                key={subject.name}
                type="button"
                onClick={() => navigate(`/questions/practice/${subject.name}`)}
                className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
              >
                {/* Card Header */}
                <div
                  className={`relative bg-gradient-to-br ${subject.gradient} p-6 text-white`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                      <Icon size={28} />
                    </div>

                    <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold">
                      {subject.short}
                    </span>
                  </div>

                  <h3 className="mt-7 text-2xl font-black">{subject.name}</h3>

                  <p className="mt-2 text-sm leading-6 text-white/80">
                    {subject.description}
                  </p>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold text-slate-400">
                      Available Practice
                    </p>

                    <p className="mt-1 text-lg font-black text-slate-800">
                      {loading
                        ? "Loading..."
                        : `${counts[subject.name]} Questions`}
                    </p>
                  </div>

                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-emerald-50 group-hover:text-emerald-600">
                    <ArrowRight size={19} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          PRACTICE RULE
      ====================================================== */}
      <section className="rounded-[1.75rem] border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
            <BrainCircuit size={24} />
          </div>

          <div>
            <h3 className="font-bold text-slate-800">
              Practice smarter, not just longer.
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Your practice activity will contribute to your accuracy, chapter
              progress, question history and preparation analytics.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Practice;
