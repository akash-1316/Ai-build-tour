
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import "../styles/navbar.css";

const navLinks = [
  { name: "About", href: "#about" },
  { name: "Tracks", href: "#tracks" },
  { name: "Schedule", href: "#schedule" },
  { name: "Vizag Tour", href: "#tour" },
  { name: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const location = useLocation();
  const navigate = useNavigate();

  // Navbar background on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track active section on the main website
  useEffect(() => {
    if (location.pathname !== "/") return;

    const sections = [
      "home",
      "about",
      "tracks",
      "schedule",
      "tour",
      "contact",
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
      }
    );

    sections.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  // Close mobile menu on Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Navigate to a section on the homepage
  const handleNavigation = (href) => {
    setMenuOpen(false);

    if (location.pathname !== "/") {
      navigate("/");
      
      // Wait for the homepage to render before scrolling
      setTimeout(() => {
        const target = document.querySelector(href);

        if (target) {
          target.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);

      return;
    }

    const target = document.querySelector(href);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // Navigate to registration
  const handleRegister = () => {
    setMenuOpen(false);
    navigate("/register");
  };

  return (
    <>
      <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-container">

          {/* Brand */}
          <a
            href="#home"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              handleNavigation("#home");
            }}
          >
            <img
              src="/images/logo.png"
              alt="Founders Tribe Logo"
              className="nav-logo"
            />

            <span className="nav-brand-divider"></span>

            <div className="nav-brand-text">
              <span className="nav-brand-name">FOUNDERS TRIBE</span>
              <span className="nav-brand-subtitle">PRESENTS</span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="nav-links">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className={`nav-link ${
                  activeSection === link.href.slice(1) ? "active" : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigation(link.href);
                }}
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <button
            type="button"
            className="nav-cta"
            onClick={handleRegister}
          >
            <span>Register Now</span>
            <ArrowUpRight size={16} />
          </button>

          {/* Mobile Menu Button */}
          <button
            className="nav-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className={`mobile-nav ${menuOpen ? "show" : ""}`}>
        <div className="mobile-nav-content">

          <div className="mobile-nav-heading">
            <span>EXPLORE</span>
            <span className="mobile-nav-edition">AI BUILD TOUR 2K27</span>
          </div>

          <nav className="mobile-nav-links">
            {navLinks.map((link, index) => (
              <a
                key={link.name}
                href={link.href}
                className={`mobile-nav-link ${
                  activeSection === link.href.slice(1) ? "active" : ""
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigation(link.href);
                }}
              >
                <span className="mobile-nav-number">
                  0{index + 1}
                </span>

                <span>{link.name}</span>

                <ArrowUpRight size={19} />
              </a>
            ))}
          </nav>

          <div className="mobile-nav-footer">
            <span>BUILT FOR THE NEXT GENERATION.</span>
            <span>VIZAG · 2027</span>
          </div>

          {/* Mobile Register CTA */}
          <button
            type="button"
            className="mobile-nav-cta"
            onClick={handleRegister}
          >
            Register Now <ArrowUpRight size={18} />
          </button>

        </div>
      </div>
    </>
  );
};

export default Navbar;
