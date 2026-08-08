import { CheckCircle, PlayCircle, FileText } from "lucide-react";

const activities = [
  {
    icon: CheckCircle,
    text: "Completed Biology Chapter Test",
  },
  {
    icon: PlayCircle,
    text: "Watched Human Physiology Lecture",
  },
  {
    icon: FileText,
    text: "Attempted Mock Test",
  },
];

const RecentActivity = () => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="mb-6 text-2xl font-bold">Recent Activity</h2>

      <div className="space-y-5">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div key={index} className="flex items-center gap-4">
              <div className="rounded-xl bg-green-100 p-3">
                <Icon className="text-green-600" />
              </div>

              <span>{activity.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;
