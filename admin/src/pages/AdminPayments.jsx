
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  X,
  CreditCard
} from "lucide-react";
import api from "../services/api";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [screenshotLoading, setScreenshotLoading] = useState(false);

  const [rejectPayment, setRejectPayment] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPayments = async () => {
    try {
      setError("");
      const response = await api.get("/api/payments/admin/all");
      setPayments(response.data.payments || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load payment records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = useMemo(() => {
    const term = search.toLowerCase().trim();

    return payments.filter((payment) => {
      const teamName = payment.team?.teamName || "";
      const participant = payment.submittedBy?.name || "";
      const email = payment.submittedBy?.email || "";
      const utr = payment.transactionId || "";

      const matchesSearch = [teamName, participant, email, utr]
        .some(value => value.toLowerCase().includes(term));

      const matchesFilter =
        filter === "all" || payment.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [payments, search, filter]);

  const counts = {
    all: payments.length,
    pending: payments.filter(p => p.status === "pending").length,
    verified: payments.filter(p => p.status === "verified").length,
    rejected: payments.filter(p => p.status === "rejected").length
  };

  const closeScreenshot = () => {
    if (screenshotUrl) URL.revokeObjectURL(screenshotUrl);
    setScreenshotUrl("");
    setSelectedPayment(null);
  };

  const openScreenshot = async (payment) => {
    setSelectedPayment(payment);
    setScreenshotLoading(true);
    setScreenshotUrl("");
    setError("");

    try {
      const response = await api.get(
        `/api/payments/admin/${payment._id}/screenshot`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);
      setScreenshotUrl(url);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load payment screenshot."
      );
      setSelectedPayment(null);
    } finally {
      setScreenshotLoading(false);
    }
  };

  const updateStatus = async (paymentId, status, reason = "") => {
    setActionLoading(true);
    setError("");

    try {
      await api.patch(`/api/payments/admin/${paymentId}/status`, {
        status,
        ...(status === "rejected" && { rejectionReason: reason.trim() })
      });

      setRejectPayment(null);
      setRejectionReason("");
      await fetchPayments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update payment status."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = (payment) => {
    setRejectPayment(payment);
    setRejectionReason("");
  };

  const submitRejection = async (event) => {
    event.preventDefault();

    if (!rejectionReason.trim()) return;

    await updateStatus(
      rejectPayment._id,
      "rejected",
      rejectionReason
    );
  };

  return (
    <section className="admin-payments-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-section-label">FINANCE MANAGEMENT</p>
          <h2>Payment Verification</h2>
          <p>Review and manage participant payment submissions.</p>
        </div>

        <button className="admin-refresh-btn" onClick={fetchPayments}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-dashboard-error">{error}</div>}

      <div className="admin-payment-summary">
        {[
          ["All Payments", counts.all, CreditCard, "cyan"],
          ["Pending", counts.pending, Clock3, "orange"],
          ["Verified", counts.verified, CheckCircle2, "green"],
          ["Rejected", counts.rejected, XCircle, "red"]
        ].map(([label, value, Icon, color]) => (
          <div className="admin-stat-card" key={label}>
            <div className={`admin-stat-icon ${color}`}>
              <Icon size={20} />
            </div>
            <p>{label}</p>
            <h3>{loading ? "—" : value}</h3>
          </div>
        ))}
      </div>

      <div className="admin-payment-toolbar">
        <div className="admin-payment-search">
          <Search size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search team, participant, email or UTR..."
          />
        </div>

        <div className="admin-payment-filters">
          {["all", "pending", "verified", "rejected"].map(status => (
            <button
              key={status}
              className={filter === status ? "active" : ""}
              onClick={() => setFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-payment-table-wrap">
        {loading ? (
          <p className="admin-empty-message">Loading payment records...</p>
        ) : filteredPayments.length === 0 ? (
          <p className="admin-empty-message">No matching payments found.</p>
        ) : (
          <table className="admin-payment-table">
            <thead>
              <tr>
                <th>TEAM / PARTICIPANT</th>
                <th>UTR / TRANSACTION ID</th>
                <th>AMOUNT</th>
                <th>SUBMITTED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map(payment => (
                <tr key={payment._id}>
                  <td>
                    <strong>
                      {payment.team?.teamName || "Team"}
                    </strong>
                    <span>
                      {payment.submittedBy?.name || "Participant"}
                    </span>
                    <small>
                      {payment.submittedBy?.email || ""}
                    </small>
                  </td>

                  <td className="admin-utr">
                    {payment.transactionId}
                  </td>

                  <td>₹{Number(payment.amount).toLocaleString("en-IN")}</td>

                  <td>
                    {payment.createdAt
                      ? new Date(payment.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </td>

                  <td>
                    <span className={`admin-status ${payment.status}`}>
                      {payment.status}
                    </span>
                  </td>

                  <td>
                    <div className="admin-payment-actions">
                      <button
                        className="admin-action-view"
                        onClick={() => openScreenshot(payment)}
                        title="View screenshot"
                      >
                        <Eye size={16} />
                      </button>

                      {payment.status === "pending" && (
                        <>
                          <button
                            className="admin-action-approve"
                            disabled={actionLoading}
                            onClick={() =>
                              updateStatus(payment._id, "verified")
                            }
                            title="Approve payment"
                          >
                            <CheckCircle2 size={16} />
                          </button>

                          <button
                            className="admin-action-reject"
                            disabled={actionLoading}
                            onClick={() => handleReject(payment)}
                            title="Reject payment"
                          >
                            <XCircle size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedPayment && (
        <div className="admin-modal-overlay" onClick={closeScreenshot}>
          <div
            className="admin-modal admin-screenshot-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <h3>Payment Screenshot</h3>
                <p>{selectedPayment.transactionId}</p>
              </div>
              <button onClick={closeScreenshot} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="admin-screenshot-preview">
              {screenshotLoading ? (
                <p>Loading screenshot...</p>
              ) : screenshotUrl ? (
                <img src={screenshotUrl} alt="Participant payment proof" />
              ) : (
                <p>Screenshot could not be loaded.</p>
              )}
            </div>

            <div className="admin-screenshot-details">
              <span>Team</span>
              <strong>{selectedPayment.team?.teamName || "Team"}</strong>
              <span>Amount</span>
              <strong>₹{selectedPayment.amount}</strong>
              <span>Transaction ID</span>
              <strong>{selectedPayment.transactionId}</strong>
            </div>

            {selectedPayment.status === "pending" && (
              <div className="admin-modal-actions">
                <button
                  className="admin-action-approve"
                  disabled={actionLoading || screenshotLoading}
                  onClick={() => {
                    const id = selectedPayment._id;
                    closeScreenshot();
                    updateStatus(id, "verified");
                  }}
                >
                  <CheckCircle2 size={16} /> Approve
                </button>

                <button
                  className="admin-action-reject"
                  disabled={actionLoading}
                  onClick={() => {
                    const payment = selectedPayment;
                    closeScreenshot();
                    handleReject(payment);
                  }}
                >
                  <XCircle size={16} /> Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {rejectPayment && (
        <div
          className="admin-modal-overlay"
          onClick={() => setRejectPayment(null)}
        >
          <form
            className="admin-modal"
            onSubmit={submitRejection}
            onClick={e => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <h3>Reject Payment</h3>
              <button
                type="button"
                onClick={() => setRejectPayment(null)}
              >
                <X size={20} />
              </button>
            </div>

            <p className="admin-reject-description">
              Provide a reason so the participant knows why the payment was rejected.
            </p>

            <textarea
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              maxLength={500}
              required
            />

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-cancel-btn"
                onClick={() => setRejectPayment(null)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-action-reject"
                disabled={actionLoading || !rejectionReason.trim()}
              >
                {actionLoading ? "Submitting..." : "Confirm Rejection"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
