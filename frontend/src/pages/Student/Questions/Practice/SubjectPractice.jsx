import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  FlaskConical,
  Loader2,
  Atom,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import questionService from "../../../../services/questionService";

const SUBJECTS = [
  {
    name: "Biology",
    description:
      "Practice Biology questions chapter by chapter and strengthen your NEET preparation.",
    icon: BookOpen,
    badge: "Botany + Zoology",
  },
  {
    name: "Physics",
    description:
      "Build concepts, improve speed and practice NEET Physics questions systematically.",
    icon: Atom,
    badge: "Concept + Numericals",
  },
  {
    name: "Chemistry",
    description:
      "Practice Physical, Organic and Inorganic Chemistry chapter-wise.",
    icon: FlaskConical,
    badge: "Physical + Organic + Inorganic",
  },
];

const SubjectPractice = () => {
  const navigate = useNavigate();

  const [selectedSubject, setSelectedSubject] = useState(null);

  const [chapters, setChapters] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // LOAD CHAPTERS
  // ==========================================

  const loadChapters = async (subject) => {
    try {
      setSelectedSubject(subject);
      setLoading(true);
      setError("");
      setChapters([]);

      const response = await questionService.getPracticeChapters(subject);

      const data = response?.data;

      /*
       * Backend may return:
       *
       * data: [...]
       *
       * or
       *
       * data: { chapters: [...] }
       */

      const chapterData = Array.isArray(data) ? data : data?.chapters || [];

      setChapters(chapterData);
    } catch (err) {
      console.error("Failed to load practice chapters:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load chapters. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // OPEN CHAPTER
  // ==========================================

  const openChapter = (chapter) => {
    if (!selectedSubject || !chapter) {
      return;
    }

    navigate(
      `/questions/practice/${encodeURIComponent(
        selectedSubject,
      )}/${encodeURIComponent(chapter)}`,
    );
  };

  // ==========================================
  // RESET
  // ==========================================

  const resetSubjects = () => {
    setSelectedSubject(null);
    setChapters([]);
    setError("");
  };

  return (
    <div className="min-h-full w-full">
      {/* ========================================
          HERO
      ======================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-600 via-teal-600 to-blue-700 p-7 text-white shadow-xl md:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur">
            <Brain size={16} />
            NEET Practice Arena
          </div>

          <h1 className="text-3xl font-black tracking-tight md:text-5xl">
            Practice. Improve. Repeat.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 md:text-base">
            Choose a subject and practice chapter-wise questions designed to
            help you improve your accuracy, speed and preparation.
          </p>
        </div>

        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl" />
      </section>

      {/* ========================================
          SUBJECT SELECTION
      ======================================== */}

      {!selectedSubject && (
        <section className="mt-8">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">
              Choose your focus
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              Select a Subject
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Start your practice journey from any NEET subject.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {SUBJECTS.map((subject) => {
              const Icon = subject.icon;

              return (
                <button
                  key={subject.name}
                  type="button"
                  onClick={() => loadChapters(subject.name)}
                  className="group rounded-[1.75rem] border border-slate-200 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                      <Icon size={27} />
                    </div>

                    <ArrowRight
                      size={20}
                      className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                    />
                  </div>

                  <h3 className="mt-6 text-xl font-black text-slate-900">
                    {subject.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {subject.description}
                  </p>

                  <div className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                    {subject.badge}
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-sm font-bold text-emerald-600">
                    Start Practice
                    <ArrowRight size={16} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================
          CHAPTERS
      ======================================== */}

      {selectedSubject && (
        <section className="mt-8">
          <div className="flex flex-col gap-4 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">
                Practice Chapters
              </p>

              <h2 className="mt-1 text-2xl font-black text-slate-900">
                {selectedSubject}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select a chapter to start solving questions.
              </p>
            </div>

            <button
              type="button"
              onClick={resetSubjects}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
            >
              <RefreshCw size={16} />
              Change Subject
            </button>
          </div>

          {/* Loading */}

          {loading && (
            <div className="mt-6 flex min-h-[250px] items-center justify-center rounded-[1.75rem] border border-slate-200 bg-white">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <Loader2 size={30} className="animate-spin text-emerald-600" />

                <p className="text-sm font-semibold">Loading chapters...</p>
              </div>
            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div className="mt-6 rounded-[1.5rem] border border-red-200 bg-red-50 p-6">
              <p className="font-bold text-red-700">Unable to load chapters</p>

              <p className="mt-1 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => loadChapters(selectedSubject)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {/* Chapters */}

          {!loading && !error && chapters.length > 0 && (
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {chapters.map((chapter, index) => {
                const chapterName =
                  typeof chapter === "string"
                    ? chapter
                    : chapter?.chapter || chapter?.name;

                const questionCount =
                  typeof chapter === "object"
                    ? chapter?.questionCount || chapter?.count || null
                    : null;

                return (
                  <button
                    key={`${chapterName}-${index}`}
                    type="button"
                    onClick={() => openChapter(chapterName)}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <BookOpen size={20} />
                      </div>

                      <ArrowRight
                        size={18}
                        className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                      />
                    </div>

                    <h3 className="mt-5 font-bold text-slate-800">
                      {chapterName}
                    </h3>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-400">
                        Chapter Practice
                      </span>

                      {questionCount !== null && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          {questionCount} Questions
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* No Chapters */}

          {!loading && !error && chapters.length === 0 && (
            <div className="mt-6 rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-10 text-center">
              <CheckCircle2 size={38} className="mx-auto text-slate-300" />

              <h3 className="mt-4 text-lg font-bold text-slate-700">
                No practice chapters available yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Practice questions for {selectedSubject}
                will appear here once they are added by the admin.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default SubjectPractice;
