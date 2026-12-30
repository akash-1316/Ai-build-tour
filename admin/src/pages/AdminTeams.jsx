
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Download,
  Mail,
  Phone,
  UserRound,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  UsersRound
} from "lucide-react";

import api from "../services/api";
import { exportToCSV } from "../utils/exportCsv";

export default function AdminTeams() {
  const [teams, setTeams] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedTeam, setExpandedTeam] = useState(null);

  // Fetch all teams
  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/teams/admin/all");

      setTeams(response.data.teams || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load teams. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  // Filter teams
  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return teams;

    return teams.filter((team) => {
      const leader = team.leader || {};
      const members = team.members || [];

      const searchableValues = [
        team.teamName,
        leader.name,
        leader.email,
        ...members.flatMap((member) => [
          member.name,
          member.email,
          member.phone
        ])
      ];

      return searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(query)
      );
    });
  }, [teams, search]);

  // Statistics
  const totalMembers = teams.reduce(
    (total, team) => total + (team.members?.length || 0),
    0
  );

  const averageMembers = teams.length
    ? (totalMembers / teams.length).toFixed(1)
    : "0";

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Export team and member details
  const handleExport = () => {
    if (filteredTeams.length === 0) {
      alert("No teams available to export.");
      return;
    }

    const exportData = [];

    filteredTeams.forEach((team) => {
      const leader = team.leader || {};
      const members = team.members || [];

      if (members.length === 0) {
        exportData.push({
          "Team Name": team.teamName || "",
          "Team Leader": leader.name || "",
          "Leader Email": leader.email || "",
          "Member Name": "",
          "Member Email": "",
          "Member Phone": "",
          "Is Leader": "No",
          "Team Size": 0,
          "Created Date": formatDate(team.createdAt)
        });
      } else {
        members.forEach((member) => {
          exportData.push({
            "Team Name": team.teamName || "",
            "Team Leader": leader.name || "",
            "Leader Email": leader.email || "",
            "Member Name": member.name || "",
            "Member Email": member.email || "",
            "Member Phone": member.phone || "",
            "Is Leader": member.isLeader ? "Yes" : "No",
            "Team Size": members.length,
            "Created Date": formatDate(team.createdAt)
          });
        });
      }
    });

    exportToCSV("AI-Build-Tour-Teams", exportData);
  };

  return (
    <div className="teams-page">

      {/* Heading */}
      <div className="teams-heading">
        <div>
          <p className="admin-section-label">
            EVENT MANAGEMENT
          </p>

          <h1>Team Management</h1>

          <p>
            View registered teams, team leaders and member details.
          </p>
        </div>

        <div className="teams-heading-actions">
          <button
            className="export-btn"
            onClick={handleExport}
            disabled={loading || filteredTeams.length === 0}
          >
            <Download size={17} />
            Export Teams
          </button>

          <button
            className="teams-refresh"
            onClick={fetchTeams}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="teams-stats">

        <div className="team-stat-card">
          <div className="team-stat-icon">
            <UsersRound size={21} />
          </div>

          <div>
            <span>Total Teams</span>
            <h2>{teams.length}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon">
            <Users size={21} />
          </div>

          <div>
            <span>Total Team Members</span>
            <h2>{totalMembers}</h2>
          </div>
        </div>

        <div className="team-stat-card">
          <div className="team-stat-icon">
            <UserRound size={21} />
          </div>

          <div>
            <span>Average Team Size</span>
            <h2>{averageMembers}</h2>
          </div>
        </div>

      </div>

      {/* Search */}
      <div className="teams-toolbar">

        <div className="teams-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search team, leader, email or member..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>
          {filteredTeams.length} teams found
        </span>

      </div>

      {/* Error */}
      {error && (
        <div className="teams-error">
          {error}

          <button onClick={fetchTeams}>
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="teams-empty">
          Loading teams...
        </div>

      ) : !error && filteredTeams.length === 0 ? (

        <div className="teams-empty">
          {teams.length === 0
            ? "No teams registered yet."
            : "No teams match your search."}
        </div>

      ) : !error ? (

        <div className="teams-list">

          {filteredTeams.map((team) => {
            const isExpanded = expandedTeam === team._id;
            const members = team.members || [];
            const leader = team.leader || {};

            return (
              <div
                className="team-card"
                key={team._id}
              >

                {/* Team Header */}
                <div className="team-card-header">

                  <div className="team-main-info">

                    <div className="team-card-icon">
                      <UsersRound size={21} />
                    </div>

                    <div>
                      <h3>{team.teamName}</h3>

                      <p>
                        <UserRound size={14} />
                        {leader.name || "Leader information unavailable"}
                      </p>
                    </div>

                  </div>

                  <div className="team-card-meta">

                    <span className="team-member-count">
                      <Users size={14} />
                      {members.length} Members
                    </span>

                    <button
                      className="team-expand-btn"
                      onClick={() =>
                        setExpandedTeam(
                          isExpanded ? null : team._id
                        )
                      }
                      aria-label={
                        isExpanded
                          ? "Collapse team"
                          : "Expand team"
                      }
                    >
                      {isExpanded ? (
                        <ChevronUp size={19} />
                      ) : (
                        <ChevronDown size={19} />
                      )}
                    </button>

                  </div>

                </div>

                {/* Team Details */}
                <div className="team-card-details">

                  <div className="team-detail-item">
                    <Mail size={15} />
                    <span>{leader.email || "Email unavailable"}</span>
                  </div>

                  <div className="team-detail-item">
                    <CalendarDays size={15} />
                    <span>
                      Registered: {formatDate(team.createdAt)}
                    </span>
                  </div>

                </div>

                {/* Expanded Members */}
                {isExpanded && (
                  <div className="team-expanded-content">

                    <h4>Team Members</h4>

                    <div className="team-members-grid">

                      {members.map((member, index) => (
                        <div
                          className="team-member-card"
                          key={`${team._id}-${index}`}
                        >

                          <div className="team-member-top">

                            <div className="team-member-avatar">
                              {member.name?.charAt(0).toUpperCase() || "M"}
                            </div>

                            <div>
                              <strong>{member.name || "Unnamed Member"}</strong>

                              {member.isLeader && (
                                <span className="team-leader-badge">
                                  Team Leader
                                </span>
                              )}
                            </div>

                          </div>

                          <div className="team-member-contact">
                            <Mail size={14} />
                            <span>{member.email || "No email"}</span>
                          </div>

                          <div className="team-member-contact">
                            <Phone size={14} />
                            <span>{member.phone || "No phone number"}</span>
                          </div>

                        </div>
                      ))}

                    </div>

                  </div>
                )}

              </div>
            );
          })}

        </div>

      ) : null}

    </div>
  );
}
