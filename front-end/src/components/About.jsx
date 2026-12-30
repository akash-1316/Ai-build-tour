
import "../styles/about.css";
import { Lightbulb, Code2, Rocket, Users } from "lucide-react";

const highlights = [
  {
    icon: Lightbulb,
    title: "IDEATE",
    description: "Turn bold ideas into practical solutions."
  },
  {
    icon: Code2,
    title: "BUILD",
    description: "Collaborate and create working prototypes."
  },
  {
    icon: Rocket,
    title: "SHIP",
    description: "Present your creation and make an impact."
  },
  {
    icon: Users,
    title: "CONNECT",
    description: "Meet builders, mentors and innovators."
  }
];

export default function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-container">

        <div className="about-heading">
          <span className="about-label">
             ABOUT THE EXPERIENCE
          </span>

          <h2>
            MORE THAN A HACKATHON.
            <span>A BUILDING EXPERIENCE.</span>
          </h2>

          <p>
            AI Build Tour 2K27 brings together developers,
            designers and innovators to turn ambitious ideas
            into real-world solutions.
          </p>
        </div>

        <div className="about-content">
          <div className="about-description">
            <span className="about-side-label">THE EXPERIENCE</span>

            <h3>
              Don't just think about the future.
              <span> Build it.</span>
            </h3>

            <p>
              Step into an environment designed for experimentation,
              collaboration and innovation. Work with passionate
              creators, solve meaningful challenges and bring your
              ideas to life.
            </p>

            <div className="about-stats">
              <div>
                <strong>24H</strong>
                <span>BUILDING EXPERIENCE</span>
              </div>
              <div>
                <strong>01</strong>
                <span>BUILDER COMMUNITY</span>
              </div>
            </div>
          </div>

          <div className="about-highlights">
            {highlights.map((item, index) => {
              const Icon = item.icon;

              return (
                <div className="about-card" key={item.title}>
                  <span className="about-card-number">
                    0{index + 1}
                  </span>

                  <div className="about-card-icon">
                    <Icon size={23} />
                  </div>

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
