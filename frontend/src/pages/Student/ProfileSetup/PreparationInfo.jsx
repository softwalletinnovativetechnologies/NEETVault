import {
  Clock,
  BookOpen,
  Brain,
  Target,
  School,
  TrendingUp,
} from "lucide-react";

const PreparationInfo = ({ nextStep, prevStep, formData, setFormData }) => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-800">NEET Preparation</h1>

      <p className="mt-2 text-slate-500">
        Help us personalize your learning journey.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Coaching */}

        <div>
          <label className="mb-2 block font-semibold">
            Are you enrolled in any coaching?
          </label>

          <div className="flex items-center rounded-xl border px-4">
            <School className="text-slate-400" />

            <select
              value={formData.coaching}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  coaching: e.target.value === "true",
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Option</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>

        {/* Preparing Since */}

        <div>
          <label className="mb-2 block font-semibold">Preparing Since</label>

          <div className="flex items-center rounded-xl border px-4">
            <BookOpen className="text-slate-400" />

            <select
              value={formData.preparationSince}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  preparationSince: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select</option>{" "}
              <option value="less_than_6_months">Less than 6 Months</option>
              <option value="1_year">1 Year</option>
              <option value="2_years">2 Years</option>
              <option value="more_than_2_years">More than 2 Years</option>
            </select>
          </div>
        </div>

        {/* Study Hours */}

        <div>
          <label className="mb-2 block font-semibold">Daily Study Hours</label>

          <div className="flex items-center rounded-xl border px-4">
            <Clock className="text-slate-400" />

            <select
              value={formData.studyHours}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  studyHours: Number(e.target.value),
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Hours</option>
              <option value="2">2 Hours</option>
              <option value="4">4 Hours</option>
              <option value="6">6 Hours</option>
              <option value="8">8 Hours</option>
              <option value="10">10+ Hours</option>
            </select>
          </div>
        </div>

        {/* Preparation Level */}

        <div>
          <label className="mb-2 block font-semibold">
            Current Preparation Level
          </label>

          <div className="flex items-center rounded-xl border px-4">
            <TrendingUp className="text-slate-400" />

            <select
              value={formData.preparationLevel}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  preparationLevel: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Level</option>

              <option value="Beginner">Beginner</option>

              <option value="Intermediate">Intermediate</option>

              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Strong Subject */}

        <div>
          <label className="mb-2 block font-semibold">Strongest Subject</label>

          <div className="flex items-center rounded-xl border px-4">
            <Brain className="text-slate-400" />

            <select
              value={formData.strongSubject}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  strongSubject: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Subject</option>

              <option value="Physics">Physics</option>

              <option value="Chemistry">Chemistry</option>

              <option value="Biology">Biology</option>
            </select>
          </div>
        </div>

        {/* Weak Subject */}

        <div>
          <label className="mb-2 block font-semibold">Weakest Subject</label>

          <div className="flex items-center rounded-xl border px-4">
            <Target className="text-slate-400" />

            <select
              value={formData.weakSubject}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  weakSubject: e.target.value,
                })
              }
              className="w-full bg-transparent p-4 outline-none"
            >
              <option value="">Select Subject</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
            </select>
          </div>
        </div>
      </div>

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
              formData.coaching === "" ||
              !formData.preparationSince ||
              !formData.studyHours ||
              !formData.preparationLevel ||
              !formData.strongSubject ||
              !formData.weakSubject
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

export default PreparationInfo;
