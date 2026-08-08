import { CalendarDays, Target, Trophy, Sparkles } from "lucide-react";

const DashboardHeader = ({ profile }) => {
  console.log("PROFILE RECEIVED");

  console.log(profile);
  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  console.log("Profile");
  console.log(profile);

  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 p-8 text-white shadow-xl">
      <div className="flex flex-col justify-between gap-8 lg:flex-row">
        <div>
          <p className="flex items-center gap-2 text-lg">
            <Sparkles size={20} />

            {greeting}
          </p>

          <h1 className="mt-3 text-5xl font-black">
            Welcome {profile.fullName}
          </h1>

          <p className="mt-5 max-w-xl text-lg text-white/90 leading-8">
            Stay consistent today. Every question you solve brings you one step
            closer to your NEET dream.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div className="rounded-2xl bg-white/15 p-6 backdrop-blur">
            <Target size={28} />

            <h2 className="mt-4 text-4xl font-bold">{profile.targetScore}</h2>

            <p className="mt-2 text-white/80">Target Score</p>
          </div>

          <div className="rounded-2xl bg-white/15 p-6 backdrop-blur">
            <Trophy size={28} />

            <h2 className="mt-4 text-4xl font-bold">{profile.targetRank}</h2>

            <p className="mt-2 text-white/80">Dream Rank</p>
          </div>

          <div className="col-span-2 rounded-2xl bg-white/15 p-6 backdrop-blur">
            <CalendarDays size={28} />

            <h2 className="mt-4 text-3xl font-bold">
              {new Date().toDateString()}
            </h2>

            <p className="mt-2 text-white/80">Stay focused today 🚀</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
