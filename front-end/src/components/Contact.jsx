
import { useEffect, useRef } from "react";
import * as THREE from "three";

import {
  ArrowUpRight,
  Mail,
  Camera,
  BriefcaseBusiness,
  Send,
} from "lucide-react";

import { createLighthouse } from "../scenes/lighthouse";
import "../styles/contact.css";

function LighthouseModel() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let lighthouse;
    let animationFrame = null;
    let isVisible = false;
    let contextLost = false;
    let disposed = false;

    let previousTime = 0;
    let elapsedTime = 0;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      1,
      0.1,
      200
    );

    camera.position.set(24, 17, 34);
    camera.lookAt(0, 6, -2);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      console.error("Unable to initialize Lighthouse WebGL:", error);
      return;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.25)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(
      new THREE.AmbientLight(0xffffff, 1.8)
    );

    const hemisphere = new THREE.HemisphereLight(
      0xc8f6ff,
      0x263449,
      1.3
    );

    scene.add(hemisphere);

    const mainLight = new THREE.DirectionalLight(
      0xffffff,
      2.5
    );

    mainLight.position.set(15, 30, 20);
    scene.add(mainLight);

    const cyanLight = new THREE.PointLight(
      0x22d4ee,
      35,
      70
    );

    cyanLight.position.set(-12, 10, 8);
    scene.add(cyanLight);

    // Original lighthouse model
    lighthouse = createLighthouse();
    scene.add(lighthouse);

    // Resize canvas
    const resize = () => {
      if (disposed) return;

      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      renderer.setSize(width, height, false);

      camera.aspect = width / height;

      if (width < 500) {
        camera.position.set(27, 19, 39);
        camera.fov = 43;
      } else {
        camera.position.set(24, 17, 34);
        camera.fov = 38;
      }

      camera.lookAt(0, 6, -2);
      camera.updateProjectionMatrix();

      if (isVisible && !contextLost) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    resize();

    // Animation using requestAnimationFrame timestamp
    const animate = (time) => {
      animationFrame = null;

      if (!isVisible || contextLost || disposed) {
        return;
      }

      const delta = previousTime
        ? Math.min((time - previousTime) / 1000, 0.05)
        : 0;

      previousTime = time;
      elapsedTime += delta;

      // Preserve the original lighthouse animation
      if (
        lighthouse &&
        typeof lighthouse.userData.update === "function"
      ) {
        lighthouse.userData.update(elapsedTime);
      }

      renderer.render(scene, camera);

      animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (
        isVisible &&
        !contextLost &&
        !disposed &&
        animationFrame === null
      ) {
        previousTime = 0;
        animationFrame = requestAnimationFrame(animate);
      }
    };

    const stopAnimation = () => {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    };

    // Render only while Contact section is visible
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;

        if (isVisible) {
          startAnimation();
        } else {
          stopAnimation();
        }
      },
      {
        threshold: 0.05,
      }
    );

    visibilityObserver.observe(container);

    // WebGL context handling
    const handleContextLost = (event) => {
      event.preventDefault();

      contextLost = true;
      stopAnimation();

      console.warn("Lighthouse WebGL context lost.");
    };

    const handleContextRestored = () => {
      contextLost = false;
      previousTime = 0;

      if (isVisible) {
        startAnimation();
      }
    };

    renderer.domElement.addEventListener(
      "webglcontextlost",
      handleContextLost
    );

    renderer.domElement.addEventListener(
      "webglcontextrestored",
      handleContextRestored
    );

    return () => {
      disposed = true;

      stopAnimation();

      visibilityObserver.disconnect();
      resizeObserver.disconnect();

      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );

      renderer.domElement.removeEventListener(
        "webglcontextrestored",
        handleContextRestored
      );

      // Dispose lighthouse geometries and materials
      if (lighthouse) {
        lighthouse.traverse((object) => {
          if (object.isMesh) {
            object.geometry?.dispose();

            const materials = Array.isArray(object.material)
              ? object.material
              : [object.material];

            materials.forEach((material) => {
              if (material) {
                Object.values(material).forEach((value) => {
                  if (value?.isTexture) {
                    value.dispose();
                  }
                });

                material.dispose();
              }
            });
          }
        });

        scene.remove(lighthouse);
      }

      scene.clear();

      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="contact-model-canvas"
      ref={mountRef}
    />
  );
}

export default function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-grid-bg" />

      <div className="contact-container">

        {/* Heading */}
        <div className="contact-heading">
          <div className="contact-eyebrow">
            <span>06</span>
            <span className="contact-eyebrow-line" />
            <span>GET IN TOUCH</span>
          </div>

          <h2>
            Let's build
            <br />
            something <span>together.</span>
          </h2>

          <p>
            Have questions about AI Build Tour 2K27?
            Want to collaborate, partner or become part
            of the experience? We'd love to hear from you.
          </p>
        </div>

        <div className="contact-content">

          {/* Left side */}
          <div className="contact-left">

            {/* Contact details */}
            <div className="contact-details">

              <a
                href="mailto:YOUR_EMAIL@example.com"
                className="contact-detail"
              >
                <span className="contact-detail-icon">
                  <Mail size={19} />
                </span>

                <span>
                  <small>EMAIL US</small>
                  <strong>YOUR_EMAIL@example.com</strong>
                </span>

                <ArrowUpRight size={17} />
              </a>

              <a
                href="https://www.instagram.com/founderstribe/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-detail"
              >
                <span className="contact-detail-icon">
                  <Camera size={19} />
                </span>

                <span>
                  <small>FOLLOW US</small>
                  <strong>Founders Tribe</strong>
                </span>

                <ArrowUpRight size={17} />
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-detail"
              >
                <span className="contact-detail-icon">
                  <BriefcaseBusiness size={19} />
                </span>

                <span>
                  <small>CONNECT WITH US</small>
                  <strong>LinkedIn</strong>
                </span>

                <ArrowUpRight size={17} />
              </a>

            </div>

            {/* Contact form */}
            <div className="contact-form-card">

              <div className="contact-form-heading">
                <h3>Send us a message</h3>

                <p>
                  We'll get back to you as soon as possible.
                </p>
              </div>

              <form
                className="contact-form"
                action="https://formspree.io/f/YOUR_FORM_ID"
                method="POST"
              >
                <div className="contact-input-row">

                  <div className="contact-field">
                    <label htmlFor="contact-name">
                      YOUR NAME
                    </label>

                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      placeholder="Enter your name"
                      required
                    />
                  </div>

                  <div className="contact-field">
                    <label htmlFor="contact-email">
                      EMAIL ADDRESS
                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                </div>

                <div className="contact-field">
                  <label htmlFor="contact-subject">
                    SUBJECT
                  </label>

                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    placeholder="What would you like to discuss?"
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-message">
                    MESSAGE
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows="4"
                    placeholder="Write your message here..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="contact-submit"
                >
                  Send Message
                  <Send size={16} />
                </button>

              </form>
            </div>

          </div>

          {/* Right side: Lighthouse */}
          <div className="contact-right">

            <div className="contact-model-glow" />

            <div className="contact-model-frame">

              <div className="contact-model-top">
                <span>THE LIGHTHOUSE</span>

                <span className="contact-model-live">
                  <i />
                  3D INTERACTIVE
                </span>
              </div>

              <LighthouseModel />

              <div className="contact-model-bottom">
                <span>GUIDING THE NEXT GENERATION</span>
                <span>VIZAG · INDIA</span>
              </div>

            </div>

            <div className="contact-model-caption">
              <span className="contact-caption-dot" />
              IDEAS NEED DIRECTION. BUILDERS NEED COMMUNITY.
            </div>

          </div>

        </div>

        {/* Bottom footer */}
        <div className="contact-bottom">
          <span>FOUNDERS TRIBE PRESENTS</span>
          <span>AI BUILD TOUR 2K27 · VIZAG</span>
        </div>

      </div>
    </section>
  );
}
