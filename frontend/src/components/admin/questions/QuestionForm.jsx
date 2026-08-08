import { useState } from "react";
import { Save, X } from "lucide-react";
import toast from "react-hot-toast";

import questionService from "../../../services/questionService";

const initialForm = {
  questionType: "PYQ",

  exam: "NEET",
  examYear: "",
  paperCode: "",

  subject: "",
  chapter: "",
  topic: "",

  questionText: "",

  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",

  correctAnswer: "",

  explanation: "",

  difficulty: "Medium",

  marks: 4,
  negativeMarks: 1,

  isFreePractice: false,
};

const QuestionForm = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTypeChange = (type) => {
    setForm((prev) => ({
      ...prev,
      questionType: type,

      exam: type === "PYQ" ? "NEET" : "NEETVault",

      examYear: "",
      paperCode: "",
      isFreePractice: false,
    }));
  };

  const validateForm = () => {
    if (!form.subject) {
      toast.error("Please select a subject.");
      return false;
    }

    if (!form.chapter.trim()) {
      toast.error("Please enter chapter.");
      return false;
    }

    if (!form.questionText.trim()) {
      toast.error("Please enter the question.");
      return false;
    }

    if (
      !form.optionA.trim() ||
      !form.optionB.trim() ||
      !form.optionC.trim() ||
      !form.optionD.trim()
    ) {
      toast.error("All four options are required.");
      return false;
    }

    if (!form.correctAnswer) {
      toast.error("Please select the correct answer.");
      return false;
    }

    if (form.questionType === "PYQ" && !form.examYear) {
      toast.error("Exam year is required for PYQ.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        questionType: form.questionType,

        exam: form.exam,

        examYear: form.questionType === "PYQ" ? Number(form.examYear) : null,

        paperCode: form.questionType === "PYQ" ? form.paperCode : "",

        subject: form.subject,

        chapter: form.chapter.trim(),

        topic: form.topic.trim(),

        questionText: form.questionText.trim(),

        options: [
          {
            label: "A",
            text: form.optionA.trim(),
          },
          {
            label: "B",
            text: form.optionB.trim(),
          },
          {
            label: "C",
            text: form.optionC.trim(),
          },
          {
            label: "D",
            text: form.optionD.trim(),
          },
        ],

        correctAnswer: form.correctAnswer,

        explanation: form.explanation.trim(),

        difficulty: form.difficulty,

        marks: Number(form.marks),

        negativeMarks: Number(form.negativeMarks),

        isFreePractice:
          form.questionType === "PRACTICE" ? form.isFreePractice : false,
      };

      await questionService.createQuestion(payload);

      toast.success(
        `${
          form.questionType === "PYQ" ? "PYQ" : "Practice question"
        } added successfully.`,
      );

      setForm(initialForm);

      if (onSuccess) {
        onSuccess();
      }

      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to create question.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[95vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {/* Header */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Add Question</h2>

            <p className="mt-1 text-sm text-slate-500">
              Add a NEET PYQ or NEETVault practice question.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 p-6">
          {/* Question Type */}

          <section>
            <label className="mb-3 block text-sm font-bold text-slate-700">
              Question Type
            </label>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleTypeChange("PYQ")}
                className={`rounded-2xl border p-5 text-left transition ${
                  form.questionType === "PYQ"
                    ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100"
                    : "border-slate-200 hover:border-emerald-300"
                }`}
              >
                <p className="font-black text-slate-900">
                  Previous Year Question
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Free NEET previous-year question.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("PRACTICE")}
                className={`rounded-2xl border p-5 text-left transition ${
                  form.questionType === "PRACTICE"
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-blue-300"
                }`}
              >
                <p className="font-black text-slate-900">Practice Question</p>

                <p className="mt-1 text-sm text-slate-500">
                  NEETVault practice question.
                </p>
              </button>
            </div>
          </section>

          {/* PYQ Information */}

          {form.questionType === "PYQ" && (
            <section className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
              <h3 className="mb-4 font-black text-slate-900">
                PYQ Information
              </h3>

              <div className="grid gap-4 md:grid-cols-3">
                <Field
                  label="Exam"
                  value={form.exam}
                  onChange={(value) => updateField("exam", value)}
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Exam Year
                  </label>

                  <input
                    type="number"
                    value={form.examYear}
                    onChange={(e) => updateField("examYear", e.target.value)}
                    placeholder="2024"
                    className="input"
                  />
                </div>

                <Field
                  label="Paper Code"
                  value={form.paperCode}
                  onChange={(value) => updateField("paperCode", value)}
                  placeholder="Optional"
                />
              </div>
            </section>
          )}

          {/* Classification */}

          <section>
            <h3 className="mb-4 text-lg font-black text-slate-900">
              Question Classification
            </h3>

            <div className="grid gap-4 md:grid-cols-3">
              <SelectField
                label="Subject"
                value={form.subject}
                onChange={(value) => updateField("subject", value)}
                options={["Biology", "Physics", "Chemistry"]}
              />

              <Field
                label="Chapter"
                value={form.chapter}
                onChange={(value) => updateField("chapter", value)}
                placeholder="e.g. Genetics"
              />

              <Field
                label="Topic"
                value={form.topic}
                onChange={(value) => updateField("topic", value)}
                placeholder="Optional"
              />
            </div>
          </section>

          {/* Question */}

          <section>
            <h3 className="mb-4 text-lg font-black text-slate-900">Question</h3>

            <textarea
              value={form.questionText}
              onChange={(e) => updateField("questionText", e.target.value)}
              rows={5}
              placeholder="Enter question..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            />
          </section>

          {/* Options */}

          <section>
            <h3 className="mb-4 text-lg font-black text-slate-900">Options</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <OptionField
                label="A"
                value={form.optionA}
                onChange={(value) => updateField("optionA", value)}
              />

              <OptionField
                label="B"
                value={form.optionB}
                onChange={(value) => updateField("optionB", value)}
              />

              <OptionField
                label="C"
                value={form.optionC}
                onChange={(value) => updateField("optionC", value)}
              />

              <OptionField
                label="D"
                value={form.optionD}
                onChange={(value) => updateField("optionD", value)}
              />
            </div>
          </section>

          {/* Answer */}

          <section className="rounded-2xl bg-slate-50 p-5">
            <h3 className="mb-4 font-black text-slate-900">
              Answer & Explanation
            </h3>

            <div className="grid gap-5 md:grid-cols-3">
              <SelectField
                label="Correct Answer"
                value={form.correctAnswer}
                onChange={(value) => updateField("correctAnswer", value)}
                options={["A", "B", "C", "D"]}
              />

              <SelectField
                label="Difficulty"
                value={form.difficulty}
                onChange={(value) => updateField("difficulty", value)}
                options={["Easy", "Medium", "Hard"]}
              />

              <Field
                label="Marks"
                type="number"
                value={form.marks}
                onChange={(value) => updateField("marks", value)}
              />
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Explanation
              </label>

              <textarea
                value={form.explanation}
                onChange={(e) => updateField("explanation", e.target.value)}
                rows={4}
                placeholder="Explain the correct answer..."
                className="w-full rounded-xl border border-slate-200 bg-white p-4 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="mt-5 grid md:grid-cols-2">
              <Field
                label="Negative Marks"
                type="number"
                value={form.negativeMarks}
                onChange={(value) => updateField("negativeMarks", value)}
              />
            </div>
          </section>

          {/* Practice Settings */}

          {form.questionType === "PRACTICE" && (
            <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <h3 className="font-black text-slate-900">Practice Access</h3>

              <p className="mt-1 text-sm text-slate-500">
                Pricing and chapter limits will be controlled separately through
                Practice Access.
              </p>

              <label className="mt-5 flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.isFreePractice}
                  onChange={(e) =>
                    updateField("isFreePractice", e.target.checked)
                  }
                  className="h-5 w-5 accent-blue-600"
                />

                <span className="font-semibold text-slate-700">
                  Include this question in free practice
                </span>
              </label>
            </section>
          )}

          {/* Submit */}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />

              {loading ? "Saving..." : "Save Question"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// FIELD
// ==========================================

const Field = ({ label, value, onChange, placeholder = "", type = "text" }) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
    </div>
  );
};

// ==========================================
// SELECT
// ==========================================

const SelectField = ({ label, value, onChange, options }) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
      >
        <option value="">Select {label}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

// ==========================================
// OPTION
// ==========================================

const OptionField = ({ label, value, onChange }) => {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-black text-white">
        {label}
      </div>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Option ${label}`}
        className="w-full bg-transparent px-2 py-2 outline-none"
      />
    </div>
  );
};

export default QuestionForm;
