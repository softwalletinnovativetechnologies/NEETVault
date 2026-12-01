import { useRef, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  FileUp,
  Image as ImageIcon,
  Link2,
  UploadCloud,
  X,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import questionService from "../../../services/questionService";

const ImportQuestions = () => {
  const navigate = useNavigate();

  const excelInputRef = useRef(null);
  const pdfInputRef = useRef(null);

  const [excelFile, setExcelFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  const [draggingExcel, setDraggingExcel] = useState(false);
  const [draggingPdf, setDraggingPdf] = useState(false);

  const [preview, setPreview] = useState([]);
  const [errors, setErrors] = useState([]);

  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  const [imported, setImported] = useState(false);

  // ==========================================
  // VALIDATE EXCEL
  // ==========================================

  const validateExcel = (file) => {
    if (!file) return false;

    const allowed = [".xlsx", ".xls", ".csv"];

    const extension = "." + file.name.split(".").pop().toLowerCase();

    if (!allowed.includes(extension)) {
      toast.error("Only XLSX, XLS and CSV files are allowed.");
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Excel file must be below 10 MB.");
      return false;
    }

    return true;
  };

  // ==========================================
  // VALIDATE PDF
  // ==========================================

  const validatePdf = (file) => {
    if (!file) return false;

    const extension = "." + file.name.split(".").pop().toLowerCase();

    if (extension !== ".pdf") {
      toast.error("Only PDF files are allowed.");
      return false;
    }

    if (file.size > 25 * 1024 * 1024) {
      toast.error("PDF file must be below 25 MB.");
      return false;
    }

    return true;
  };

  // ==========================================
  // EXCEL SELECT
  // ==========================================

  const handleExcel = (file) => {
    if (!validateExcel(file)) return;

    setExcelFile(file);
    setPreview([]);
    setErrors([]);
    setImported(false);
  };

  // ==========================================
  // PDF SELECT
  // ==========================================

  const handlePdf = (file) => {
    if (!validatePdf(file)) return;

    setPdfFile(file);
    setPreview([]);
    setErrors([]);
    setImported(false);
  };

  // ==========================================
  // EXCEL INPUT
  // ==========================================

  const handleExcelInput = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      handleExcel(file);
    }
  };

  // ==========================================
  // PDF INPUT
  // ==========================================

  const handlePdfInput = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      handlePdf(file);
    }
  };

  // ==========================================
  // DRAG EXCEL
  // ==========================================

  const handleExcelDrop = (event) => {
    event.preventDefault();

    setDraggingExcel(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      handleExcel(file);
    }
  };

  // ==========================================
  // DRAG PDF
  // ==========================================

  const handlePdfDrop = (event) => {
    event.preventDefault();

    setDraggingPdf(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      handlePdf(file);
    }
  };

  // ==========================================
  // PREVIEW
  // ==========================================

  const handlePreview = async () => {
    console.log("PREVIEW_BUTTON_CLICKED");
    console.log("HANDLE_PREVIEW_STARTED");
    console.log("SELECTED_FILE_PRESENT:", excelFile ? { name: excelFile.name, size: excelFile.size } : null);

    if (!excelFile && !pdfFile) {
      toast.error("Please upload an Excel or PDF file.");
      return;
    }

    try {
      setLoading(true);
      console.log("BEFORE_PREVIEW_SERVICE_CALL");
      console.log("PREVIEW_SERVICE_CALL_STARTED");

      const response = await questionService.previewImport(excelFile, pdfFile);
      console.log("PREVIEW_SERVICE_RESPONSE:", response);

      const data = response?.data || {};

      setPreview(data.preview || []);
      setErrors(data.errors || []);

      if ((data.preview || []).length > 0 && (data.errors || []).length === 0) {
        toast.success("Import files validated successfully.");
      } else if ((data.errors || []).length > 0) {
        toast.error("Some rows need attention.");
      } else {
        toast.error("No questions were detected.");
      }
    } catch (error) {
      console.log("PREVIEW_SERVICE_ERROR:", error);
      console.error("IMPORT PREVIEW ERROR:", error);

      toast.error(
        error.response?.data?.message || "Unable to validate import files.",
      );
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

      await questionService.importQuestions(preview, {
        sourceType:
          excelFile && pdfFile ? "EXCEL_PDF" : pdfFile ? "PDF" : "EXCEL",

        sourcePdf: pdfFile?.name || "",
      });

      setImported(true);

      toast.success(`${preview.length} questions imported successfully.`);

      setTimeout(() => {
        navigate("/admin/questions");
      }, 1200);
    } catch (error) {
      console.error("IMPORT ERROR:", error);

      toast.error(error.response?.data?.message || "Question import failed.");
    } finally {
      setImporting(false);
    }
  };

  // ==========================================
  // REMOVE EXCEL
  // ==========================================

  const removeExcel = () => {
    setExcelFile(null);
    setPreview([]);
    setErrors([]);
    setImported(false);

    if (excelInputRef.current) {
      excelInputRef.current.value = "";
    }
  };

  // ==========================================
  // REMOVE PDF
  // ==========================================

  const removePdf = () => {
    setPdfFile(null);
    setPreview([]);
    setErrors([]);
    setImported(false);

    if (pdfInputRef.current) {
      pdfInputRef.current.value = "";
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
                <FileUp size={14} />
                Question Import Center
              </div>

              <h1 className="text-3xl font-black text-white sm:text-4xl">
                Import Questions
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
                Upload Excel questions, PDF question papers, or combine both to
                preserve image-based NEET questions and diagrams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          IMPORT MODE
      ======================================= */}

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* EXCEL */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <FileSpreadsheet size={23} />
              </div>

              <div>
                <h2 className="font-black text-slate-900">Excel / CSV</h2>

                <p className="text-xs text-slate-400">
                  Question text & options
                </p>
              </div>
            </div>

            {excelFile && (
              <CheckCircle2 size={22} className="text-emerald-500" />
            )}
          </div>

          {!excelFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDraggingExcel(true);
              }}
              onDragLeave={() => setDraggingExcel(false)}
              onDrop={handleExcelDrop}
              onClick={() => excelInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                draggingExcel
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-slate-200 bg-slate-50 hover:border-emerald-300"
              }`}
            >
              <UploadCloud size={30} className="mx-auto text-emerald-500" />

              <h3 className="mt-4 text-sm font-black text-slate-800">
                Upload Excel file
              </h3>

              <p className="mt-2 text-xs text-slate-400">
                XLSX, XLS or CSV • Max 10 MB
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <FileSpreadsheet
                  size={24}
                  className="shrink-0 text-emerald-600"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {excelFile.name}
                  </p>

                  <p className="text-xs text-slate-400">
                    {(excelFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>

              <button
                onClick={removeExcel}
                className="rounded-xl p-2 text-slate-400 hover:bg-white hover:text-red-500"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <input
            ref={excelInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleExcelInput}
            className="hidden"
          />
        </div>

        {/* PDF */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <FileText size={23} />
              </div>

              <div>
                <h2 className="font-black text-slate-900">
                  Question Paper PDF
                </h2>

                <p className="text-xs text-slate-400">
                  Diagrams, images & original paper
                </p>
              </div>
            </div>

            {pdfFile && <CheckCircle2 size={22} className="text-emerald-500" />}
          </div>

          {!pdfFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDraggingPdf(true);
              }}
              onDragLeave={() => setDraggingPdf(false)}
              onDrop={handlePdfDrop}
              onClick={() => pdfInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                draggingPdf
                  ? "border-red-400 bg-red-50"
                  : "border-slate-200 bg-slate-50 hover:border-red-300"
              }`}
            >
              <FileText size={30} className="mx-auto text-red-500" />

              <h3 className="mt-4 text-sm font-black text-slate-800">
                Upload question paper PDF
              </h3>

              <p className="mt-2 text-xs text-slate-400">PDF • Max 25 MB</p>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-red-100 bg-red-50 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <FileText size={24} className="shrink-0 text-red-500" />

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {pdfFile.name}
                  </p>

                  <p className="text-xs text-slate-400">
                    {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                onClick={removePdf}
                className="rounded-xl p-2 text-slate-400 hover:bg-white hover:text-red-500"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <input
            ref={pdfInputRef}
            type="file"
            accept=".pdf"
            onChange={handlePdfInput}
            className="hidden"
          />
        </div>
      </section>

      {/* ======================================
          COMBINATION INFO
      ======================================= */}

      {excelFile && pdfFile && (
        <section className="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
              <Link2 size={20} />
            </div>

            <div>
              <h3 className="font-black text-slate-900">
                Excel + PDF mode enabled
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Excel will provide question text, options and answers. The PDF
                will be preserved as the original visual source for image-based
                questions and diagrams.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ======================================
          VALIDATE BUTTON
      ======================================= */}

      {(excelFile || pdfFile) && !preview.length && (
        <div className="flex justify-end">
          <button
            onClick={handlePreview}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-7 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 disabled:opacity-50"
          >
            <FileUp size={18} />

            {loading ? "Processing..." : "Validate & Preview"}
          </button>
        </div>
      )}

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
            value={preview.length > 0 && errors.length === 0 ? "YES" : "NO"}
            icon={FileSpreadsheet}
          />
        </section>
      )}

      {/* ======================================
          ERRORS
      ======================================= */}

      {errors.length > 0 && (
        <section className="overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">
          <div className="border-b border-red-100 bg-red-50 px-6 py-5">
            <h2 className="font-black text-red-800">Validation Errors</h2>

            <p className="mt-1 text-xs font-medium text-red-500">
              Fix the invalid rows before importing.
            </p>
          </div>

          <div className="max-h-80 overflow-y-auto p-5">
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
          PREVIEW
      ======================================= */}

      {preview.length > 0 && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Question Preview
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Review all questions before importing.
              </p>
            </div>

            <button
              onClick={handleImport}
              disabled={importing || imported || errors.length > 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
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
            <table className="w-full min-w-[1250px]">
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
                    Visual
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
                      {question.year || question.examYear || "—"}
                    </td>

                    <td className="px-5 py-5">
                      {question.visualReference ||
                      question.questionImage ||
                      question.sourcePdf ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          <ImageIcon size={13} />
                          Available
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </td>

                    <td className="max-w-xl px-5 py-5">
                      <p className="line-clamp-2 text-sm font-medium leading-6 text-slate-700">
                        {question.question ||
                          question.questionText ||
                          "Visual question"}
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
