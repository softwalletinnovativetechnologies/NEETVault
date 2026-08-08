import { Mail, Phone, GraduationCap, MapPin } from "lucide-react";

const WelcomeCard = ({ profile }) => {
  return (
    <div className="rounded-3xl bg-white p-8 shadow">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center">
        <img
          src="https://ui-avatars.com/api/?name=Areeba+Mohsin&background=10b981&color=fff&size=256"
          alt=""
          className="h-28 w-28 rounded-full shadow-lg"
        />

        <div className="flex-1">
          <h2 className="text-4xl font-bold text-slate-800">
            Welcome {profile.fullName}
          </h2>

          <p className="mt-2 text-slate-500">
            Let's continue your preparation today.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="flex items-center gap-3">
              <Mail className="text-emerald-600" />

              <span>{profile.user.email}</span>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="text-blue-600" />

              <span>{profile.user.phone}</span>
            </div>

            <div className="flex items-center gap-3">
              <GraduationCap className="text-purple-600" />

              <span>{profile.currentClass}</span>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="text-red-500" />

              <span>{profile.city}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeCard;
