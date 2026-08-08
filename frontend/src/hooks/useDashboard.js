import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const useDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/student/profile");

      console.log("========== DASHBOARD API ==========");
      console.log(response.data);
      console.log("===================================");

      setDashboard(response.data.data);
    } catch (error) {
      console.error("Dashboard API Error:", error);
      console.error("Server:", error.response?.data);

      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    dashboard,
    loading,
    fetchDashboard,
  };
};

export default useDashboard;
