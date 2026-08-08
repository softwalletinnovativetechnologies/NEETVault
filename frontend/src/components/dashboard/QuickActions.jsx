import { Bot, BookOpen, GraduationCap, PlayCircle } from "lucide-react";

const actions = [
  {
    title: "Start Mock Test",
    icon: GraduationCap,
  },
  {
    title: "Continue Lecture",
    icon: PlayCircle,
  },
  {
    title: "Question Bank",
    icon: BookOpen,
  },
  {
    title: "Ask AI Mentor",
    icon: Bot,
  },
];

const QuickActions = () => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="mb-6 text-2xl font-bold">Quick Actions</h2>

      <div className="grid grid-cols-2 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              className="rounded-2xl border border-slate-200 p-5 transition hover:bg-emerald-500 hover:text-white"
            >
              <Icon className="mx-auto mb-3" size={28} />

              <p className="font-semibold">{action.title}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
