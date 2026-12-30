
import Team from "../models/Team.js";

// Create a team
export const createTeam = async (req, res) => {
  try {
    const { teamName, members = [] } = req.body;

    if (!teamName || typeof teamName !== "string" || !teamName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required."
      });
    }

    if (!Array.isArray(members)) {
      return res.status(400).json({
        success: false,
        message: "Members must be an array."
      });
    }

    // Automatically include the logged-in leader
    const leader = {
      name: req.user.name,
      email: req.user.email.toLowerCase(),
      phone: "",
      isLeader: true
    };

    const teamMembers = members.map((member) => ({
      name: typeof member.name === "string" ? member.name.trim() : "",
      email: typeof member.email === "string"
        ? member.email.trim().toLowerCase()
        : "",
      phone: typeof member.phone === "string"
        ? member.phone.trim()
        : "",
      isLeader: false
    }));

    const allMembers = [leader, ...teamMembers];

    // Team size: minimum 1, maximum 4 including leader
    if (allMembers.length < 1 || allMembers.length > 4) {
      return res.status(400).json({
        success: false,
        message: "Team size must be between 1 and 4 members."
      });
    }

    // Validate teammate details
    for (const member of teamMembers) {
      if (!member.name || !member.email) {
        return res.status(400).json({
          success: false,
          message: "Every teammate must have a name and email."
        });
      }

      if (member.name.length < 2 || member.name.length > 60) {
        return res.status(400).json({
          success: false,
          message: "Member names must be between 2 and 60 characters."
        });
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email);

      if (!emailValid) {
        return res.status(400).json({
          success: false,
          message: `Invalid email address: ${member.email}`
        });
      }
    }

    // Prevent duplicate email addresses within the team
    const emails = allMembers.map((member) => member.email);

    if (new Set(emails).size !== emails.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate email addresses are not allowed."
      });
    }

    // IMPORTANT: Use req.user.id, not req.user._id
    const existingTeam = await Team.findOne({
      leader: req.user.id
    });

    if (existingTeam) {
      return res.status(409).json({
        success: false,
        message: "You have already created a team."
      });
    }

    const team = await Team.create({
      teamName: teamName.trim(),
      leader: req.user.id,
      members: allMembers
    });

    return res.status(201).json({
      success: true,
      message: "Team created successfully.",
      team
    });

  } catch (error) {
    console.error("Create team error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already created a team."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create team.",
      error: process.env.NODE_ENV === "development"
        ? error.message
        : undefined
    });
  }
};

// Get logged-in user's team
export const getMyTeam = async (req, res) => {
  try {
    const team = await Team.findOne({
      leader: req.user.id
    });

    return res.status(200).json({
      success: true,
      team
    });

  } catch (error) {
    console.error("Get team error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch team details."
    });
  }
};

// Admin: Get all registered teams
export const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("leader", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: teams.length,
      teams
    });

  } catch (error) {
    console.error("Get all teams error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch teams."
    });
  }
};
