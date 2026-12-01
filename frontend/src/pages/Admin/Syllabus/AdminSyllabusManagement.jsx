import React, { useState, useEffect } from "react";
import * as examService from "../../../services/examService";
import { syllabusService } from "../../../services/syllabusService";

export default function AdminSyllabusManagement() {
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");

  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState("");

  const [topics, setTopics] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Modals & Form states
  const [activeModal, setActiveModal] = useState(null); // 'subject', 'chapter', 'topic'
  const [modalMode, setModalMode] = useState("add"); // 'add', 'edit'
  const [currentEditItem, setCurrentEditItem] = useState(null);

  // Form inputs
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDisplayOrder, setFormDisplayOrder] = useState(0);
  const [formIsActive, setFormIsActive] = useState(true);

  // Fetch Exams on mount
  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await examService.getExams();
      // Handle response structures: res.data.data, res.data, or res
      const rawData = res.data?.data || res.data || res || [];
      const examList = Array.isArray(rawData) ? rawData : (rawData.exams || []);
      setExams(Array.isArray(examList) ? examList : []);
      if (Array.isArray(examList) && examList.length > 0 && !selectedExamId) {
        setSelectedExamId(examList[0]._id);
      }
    } catch (err) {
      setError("Failed to load examinations.");
      setExams([]);
    }
  };

  // Fetch Subjects when selectedExamId changes
  useEffect(() => {
    if (selectedExamId) {
      fetchSubjects();
      setSelectedSubjectId("");
      setSelectedChapterId("");
      setChapters([]);
      setTopics([]);
    }
  }, [selectedExamId]);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const res = await syllabusService.getSubjects({ exam: selectedExamId });
      setSubjects(res.data || []);
    } catch (err) {
      setError("Failed to load subjects.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Chapters when selectedSubjectId changes
  useEffect(() => {
    if (selectedSubjectId) {
      fetchChapters();
      setSelectedChapterId("");
      setTopics([]);
    } else {
      setChapters([]);
      setTopics([]);
    }
  }, [selectedSubjectId]);

  const fetchChapters = async () => {
    try {
      setLoading(true);
      const res = await syllabusService.getChapters({ subject: selectedSubjectId });
      setChapters(res.data || []);
    } catch (err) {
      setError("Failed to load chapters.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Topics when selectedChapterId changes
  useEffect(() => {
    if (selectedChapterId) {
      fetchTopics();
    } else {
      setTopics([]);
    }
  }, [selectedChapterId]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const res = await syllabusService.getTopics({ chapter: selectedChapterId });
      setTopics(res.data || []);
    } catch (err) {
      setError("Failed to load topics.");
    } finally {
      setLoading(false);
    }
  };

  // Open Modal Helpers
  const openAddModal = (type) => {
    setActiveModal(type);
    setModalMode("add");
    setCurrentEditItem(null);
    setFormName("");
    setFormDescription("");
    setFormDisplayOrder(0);
    setFormIsActive(true);
    setError("");
  };

  const openEditModal = (type, item) => {
    setActiveModal(type);
    setModalMode("edit");
    setCurrentEditItem(item);
    setFormName(item.name || "");
    setFormDescription(item.description || "");
    setFormDisplayOrder(item.displayOrder || 0);
    setFormIsActive(item.isActive !== undefined ? item.isActive : true);
    setError("");
  };

  const closeModal = () => {
    setActiveModal(null);
    setCurrentEditItem(null);
  };

  // Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    try {
      if (activeModal === "subject") {
        if (modalMode === "add") {
          await syllabusService.createSubject({
            name: formName,
            exam: selectedExamId,
            description: formDescription,
            displayOrder: Number(formDisplayOrder),
            isActive: formIsActive,
          });
          setSuccessMessage("Subject created successfully!");
        } else {
          await syllabusService.updateSubject(currentEditItem._id, {
            name: formName,
            description: formDescription,
            displayOrder: Number(formDisplayOrder),
            isActive: formIsActive,
          });
          setSuccessMessage("Subject updated successfully!");
        }
        fetchSubjects();
      } else if (activeModal === "chapter") {
        if (modalMode === "add") {
          await syllabusService.createChapter({
            name: formName,
            subject: selectedSubjectId,
            exam: selectedExamId,
            description: formDescription,
            displayOrder: Number(formDisplayOrder),
            isActive: formIsActive,
          });
          setSuccessMessage("Chapter created successfully!");
        } else {
          await syllabusService.updateChapter(currentEditItem._id, {
            name: formName,
            description: formDescription,
            displayOrder: Number(formDisplayOrder),
            isActive: formIsActive,
          });
          setSuccessMessage("Chapter updated successfully!");
        }
        fetchChapters();
      } else if (activeModal === "topic") {
        if (modalMode === "add") {
          await syllabusService.createTopic({
            name: formName,
            chapter: selectedChapterId,
            subject: selectedSubjectId,
            exam: selectedExamId,
            description: formDescription,
            displayOrder: Number(formDisplayOrder),
            isActive: formIsActive,
          });
          setSuccessMessage("Topic created successfully!");
        } else {
          await syllabusService.updateTopic(currentEditItem._id, {
            name: formName,
            description: formDescription,
            displayOrder: Number(formDisplayOrder),
            isActive: formIsActive,
          });
          setSuccessMessage("Topic updated successfully!");
        }
        fetchTopics();
      }
      closeModal();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed. Please try again.");
    }
  };

  // Delete Handlers with confirmation
  const handleDeleteSubject = async (sub) => {
    if (!window.confirm(`Are you sure you want to delete subject "${sub.name}"?`)) return;
    try {
      setError("");
      await syllabusService.deleteSubject(sub._id);
      setSuccessMessage("Subject deleted successfully!");
      if (selectedSubjectId === sub._id) setSelectedSubjectId("");
      fetchSubjects();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete subject.");
    }
  };

  const handleDeleteChapter = async (chap) => {
    if (!window.confirm(`Are you sure you want to delete chapter "${chap.name}"?`)) return;
    try {
      setError("");
      await syllabusService.deleteChapter(chap._id);
      setSuccessMessage("Chapter deleted successfully!");
      if (selectedChapterId === chap._id) setSelectedChapterId("");
      fetchChapters();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete chapter.");
    }
  };

  const handleDeleteTopic = async (top) => {
    if (!window.confirm(`Are you sure you want to delete topic "${top.name}"?`)) return;
    try {
      setError("");
      await syllabusService.deleteTopic(top._id);
      setSuccessMessage("Topic deleted successfully!");
      fetchTopics();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete topic.");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Syllabus Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage examination subjects, chapters, and topics hierarchy.</p>
        </div>

        {/* Exam Selector */}
        <div className="w-full md:w-72">
          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Select Examination</label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
          >
            {exams.map((exam) => (
              <option key={exam._id} value={exam._id}>
                {exam.name} ({exam.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md text-red-700 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError("")} className="text-red-500 hover:text-red-700 font-bold">&times;</button>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md text-green-700 text-sm flex justify-between items-center">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")} className="text-green-500 hover:text-green-700 font-bold">&times;</button>
        </div>
      )}

      {/* 3-Column Hierarchy Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: Subjects */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
            <h2 className="font-semibold text-gray-800 text-sm">Subjects ({subjects.length})</h2>
            <button
              onClick={() => openAddModal("subject")}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors"
            >
              + Add Subject
            </button>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-2">
            {subjects.length === 0 ? (
              <p className="text-gray-400 text-center py-10 text-sm">No subjects found for this exam.</p>
            ) : (
              subjects.map((sub) => (
                <div
                  key={sub._id}
                  onClick={() => setSelectedSubjectId(sub._id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex justify-between items-center ${
                    selectedSubjectId === sub._id
                      ? "border-indigo-500 bg-indigo-50/50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-medium text-gray-900 text-sm">{sub.name}</div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${sub.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                        {sub.isActive ? "Active" : "Inactive"}
                      </span>
                      <span className="text-xs text-gray-400">Order: {sub.displayOrder}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => openEditModal("subject", sub)}
                      className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-md hover:bg-gray-100 text-xs"
                      title="Edit Subject"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDeleteSubject(sub)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-md hover:bg-gray-100 text-xs"
                      title="Delete Subject"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: Chapters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
            <h2 className="font-semibold text-gray-800 text-sm">Chapters ({chapters.length})</h2>
            <button
              disabled={!selectedSubjectId}
              onClick={() => openAddModal("chapter")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedSubjectId ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              + Add Chapter
            </button>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-2">
            {!selectedSubjectId ? (
              <p className="text-gray-400 text-center py-10 text-sm">Select a subject to view chapters.</p>
            ) : chapters.length === 0 ? (
              <p className="text-gray-400 text-center py-10 text-sm">No chapters found for this subject.</p>
            ) : (
              chapters.map((chap) => (
                <div
                  key={chap._id}
                  onClick={() => setSelectedChapterId(chap._id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex justify-between items-center ${
                    selectedChapterId === chap._id
                      ? "border-indigo-500 bg-indigo-50/50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-medium text-gray-900 text-sm">{chap.name}</div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${chap.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                        {chap.isActive ? "Active" : "Inactive"}
                      </span>
                      <span className="text-xs text-gray-400">Order: {chap.displayOrder}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => openEditModal("chapter", chap)}
                      className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-md hover:bg-gray-100 text-xs"
                      title="Edit Chapter"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDeleteChapter(chap)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-md hover:bg-gray-100 text-xs"
                      title="Delete Chapter"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 3: Topics */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
            <h2 className="font-semibold text-gray-800 text-sm">Topics ({topics.length})</h2>
            <button
              disabled={!selectedChapterId}
              onClick={() => openAddModal("topic")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedChapterId ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              + Add Topic
            </button>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-2">
            {!selectedChapterId ? (
              <p className="text-gray-400 text-center py-10 text-sm">Select a chapter to view topics.</p>
            ) : topics.length === 0 ? (
              <p className="text-gray-400 text-center py-10 text-sm">No topics found for this chapter.</p>
            ) : (
              topics.map((top) => (
                <div
                  key={top._id}
                  className="p-3 rounded-lg border border-gray-200 bg-white flex justify-between items-center"
                >
                  <div className="space-y-1">
                    <div className="font-medium text-gray-900 text-sm">{top.name}</div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${top.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                        {top.isActive ? "Active" : "Inactive"}
                      </span>
                      <span className="text-xs text-gray-400">Order: {top.displayOrder}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal("topic", top)}
                      className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-md hover:bg-gray-100 text-xs"
                      title="Edit Topic"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDeleteTopic(top)}
                      className="p-1.5 text-gray-500 hover:text-red-600 rounded-md hover:bg-gray-100 text-xs"
                      title="Delete Topic"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal Form */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-gray-900 capitalize">
                {modalMode} {activeModal}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl font-bold">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">{activeModal} Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={`Enter ${activeModal} name`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Optional description"
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formDisplayOrder}
                    onChange={(e) => setFormDisplayOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsActive}
                      onChange={(e) => setFormIsActive(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Is Active</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors"
                >
                  {modalMode === "add" ? "Create" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
