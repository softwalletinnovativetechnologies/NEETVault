import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../../../../services/api";

const TestResult = () => {
  const { mockTestId } = useParams();
  const [result, setResult] = useState(null);
  const searchParams = new URLSearchParams(window.location.search);
  const attemptId = searchParams.get("attemptId");

  useEffect(() => {
    const url = attemptId
      ? `/mock-tests/attempts/${attemptId}`
      : `/mock-tests/${mockTestId}/result`;
      
    api.get(url).then((res) => {
      setResult(res.data.data);
    });
  }, [mockTestId, attemptId]);

  if (!result) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Test Result</h1>
      <div className="bg-white p-6 rounded shadow">
        <p>Total Score: {result.score}</p>
        <p>Total Questions: {result.totalQuestions}</p>
        <p>Correct Answers: {result.correctAnswers}</p>
        <p>Incorrect Answers: {result.incorrectAnswers}</p>
        <p>Unattempted: {result.unattemptedQuestions}</p>
        <p>Time Taken: {Math.floor(result.timeTakenSeconds / 60)} minutes {result.timeTakenSeconds % 60} seconds</p>
      </div>
    </div>
  );
};

export default TestResult;
