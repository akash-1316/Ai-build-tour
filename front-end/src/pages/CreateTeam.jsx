
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Users } from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/team.css";

export default function CreateTeam() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addMember = () => {
    if (members.length >= 3) return;

    setMembers([
      ...members,
      { name: "", email: "", phone: "" },
    ]);
  };

  const updateMember = (index, field, value) => {
    setMembers((previous) =>
      previous.map((member, i) =>
        i === index
          ? { ...member, [field]: value }
          : member
      )
    );
  };

  const removeMember = (index) => {
    setMembers((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!teamName.trim()) {
      setError("Please enter a team name.");
      return;
    }

    if (members.some(
      (member) =>
        !member.name.trim() ||
        !member.email.trim()
    )) {
      setError("Please complete all teammate name and email fields.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/api/teams", {
        teamName,
        members,
      });

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create team. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="team-page">
      <div className="team-container">

        <button
          type="button"
          className="team-back"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="team-heading">
          <div className="team-icon">
            <Users size={28} />
          </div>

          <p className="team-eyebrow">AI BUILD TOUR 2K27</p>
          <h1>Create Your Team</h1>
          <p>
            Build your team and get ready to create something
            extraordinary.
          </p>
        </div>

        <form className="team-form" onSubmit={handleSubmit}>

          <div className="team-field">
            <label htmlFor="teamName">Team Name</label>
            <input
              id="teamName"
              type="text"
              placeholder="Enter your team name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              minLength={3}
              maxLength={50}
              required
            />
          </div>

          {/* Team Leader */}
          <div className="team-section">
            <div className="team-section-heading">
              <h2>Team Leader</h2>
              <span>YOU</span>
            </div>

            <div className="team-member-card leader-card">
              <input value={user?.name || ""} disabled />
              <input value={user?.email || ""} disabled />
              <p>Logged-in account · Team Leader</p>
            </div>
          </div>

          {/* Teammates */}
          <div className="team-section">
            <div className="team-section-heading">
              <h2>Team Members</h2>
              <span>{members.length + 1}/4 MEMBERS</span>
            </div>

            {members.map((member, index) => (
              <div className="team-member-card" key={index}>
                <div className="team-member-top">
                  <h3>Member {index + 2}</h3>

                  <button
                    type="button"
                    className="team-remove"
                    onClick={() => removeMember(index)}
                    aria-label={`Remove member ${index + 2}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Full name"
                  value={member.name}
                  onChange={(e) =>
                    updateMember(index, "name", e.target.value)
                  }
                  required
                />

                <input
                  type="email"
                  placeholder="Email address"
                  value={member.email}
                  onChange={(e) =>
                    updateMember(index, "email", e.target.value)
                  }
                  required
                />

                <input
                  type="tel"
                  placeholder="Phone number (optional)"
                  value={member.phone}
                  onChange={(e) =>
                    updateMember(index, "phone", e.target.value)
                  }
                />
              </div>
            ))}

            {members.length < 3 && (
              <button
                type="button"
                className="team-add-btn"
                onClick={addMember}
              >
                <Plus size={18} />
                Add Team Member
              </button>
            )}

            <p className="team-hint">
              Minimum 1 member · Maximum 4 members including
              the team leader.
            </p>
          </div>

          {error && (
            <div className="team-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="team-submit"
            disabled={loading}
          >
            {loading ? "Creating Team..." : "Create Team"}
          </button>

        </form>
      </div>
    </div>
  );
}
