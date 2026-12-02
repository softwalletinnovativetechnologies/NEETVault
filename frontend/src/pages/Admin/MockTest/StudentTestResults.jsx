import React, { useState, useEffect } from "react";
import api from "../../../services/api";

const StudentTestResults = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await api.get("/mock-tests/attempts");
        setAttempts(response.data.data || []);
      } catch (err) {
        setError("Failed to load student test results.");
      } finally {
        setLoading(false);
      }
    };
    fetchAttempts();
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Student Test Results</h1>
      {attempts.length === 0 ? (
        <div className="bg-white p-6 border rounded text-gray-500">No test results found.</div>
      ) : (
        <div className="bg-white border rounded overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mock Test</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correct</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Incorrect</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unattempted</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attempts.map((attempt) => (
                <tr key={attempt._id}>
                  <td className="py-3 px-4 text-sm text-gray-900">{attempt.student?.fullName || "N/A"} ({attempt.student?.email || "N/A"})</td>
                  <td className="py-3 px-4 text-sm text-gray-900">{attempt.mockTest?.title || "N/A"}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-gray-900">{attempt.score ?? 0}</td>
                  <td className="py-3 px-4 text-sm text-green-600">{attempt.correctAnswers ?? 0}</td>
                  <td className="py-3 px-4 text-sm text-red-600">{attempt.incorrectAnswers ?? 0}</td>
                  <td className="py-3 px-4 text-sm text-gray-500">{attempt.unattemptedQuestions ?? 0}</td>
                  <td className="py-3 px-4 text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${attempt.isSubmitted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {attempt.isSubmitted ? "Submitted" : "In Progress"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentTestResults;
