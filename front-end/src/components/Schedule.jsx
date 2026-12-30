
import { useState } from "react";
import {
  Clock3,
  Coffee,
  Code2,
  Users,
  Mic2,
  Trophy,
  Utensils,
  Moon,
  Flag,
  Zap,
  MessageCircle,
  Footprints,
  Gamepad2,
  BriefcaseBusiness,
  Camera,
  Sparkles,
} from "lucide-react";

import "../styles/schedule.css";

const schedulePhases = [
  {
    id: "morning",
    number: "01",
    day: "DAY 01",
    date: "JAN 30, 2027",
    title: "The Build Begins",
    subtitle: "SATURDAY · MORNING",
    description:
      "Ideas turn into action. Meet your community, discover your tracks and start building.",
    events: [
      { time: "07:30 AM", title: "Check-in", detail: "Welcome, registration and participant check-in.", icon: Users },
      { time: "09:00 AM", title: "Inauguration", detail: "Official opening of AI Build Tour 2K27.", icon: Flag },
      { time: "09:40 AM", title: "Rules, Tracks & Team Matching", detail: "Understand the challenge, explore tracks and connect with teams.", icon: BriefcaseBusiness },
      { time: "10:00 AM", title: "HACKING BEGINS", detail: "The 24-hour build challenge officially starts.", icon: Code2, highlight: true },
      { time: "10:15 AM", title: "Expo Opens & Builder Talk", detail: "Explore the expo and hear from builders.", icon: Mic2 },
      { time: "10:30 AM", title: "Chai Chat", detail: "Take a break and connect with fellow builders.", icon: Coffee },
      { time: "11:00 AM", title: "Two Minutes of Silence", detail: "A moment of reflection.", icon: Clock3 },
      { time: "11:05 AM", title: "Demo Drops & Mentor Round 1", detail: "Share early progress and get guidance from mentors.", icon: MessageCircle },
      { time: "11:45 AM", title: "Startup Showcase", detail: "Discover ideas, products and startup journeys.", icon: Sparkles },
      { time: "12:30 PM", title: "Chai Chat", detail: "Refresh, recharge and network.", icon: Coffee },
      { time: "01:15 PM", title: "Lunch", detail: "Lunch break for all participants.", icon: Utensils },
    ],
  },
  {
    id: "afternoon",
    number: "02",
    day: "DAY 01",
    date: "JAN 30, 2027",
    title: "Build Without Limits",
    subtitle: "SATURDAY · AFTERNOON & NIGHT",
    description:
      "Keep the momentum alive with builder talks, networking, challenges and late-night collaboration.",
    events: [
      { time: "02:15 PM", title: "Build Walk", detail: "Explore what other teams are creating.", icon: Footprints },
      { time: "02:30 PM", title: "Internship Fair Opens", detail: "Connect with opportunities and industry representatives.", icon: BriefcaseBusiness },
      { time: "03:15 PM", title: "Chai Chat", detail: "A quick refresh and networking break.", icon: Coffee },
      { time: "04:00 PM", title: "Prompt Battle", detail: "Put your creativity and prompting skills to the test.", icon: Zap },
      { time: "04:30 PM", title: "Builder Talk", detail: "Learn from people building real-world products.", icon: Mic2 },
      { time: "05:00 PM", title: "Chai Chat: Fail Stories", detail: "Real stories, lessons and unexpected failures.", icon: MessageCircle },
      { time: "05:30 PM", title: "Day Close & Networking", detail: "Connect, exchange ideas and recharge.", icon: Users },
      { time: "07:00 PM", title: "CHECKPOINT 1", detail: "First major progress checkpoint for teams.", icon: Flag, highlight: true },
      { time: "08:30 PM", title: "Dinner & Open Mic", detail: "Dinner, entertainment and an open stage.", icon: Utensils },
      { time: "10:00 PM", title: "Mentor Round 2", detail: "Get feedback and guidance for the next stage.", icon: MessageCircle },
      { time: "11:30 PM", title: "Midnight Jam", detail: "Late-night creativity and collaboration.", icon: Code2 },
    ],
  },
  {
    id: "finals",
    number: "03",
    day: "DAY 02",
    date: "JAN 31, 2027",
    title: "The Final Push",
    subtitle: "SUNDAY · OVERNIGHT & FINALS",
    description:
      "One final push. Fix the bugs, freeze the code, present your creation and celebrate the winners.",
    events: [
      { time: "12:30 AM", title: "Late Night Snacks & Game Zone", detail: "Recharge with snacks and fun activities.", icon: Gamepad2 },
      { time: "02:00 AM", title: "Quiet Hours", detail: "A quieter environment to focus and rest.", icon: Moon },
      { time: "03:00 AM", title: "Bug Bash", detail: "Test, debug and polish your product.", icon: Code2 },
      { time: "04:00 AM", title: "CHECKPOINT 2", detail: "Final progress checkpoint before the last stretch.", icon: Flag, highlight: true },
      { time: "06:30 AM", title: "Wake-up Walk & Tea", detail: "Start the morning with a refreshing walk and tea.", icon: Coffee },
      { time: "07:30 AM", title: "Breakfast", detail: "Breakfast before the final evaluation.", icon: Utensils },
      { time: "10:00 AM", title: "CODE FREEZE & JUDGES VISIT", detail: "Development ends. Judges visit teams for evaluation.", icon: Code2, highlight: true },
      { time: "11:00 AM", title: "FINALS ON STAGE", detail: "Finalist teams present their projects.", icon: Trophy, highlight: true },
      { time: "11:50 AM", title: "Tea & Fun Winners", detail: "A final refresh and celebration.", icon: Coffee },
      { time: "12:05 PM", title: "Awards & Group Photo", detail: "Celebrate the winners and capture the memories.", icon: Camera, highlight: true },
      { time: "12:30 PM", title: "Closing Ceremony", detail: "Official conclusion of AI Build Tour 2K27.", icon: Flag },
    ],
  },
];

export default function Schedule() {
  const [activePhase, setActivePhase] = useState("morning");

  const selectedPhase = schedulePhases.find(
    (phase) => phase.id === activePhase
  );

  return (
    <section className="schedule-section" id="schedule">
      <div className="schedule-grid-bg" />

      <div className="schedule-container">

        {/* Section heading */}
        <div className="schedule-heading">
          <div className="schedule-eyebrow">
            <span className="schedule-dot" />
            THE EVENT TIMELINE
            <span className="schedule-eyebrow-line" />
          </div>

          <h2>
            24 HOURS.
            <br />
            <span>THREE PHASES.</span>
            <br />
            ONE BUILD.
          </h2>

          <p>
            From the first idea to the final demo. Every moment has a purpose.
            Explore the complete journey of AI Build Tour 2K27.
          </p>
        </div>

        {/* Schedule information */}
        <div className="schedule-overview">
          <div className="schedule-overview-item">
            <span className="overview-label">EVENT DATES</span>
            <strong>30 — 31 JAN 2027</strong>
          </div>

          <div className="schedule-overview-divider" />

          <div className="schedule-overview-item">
            <span className="overview-label">BUILD CHALLENGE</span>
            <strong>24 HOURS</strong>
          </div>

          <div className="schedule-overview-divider" />

          <div className="schedule-overview-item">
            <span className="overview-label">LOCATION</span>
            <strong>VISAKHAPATNAM</strong>
          </div>
        </div>

        {/* Phase selector */}
        <div className="schedule-tabs">
          {schedulePhases.map((phase) => (
            <button
              key={phase.id}
              className={`schedule-tab ${
                activePhase === phase.id ? "active" : ""
              }`}
              onClick={() => setActivePhase(phase.id)}
              type="button"
            >
              <span className="schedule-tab-number">{phase.number}</span>

              <span className="schedule-tab-content">
                <strong>{phase.title}</strong>
                <small>{phase.subtitle}</small>
              </span>

              <span className="schedule-tab-arrow">↗</span>
            </button>
          ))}
        </div>

        {/* Active phase details */}
        <div className="schedule-phase-header">
          <div>
            <span className="schedule-phase-date">
              {selectedPhase.day} / {selectedPhase.date}
            </span>

            <h3>{selectedPhase.title}</h3>
            <p>{selectedPhase.description}</p>
          </div>

          <div className="schedule-event-count">
            <strong>
              {String(selectedPhase.events.length).padStart(2, "0")}
            </strong>
            <span>EVENTS</span>
          </div>
        </div>

        {/* Timeline */}
        <div className="schedule-timeline">
          {selectedPhase.events.map((event, index) => {
            const EventIcon = event.icon;

            return (
              <div
                className={`schedule-event ${
                  event.highlight ? "highlight" : ""
                }`}
                key={`${selectedPhase.id}-${event.time}-${event.title}`}
              >
                <div className="schedule-event-time">
                  {event.time}
                </div>

                <div className="schedule-event-marker">
                  <span className="schedule-event-icon">
                    <EventIcon size={17} strokeWidth={1.8} />
                  </span>
                </div>

                <div className="schedule-event-card">
                  <div className="schedule-event-card-top">
                    <div>
                      {event.highlight && (
                        <span className="schedule-featured-label">
                          FEATURED MOMENT
                        </span>
                      )}

                      <h4>{event.title}</h4>
                    </div>

                    <span className="schedule-event-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <p>{event.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="schedule-footer">
          <div className="schedule-footer-icon">
            <Clock3 size={19} />
          </div>

          <div>
            <strong>THE BUILD NEVER STOPS.</strong>
            <p>
              Hacking begins on January 30 at 10:00 AM and continues
              until January 31 at 10:00 AM.
            </p>
          </div>

          <span className="schedule-footer-tag">24H CHALLENGE</span>
        </div>

      </div>
    </section>
  );
}
