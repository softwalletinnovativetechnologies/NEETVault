import { Atom, FlaskConical, Dna, TrendingUp } from "lucide-react";

const subjects = [
  {
    name: "Physics",
    progress: 72,
    chapters: "18 / 25 Chapters",
    color: "bg-blue-500",
    icon: Atom,
  },
  {
    name: "Chemistry",
    progress: 84,
    chapters: "21 / 25 Chapters",
    color: "bg-emerald-500",
    icon: FlaskConical,
  },
  {
    name: "Biology",
    progress: 93,
    chapters: "37 / 40 Chapters",
    color: "bg-purple-500",
    icon: Dna,
  },
];

const SubjectProgress = () => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Subject Progress
          </h2>

          <p className="text-slate-500">Track your preparation subject-wise</p>
        </div>

        <TrendingUp className="text-emerald-600" size={28} />
      </div>

      <div className="space-y-8">
        {subjects.map((subject) => {
          const Icon = subject.icon;

          return (
            <div key={subject.name}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-slate-100 p-3">
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-800">{subject.name}</h3>

                    <p className="text-sm text-slate-500">{subject.chapters}</p>
                  </div>
                </div>

                <span className="font-bold text-slate-700">
                  {subject.progress}%
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-200">
                <div
                  className={`${subject.color} h-full rounded-full`}
                  style={{
                    width: `${subject.progress}%`,
                  }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SubjectProgress;
