import {
  CheckCircle2,
  Circle,
  Target,
  BookOpen,
  Brain,
  FileText,
} from "lucide-react";

const goals = [
  {
    title: "Solve 150 Questions",
    completed: true,
    icon: Target,
  },
  {
    title: "Watch Biology Lecture",
    completed: true,
    icon: BookOpen,
  },
  {
    title: "Practice PYQs",
    completed: false,
    icon: Brain,
  },
  {
    title: "Attempt Mock Test",
    completed: false,
    icon: FileText,
  },
];

const TodayGoals = () => {
  const completed = goals.filter((g) => g.completed).length;
  const progress = (completed / goals.length) * 100;

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Today's Goals</h2>

          <p className="text-slate-500">Stay consistent every day</p>
        </div>

        <span className="rounded-xl bg-emerald-100 px-3 py-2 font-semibold text-emerald-700">
          {completed}/{goals.length}
        </span>
      </div>

      <div className="mt-6 h-3 rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all"
          style={{
            width: `${progress}%`,
          }}
        ></div>
      </div>

      <div className="mt-8 space-y-5">
        {goals.map((goal) => {
          const Icon = goal.icon;

          return (
            <div
              key={goal.title}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-slate-100 p-3">
                  <Icon size={20} />
                </div>

                <span className="font-medium text-slate-700">{goal.title}</span>
              </div>

              {goal.completed ? (
                <CheckCircle2 className="text-emerald-500" size={24} />
              ) : (
                <Circle className="text-slate-400" size={22} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TodayGoals;
