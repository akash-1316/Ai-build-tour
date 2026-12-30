
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createPalace } from "../scenes/palace";
import "../styles/tour.css";

const stops = [
  {
    number: "01",
    name: "Vizag",
    date: "Jan 30–31, 2027",
    status: "NOW OPEN",
    active: true,
  },
  {
    number: "02",
    name: "Next city",
    date: "Announcing soon",
    status: "COMING SOON",
    active: false,
  },
  {
    number: "03",
    name: "Next city",
    date: "Announcing soon",
    status: "COMING SOON",
    active: false,
  },
];

function PalaceModel() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      1,
      0.1,
      500
    );

    camera.position.set(48, 34, 57);
    camera.lookAt(0, 6, 13);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.8)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(
      new THREE.AmbientLight(0xffffff, 2)
    );

    scene.add(
      new THREE.HemisphereLight(
        0xc8f6ff,
        0x263449,
        1.4
      )
    );

    const mainLight = new THREE.DirectionalLight(
      0xffffff,
      3
    );

    mainLight.position.set(25, 45, 30);
    scene.add(mainLight);

    const cyanLight = new THREE.PointLight(
      0x22d4ee,
      70,
      100
    );

    cyanLight.position.set(-25, 15, 5);
    scene.add(cyanLight);

    // Your actual 3D palace model
    const palace = createPalace();

    palace.position.set(0, 0, 0);
    palace.rotation.y = -0.12;

    scene.add(palace);

    // Responsive camera
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      renderer.setSize(width, height, false);

      camera.aspect = width / height;

      if (width < 600) {
        camera.position.set(58, 43, 67);
        camera.fov = 43;
      } else {
        camera.position.set(48, 34, 57);
        camera.fov = 38;
      }

      camera.lookAt(0, 6, 13);
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    // Animation
    let animationFrame;
    let previousTime = 0;

    const animate = (time) => {
      animationFrame = requestAnimationFrame(animate);

      const delta = previousTime
        ? Math.min((time - previousTime) / 1000, 0.05)
        : 0;

      previousTime = time;

      palace.rotation.y += delta * 0.035;

      renderer.render(scene, camera);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div className="tour-model-canvas" ref={mountRef} />;
}

export default function Tour() {
  return (
    <section className="tour-section" id="tour">
      <div className="tour-grid-bg" />

      <div className="tour-container">

        {/* Heading and 3D model */}
        <div className="tour-intro">

          <div className="tour-heading">
            <div className="tour-eyebrow">
              <span>04</span>
              <span className="tour-eyebrow-line" />
              <span>TOUR</span>
            </div>

            <h2 className="tour-title">
              Vizag is the
              <br />
              <span>first stop.</span>
            </h2>

            <p className="tour-subtitle">
              One city at a time. More stops are on the way.
            </p>

            <div className="tour-model-label">
              <span className="tour-live-dot" />
              EXPLORE THE ARCHITECTURE
            </div>
          </div>

          <div className="tour-visual">
            <div className="tour-model-glow" />

            <div className="tour-model-frame">
              <div className="tour-model-topline">
                <span>3D DESTINATION MODEL</span>
                <span className="tour-model-live">
                  <i />
                  LIVE SCENE
                </span>
              </div>

              <PalaceModel />

              <div className="tour-model-caption">
                <span>ARCHITECTURE</span>
                <span>VIZAG TOUR · 2027</span>
              </div>
            </div>
          </div>

        </div>

        {/* Destination timeline */}
        <div className="tour-timeline">

          <div className="tour-progress-line">
            {stops.map((stop) => (
              <div
                key={stop.number}
                className={`tour-marker ${
                  stop.active ? "active" : ""
                }`}
              />
            ))}
          </div>

          <div className="tour-cards">
            {stops.map((stop) => (
              <article
                key={stop.number}
                className={`tour-card ${
                  stop.active ? "tour-card-active" : ""
                }`}
              >
                <span className="tour-card-number">
                  STOP {stop.number}
                </span>

                <h3>{stop.name}</h3>

                <p>{stop.date}</p>

                <div
                  className={`tour-status ${
                    stop.active ? "tour-status-active" : ""
                  }`}
                >
                  <span className="tour-status-dot" />
                  {stop.status}
                </div>
              </article>
            ))}
          </div>

        </div>

        <div className="tour-footer">
          <span>FOUNDERS TRIBE</span>
          <span>BUILD · CONNECT · EXPLORE</span>
        </div>

      </div>
    </section>
  );
}
