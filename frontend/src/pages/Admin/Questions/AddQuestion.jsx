import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  FileQuestion,
  GraduationCap,
  Hash,
  Lightbulb,
  Loader2,
  Save,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";

import api from "../../../services/api";

const SUBJECTS = ["Biology", "Physics", "Chemistry"];

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

const INITIAL_FORM = {
  questionType: "PRACTICE",

  exam: "NEET",
  examYear: "",
  paperCode: "",
  questionNumber: "",

  subject: "",
  chapter: "",
  topic: "",

  questionText: "",

  options: {
    A: "",
    B: "",
    C: "",
    D: "",
  },

  correctAnswer: "",

  explanation: "",

  difficulty: "Medium",

  marks: "4",
  negativeMarks: "1",

  isFreePractice: false,
};

const AddQuestion = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});

  const [showPreview, setShowPreview] = useState(false);

  // =========================================================
  // HELPERS
  // =========================================================

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const updateOption = (label, value) => {
    setForm((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        [label]: value,
      },
    }));

    setErrors((prev) => ({
      ...prev,
      [`option${label}`]: "",
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setShowPreview(false);
  };

  // =========================================================
  // VALIDATION
  // =========================================================

  const validateForm = () => {
    const newErrors = {};

    if (!form.questionType) {
      newErrors.questionType = "Question type is required.";
    }

    if (!form.subject) {
      newErrors.subject = "Please select a subject.";
    }

    if (!form.chapter.trim()) {
      newErrors.chapter = "Chapter is required.";
    }

    if (!form.questionText.trim()) {
      newErrors.questionText = "Question text is required.";
    }

    ["A", "B", "C", "D"].forEach((label) => {
      if (!form.options[label].trim()) {
        newErrors[`option${label}`] = `Option ${label} is required.`;
      }
    });

    if (!form.correctAnswer) {
      newErrors.correctAnswer = "Please select the correct answer.";
    }

    if (form.questionType === "PYQ") {
      if (!form.examYear) {
        newErrors.examYear = "Exam year is required for PYQ.";
      } else {
        const year = Number(form.examYear);
        const currentYear = new Date().getFullYear();

        if (!Number.isInteger(year) || year < 2010 || year > currentYear) {
          newErrors.examYear = `Enter a valid year between 2010 and ${currentYear}.`;
        }
      }

      if (form.questionNumber !== "" && Number(form.questionNumber) < 1) {
        newErrors.questionNumber = "Question number must be positive.";
      }
    }

    if (Number(form.marks) < 0) {
      newErrors.marks = "Marks cannot be negative.";
    }

    if (Number(form.negativeMarks) < 0) {
      newErrors.negativeMarks = "Negative marks cannot be less than 0.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.values(newErrors)[0];
      toast.error(firstError);
      return false;
    }

    return true;
  };

  // =========================================================
  // PAYLOAD
  // =========================================================

  const payload = useMemo(() => {
    return {
      questionType: form.questionType,

      exam: form.questionType === "PYQ" ? form.exam || "NEET" : "NEETVault",

      examYear:
        form.questionType === "PYQ" && form.examYear
          ? Number(form.examYear)
          : null,

      paperCode: form.questionType === "PYQ" ? form.paperCode.trim() : "",

      questionNumber:
        form.questionType === "PYQ" && form.questionNumber !== ""
          ? Number(form.questionNumber)
          : null,

      subject: form.subject,

      chapter: form.chapter.trim(),

      topic: form.topic.trim(),

      questionText: form.questionText.trim(),

      options: [
        {
          label: "A",
          text: form.options.A.trim(),
        },
        {
          label: "B",
          text: form.options.B.trim(),
        },
        {
          label: "C",
          text: form.options.C.trim(),
        },
        {
          label: "D",
          text: form.options.D.trim(),
        },
      ],

      correctAnswer: form.correctAnswer,

      explanation: form.explanation.trim(),

      difficulty: form.difficulty,

      marks: form.marks === "" ? 4 : Number(form.marks),

      negativeMarks: form.negativeMarks === "" ? 1 : Number(form.negativeMarks),

      isFreePractice:
        form.questionType === "PRACTICE" ? Boolean(form.isFreePractice) : false,
    };
  }, [form]);

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/questions", payload);

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to create question.");
      }

      toast.success(response.data?.message || "Question created successfully!");

      resetForm();

      // Go back to Question Bank
      setTimeout(() => {
        navigate("/admin/questions");
      }, 500);
    } catch (error) {
      console.error("CREATE QUESTION ERROR:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to create question.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // INPUT CLASS
  // =========================================================

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition
    placeholder:text-slate-400
    focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10
    ${
      errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
        : "border-slate-200"
    }`;

  // =========================================================
  // OPTION COLORS / CLASSES
  // =========================================================

  const optionClass = (label) => {
    const selected = form.correctAnswer === label;

    return `
      rounded-2xl border p-4 transition
      ${
        selected
          ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10"
          : errors[`option${label}`]
            ? "border-red-400 bg-red-50/30"
            : "border-slate-200 bg-white"
      }
    `;
  };

  return (
    <div className="min-h-full bg-slate-50 px-4 py-6 md:px-6 lg:px-8">
      {/* =====================================================
          TOP HEADER
      ====================================================== */}

      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/admin/questions")}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
              title="Back to Question Bank"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Question Management
                </span>

                <Sparkles size={16} className="text-emerald-500" />
              </div>

              <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                Add Question
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Create a NEET PYQ or practice question for your question bank.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
            >
              {showPreview ? "Hide Preview" : "Preview Question"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw size={17} />
              Reset
            </button>
          </div>
        </div>

        {/* =====================================================
            QUESTION TYPE
        ====================================================== */}

        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <FileQuestion size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">Question Type</h2>

                <p className="text-xs text-slate-500">
                  Select whether this is a PYQ or practice question.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-6 md:grid-cols-2">
            {/* PRACTICE */}

            <button
              type="button"
              onClick={() => updateField("questionType", "PRACTICE")}
              className={`group rounded-2xl border-2 p-5 text-left transition ${
                form.questionType === "PRACTICE"
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-slate-200 bg-white hover:border-emerald-200"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      form.questionType === "PRACTICE"
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <BookOpen size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Practice Question
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      NEETVault-created practice content
                    </p>
                  </div>
                </div>

                {form.questionType === "PRACTICE" && (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check size={16} />
                  </div>
                )}
              </div>
            </button>

            {/* PYQ */}

            <button
              type="button"
              onClick={() => updateField("questionType", "PYQ")}
              className={`group rounded-2xl border-2 p-5 text-left transition ${
                form.questionType === "PYQ"
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 bg-white hover:border-blue-200"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      form.questionType === "PYQ"
                        ? "bg-blue-500 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <GraduationCap size={22} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Previous Year Question
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Official NEET previous year question
                    </p>
                  </div>
                </div>

                {form.questionType === "PYQ" && (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-white">
                    <Check size={16} />
                  </div>
                )}
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
            {/* =================================================
                MAIN FORM
            ================================================== */}

            <div className="space-y-6">
              {/* =================================================
                  EXAM INFORMATION
              ================================================== */}

              {form.questionType === "PYQ" && (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <GraduationCap size={20} />
                      </div>

                      <div>
                        <h2 className="font-bold text-slate-900">
                          PYQ Information
                        </h2>

                        <p className="text-xs text-slate-500">
                          Add details about the original NEET paper.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-5 p-6 md:grid-cols-2">
                    {/* Exam */}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Examination
                      </label>

                      <input
                        value={form.exam}
                        onChange={(e) => updateField("exam", e.target.value)}
                        className={inputClass("exam")}
                        placeholder="NEET"
                      />
                    </div>

                    {/* Year */}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Exam Year <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="number"
                        min="2010"
                        max={new Date().getFullYear()}
                        value={form.examYear}
                        onChange={(e) =>
                          updateField("examYear", e.target.value)
                        }
                        className={inputClass("examYear")}
                        placeholder="2024"
                      />

                      {errors.examYear && (
                        <p className="mt-1.5 text-xs text-red-500">
                          {errors.examYear}
                        </p>
                      )}
                    </div>

                    {/* Paper Code */}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Paper Code
                      </label>

                      <input
                        value={form.paperCode}
                        onChange={(e) =>
                          updateField("paperCode", e.target.value)
                        }
                        className={inputClass("paperCode")}
                        placeholder="NEET-2024"
                      />
                    </div>

                    {/* Question Number */}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Question Number
                      </label>

                      <div className="relative">
                        <Hash
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="number"
                          min="1"
                          value={form.questionNumber}
                          onChange={(e) =>
                            updateField("questionNumber", e.target.value)
                          }
                          className={`${inputClass("questionNumber")} pl-11`}
                          placeholder="15"
                        />
                      </div>

                      {errors.questionNumber && (
                        <p className="mt-1.5 text-xs text-red-500">
                          {errors.questionNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* =================================================
                  BASIC INFORMATION
              ================================================== */}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                      <Target size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Question Classification
                      </h2>

                      <p className="text-xs text-slate-500">
                        Organize the question by subject and topic.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 p-6 md:grid-cols-2">
                  {/* Subject */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Subject <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <select
                        value={form.subject}
                        onChange={(e) => updateField("subject", e.target.value)}
                        className={`${inputClass(
                          "subject",
                        )} appearance-none pr-11`}
                      >
                        <option value="">Select Subject</option>

                        {SUBJECTS.map((subject) => (
                          <option key={subject} value={subject}>
                            {subject}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>

                    {errors.subject && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  {/* Chapter */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Chapter <span className="text-red-500">*</span>
                    </label>

                    <input
                      value={form.chapter}
                      onChange={(e) => updateField("chapter", e.target.value)}
                      className={inputClass("chapter")}
                      placeholder="e.g. Human Reproduction"
                    />

                    {errors.chapter && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.chapter}
                      </p>
                    )}
                  </div>

                  {/* Topic */}

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Topic
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        Optional
                      </span>
                    </label>

                    <input
                      value={form.topic}
                      onChange={(e) => updateField("topic", e.target.value)}
                      className={inputClass("topic")}
                      placeholder="e.g. Menstrual Cycle"
                    />
                  </div>
                </div>
              </section>

              {/* =================================================
                  QUESTION CONTENT
              ================================================== */}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                      <FileQuestion size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Question Content
                      </h2>

                      <p className="text-xs text-slate-500">
                        Enter the question and its four answer choices.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 p-6">
                  {/* Question */}

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm font-semibold text-slate-700">
                        Question <span className="text-red-500">*</span>
                      </label>

                      <span className="text-xs text-slate-400">
                        {form.questionText.length} characters
                      </span>
                    </div>

                    <textarea
                      rows={6}
                      value={form.questionText}
                      onChange={(e) =>
                        updateField("questionText", e.target.value)
                      }
                      className={`${inputClass("questionText")} resize-y`}
                      placeholder="Type the complete NEET question here..."
                    />

                    {errors.questionText && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.questionText}
                      </p>
                    )}
                  </div>

                  {/* Options */}

                  <div>
                    <div className="mb-4 flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          Answer Options
                        </h3>

                        <p className="text-xs text-slate-500">
                          Select the radio button beside the correct answer.
                        </p>
                      </div>

                      {errors.correctAnswer && (
                        <span className="text-xs font-medium text-red-500">
                          {errors.correctAnswer}
                        </span>
                      )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      {["A", "B", "C", "D"].map((label) => (
                        <div key={label} className={optionClass(label)}>
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateField("correctAnswer", label)
                              }
                              className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                form.correctAnswer === label
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : "border-slate-300 bg-white text-transparent hover:border-emerald-400"
                              }`}
                              title={`Mark option ${label} as correct`}
                            >
                              <Check size={15} />
                            </button>

                            <div className="flex-1">
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-sm font-black text-slate-800">
                                  Option {label}
                                </span>

                                {form.correctAnswer === label && (
                                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                    Correct Answer
                                  </span>
                                )}
                              </div>

                              <textarea
                                rows={3}
                                value={form.options[label]}
                                onChange={(e) =>
                                  updateOption(label, e.target.value)
                                }
                                className={`w-full resize-none rounded-xl border bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 ${
                                  errors[`option${label}`]
                                    ? "border-red-400"
                                    : "border-slate-200"
                                }`}
                                placeholder={`Enter option ${label}...`}
                              />

                              {errors[`option${label}`] && (
                                <p className="mt-1 text-xs text-red-500">
                                  {errors[`option${label}`]}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* =================================================
                  EXPLANATION
              ================================================== */}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-100 text-yellow-600">
                      <Lightbulb size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">Explanation</h2>

                      <p className="text-xs text-slate-500">
                        Add an explanation to help students understand the
                        answer.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <textarea
                    rows={5}
                    value={form.explanation}
                    onChange={(e) => updateField("explanation", e.target.value)}
                    className={`${inputClass("explanation")} resize-y`}
                    placeholder="Explain why the selected answer is correct..."
                  />
                </div>
              </section>

              {/* =================================================
                  MARKING & DIFFICULTY
              ================================================== */}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                      <Target size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Difficulty & Marking
                      </h2>

                      <p className="text-xs text-slate-500">
                        Configure difficulty and NEET marking scheme.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 p-6 md:grid-cols-3">
                  {/* Difficulty */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Difficulty
                    </label>

                    <div className="relative">
                      <select
                        value={form.difficulty}
                        onChange={(e) =>
                          updateField("difficulty", e.target.value)
                        }
                        className={`${inputClass(
                          "difficulty",
                        )} appearance-none pr-11`}
                      >
                        {DIFFICULTIES.map((difficulty) => (
                          <option key={difficulty} value={difficulty}>
                            {difficulty}
                          </option>
                        ))}
                      </select>

                      <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>

                  {/* Marks */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Marks
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={form.marks}
                      onChange={(e) => updateField("marks", e.target.value)}
                      className={inputClass("marks")}
                    />

                    {errors.marks && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.marks}
                      </p>
                    )}
                  </div>

                  {/* Negative */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Negative Marks
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={form.negativeMarks}
                      onChange={(e) =>
                        updateField("negativeMarks", e.target.value)
                      }
                      className={inputClass("negativeMarks")}
                    />

                    {errors.negativeMarks && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.negativeMarks}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* =================================================
                  PRACTICE ACCESS
              ================================================== */}

              {form.questionType === "PRACTICE" && (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between gap-5 p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                        <BookOpen size={20} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          Free Practice Question
                        </h3>

                        <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
                          Allow students to access this practice question
                          without consuming their paid practice access.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateField("isFreePractice", !form.isFreePractice)
                      }
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                        form.isFreePractice ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                          form.isFreePractice ? "left-6" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                </section>
              )}

              {/* =================================================
                  ACTION BAR
              ================================================== */}

              <div className="sticky bottom-4 z-20 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {form.questionType === "PYQ" ? "PYQ" : "Practice"}
                    </span>{" "}
                    question
                    {" • "}
                    {form.subject || "No subject selected"}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => navigate("/admin/questions")}
                      disabled={loading}
                      className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex min-w-[180px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          Save Question
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* =================================================
                RIGHT SIDEBAR
            ================================================== */}

            <aside className="space-y-6">
              {/* STATUS */}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <FileQuestion size={19} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Question Status
                    </h3>

                    <p className="text-xs text-slate-500">Live form status</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <StatusRow
                    label="Question Type"
                    value={
                      form.questionType === "PYQ" ? "Previous Year" : "Practice"
                    }
                  />

                  <StatusRow
                    label="Subject"
                    value={form.subject || "Not selected"}
                  />

                  <StatusRow label="Difficulty" value={form.difficulty} />

                  <StatusRow
                    label="Correct Answer"
                    value={form.correctAnswer || "Not selected"}
                  />
                </div>
              </div>

              {/* CHECKLIST */}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5">
                  <h3 className="font-bold text-slate-900">
                    Completion Checklist
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Required fields before saving.
                  </p>
                </div>

                <div className="space-y-3">
                  <ChecklistItem
                    label="Subject selected"
                    completed={Boolean(form.subject)}
                  />

                  <ChecklistItem
                    label="Chapter added"
                    completed={Boolean(form.chapter.trim())}
                  />

                  <ChecklistItem
                    label="Question written"
                    completed={Boolean(form.questionText.trim())}
                  />

                  <ChecklistItem
                    label="4 options added"
                    completed={["A", "B", "C", "D"].every((key) =>
                      Boolean(form.options[key].trim()),
                    )}
                  />

                  <ChecklistItem
                    label="Correct answer selected"
                    completed={Boolean(form.correctAnswer)}
                  />

                  {form.questionType === "PYQ" && (
                    <ChecklistItem
                      label="PYQ year added"
                      completed={Boolean(form.examYear)}
                    />
                  )}
                </div>
              </div>

              {/* TIPS */}

              <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 text-white shadow-lg">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <Lightbulb size={19} />
                </div>

                <h3 className="font-bold">Question Creation Tips</h3>

                <ul className="mt-4 space-y-3 text-xs leading-5 text-slate-300">
                  <li>• Keep the question clear and exam-oriented.</li>

                  <li>• Always provide exactly four options.</li>

                  <li>• Select the correct answer carefully.</li>

                  <li>• Add an explanation whenever possible.</li>

                  <li>
                    • For PYQs, verify the original year and question number.
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </form>

        {/* =====================================================
            PREVIEW
        ====================================================== */}

        {showPreview && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-lg">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  Live Preview
                </span>

                <h2 className="mt-1 text-xl font-black text-slate-900">
                  Student Question Preview
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="text-sm font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  {form.questionType}
                </span>

                {form.subject && (
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                    {form.subject}
                  </span>
                )}

                {form.chapter && (
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                    {form.chapter}
                  </span>
                )}

                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                  {form.difficulty}
                </span>
              </div>

              <h3 className="text-lg font-bold leading-8 text-slate-900">
                {form.questionText || "Your question will appear here..."}
              </h3>

              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {["A", "B", "C", "D"].map((label) => (
                  <div
                    key={label}
                    className={`rounded-xl border p-4 ${
                      form.correctAnswer === label
                        ? "border-emerald-400 bg-emerald-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="mr-3 font-black text-slate-500">
                      {label}.
                    </span>

                    <span className="text-sm text-slate-800">
                      {form.options[label] || `Option ${label}`}
                    </span>
                  </div>
                ))}
              </div>

              {form.explanation && (
                <div className="mt-6 rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-yellow-800">
                    <Lightbulb size={17} />
                    Explanation
                  </div>

                  <p className="mt-2 text-sm leading-6 text-yellow-900">
                    {form.explanation}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// =========================================================
// STATUS ROW
// =========================================================

const StatusRow = ({ label, value }) => {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
      <span className="text-xs text-slate-500">{label}</span>

      <span className="max-w-[150px] truncate text-right text-xs font-bold text-slate-800">
        {value}
      </span>
    </div>
  );
};

// =========================================================
// CHECKLIST ITEM
// =========================================================

const ChecklistItem = ({ label, completed }) => {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-6 w-6 items-center justify-center rounded-full ${
          completed
            ? "bg-emerald-500 text-white"
            : "bg-slate-100 text-slate-400"
        }`}
      >
        {completed ? (
          <Check size={14} />
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
        )}
      </div>

      <span
        className={`text-xs font-medium ${
          completed ? "text-slate-800" : "text-slate-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
};

export default AddQuestion;
