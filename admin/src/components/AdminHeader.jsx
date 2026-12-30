
import { useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import api from "../services/api";

export default function AdminHeader({ user }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/admin/logout");
    } catch (error) {
      console.error("Admin logout failed:", error);
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <header className="admin-topbar">
      <div>
        <p className="admin-topbar-eyebrow">CONTROL CENTER</p>
        <h1>Administration</h1>
      </div>

      <div className="admin-topbar-user">
        <div className="admin-user-icon">
          <ShieldCheck size={19} />
        </div>

        <div className="admin-user-details">
          <strong>{user?.name || "Administrator"}</strong>
          <span>Administrator</span>
        </div>

        <button className="admin-logout-btn" onClick={handleLogout}>
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
