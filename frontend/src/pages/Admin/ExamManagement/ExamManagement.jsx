import React, { useState, useEffect } from "react";
import { getExams } from "../../../services/examService";
import toast from "react-hot-toast";

const ExamManagement = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await getExams();
      setExams(response.data.data);
    } catch (error) {
      toast.error("Failed to fetch exams");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Exam Management</h1>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Code</th>
              <th className="p-4">Category</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam._id} className="border-t">
                <td className="p-4">{exam.name}</td>
                <td className="p-4">{exam.code}</td>
                <td className="p-4">{exam.category}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs ${exam.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {exam.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExamManagement;
