import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Save,
  CheckCircle2,
  BookOpen,
  FileText,
  CircleHelp,
  Lightbulb,
  Settings2,
  RotateCcw,
} from "lucide-react";

import questionService from "../../../services/questionService";

const EditQuestion = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    questionType: "PRACTICE",

    exam: "NEET",
    examYear: "",
    paperCode: "",
    questionNumber: "",

    subject: "",
    chapter: "",
    topic: "",

    questionText: "",

    options: [
      { label: "A", text: "" },
      { label: "B", text: "" },
      { label: "C", text: "" },
      { label: "D", text: "" },
    ],

    correctAnswer: "",

    explanation: "",

    difficulty: "Medium",

    marks: 4,
    negativeMarks: 1,

    isFreePractice: false,
    practicePackEligible: true,
    practiceOrder: 0,
  });

  // ==========================================
  // LOAD QUESTION
  // ==========================================

  useEffect(() => {
    const loadQuestion = async () => {
      try {
        setLoading(true);

        const response = await questionService.getQuestion(id);

        const question = response?.data || response?.data?.question;

        if (!question) {
          throw new Error("Question data not found.");
        }

        setFormData({
          questionType: question.questionType || "PRACTICE",

          exam: question.exam || "NEET",

          examYear: question.examYear ?? "",

          paperCode: question.paperCode || "",

          questionNumber: question.questionNumber ?? "",

          subject: question.subject || "",

          chapter: question.chapter || "",

          topic: question.topic || "",

          questionText: question.questionText || "",

          options:
            Array.isArray(question.options) && question.options.length === 4
              ? question.options.map((option) => ({
                  label: option.label,
                  text: option.text || "",
                }))
              : [
                  { label: "A", text: "" },
                  { label: "B", text: "" },
                  { label: "C", text: "" },
                  { label: "D", text: "" },
                ],

          correctAnswer: question.correctAnswer || "",

          explanation: question.explanation || "",

          difficulty: question.difficulty || "Medium",

          marks: question.marks ?? 4,

          negativeMarks: question.negativeMarks ?? 1,

          isFreePractice: Boolean(question.isFreePractice),

          practicePackEligible: question.practicePackEligible !== false,

          practiceOrder: question.practiceOrder ?? 0,
        });
      } catch (error) {
        console.error("EDIT QUESTION ERROR:", error);

        toast.error(
          error.response?.data?.message || "Unable to load question.",
        );

        navigate("/admin/questions");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadQuestion();
    }
  }, [id, navigate]);

  // ==========================================
  // HANDLE CHANGE
  // ==========================================

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ==========================================
  // OPTION CHANGE
  // ==========================================

  const updateOption = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.map((option, optionIndex) =>
        optionIndex === index
          ? {
              ...option,
              text: value,
            }
          : option,
      ),
    }));
  };

  // ==========================================
  // VALIDATION
  // ==========================================

  const validateForm = () => {
    if (!formData.questionType) {
      toast.error("Select question type.");
      return false;
    }

    if (!formData.subject) {
      toast.error("Select subject.");
      return false;
    }

    if (!formData.chapter.trim()) {
      toast.error("Enter chapter.");
      return false;
    }

    if (!formData.questionText.trim()) {
      toast.error("Enter question.");
      return false;
    }

    if (!formData.correctAnswer) {
      toast.error("Select correct answer.");
      return false;
    }

    if (formData.options.some((option) => !option.text.trim())) {
      toast.error("All four options are required.");
      return false;
    }

    if (formData.questionType === "PYQ" && !formData.examYear) {
      toast.error("Enter PYQ exam year.");
      return false;
    }

    return true;
  };

  // ==========================================
  // SAVE
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);

      const payload = {
        ...formData,

        examYear:
          formData.questionType === "PYQ" ? Number(formData.examYear) : null,

        questionNumber:
          formData.questionNumber === ""
            ? null
            : Number(formData.questionNumber),

        marks: Number(formData.marks),

        negativeMarks: Number(formData.negativeMarks),

        practiceOrder: Number(formData.practiceOrder),
      };

      await questionService.updateQuestion(id, payload);

      toast.success("Question updated successfully.");

      navigate("/admin/questions");
    } catch (error) {
      console.error("UPDATE QUESTION ERROR:", error);

      toast.error(
        error.response?.data?.message || "Failed to update question.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-500" />

          <p className="mt-4 font-semibold text-slate-700">
            Loading question...
          </p>

          <p className="mt-1 text-sm text-slate-400">Please wait</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate("/admin/questions")}
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-600"
            >
              <ArrowLeft size={18} />
              Back to Question Bank
            </button>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                <BookOpen size={22} />
              </div>

              <div>
                <h1 className="text-3xl font-black text-slate-900">
                  Edit Question
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Update question content and configuration.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Question ID
            </p>

            <p className="mt-1 max-w-[260px] truncate text-sm font-bold text-slate-700">
              {id}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
            {/* MAIN */}

            <div className="space-y-6">
              {/* QUESTION TYPE */}

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                    <Settings2 size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Question Configuration
                    </h2>

                    <p className="text-sm text-slate-500">
                      Configure question type and academic details.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {/* TYPE */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Question Type *
                    </label>

                    <select
                      value={formData.questionType}
                      onChange={(e) =>
                        updateField("questionType", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    >
                      <option value="PRACTICE">Practice Question</option>

                      <option value="PYQ">Previous Year Question</option>
                    </select>
                  </div>

                  {/* SUBJECT */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Subject *
                    </label>

                    <select
                      value={formData.subject}
                      onChange={(e) => updateField("subject", e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    >
                      <option value="">Select Subject</option>

                      <option value="Biology">Biology</option>

                      <option value="Physics">Physics</option>

                      <option value="Chemistry">Chemistry</option>
                    </select>
                  </div>

                  {/* CHAPTER */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Chapter *
                    </label>

                    <input
                      type="text"
                      value={formData.chapter}
                      onChange={(e) => updateField("chapter", e.target.value)}
                      placeholder="e.g. Human Reproduction"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  {/* TOPIC */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Topic
                    </label>

                    <input
                      type="text"
                      value={formData.topic}
                      onChange={(e) => updateField("topic", e.target.value)}
                      placeholder="Optional topic"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>
                </div>
              </section>

              {/* PYQ */}

              {formData.questionType === "PYQ" && (
                <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
                  <div className="mb-5">
                    <h2 className="font-bold text-slate-900">
                      PYQ Information
                    </h2>

                    <p className="text-sm text-slate-500">
                      Enter original examination details.
                    </p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-3">
                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Exam
                      </label>

                      <input
                        value={formData.exam}
                        onChange={(e) => updateField("exam", e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Exam Year *
                      </label>

                      <input
                        type="number"
                        value={formData.examYear}
                        onChange={(e) =>
                          updateField("examYear", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Question Number
                      </label>

                      <input
                        type="number"
                        value={formData.questionNumber}
                        onChange={(e) =>
                          updateField("questionNumber", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="mb-2 block text-sm font-semibold">
                        Paper Code
                      </label>

                      <input
                        value={formData.paperCode}
                        onChange={(e) =>
                          updateField("paperCode", e.target.value)
                        }
                        placeholder="Optional paper code"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* QUESTION */}

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <CircleHelp className="text-emerald-500" size={22} />

                  <div>
                    <h2 className="font-bold text-slate-900">Question</h2>

                    <p className="text-sm text-slate-500">
                      Write a clear and exam-oriented question.
                    </p>
                  </div>
                </div>

                <textarea
                  rows={6}
                  value={formData.questionText}
                  onChange={(e) => updateField("questionText", e.target.value)}
                  placeholder="Enter question..."
                  className="w-full resize-none rounded-xl border border-slate-300 p-4 text-sm leading-6 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </section>

              {/* OPTIONS */}

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="font-bold text-slate-900">Answer Options</h2>

                  <p className="text-sm text-slate-500">
                    Update all four options and select the correct answer.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {formData.options.map((option, index) => (
                    <div
                      key={option.label}
                      className={`rounded-2xl border p-5 transition ${
                        formData.correctAnswer === option.label
                          ? "border-emerald-400 bg-emerald-50"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          Option {option.label}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateField("correctAnswer", option.label)
                          }
                          className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                            formData.correctAnswer === option.label
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-100 text-slate-500 hover:bg-emerald-100 hover:text-emerald-700"
                          }`}
                        >
                          <CheckCircle2 size={15} />

                          {formData.correctAnswer === option.label
                            ? "Correct"
                            : "Mark Correct"}
                        </button>
                      </div>

                      <textarea
                        rows={3}
                        value={option.text}
                        onChange={(e) => updateOption(index, e.target.value)}
                        placeholder={`Enter option ${option.label}`}
                        className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* EXPLANATION */}

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <Lightbulb className="text-amber-500" size={22} />

                  <div>
                    <h2 className="font-bold text-slate-900">Explanation</h2>

                    <p className="text-sm text-slate-500">
                      Explain why the selected answer is correct.
                    </p>
                  </div>
                </div>

                <textarea
                  rows={6}
                  value={formData.explanation}
                  onChange={(e) => updateField("explanation", e.target.value)}
                  placeholder="Enter detailed explanation..."
                  className="w-full resize-none rounded-xl border border-slate-300 p-4 text-sm leading-6 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </section>

              {/* SETTINGS */}

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="font-bold text-slate-900">
                    Question Settings
                  </h2>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Difficulty
                    </label>

                    <select
                      value={formData.difficulty}
                      onChange={(e) =>
                        updateField("difficulty", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                    >
                      <option value="Easy">Easy</option>

                      <option value="Medium">Medium</option>

                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Marks
                    </label>

                    <input
                      type="number"
                      value={formData.marks}
                      onChange={(e) => updateField("marks", e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Negative Marks
                    </label>

                    <input
                      type="number"
                      value={formData.negativeMarks}
                      onChange={(e) =>
                        updateField("negativeMarks", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                    />
                  </div>

                  {formData.questionType === "PRACTICE" && (
                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Practice Order
                      </label>

                      <input
                        type="number"
                        value={formData.practiceOrder}
                        onChange={(e) =>
                          updateField("practiceOrder", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}
                </div>

                {formData.questionType === "PRACTICE" && (
                  <div className="mt-6 space-y-4">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={formData.isFreePractice}
                        onChange={(e) =>
                          updateField("isFreePractice", e.target.checked)
                        }
                        className="h-5 w-5 accent-emerald-500"
                      />

                      <span className="text-sm font-semibold text-slate-700">
                        Free Practice Question
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={formData.practicePackEligible}
                        onChange={(e) =>
                          updateField("practicePackEligible", e.target.checked)
                        }
                        className="h-5 w-5 accent-emerald-500"
                      />

                      <span className="text-sm font-semibold text-slate-700">
                        Include in Practice Pack
                      </span>
                    </label>
                  </div>
                )}
              </section>
            </div>

            {/* RIGHT SIDE */}

            <aside className="space-y-6">
              <div className="sticky top-6 rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-xl">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-white/10 p-3">
                    <FileText size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold">Update Checklist</h3>

                    <p className="text-xs text-slate-400">
                      Make sure everything is correct.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <ChecklistItem
                    done={Boolean(formData.questionText.trim())}
                    text="Question written"
                  />

                  <ChecklistItem
                    done={formData.options.every((option) =>
                      option.text.trim(),
                    )}
                    text="4 options completed"
                  />

                  <ChecklistItem
                    done={Boolean(formData.correctAnswer)}
                    text="Correct answer selected"
                  />

                  <ChecklistItem
                    done={Boolean(formData.explanation.trim())}
                    text="Explanation added"
                  />
                </div>

                <div className="mt-8 rounded-xl bg-white/5 p-4">
                  <p className="text-xs leading-5 text-slate-400">
                    Changes will be saved directly to the NEETVault question
                    bank.
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {/* BOTTOM ACTION BAR */}

          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => navigate("/admin/questions")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <ArrowLeft size={18} />
              Cancel
            </button>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw size={18} />
                Reset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-8 py-3 font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={18} />

                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// CHECKLIST
// ==========================================

const ChecklistItem = ({ done, text }) => {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-6 w-6 items-center justify-center rounded-full ${
          done ? "bg-emerald-500 text-white" : "bg-white/10 text-slate-500"
        }`}
      >
        <CheckCircle2 size={15} />
      </div>

      <span
        className={`text-sm ${
          done ? "font-semibold text-white" : "text-slate-400"
        }`}
      >
        {text}
      </span>
    </div>
  );
};

export default EditQuestion;
