
import {
  BrainCircuit,
  Bot,
  ShieldCheck,
  Wallet,
  Cloud,
  Cpu,
  ArrowUpRight
} from "lucide-react";

import "../styles/tracks.css";

const tracks = [
  {
    number: "01",
    title: "Artificial Intelligence",
    description:
      "Build intelligent systems that learn, adapt and solve real-world problems.",
    icon: BrainCircuit,
    tag: "INTELLIGENCE"
  },
  {
    number: "02",
    title: "Robotics",
    description:
      "Bring ideas to life through automation, smart machines and robotics.",
    icon: Bot,
    tag: "AUTOMATION"
  },
  {
    number: "03",
    title: "Cybersecurity",
    description:
      "Create innovative solutions that protect systems, networks and data.",
    icon: ShieldCheck,
    tag: "SECURITY"
  },
  {
    number: "04",
    title: "FinTech",
    description:
      "Reimagine financial experiences with technology and digital innovation.",
    icon: Wallet,
    tag: "FINANCE"
  },
  {
    number: "05",
    title: "Cloud & Web",
    description:
      "Develop scalable digital products and next-generation web experiences.",
    icon: Cloud,
    tag: "DIGITAL"
  },
  {
    number: "06",
    title: "Emerging Tech",
    description:
      "Experiment with new technologies and build something unexpected.",
    icon: Cpu,
    tag: "FUTURE TECH"
  }
];

export default function Tracks() {
  return (
    <section className="tracks-section" id="tracks">
      <div className="tracks-container">

        <div className="tracks-heading">
          <div>
            <span className="tracks-label">
               EXPLORE THE TRACKS
            </span>

            <h2>
              PICK YOUR
              <span> FRONTIER.</span>
            </h2>
          </div>

          <p>
            Different perspectives. Different technologies.
            One mission — build something that matters.
          </p>
        </div>

        <div className="tracks-grid">
          {tracks.map((track) => {
            const Icon = track.icon;

            return (
              <article className="track-card" key={track.number}>
                <div className="track-card-top">
                  <span className="track-number">
                    / {track.number}
                  </span>

                  <span className="track-tag">
                    {track.tag}
                  </span>
                </div>

                <div className="track-icon">
                  <Icon size={30} strokeWidth={1.5} />
                </div>

                <div className="track-card-bottom">
                  <div>
                    <h3>{track.title}</h3>
                    <p>{track.description}</p>
                  </div>

                  <span className="track-arrow">
                    <ArrowUpRight size={21} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="tracks-footer">
          <span>ONE EVENT. ENDLESS POSSIBILITIES.</span>
          <span>AI BUILD TOUR 2K27 · VIZAG</span>
        </div>

      </div>
    </section>
  );
}
