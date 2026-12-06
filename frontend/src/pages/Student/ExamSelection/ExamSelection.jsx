import React, { useState, useEffect } from "react";
import { getExams, enrollInExam, getEnrolledExams, setActiveExam } from "../../../services/examService";
import { useNavigate } from "react-router-dom";
import { RefreshCw, CheckCircle2, BookOpen } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";

const ExamSelection = () => {
  const [exams, setExams] = useState([]);
  const [enrolledExams, setEnrolledExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [examsRes, enrolledRes] = await Promise.all([getExams(), getEnrolledExams()]);
        setExams(examsRes.data.data);
        setEnrolledExams(enrolledRes.data.data.map(e => e.exam._id));
      } catch (err) {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const { updateActiveExam } = useAuth();

  const handleAction = async (exam) => {
    const isEnrolled = enrolledExams.includes(exam._id);
    try {
      if (!isEnrolled) {
        await enrollInExam(exam._id);
        setEnrolledExams([...enrolledExams, exam._id]);
        alert(`Successfully enrolled in ${exam.name}`);
      }
      await setActiveExam(exam._id);
      updateActiveExam(exam);
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Action failed");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading exams...</div>;
  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <h1 className="text-3xl font-black text-slate-900 mb-8">Select Your Examination</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {exams.map((exam) => {
          const isEnrolled = enrolledExams.includes(exam._id);
          return (
            <div key={exam._id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-slate-900">{exam.name}</h2>
                <p className="text-sm text-slate-500 mt-1">{exam.category}</p>
                <p className="text-xs font-mono bg-slate-100 inline-block px-2 py-1 rounded mt-3">{exam.code}</p>
              </div>
              <button
                onClick={() => handleAction(exam, isEnrolled)}
                className={`mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition ${
                  isEnrolled
                    ? "bg-emerald-500 text-white hover:bg-emerald-600"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {isEnrolled ? <><CheckCircle2 size={18} /> Switch</> : <><BookOpen size={18} /> Enroll</>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExamSelection;
