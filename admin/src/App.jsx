
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./components/AdminLayout";

import AdminDashboard from "./pages/AdminDashboard";
import AdminPayments from "./pages/AdminPayments";
import AdminTeams from "./pages/AdminTeams";
import AdminParticipants from "./pages/AdminParticipants";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Admin Login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Protected Admin Dashboard Layout */}
        <Route
          path="/admin"
          element={<AdminLayout />}
        >

          {/* Dashboard */}
          <Route
            index
            element={<AdminDashboard />}
          />

          {/* Payment Management */}
          <Route
            path="payments"
            element={<AdminPayments />}
          />

          {/* Team Management */}
          <Route
            path="teams"
            element={<AdminTeams />}
          />

          {/* Participant Management */}
          <Route
            path="participants"
            element={<AdminParticipants />}
          />

        </Route>

        {/* Default Redirect */}
        <Route
          path="/"
          element={<Navigate to="/admin/login" replace />}
        />

        {/* Invalid Routes */}
        <Route
          path="*"
          element={<Navigate to="/admin/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
