import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import { useNavigate, useParams } from "react-router-dom";

const EditMockTest = () => {
  const { mockTestId } = useParams();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    durationMinutes: "",
    questions: [],
    isActive: true,
  });
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [testRes, qRes] = await Promise.all([
          api.get(`/mock-tests`),
          api.get("/questions")
        ]);
        const test = testRes.data.data.find(t => t._id === mockTestId);
        if (test) {
          setFormData({
            title: test.title,
            description: test.description,
            durationMinutes: test.durationMinutes,
            questions: test.questions.map(q => q._id || q),
            isActive: test.isActive,
          });
        }
        setAllQuestions(qRes.data.data);
      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    };
    fetchData();
  }, [mockTestId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/mock-tests/${mockTestId}`, formData);
      setMessage("Mock test updated successfully!");
      setTimeout(() => navigate("/admin/mock-tests"), 2000);
    } catch (err) {
      setMessage("Failed to update mock test.");
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (questionId) => {
    setFormData((prev) => {
      const questions = prev.questions.includes(questionId)
        ? prev.questions.filter((id) => id !== questionId)
        : [...prev.questions, questionId];
      return { ...prev, questions };
    });
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Mock Test</h1>
      {message && <p className="mb-4">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/admin/mock-tests")}
          className="bg-gray-500 text-white px-4 py-2 rounded mr-2"
        >
          Back
        </button>
        <input
          type="text"
          placeholder="Title"
          className="block w-full p-2 border"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Description"
          className="block w-full p-2 border"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
        <input
          type="number"
          placeholder="Duration (minutes)"
          className="block w-full p-2 border"
          value={formData.durationMinutes}
          onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
          required
        />
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="mr-2"
          />
          Active
        </label>
        
        <h2 className="text-xl font-bold mt-4">Select Questions</h2>
        <div className="max-h-60 overflow-y-auto border p-2">
          {allQuestions.map((q) => (
            <div key={q._id} className="flex items-center mb-2">
              <input
                type="checkbox"
                checked={formData.questions.includes(q._id)}
                onChange={() => toggleQuestion(q._id)}
                className="mr-2"
              />
              <span>{q.questionText}</span>
            </div>
          ))}
        </div>

        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? "Updating..." : "Update"}
        </button>
      </form>
    </div>
  );
};

export default EditMockTest;
