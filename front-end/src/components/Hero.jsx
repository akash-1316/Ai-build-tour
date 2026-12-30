
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { mountHero } from "../scenes/hero";
import "../styles/hero.css";

const EVENT_DATE = new Date("2027-01-30T00:00:00+05:30");

function getTimeLeft() {
  const difference = Math.max(0, EVENT_DATE.getTime() - Date.now());

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

export default function Hero() {
  const sceneRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    if (!sceneRef.current) return;

    const cleanup = mountHero(sceneRef.current);

    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const countdown = [
    { value: timeLeft.days, label: "DAYS" },
    { value: timeLeft.hours, label: "HOURS" },
    { value: timeLeft.minutes, label: "MINS" },
    { value: timeLeft.seconds, label: "SECS" },
  ];

  return (
    <section className="hero" id="home">
      <div className="hero-grid-bg" />

      <div className="hero-container">
        <div className="hero-left">
          <div className="hero-eyebrow">
            <span className="hero-status-dot" />
            VIZAG EDITION <span>·</span> JAN 30 – 31, 2027
          </div>

          <h1 className="hero-title">
            AI Build
            <br />
            Tour
            <br />
            <span>2K27</span>
          </h1>

          <h2 className="hero-tagline">
            24 hours. One room. <span>Ship something real.</span>
          </h2>

          <p className="hero-description">
            Founders Tribe brings builders, founders and AI engineers
            together for an unforgettable experience of innovation,
            collaboration and building real-world products.
          </p>

          <div className="hero-buttons">
            <a href="/register" className="hero-primary-btn">
              Register Now <ArrowUpRight size={17} />
            </a>

            <a href="#tracks" className="hero-secondary-btn">
              Explore Tracks <ArrowDown size={16} />
            </a>
          </div>

          <div className="hero-countdown">
            {countdown.map((item) => (
              <div className="countdown-box" key={item.label}>
                <strong>{String(item.value).padStart(2, "0")}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-scene-glow" />

          <div className="hero-scene-circle">
            <div className="hero-scene" ref={sceneRef} />
          </div>

          <div className="hero-location-tag">
            <span className="hero-location-dot" />
            VIZAG · VISAKHAPATNAM
          </div>

          <div className="hero-scene-caption">
            WHERE IDEAS MEET THE OCEAN.
          </div>
        </div>
      </div>

      <div className="hero-ticker">
        <div className="hero-ticker-track">
          {Array.from({ length: 4 }).map((_, index) => (
            <span key={index}>
              <i /> ONE ROOM <b>·</b> VIZAG <b>·</b> BUILD <b>·</b>
              SHIP <b>·</b> DEMO <b>·</b> 24 HOURS <b>·</b>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
