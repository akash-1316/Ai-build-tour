
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  Users,
  Plus,
  LogOut,
  User,
  Mail,
  ArrowUpRight,
  CheckCircle,
  CalendarDays,
  CreditCard,
  Clock,
  XCircle,
  AlertCircle,
  Settings
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/dashboard.css";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [payment, setPayment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const response = await api.get("/api/teams/my");

        const currentTeam = response.data.team || null;

        if (!active) return;

        setTeam(currentTeam);

        if (currentTeam) {
          setPaymentLoading(true);

          try {
            const paymentResponse = await api.get(
              "/api/payments/my"
            );

            if (active) {
              setPayment(paymentResponse.data.payment || null);
            }
          } catch (paymentError) {
            if (active) {
              setPayment(null);
              console.error(
                "Unable to fetch payment:",
                paymentError.response?.data?.message ||
                  paymentError.message
              );
            }
          } finally {
            if (active) setPaymentLoading(false);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load team details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const paymentStatus = payment?.status || "not-submitted";

  const paymentStatusDetails = {
    verified: {
      label: "Payment Verified",
      description:
        "Your payment has been successfully verified by the admin.",
      icon: CheckCircle,
      className: "verified"
    },

    pending: {
      label: "Verification Pending",
      description:
        "Your payment proof has been submitted and is awaiting admin verification.",
      icon: Clock,
      className: "pending"
    },

    rejected: {
      label: "Payment Rejected",
      description:
        payment?.rejectionReason ||
        "Your payment was rejected. Please review and resubmit.",
      icon: XCircle,
      className: "rejected"
    },

    "not-submitted": {
      label: "Payment Not Submitted",
      description:
        "Complete your registration payment and upload your transaction screenshot.",
      icon: AlertCircle,
      className: "not-submitted"
    }
  };

  const currentPaymentStatus =
    paymentStatusDetails[paymentStatus] ||
    paymentStatusDetails["not-submitted"];

  const PaymentIcon = currentPaymentStatus.icon;

  return (
    <div className="dashboard-page">

      {/* HEADER */}
      <header className="dashboard-header">
        <Link to="/" className="dashboard-brand">
          AI BUILD TOUR <span>2K27</span>
        </Link>

        <div className="dashboard-header-actions">

          <Link
            to="/profile"
            className="dashboard-profile-btn"
          >
            <Settings size={16} />
            My Profile
          </Link>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>
      </header>

      <main className="dashboard-container">

        {/* WELCOME */}
        <div className="dashboard-welcome">
          <div>
            <p className="dashboard-eyebrow">
              PARTICIPANT PORTAL
            </p>

            <h1>
              Welcome, {user?.name || "Participant"}!
            </h1>

            <p>
              Manage your AI Build Tour 2K27 participation
              from here.
            </p>
          </div>

          <div className="dashboard-user-icon">
            <User size={30} />
          </div>
        </div>

        {/* ACCOUNT DETAILS */}
        <section className="dashboard-profile">
          <div className="dashboard-section-title">
            <User size={19} />
            <h2>Account Details</h2>
          </div>

          <div className="dashboard-info-grid">
            <div>
              <span>FULL NAME</span>
              <p>{user?.name || "Not available"}</p>
            </div>

            <div>
              <span>EMAIL ADDRESS</span>
              <p>{user?.email || "Not available"}</p>
            </div>
          </div>
        </section>

        {/* TEAM DETAILS */}
        <section className="dashboard-team">
          <div className="dashboard-section-title">
            <Users size={19} />
            <h2>My Team</h2>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              Loading team information...
            </div>
          ) : error ? (
            <div className="dashboard-error">
              {error}
            </div>
          ) : team ? (
            <div className="dashboard-team-card">

              <div className="dashboard-team-top">
                <div>
                  <span className="dashboard-label">
                    TEAM NAME
                  </span>

                  <h3>{team.teamName}</h3>
                </div>

                <span className="dashboard-status">
                  <CheckCircle size={15} />
                  Created
                </span>
              </div>

              <div className="dashboard-team-meta">
                <span>
                  <Users size={16} />
                  {team.members?.length || 0}/4 Members
                </span>

                <span>
                  <CalendarDays size={16} />
                  Team Created
                </span>
              </div>

              <div className="dashboard-members">
                <h4>Team Members</h4>

                {team.members?.map((member, index) => (
                  <div
                    className="dashboard-member"
                    key={`${member.email}-${index}`}
                  >
                    <div className="dashboard-member-avatar">
                      {member.name?.charAt(0)?.toUpperCase()}
                    </div>

                    <div className="dashboard-member-details">
                      <strong>{member.name}</strong>

                      <span>
                        <Mail size={13} />
                        {member.email}
                      </span>
                    </div>

                    {member.isLeader && (
                      <span className="dashboard-leader-tag">
                        Team Leader
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="dashboard-empty">

              <div className="dashboard-empty-icon">
                <Users size={30} />
              </div>

              <h3>You haven't created a team yet</h3>

              <p>
                Create your team to get started with
                AI Build Tour 2K27.
              </p>

              <button
                type="button"
                className="dashboard-create-btn"
                onClick={() => navigate("/create-team")}
              >
                <Plus size={18} />
                Create Your Team
                <ArrowUpRight size={17} />
              </button>

              <p className="dashboard-team-limit">
                Solo participation is allowed. Maximum
                team size: 4 members.
              </p>

            </div>
          )}
        </section>

        {/* PAYMENT VERIFICATION */}
        {!loading && team && !error && (
          <section className="dashboard-payment">

            <div className="dashboard-section-title">
              <CreditCard size={19} />
              <h2>Payment Verification</h2>
            </div>

            {paymentLoading ? (
              <div className="dashboard-loading">
                Loading payment status...
              </div>
            ) : (
              <div
                className={`dashboard-payment-card ${currentPaymentStatus.className}`}
              >
                <div className="dashboard-payment-icon">
                  <PaymentIcon size={25} />
                </div>

                <div className="dashboard-payment-content">
                  <span className="dashboard-label">
                    REGISTRATION PAYMENT
                  </span>

                  <h3>{currentPaymentStatus.label}</h3>

                  <p>{currentPaymentStatus.description}</p>

                  {payment?.transactionId && (
                    <span className="dashboard-payment-utr">
                      UTR: {payment.transactionId}
                    </span>
                  )}

                  {payment?.amount && (
                    <span className="dashboard-payment-amount">
                      Amount: ₹{payment.amount}
                    </span>
                  )}
                </div>

                {paymentStatus !== "verified" &&
                  paymentStatus !== "pending" && (
                    <button
                      type="button"
                      className="dashboard-payment-btn"
                      onClick={() => navigate("/payment")}
                    >
                      {paymentStatus === "rejected"
                        ? "Resubmit Payment"
                        : "Make Payment"}

                      <ArrowUpRight size={17} />
                    </button>
                  )}
              </div>
            )}

          </section>
        )}

      </main>
    </div>
  );
}
