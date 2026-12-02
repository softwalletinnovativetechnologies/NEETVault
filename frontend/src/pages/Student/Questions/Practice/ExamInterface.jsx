import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { startMockTest, submitMockTest } from "../../../../services/mockTestService";

const ExamInterface = () => {
  const { mockTestId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const isRetake = searchParams.get("retake") === "true";

    startMockTest(mockTestId, isRetake).then((res) => {
      const responseData = res.data.data;
      const mockTest = responseData.mockTest || responseData;
      
      const formattedTest = {
        ...responseData,
        ...mockTest,
        questions: mockTest.questions
      };
      setTest(formattedTest);
      
      const duration = parseInt(mockTest.durationMinutes, 10);
      setTimeLeft(!isNaN(duration) && duration > 0 ? duration * 60 : 0);
    });
  }, [mockTestId]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const handleOptionSelect = (option) => {
    setAnswers({ ...answers, [test.questions[currentQuestionIndex]._id]: option });
  };

  const handleSubmit = async () => {
    const formattedAnswers = Object.keys(answers).map((qId) => ({
      question: qId,
      selectedOption: answers[qId],
    }));
    const response = await submitMockTest(mockTestId, { answers: formattedAnswers, timeTakenSeconds: (test.durationMinutes * 60) - timeLeft });
    const attemptId = response.data.data._id;
    navigate(`/mock-tests/${mockTestId}/result?attemptId=${attemptId}`);
  };

  if (!test) return <div>Loading...</div>;
  if (!test.questions || test.questions.length === 0) return <div>No questions available for this test.</div>;

  const currentQuestion = test.questions[currentQuestionIndex];

  return (
    <div className="p-6">
      <div className="mb-4">
        <button
          onClick={() => navigate("/mock-tests")}
          className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-600"
        >
          ← Back to Mock Tests
        </button>
      </div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">{test.title}</h1>
        <div className="text-xl font-mono">
          {String(Math.floor(timeLeft / 3600)).padStart(2, '0')}:
          {String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0')}:
          {String(timeLeft % 60).padStart(2, '0')}
        </div>
      </div>
      <div className="bg-white p-6 rounded shadow">
        <p className="mb-4">{currentQuestion.questionText}</p>
        {currentQuestion.options && currentQuestion.options.length > 0 ? (
          currentQuestion.options.map((opt) => (
            <button
              key={opt.label}
              onClick={() => handleOptionSelect(opt.label)}
              className={`block w-full p-2 mb-2 border ${answers[currentQuestion._id] === opt.label ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
            >
              {opt.label}. {opt.text}
            </button>
          ))
        ) : (
          <p>No options available for this question.</p>
        )}
      </div>
      <div className="mt-4 flex justify-between">
        <button disabled={currentQuestionIndex === 0} onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}>Previous</button>
        {currentQuestionIndex < test.questions.length - 1 ? (
          <button onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}>Next</button>
        ) : (
          <button onClick={handleSubmit} className="bg-green-500 text-white px-4 py-2 rounded">Submit Test</button>
        )}
      </div>
    </div>
  );
};

export default ExamInterface;
