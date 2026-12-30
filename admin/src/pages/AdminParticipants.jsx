
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  CalendarDays,
  ShieldCheck,
  UserRound,
  Download
} from "lucide-react";

import api from "../services/api";
import { exportToCSV } from "../utils/exportCsv";

export default function AdminParticipants() {
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch participants
  const fetchParticipants = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/api/auth/admin/participants"
      );

      setParticipants(response.data.participants || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load participants."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  // Search and filter participants
  const filteredParticipants = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return participants;

    return participants.filter((participant) =>
      [participant.name, participant.email].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [participants, search]);

  // Format registration date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Count registrations this month
  const recentParticipants = participants.filter((participant) => {
    if (!participant.createdAt) return false;

    const registeredDate = new Date(participant.createdAt);
    const today = new Date();

    return (
      registeredDate.getFullYear() === today.getFullYear() &&
      registeredDate.getMonth() === today.getMonth()
    );
  }).length;

  // Export filtered participants to CSV
  const handleExport = () => {
    if (filteredParticipants.length === 0) {
      alert("No participants available to export.");
      return;
    }

    const exportData = filteredParticipants.map(
      (participant, index) => ({
        "S.No": index + 1,
        Name: participant.name || "",
        Email: participant.email || "",
        Role: participant.role || "",
        "Registration Date": participant.createdAt
          ? formatDate(participant.createdAt)
          : ""
      })
    );

    exportToCSV(
      "AI-Build-Tour-Participants",
      exportData
    );
  };

  return (
    <div className="participants-page">

      {/* Page Heading */}
      <div className="participants-heading">
        <div>
          <p className="admin-section-label">
            EVENT MANAGEMENT
          </p>

          <h1>Participant Management</h1>

          <p>
            View and manage all registered participant accounts.
          </p>
        </div>

        <div className="participants-heading-actions">
          <button
            className="export-btn"
            onClick={handleExport}
            disabled={loading || filteredParticipants.length === 0}
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            className="participants-refresh"
            onClick={fetchParticipants}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="participants-stats">

        <div className="participant-stat-card">
          <div className="participant-stat-icon">
            <Users size={21} />
          </div>

          <div>
            <span>Total Participants</span>
            <h2>{participants.length}</h2>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon">
            <UserRound size={21} />
          </div>

          <div>
            <span>Registered This Month</span>
            <h2>{recentParticipants}</h2>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <span>Account Type</span>
            <h2>Participant</h2>
          </div>
        </div>

      </div>

      {/* Search Toolbar */}
      <div className="participants-toolbar">

        <div className="participants-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search participant name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>
          {filteredParticipants.length} participants found
        </span>

      </div>

      {/* Error */}
      {error && (
        <div className="participants-error">
          {error}

          <button onClick={fetchParticipants}>
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="participants-empty">
          Loading participants...
        </div>

      ) : !error && filteredParticipants.length === 0 ? (

        <div className="participants-empty">
          {participants.length === 0
            ? "No participant accounts registered yet."
            : "No participants match your search."}
        </div>

      ) : !error ? (

        /* Participants Table */
        <div className="participants-table-wrapper">

          <table className="participants-table">

            <thead>
              <tr>
                <th>PARTICIPANT</th>
                <th>EMAIL ADDRESS</th>
                <th>ACCOUNT TYPE</th>
                <th>REGISTRATION DATE</th>
              </tr>
            </thead>

            <tbody>
              {filteredParticipants.map((participant, index) => (
                <tr key={participant._id || participant.email}>

                  <td>
                    <div className="participant-identity">

                      <div className="participant-avatar">
                        {participant.name?.charAt(0).toUpperCase() || "U"}
                      </div>

                      <div>
                        <strong>{participant.name}</strong>

                        <small>
                          Participant #{index + 1}
                        </small>
                      </div>

                    </div>
                  </td>

                  <td>
                    <div className="participant-email">
                      <Mail size={15} />
                      {participant.email}
                    </div>
                  </td>

                  <td>
                    <span className="participant-role">
                      <UserRound size={13} />
                      {participant.role}
                    </span>
                  </td>

                  <td>
                    <div className="participant-date">
                      <CalendarDays size={15} />
                      {formatDate(participant.createdAt)}
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>

      ) : null}

    </div>
  );
}
