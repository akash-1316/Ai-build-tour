
import { useEffect, useState } from "react";
import {
  CreditCard,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowUpRight,
  Users,
  UserRound,
  Wallet,
  UsersRound
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../services/api";

export default function AdminDashboard() {
  const [payments, setPayments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [participants, setParticipants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api.get("/api/payments/admin/all"),
        api.get("/api/teams/admin/all"),
        api.get("/api/auth/admin/participants")
      ]);

      const failed = results.find(
        (result) => result.status === "rejected"
      );

      if (failed) {
        throw failed.reason;
      }

      setPayments(results[0].value.data.payments || []);
      setTeams(results[1].value.data.teams || []);
      setParticipants(
        results[2].value.data.participants || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Payment statistics
  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending"
  );

  const verifiedPayments = payments.filter(
    (payment) => payment.status === "verified"
  );

  const rejectedPayments = payments.filter(
    (payment) => payment.status === "rejected"
  );

  // Count actual participants from registered team members
  const totalTeamMembers = teams.reduce(
    (total, team) => total + (team.members?.length || 0),
    0
  );

  // Only verified payments count as collected revenue
  const totalCollected = verifiedPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const stats = [
    {
      label: "Registered Teams",
      value: teams.length,
      icon: Users,
      color: "cyan",
      link: "/admin/teams"
    },
    {
      label: "Total Participants",
      value: totalTeamMembers,
      icon: UsersRound,
      color: "cyan",
      link: "/admin/participants"
    },
    {
      label: "Registered Accounts",
      value: participants.length,
      icon: UserRound,
      color: "green",
      link: "/admin/participants"
    },
    {
      label: "Total Payments",
      value: payments.length,
      icon: CreditCard,
      color: "cyan",
      link: "/admin/payments"
    },
    {
      label: "Pending Review",
      value: pendingPayments.length,
      icon: Clock3,
      color: "orange",
      link: "/admin/payments"
    },
    {
      label: "Verified Payments",
      value: verifiedPayments.length,
      icon: CheckCircle2,
      color: "green",
      link: "/admin/payments"
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Heading */}
      <div className="admin-page-heading">
        <div>
          <p className="admin-section-label">
            EVENT MANAGEMENT
          </p>

          <h2>Dashboard Overview</h2>

          <p>
            Monitor registrations, participants and payment activity.
          </p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="admin-dashboard-error">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="admin-stats-grid">
        {stats.map(({ label, value, icon: Icon, color, link }) => (
          <Link
            to={link}
            className="admin-stat-card dashboard-stat-link"
            key={label}
          >
            <div className={`admin-stat-icon ${color}`}>
              <Icon size={21} />
            </div>

            <p>{label}</p>

            <h3>{loading ? "—" : value}</h3>
          </Link>
        ))}
      </div>

      {/* Revenue */}
      <section className="admin-overview-panel dashboard-revenue-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Payment Collection</h3>
            <p>
              Revenue from successfully verified payments.
            </p>
          </div>

          <Wallet size={22} color="#22d4ee" />
        </div>

        <h2 className="dashboard-revenue-value">
          {loading ? "—" : formatCurrency(totalCollected)}
        </h2>

        <div className="dashboard-payment-breakdown">
          <div>
            <span className="breakdown-dot verified-dot" />
            Verified: {loading ? "—" : verifiedPayments.length}
          </div>

          <div>
            <span className="breakdown-dot pending-dot" />
            Pending: {loading ? "—" : pendingPayments.length}
          </div>

          <div>
            <span className="breakdown-dot rejected-dot" />
            Rejected: {loading ? "—" : rejectedPayments.length}
          </div>
        </div>
      </section>

      {/* Recent Registrations */}
      <section className="admin-overview-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Recent Team Registrations</h3>
            <p>Latest teams registered for the event.</p>
          </div>

          <Link to="/admin/teams" className="admin-view-all">
            View teams <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p className="admin-empty-message">
            Loading registrations...
          </p>
        ) : teams.length === 0 ? (
          <p className="admin-empty-message">
            No team registrations found.
          </p>
        ) : (
          <div className="admin-recent-list">
            {teams.slice(0, 5).map((team) => (
              <div
                className="admin-recent-item"
                key={team._id}
              >
                <div>
                  <strong>{team.teamName}</strong>

                  <span>
                    {team.members?.length || 0} members
                    {" · "}
                    {formatDate(team.createdAt)}
                  </span>
                </div>

                <span className="dashboard-team-label">
                  Registered
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Payments */}
      <section className="admin-overview-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Recent Payment Submissions</h3>
            <p>Latest participant payment activity.</p>
          </div>

          <Link to="/admin/payments" className="admin-view-all">
            View payments <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p className="admin-empty-message">
            Loading payment information...
          </p>
        ) : payments.length === 0 ? (
          <p className="admin-empty-message">
            No payment submissions found.
          </p>
        ) : (
          <div className="admin-recent-list">
            {payments.slice(0, 5).map((payment) => (
              <div
                className="admin-recent-item"
                key={payment._id}
              >
                <div>
                  <strong>
                    {payment.team?.teamName || "Registered team"}
                  </strong>

                  <span>
                    UTR: {payment.transactionId}
                    {" · "}
                    {formatCurrency(payment.amount || 0)}
                  </span>
                </div>

                <span className={`admin-status ${payment.status}`}>
                  {payment.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Rejected payment summary */}
      {!loading && rejectedPayments.length > 0 && (
        <section className="admin-overview-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Rejected Payments</h3>
              <p>Payments that require participant attention.</p>
            </div>

            <Link to="/admin/payments" className="admin-view-all">
              Review <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="dashboard-rejected-summary">
            <XCircle size={20} />
            <span>
              {rejectedPayments.length} payment
              {rejectedPayments.length !== 1 ? "s" : ""} rejected.
            </span>
          </div>
        </section>
      )}

    </div>
  );
}
