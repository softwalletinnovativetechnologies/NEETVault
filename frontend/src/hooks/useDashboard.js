import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const useDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      console.log("========== DASHBOARD API ==========");

      // IMPORTANT:
      // Dashboard data comes from /dashboard
      // NOT /student/profile
      const response = await api.get("/dashboard");

      console.log("Dashboard response:", response.data);

      const data = response?.data?.data;

      if (!data) {
        throw new Error("Dashboard data was not returned by server.");
      }

      setDashboard(data);

      console.log("Dashboard data:", data);
      console.log("===================================");
    } catch (err) {
      console.error("========== DASHBOARD API ERROR ==========");
      console.error(err);
      console.error("Server:", err?.response?.data);
      console.error("==========================================");

      setDashboard(null);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Expose a way to refresh dashboard manually
  return {
    dashboard,
    loading,
    error,
    fetchDashboard,
  };

  return {
    dashboard,
    loading,
    error,
    fetchDashboard,
  };
};

export default useDashboard;
