
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CreditCard,
  Users,
  UserRound,
  ShieldCheck
} from "lucide-react";

const links = [
  { label: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Payments", path: "/admin/payments", icon: CreditCard },
  { label: "Teams", path: "/admin/teams", icon: Users },
  { label: "Participants", path: "/admin/participants", icon: UserRound }
];

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div className="admin-sidebar-logo">
          <ShieldCheck size={23} />
        </div>
        <div>
          <h2>AI BUILD TOUR</h2>
          <span>ADMIN CONSOLE</span>
        </div>
      </div>

      <div className="admin-sidebar-section">MAIN MENU</div>

      <nav className="admin-sidebar-nav">
        {links.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <span className="admin-online-dot" />
        Admin system
        <span className="admin-version">2K27</span>
      </div>
    </aside>
  );
}
