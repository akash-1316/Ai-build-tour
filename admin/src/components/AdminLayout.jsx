
import { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import api from "../services/api";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import "../styles/admin.css";

export default function AdminLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const checkAdmin = async () => {
      try {
        const response = await api.get("/api/auth/admin/me");

        if (!active) return;

        if (response.data.user?.role !== "admin") {
          navigate("/admin/login", { replace: true });
          return;
        }

        setUser(response.data.user);
      } catch {
        if (active) {
          navigate("/admin/login", { replace: true });
        }
      } finally {
        if (active) setChecking(false);
      }
    };

    checkAdmin();

    return () => {
      active = false;
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="admin-checking">
        <LoaderCircle className="admin-spinner" size={28} />
        <p>Verifying administrator access...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <div className="admin-app">
      <AdminSidebar />

      <div className="admin-main">
        <AdminHeader user={user} />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
