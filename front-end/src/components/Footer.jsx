
import {
  ArrowUpRight,
  ArrowUp,
  Camera,
  BriefcaseBusiness,
  Mail,
  MapPin,
} from "lucide-react";

import "../styles/footer.css";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const footerLinks = [
    { name: "About", href: "#about" },
    { name: "Tracks", href: "#tracks" },
    { name: "Schedule", href: "#schedule" },
    { name: "Vizag Tour", href: "#tour" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <footer className="site-footer">
      <div className="footer-glow" />

      <div className="footer-container">
        <div className="footer-main">

          {/* Brand */}
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              <img
                src="/images/logo.png"
                alt="Founders Tribe"
              />

              <span className="footer-logo-divider" />

              <span className="footer-brand-text">
                <strong>FOUNDERS TRIBE</strong>
                <small>P R E S E N T S</small>
              </span>
            </a>

            <p>
              Bringing builders, founders and AI enthusiasts
              together to turn ambitious ideas into real-world
              products.
            </p>

            <div className="footer-socials">
              <a
                href="https://www.instagram.com/founderstribe/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
              >
                <Camera size={18} />
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <BriefcaseBusiness size={18} />
              </a>

              <a
                href="mailto:YOUR_EMAIL@example.com"
                aria-label="Email"
                title="Email"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="footer-column">
            <h4>EXPLORE</h4>

            {footerLinks.map((link) => (
              <a key={link.name} href={link.href}>
                {link.name}
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>

          {/* Event details */}
          <div className="footer-column footer-event">
            <h4>THE EVENT</h4>

            <span className="footer-event-title">
              AI BUILD TOUR 2K27
            </span>

            <div className="footer-info">
              <MapPin size={16} />
              <span>Visakhapatnam, Andhra Pradesh</span>
            </div>

            <div className="footer-info">
              <Mail size={16} />
              <a href="mailto:YOUR_EMAIL@example.com">
                Contact the team
              </a>
            </div>

            <span className="footer-event-date">
              JANUARY 30–31, 2027
            </span>
          </div>

        </div>

        {/* Highlight */}
        <div className="footer-highlight">
          <span>HAVE AN IDEA?</span>
          <strong>Let's make it real.</strong>

          <a href="#contact">
            Get in touch
            <ArrowUpRight size={17} />
          </a>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Founders Tribe.
            All rights reserved.
          </p>

          <p className="footer-built">
            BUILT FOR BUILDERS
            <span>·</span>
            VIZAG, INDIA
          </p>

          <button
            className="footer-top-button"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            BACK TO TOP
            <ArrowUp size={15} />
          </button>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
