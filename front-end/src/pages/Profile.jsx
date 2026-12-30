
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Pencil,
  Save,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import api from "../services/api";
import "../styles/profile.css";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: ""
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: ""
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await api.get("/api/auth/me");
        const user = response.data.user;

        setProfile(user);
        setFormData({
          name: user.name || "",
          email: user.email || ""
        });
      } catch (error) {
        setMessage({
          type: "error",
          text:
            error.response?.data?.message ||
            "Unable to load your profile."
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleEdit = () => {
    setFormData({
      name: profile.name || "",
      email: profile.email || ""
    });

    setMessage({ type: "", text: "" });
    setEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name || "",
      email: profile.email || ""
    });

    setEditing(false);
    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      setSaving(true);

      const response = await api.put(
        "/api/auth/profile",
        {
          name: formData.name,
          email: formData.email
        }
      );

      const updatedUser = response.data.user;

      setProfile(updatedUser);
      setFormData({
        name: updatedUser.name,
        email: updatedUser.email
      });

      setEditing(false);

      setMessage({
        type: "success",
        text: response.data.message || "Profile updated successfully."
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update your profile. Please try again."
      });
    } finally {
      setSaving(false);
    }
  };

  const formattedDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    : "Not available";

  if (loading) {
    return (
      <div className="profile-page profile-centered">
        <LoaderCircle className="profile-loader" size={34} />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page profile-centered">
        <AlertCircle size={34} />
        <p>{message.text || "Unable to load profile."}</p>
        <Link to="/login" className="profile-back-link">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <Link to="/dashboard" className="profile-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="profile-heading">
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        <div className="profile-card">

          <div className="profile-card-top">
            <div className="profile-avatar">
              <UserRound size={34} />
            </div>

            <div className="profile-user-heading">
              <h2>{profile.name}</h2>
              <span className="profile-role">
                <ShieldCheck size={14} />
                {profile.role === "admin" ? "Administrator" : "Participant"}
              </span>
            </div>

            {!editing && (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={handleEdit}
              >
                <Pencil size={15} />
                Edit Profile
              </button>
            )}
          </div>

          {message.text && (
            <div className={`profile-message ${message.type}`}>
              {message.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="profile-section-title">
              <h3>Personal Information</h3>
              <span>Your account details</span>
            </div>

            <div className="profile-fields">

              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <div className="profile-input-wrap">
                  <UserRound size={18} />
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing || saving}
                    minLength={2}
                    maxLength={60}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">Email Address</label>
                <div className="profile-input-wrap">
                  <Mail size={18} />
                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!editing || saving}
                    required
                  />
                </div>
              </div>

            </div>

            {editing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={16} className="profile-loader" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          <div className="profile-divider" />

          <div className="profile-section-title">
            <h3>Account Information</h3>
            <span>Read-only details</span>
          </div>

          <div className="profile-account-info">
            <div className="profile-info-item">
              <div className="profile-info-icon">
                <ShieldCheck size={18} />
              </div>
              <div>
                <span>Account Role</span>
                <strong>
                  {profile.role === "admin" ? "Administrator" : "Participant"}
                </strong>
              </div>
            </div>

            <div className="profile-info-item">
              <div className="profile-info-icon">
                <CalendarDays size={18} />
              </div>
              <div>
                <span>Member Since</span>
                <strong>{formattedDate}</strong>
              </div>
            </div>
          </div>

          <div className="profile-security-note">
            <ShieldCheck size={19} />
            <p>
              Your password and account role cannot be changed from this page.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;
