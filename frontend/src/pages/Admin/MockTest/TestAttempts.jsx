import React, { useState, useEffect } from "react";
import api from "../../../services/api";

const TestAttempts = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await api.get("/mock-tests/attempts");
        setAttempts(response.data.data);
      } catch (err) {
        setError("Failed to load test attempts.");
      } finally {
        setLoading(false);
      }
    };
    fetchAttempts();
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  const submittedResults = attempts.filter((a) => a.isSubmitted);
  const inProgressAttempts = attempts.filter((a) => !a.isSubmitted);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Student Test Results & Attempts</h1>

      {/* Submitted Results Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 text-green-700">Submitted Results</h2>
        {submittedResults.length === 0 ? (
          <div className="text-gray-500 bg-white p-4 rounded border">No submitted test results found.</div>
        ) : (
          <div className="overflow-x-auto bg-white rounded shadow border">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mock Test</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correct</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Incorrect</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unattempted</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submission Date</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {submittedResults.map((attempt) => {
                  const studentName = attempt.student?.fullName || (attempt.student ? "Unnamed Student" : null);
                  const studentEmail = attempt.student?.email || null;
                  const mockTestTitle = attempt.mockTest?.title || null;
                  const submissionDate = attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : (attempt.createdAt ? new Date(attempt.createdAt).toLocaleString() : "N/A");

                  return (
                    <tr key={attempt._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 whitespace-nowrap">
                        {studentName || studentEmail ? (
                          <div>
                            <div className="font-medium text-gray-900">{studentName || "N/A"}</div>
                            <div className="text-sm text-gray-500">{studentEmail || "No email available"}</div>
                          </div>
                        ) : (
                          <span className="px-2 py-1 bg-red-50 text-red-600 rounded text-xs font-medium">Student profile deleted / Not found</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {mockTestTitle ? (
                          <div className="text-gray-900 font-medium">{mockTestTitle}</div>
                        ) : (
                          <span className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded text-xs font-medium">Mock test removed / Inactive</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-bold text-gray-900">{attempt.score ?? 0}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-green-600 font-semibold">{attempt.correctAnswers ?? 0}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-red-600 font-semibold">{attempt.incorrectAnswers ?? 0}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-gray-500">{attempt.unattemptedQuestions ?? 0}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{submissionDate}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                          Submitted
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm">
                        <a href={`/mock-tests/${attempt.mockTest?._id || attempt.test?._id || ''}/result?attemptId=${attempt._id}`} className="text-indigo-600 hover:text-indigo-900 cursor-pointer font-medium" title={attempt._id}>
                          View Details
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* In Progress Attempts Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4 text-amber-700">In Progress Attempts</h2>
        {inProgressAttempts.length === 0 ? (
          <div className="text-gray-500 bg-white p-4 rounded border">No in-progress attempts found.</div>
        ) : (
          <div className="overflow-x-auto bg-white rounded shadow border">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mock Test</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started Date</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {inProgressAttempts.map((attempt) => {
                  const studentName = attempt.student?.fullName || (attempt.student ? "Unnamed Student" : null);
                  const studentEmail = attempt.student?.email || null;
                  const mockTestTitle = attempt.mockTest?.title || null;
                  const startedDate = attempt.createdAt ? new Date(attempt.createdAt).toLocaleString() : "N/A";

                  return (
                    <tr key={attempt._id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 whitespace-nowrap">
                        {studentName || studentEmail ? (
                          <div>
                            <div className="font-medium text-gray-900">{studentName || "N/A"}</div>
                            <div className="text-sm text-gray-500">{studentEmail || "No email available"}</div>
                          </div>
                        ) : (
                          <span className="px-2 py-1 bg-red-50 text-red-600 rounded text-xs font-medium">Student profile deleted / Not found</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {mockTestTitle ? (
                          <div className="text-gray-900 font-medium">{mockTestTitle}</div>
                        ) : (
                          <span className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded text-xs font-medium">Mock test removed / Inactive</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{startedDate}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                          In Progress
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm">
                        <a href={`/mock-tests/${attempt.mockTest?._id || attempt.test?._id || ''}/take`} className="text-amber-600 hover:text-amber-900 cursor-pointer font-medium" title={attempt._id}>
                          Resume
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestAttempts;
