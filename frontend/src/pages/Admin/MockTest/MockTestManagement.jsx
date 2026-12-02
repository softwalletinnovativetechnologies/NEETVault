import React, { useState, useEffect } from "react";
import { getMockTests, deleteMockTest } from "../../../services/mockTestService";
import { Link, useNavigate } from "react-router-dom";

const MockTestManagement = () => {
  const [mockTests, setMockTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchTests = async () => {
    try {
      setLoading(true);
      const response = await getMockTests();
      setMockTests(response.data.data);
    } catch (err) {
      setError("Failed to load mock tests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleDelete = async (test) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete mock test "${test.title}"?`
    );
    if (!confirmDelete) return;

    try {
      const response = await deleteMockTest(test._id);
      alert(response.data?.message || "Mock test deleted successfully.");
      fetchTests();
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Failed to delete mock test.";
      if (errorMsg.includes("existing attempts")) {
        const confirmDeactivate = window.confirm(
          `This mock test has existing student attempts and historical results that must be preserved.\n\nWould you like to deactivate this mock test instead? (It will be removed from the student active mock test list while preserving all history and admin access).`
        );
        if (confirmDeactivate) {
          try {
            // Call the same delete endpoint which handles deactivation when attempts exist
            const response = await deleteMockTest(test._id);
            alert(response.data?.message || "Mock test deactivated successfully.");
            fetchTests();
          } catch (deactivateErr) {
            alert(deactivateErr.response?.data?.message || "Failed to deactivate mock test.");
          }
        }
      } else {
        alert(errorMsg);
      }
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mock Test Management</h1>
        <Link to="/admin/mock-tests/create" className="bg-blue-500 text-white px-4 py-2 rounded">
          Create New Test
        </Link>
      </div>
      <table className="min-w-full bg-white border">
        <thead>
          <tr>
            <th className="py-2 px-4 border">Title</th>
            <th className="py-2 px-4 border">Duration (min)</th>
            <th className="py-2 px-4 border">Status</th>
            <th className="py-2 px-4 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {mockTests.map((test) => (
            <tr key={test._id}>
              <td className="py-2 px-4 border">{test.title}</td>
              <td className="py-2 px-4 border">{test.durationMinutes}</td>
              <td className="py-2 px-4 border">{test.isActive ? "Active" : "Inactive"}</td>
              <td className="py-2 px-4 border">
                <button 
                  className="text-blue-500 mr-2"
                  onClick={() => navigate(`/admin/mock-tests/edit/${test._id}`)}
                >
                  Edit
                </button>
                <button
                  className="text-red-500"
                  onClick={() => handleDelete(test)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MockTestManagement;
