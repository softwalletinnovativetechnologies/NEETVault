import {
  FileQuestion,
  Clock3,
  GraduationCap,
  TrendingUp,
  Flame,
  Target,
} from "lucide-react";

const stats = [
  {
    title: "Questions Solved",
    value: "12,540",
    icon: FileQuestion,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Study Hours",
    value: "324 Hrs",
    icon: Clock3,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Mock Tests",
    value: "28",
    icon: GraduationCap,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Average Score",
    value: "645",
    icon: TrendingUp,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Current Streak",
    value: "18 Days",
    icon: Flame,
    color: "bg-red-100 text-red-600",
  },
  {
    title: "Overall Progress",
    value: "74%",
    icon: Target,
    color: "bg-emerald-100 text-emerald-600",
  },
];

const StatsCards = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-3xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{item.title}</p>

                <h2 className="mt-3 text-3xl font-bold text-slate-800">
                  {item.value}
                </h2>
              </div>

              <div className={`rounded-2xl p-4 ${item.color}`}>
                <Icon size={28} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
