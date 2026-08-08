import { useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  FileUp,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import questionService from "../../../services/questionService";

const ImportQuestions = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const [preview, setPreview] = useState([]);
  const [errors, setErrors] = useState([]);

  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  const [imported, setImported] = useState(false);

  // ==========================================
  // FILE VALIDATION
  // ==========================================

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false;

    const allowedExtensions = [".xlsx", ".xls", ".csv"];

    const extension = "." + selectedFile.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      toast.error("Only XLSX, XLS and CSV files are allowed.");

      return false;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10 MB.");

      return false;
    }

    return true;
  };

  // ==========================================
  // SELECT FILE
  // ==========================================

  const handleFile = (selectedFile) => {
    if (!validateFile(selectedFile)) return;

    setFile(selectedFile);
    setPreview([]);
    setErrors([]);
    setImported(false);
  };

  // ==========================================
  // INPUT CHANGE
  // ==========================================

  const handleInputChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  // ==========================================
  // DRAG EVENTS
  // ==========================================

  const handleDrop = (event) => {
    event.preventDefault();

    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  // ==========================================
  // PREVIEW
  // ==========================================

  const handlePreview = async () => {
    if (!file) {
      toast.error("Please select a file first.");
      return;
    }

    try {
      setLoading(true);

      const response = await questionService.previewImport(file);

      const data = response?.data || {};

      setPreview(data.preview || []);
      setErrors(data.errors || []);

      toast.success("File validated successfully.");
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Unable to validate file.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // IMPORT
  // ==========================================

  const handleImport = async () => {
    if (!preview.length) {
      toast.error("There are no valid questions to import.");

      return;
    }

    try {
      setImporting(true);

      await questionService.importQuestions(preview);

      setImported(true);

      toast.success(`${preview.length} questions imported successfully.`);

      setTimeout(() => {
        navigate("/admin/questions");
      }, 1000);
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Question import failed.");
    } finally {
      setImporting(false);
    }
  };

  // ==========================================
  // REMOVE FILE
  // ==========================================

  const removeFile = () => {
    setFile(null);
    setPreview([]);
    setErrors([]);
    setImported(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-7">
      {/* ======================================
          HEADER
      ======================================= */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-7 shadow-2xl">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative">
          <button
            onClick={() => navigate("/admin/questions")}
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Question Bank
          </button>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-300">
                <FileSpreadsheet size={14} />
                Question Import
              </div>

              <h1 className="text-3xl font-black text-white sm:text-4xl">
                Import Questions
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                Upload NEET PYQs or NEETVault practice questions using Excel or
                CSV.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          UPLOAD AREA
      ======================================= */}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {!file ? (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-3xl border-2 border-dashed p-10 text-center transition ${
              dragging
                ? "border-emerald-500 bg-emerald-50"
                : "border-slate-200 bg-slate-50 hover:border-emerald-300 hover:bg-emerald-50/40"
            }`}
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
              <UploadCloud size={34} />
            </div>

            <h2 className="mt-6 text-xl font-black text-slate-900">
              Drop your question file here
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              or click anywhere to browse from your computer
            </p>

            <div className="mt-5 flex justify-center gap-2">
              <span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow-sm">
                XLSX
              </span>

              <span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow-sm">
                XLS
              </span>

              <span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow-sm">
                CSV
              </span>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-400">
              Maximum file size: 10 MB
            </p>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                <FileSpreadsheet size={23} />
              </div>

              <div>
                <p className="text-sm font-black text-slate-800">{file.name}</p>

                <p className="mt-1 text-xs font-medium text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>

            <button
              onClick={removeFile}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-500 shadow-sm transition hover:text-red-500"
            >
              <X size={16} />
              Remove
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleInputChange}
          className="hidden"
        />

        {file && !preview.length && (
          <div className="mt-5 flex justify-end">
            <button
              onClick={handlePreview}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 disabled:opacity-50"
            >
              <FileUp size={17} />

              {loading ? "Validating..." : "Validate & Preview"}
            </button>
          </div>
        )}
      </section>

      {/* ======================================
          SUMMARY
      ======================================= */}

      {(preview.length > 0 || errors.length > 0) && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Valid Questions"
            value={preview.length}
            icon={CheckCircle2}
          />

          <SummaryCard
            label="Invalid Rows"
            value={errors.length}
            icon={XCircle}
          />

          <SummaryCard
            label="Ready to Import"
            value={preview.length > 0 ? "YES" : "NO"}
            icon={FileSpreadsheet}
          />
        </section>
      )}

      {/* ======================================
          ERRORS
      ======================================= */}

      {errors.length > 0 && (
        <section className="rounded-3xl border border-red-100 bg-white shadow-sm">
          <div className="border-b border-red-100 bg-red-50 px-6 py-5">
            <h2 className="font-black text-red-800">Validation Errors</h2>

            <p className="mt-1 text-xs font-medium text-red-500">
              Fix these rows in your Excel file before importing them.
            </p>
          </div>

          <div className="max-h-72 overflow-y-auto p-5">
            <div className="space-y-3">
              {errors.map((error, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-red-100 bg-red-50/50 p-4"
                >
                  <p className="text-sm font-black text-red-700">
                    Row {error.row}
                  </p>

                  <ul className="mt-2 space-y-1">
                    {error.errors?.map((message, messageIndex) => (
                      <li
                        key={messageIndex}
                        className="text-xs font-medium text-red-500"
                      >
                        • {message}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======================================
          PREVIEW TABLE
      ======================================= */}

      {preview.length > 0 && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Question Preview
              </h2>

              <p className="mt-1 text-xs font-medium text-slate-400">
                Review the questions before importing.
              </p>
            </div>

            <button
              onClick={handleImport}
              disabled={importing || imported}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 disabled:opacity-50"
            >
              <CheckCircle2 size={17} />

              {importing
                ? "Importing..."
                : imported
                  ? "Imported"
                  : `Import ${preview.length} Questions`}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    #
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Type
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Subject
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Chapter
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Year
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-400">
                    Question
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {preview.map((question, index) => (
                  <tr
                    key={`${question.row}-${index}`}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-5 text-sm font-bold text-slate-500">
                      {question.questionNumber || question.row}
                    </td>

                    <td className="px-5 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-black ${
                          question.questionType === "PYQ"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-purple-50 text-purple-700"
                        }`}
                      >
                        {question.questionType}
                      </span>
                    </td>

                    <td className="px-5 py-5 text-sm font-bold text-slate-700">
                      {question.subject}
                    </td>

                    <td className="px-5 py-5 text-sm text-slate-500">
                      {question.chapter}
                    </td>

                    <td className="px-5 py-5 text-sm font-bold text-slate-700">
                      {question.year || "—"}
                    </td>

                    <td className="max-w-xl px-5 py-5">
                      <p className="line-clamp-2 text-sm font-medium leading-6 text-slate-700">
                        {question.question}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

// ==========================================
// SUMMARY CARD
// ==========================================

const SummaryCard = ({ label, value, icon: Icon }) => {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <Icon size={21} />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <h3 className="mt-1 text-2xl font-black text-slate-900">{value}</h3>
        </div>
      </div>
    </div>
  );
};

export default ImportQuestions;
