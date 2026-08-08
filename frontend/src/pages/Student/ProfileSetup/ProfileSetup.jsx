import { useState } from "react";

import PersonalInfo from "./PersonalInfo";
import AcademicInfo from "./AcademicInfo";
import PreparationInfo from "./PreparationInfo";
import GoalsInfo from "./GoalsInfo";

const ProfileSetup = () => {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    // Personal
    fullName: "",
    gender: "",
    dob: "",

    // Academic
    currentClass: "",
    board: "",
    school: "",
    city: "",
    state: "",
    targetYear: "",

    // Preparation
    coaching: false,
    preparationSince: "",
    studyHours: "",
    preparationLevel: "",
    strongSubject: "",
    weakSubject: "",

    // Goals
    targetScore: "",
    targetRank: "",
    preferredLanguage: "English",
    dailyQuestionGoal: "",
  });
  const nextStep = () => setStep((prev) => prev + 1);

  const prevStep = () => setStep((prev) => prev - 1);

  return (
    <div className="min-h-screen bg-slate-100 py-10">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white shadow-xl">
        {/* Progress */}

        <div className="p-8 border-b">
          <div className="flex justify-between text-sm font-semibold">
            <span>Step {step} of 4</span>

            <span>{step * 25}% Completed</span>
          </div>

          <div className="mt-4 h-3 rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${step * 25}%` }}
            ></div>
          </div>
        </div>

        <div className="p-10">
          {step === 1 && (
            <PersonalInfo
              nextStep={nextStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}
          {step === 2 && (
            <AcademicInfo
              nextStep={nextStep}
              prevStep={prevStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}

          {step === 3 && (
            <PreparationInfo
              nextStep={nextStep}
              prevStep={prevStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}

          {step === 4 && (
            <GoalsInfo
              prevStep={prevStep}
              formData={formData}
              setFormData={setFormData}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup;
