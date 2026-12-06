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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Main Exam Area */}
        <div className="md:col-span-3 bg-white p-6 rounded shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Q{currentQuestionIndex + 1}.
            </h2>
            <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full font-medium">
              Question {currentQuestionIndex + 1} of {test.questions.length}
            </span>
          </div>
          
          <div className="text-slate-700 text-base mb-6 whitespace-pre-wrap leading-relaxed font-normal">
            {currentQuestion.questionText}
          </div>

          {currentQuestion.options && currentQuestion.options.length >= 4 ? (
            <div className="flex flex-col space-y-3">
              {currentQuestion.options.map((opt) => {
                const isSelected = answers[currentQuestion._id] === opt.label;
                return (
                  <label
                    key={opt.label}
                    onClick={() => handleOptionSelect(opt.label)}
                    className={`flex items-start p-3.5 border rounded-lg cursor-pointer transition ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion._id}`}
                      checked={isSelected}
                      onChange={() => handleOptionSelect(opt.label)}
                      className="mt-1 mr-3 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300"
                    />
                    <span className="font-semibold mr-2 select-none">{opt.label}.</span>
                    <span className="flex-1 whitespace-pre-wrap">{opt.text}</span>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="p-4 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
              <p className="font-semibold">⚠️ Invalid Question Filtered</p>
              <p>This question does not meet strict MCQ standards and has been excluded from scoring.</p>
            </div>
          )}
        </div>

        {/* Question Palette Sidebar */}
        <div className="bg-white p-4 rounded shadow h-fit">
          <h3 className="font-semibold text-slate-800 mb-3 text-sm">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {test.questions.map((q, idx) => {
              const isCurrent = idx === currentQuestionIndex;
              const isAnswered = Boolean(answers[q._id]);
              return (
                <button
                  key={q._id || idx}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`h-10 rounded font-medium text-sm flex items-center justify-center transition border ${
                    isCurrent
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow'
                      : isAnswered
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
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
