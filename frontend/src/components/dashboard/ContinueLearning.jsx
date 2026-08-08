import { PlayCircle, Clock3, BookOpen, ArrowRight } from "lucide-react";

const courses = [
  {
    id: 1,
    title: "Human Physiology",
    chapter: "Chapter 5 • Nervous System",
    progress: 72,
    duration: "18 min left",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: 2,
    title: "Organic Chemistry",
    chapter: "Hydrocarbons",
    progress: 48,
    duration: "35 min left",
    color: "from-orange-500 to-red-500",
  },
];

const ContinueLearning = () => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Continue Learning
          </h2>

          <p className="text-slate-500">Resume where you left off</p>
        </div>
      </div>

      <div className="space-y-5">
        {courses.map((course) => (
          <div
            key={course.id}
            className="rounded-2xl border border-slate-200 p-5 transition hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex gap-5">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${course.color}`}
                >
                  <BookOpen className="text-white" size={28} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-800">
                    {course.title}
                  </h3>

                  <p className="mt-1 text-slate-500">{course.chapter}</p>

                  <div className="mt-4 flex items-center gap-5">
                    <span className="flex items-center gap-2 text-sm text-slate-500">
                      <Clock3 size={16} />

                      {course.duration}
                    </span>

                    <span className="font-semibold text-emerald-600">
                      {course.progress}% Completed
                    </span>
                  </div>
                </div>
              </div>

              <button className="rounded-xl bg-emerald-600 px-6 py-3 text-white transition hover:bg-emerald-700">
                <span className="flex items-center gap-2">
                  <PlayCircle size={18} />
                  Resume
                  <ArrowRight size={18} />
                </span>
              </button>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: `${course.progress}%`,
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContinueLearning;
