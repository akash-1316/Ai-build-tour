
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait until authentication status is checked
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner"></div>
        <p>Checking your authentication...</p>
      </div>
    );
  }

  // Redirect unauthenticated users to login
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
