import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import { startMockTest } from "../../../services/mockTestService";
import { useNavigate } from "react-router-dom";

const MockTests = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingTestId, setStartingTestId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTests = async () => {
      try {
        // Use the configured api instance which includes base URL and auth headers
        const response = await api.get("/mock-tests");
        console.log("API Response:", response.data);
        // The controller returns ApiResponse(200, "Mock tests retrieved", mockTests)
        // So the data is in response.data.data
        setTests(Array.isArray(response.data.data) ? response.data.data : (Array.isArray(response.data) ? response.data : []));
      } catch (error) {
        console.error("Error fetching mock tests:", error);
        setErrorMessage("Failed to load mock tests. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, []);

  const handleStartTest = async (mockTestId, retake = false) => {
    if (startingTestId) return; // Prevent multiple clicks
    setStartingTestId(mockTestId);
    setErrorMessage("");
    try {
      const response = await startMockTest(mockTestId, retake);
      const attemptData = response.data?.data;
      const attemptId = attemptData?._id;

      if (attemptId) {
        navigate(`/mock-tests/${mockTestId}/take?attemptId=${attemptId}${retake ? '&retake=true' : ''}`);
      } else {
        navigate(`/mock-tests/${mockTestId}/take${retake ? '?retake=true' : ''}`);
      }
    } catch (error) {
      console.error("Error starting test:", error);
      const msg = error.response?.data?.message || error.message || "Failed to start test. Please try again.";
      setErrorMessage(msg);
      alert(msg);
    } finally {
      setStartingTestId(null);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Available Mock Tests</h1>
      <div className="grid gap-4">
        {tests.length > 0 ? (
          tests.map((test) => (
            <div key={test._id} className="p-4 border rounded-lg shadow-sm bg-white">
              <h2 className="text-xl font-semibold">{test.title}</h2>
              <p className="text-gray-600">{test.description}</p>
              <p>Duration: {test.durationMinutes} minutes</p>
              <p>Questions: {test.questions.length}</p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleStartTest(test._id, false)}
                  className="px-4 py-2 bg-emerald-500 text-white rounded"
                >
                  Start / Continue Test
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("Are you sure you want to start a new retake? Previous submitted results will be preserved.")) {
                      handleStartTest(test._id, true);
                    }
                  }}
                  className="px-4 py-2 bg-indigo-500 text-white rounded text-sm"
                >
                  Retake Test
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No active mock tests available.</p>
        )}
      </div>
    </div>
  );
};

export default MockTests;
