import {
  User,
  Calendar,
  Mail,
  Phone,
  VenusAndMars,
  Camera,
} from "lucide-react";

const PersonalInfo = ({ nextStep, formData, setFormData }) => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-800">
        Personal Information
      </h1>

      <p className="mt-2 text-slate-500">Tell us about yourself.</p>

      {/* Profile Photo */}

      <div className="mt-10 flex justify-center">
        <label className="relative cursor-pointer">
          <div className="h-36 w-36 rounded-full border-4 border-dashed border-blue-300 bg-blue-50 flex items-center justify-center hover:border-blue-600 transition">
            <Camera size={40} className="text-blue-600" />
          </div>

          <input type="file" className="hidden" />
        </label>
      </div>

      {/* Form */}

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {/* Full Name */}

        <div>
          <label className="mb-2 block font-semibold">Full Name</label>

          <div className="flex items-center rounded-xl border px-4">
            <User className="text-slate-400" />

            <input
              type="text"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fullName: e.target.value,
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* Email */}

        <div>
          <label className="mb-2 block font-semibold">Email</label>

          <div className="flex items-center rounded-xl border px-4">
            <Mail className="text-slate-400" />

            <input
              type="email"
              placeholder="Enter Email"
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* Phone */}

        <div>
          <label className="mb-2 block font-semibold">Mobile Number</label>

          <div className="flex items-center rounded-xl border px-4">
            <Phone className="text-slate-400" />

            <input
              type="text"
              placeholder="9876543210"
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* Gender */}

        <div>
          <label className="mb-2 block font-semibold">Gender</label>

          <div className="flex items-center rounded-xl border px-4">
            <VenusAndMars className="text-slate-400" />

            <select
              value={formData.gender}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gender: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* DOB */}

        <div>
          <label className="mb-2 block font-semibold">Date of Birth</label>

          <div className="flex items-center rounded-xl border px-4">
            <Calendar className="text-slate-400" />
            <input
              type="date"
              value={formData.dob}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  dob: e.target.value,
                })
              }
              className="w-full p-4 outline-none"
            />{" "}
          </div>
        </div>
      </div>

      {/* Button */}

      <div className="mt-12 flex justify-end">
        <button
          type="button"
          onClick={() => {
            if (!formData.fullName || !formData.gender || !formData.dob) {
              return alert("Please fill all required fields.");
            }

            nextStep();
          }}
          className="rounded-xl bg-blue-600 px-10 py-4 font-semibold text-white hover:bg-blue-700"
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default PersonalInfo;
