import { Megaphone } from "lucide-react";

const announcements = [
  "New Biology Notes Uploaded",
  "Sunday Grand Test Registration Open",
  "AI Mentor Updated",
];

const Announcement = () => {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="mb-6 text-2xl font-bold">Announcements</h2>

      <div className="space-y-4">
        {announcements.map((item) => (
          <div
            key={item}
            className="flex items-center gap-4 rounded-xl bg-slate-100 p-4"
          >
            <Megaphone className="text-blue-600" />

            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Announcement;
