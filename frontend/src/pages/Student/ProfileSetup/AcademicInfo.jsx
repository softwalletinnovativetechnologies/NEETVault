import {
  School,
  GraduationCap,
  MapPin,
  Building2,
  BookOpen,
} from "lucide-react";

const AcademicInfo = ({ nextStep, prevStep, formData, setFormData }) => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-800">
        Academic Information
      </h1>

      <p className="mt-2 text-slate-500">
        Tell us about your academic background.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Class */}

        <div>
          <label className="mb-2 block font-semibold">Current Class</label>

          <div className="flex items-center rounded-xl border px-4">
            <GraduationCap className="text-slate-400" />

            <select
              value={formData.currentClass}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  currentClass: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Class</option>

              <option value="11th">11th</option>

              <option value="12th">12th</option>

              <option value="Dropper">Dropper</option>
            </select>
          </div>
        </div>

        {/* Board */}

        <div>
          <label className="mb-2 block font-semibold">Education Board</label>

          <div className="flex items-center rounded-xl border px-4">
            <BookOpen className="text-slate-400" />

            <select
              value={formData.board}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  board: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Board</option>

              <option value="CBSE">CBSE</option>

              <option value="ICSE">ICSE</option>

              <option value="JKBOSE">JKBOSE</option>

              <option value="State Board">State Board</option>

              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* School */}

        <div>
          <label className="mb-2 block font-semibold">
            School / College Name
          </label>

          <div className="flex items-center rounded-xl border px-4">
            <School className="text-slate-400" />

            <input
              type="text"
              placeholder="Enter School Name"
              value={formData.school}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  school: e.target.value,
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* Target Year */}

        <div>
          <label className="mb-2 block font-semibold">NEET Target Year</label>

          <div className="flex items-center rounded-xl border px-4">
            <GraduationCap className="text-slate-400" />

            <select
              value={formData.targetYear}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  targetYear: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              {" "}
              <option value="">Select Year</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
              <option value="2028">2028</option>
              <option value="2029">2029</option>
            </select>
          </div>
        </div>

        {/* State */}

        <div>
          <label className="mb-2 block font-semibold">State</label>

          <div className="flex items-center rounded-xl border px-4">
            <MapPin className="text-slate-400" />

            <input
              type="text"
              placeholder="Enter State"
              value={formData.state}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  state: e.target.value,
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* City */}

        <div>
          <label className="mb-2 block font-semibold">City</label>

          <div className="flex items-center rounded-xl border px-4">
            <Building2 className="text-slate-400" />

            <input
              type="text"
              placeholder="Enter City"
              value={formData.city}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  city: e.target.value,
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Buttons */}

      <div className="mt-12 flex justify-between">
        <button
          onClick={prevStep}
          className="rounded-xl border border-slate-300 px-8 py-4 font-semibold hover:bg-slate-100"
        >
          ← Previous
        </button>

        <button
          onClick={() => {
            if (
              !formData.currentClass ||
              !formData.board ||
              !formData.school ||
              !formData.city ||
              !formData.state ||
              !formData.targetYear
            ) {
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

export default AcademicInfo;
