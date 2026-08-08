import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../../services/api";
import { useState } from "react";
import {
  Target,
  Trophy,
  Clock,
  Globe,
  BookOpen,
  CheckCircle,
} from "lucide-react";

const GoalsInfo = ({ prevStep, formData, setFormData }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const handleFinish = async () => {
    try {
      setLoading(true);
      console.log(formData);

      await api.post("/student/profile", formData);

      toast.success("Profile Completed Successfully");

      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Profile setup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-800">Goals & Preferences</h1>

      <p className="mt-2 text-slate-500">
        Set your learning goals to personalize your NEET journey.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Target Score */}

        <div>
          <label className="mb-2 block font-semibold">Target Score</label>

          <div className="flex items-center rounded-xl border px-4">
            <Target className="text-slate-400" />

            <input
              type="number"
              placeholder="720"
              value={formData.targetScore}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  targetScore: Number(e.target.value),
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* Target Rank */}

        <div>
          <label className="mb-2 block font-semibold">Target Rank</label>

          <div className="flex items-center rounded-xl border px-4">
            <Trophy className="text-slate-400" />

            <input
              type="number"
              placeholder="100"
              value={formData.targetRank}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  targetRank: Number(e.target.value),
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>

        {/* Daily Study Goal */}

        <div>
          <label className="mb-2 block font-semibold">Daily Study Goal</label>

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

        {/* Daily Questions */}

        <div>
          <label className="mb-2 block font-semibold">
            Daily Question Target
          </label>

          <div className="flex items-center rounded-xl border px-4">
            <BookOpen className="text-slate-400" />

            <input
              type="number"
              placeholder="100 Questions"
              value={formData.dailyQuestionGoal}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  dailyQuestionGoal: Number(e.target.value),
                })
              }
              className="w-full p-4 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Terms */}

      <div className="mt-8 flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-blue-600" />

        <p className="text-slate-600">
          I agree to complete my profile and receive personalized study
          recommendations.
        </p>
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
          onClick={handleFinish}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-10 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <CheckCircle size={20} />
          Finish Setup
        </button>
      </div>
    </div>
  );
};

export default GoalsInfo;
