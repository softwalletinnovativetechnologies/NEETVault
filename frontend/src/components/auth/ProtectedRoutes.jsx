import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log("[ProtectedRoute] Unauthenticated access to:", location.pathname, "-> Redirecting to /login with state");
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          intendedDestination: location.pathname + location.search,
        }}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
