import React, { useMemo } from 'react';

/**
 * High-performance 3D Floating Education Particles Component
 * Renders education-themed items (Quill Feathers, Mortarboards, Diploma Scrolls,
 * Open Books, Academic Stars, and Honors Medals) gently drifting down across the homepage.
 */

// SVG Icon Definitions for Education Items
const GraduationCap = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="edu-svg">
    <path
      d="M24 8L44 18L24 28L4 18L24 8Z"
      fill="currentColor"
      fillOpacity="0.8"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M12 22.5V31C12 34.5 17 37 24 37C31 37 36 34.5 36 31V22.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M40 20V32C40 33 39 34 38 34"
      stroke="#f59e0b"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="38" cy="36" r="2.5" fill="#f59e0b" />
  </svg>
);

const DiplomaScroll = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="edu-svg">
    <rect
      x="10"
      y="12"
      width="28"
      height="24"
      rx="4"
      fill="currentColor"
      fillOpacity="0.8"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <line x1="16" y1="18" x2="32" y2="18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="16" y1="23" x2="30" y2="23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="16" y1="28" x2="26" y2="28" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
    {/* Ribbon badge */}
    <path d="M28 20V34L32 30L36 34V20" fill="#f59e0b" fillOpacity="0.9" />
    <circle cx="32" cy="22" r="3" fill="#d97706" />
  </svg>
);

const OpenBook = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="edu-svg">
    <path
      d="M24 14C20 11 13 11 8 13V35C13 33 20 33 24 36C28 33 35 33 40 35V13C35 11 28 11 24 14Z"
      fill="currentColor"
      fillOpacity="0.85"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <line x1="24" y1="14" x2="24" y2="36" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="19" x2="20" y2="19" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="12" y1="24" x2="19" y2="24" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="28" y1="19" x2="36" y2="19" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.6" />
    <line x1="29" y1="24" x2="36" y2="24" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.6" />
  </svg>
);

const QuillFeather = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="edu-svg">
    <path
      d="M38 7C36 11 33 14 28 16C22 18.5 17 22 14 27C11 32 9 37.5 8 42C10.5 40 14 36 19 32C24 28 29 23 33 17C37 11.5 38 7 38 7Z"
      fill="currentColor"
      fillOpacity="0.88"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path d="M14 27C20 23.5 27 18.5 34 11.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.9" />
    <path d="M8 42L6 44" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M22 19L18 17M26 22L21 22M30 26L24 28M16 35L12 37" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeOpacity="0.55" />
  </svg>
);

const AcademicStar = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="edu-svg">
    <path
      d="M24 4L27.8 18.2L42 22L27.8 25.8L24 40L20.2 25.8L6 22L20.2 18.2L24 4Z"
      fill="currentColor"
      fillOpacity="0.85"
      stroke="#f59e0b"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <circle cx="24" cy="22" r="3" fill="#f59e0b" fillOpacity="0.8" />
  </svg>
);

const HonorsMedal = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="edu-svg">
    <circle cx="24" cy="18" r="10" fill="currentColor" fillOpacity="0.85" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="24" cy="18" r="6.5" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="2 2" />
    <path d="M19 26L16 40L24 36L32 40L29 26" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

const ICONS = [
  QuillFeather,   // Circled in user reference image
  GraduationCap,  // Quintessential education/LMS
  DiplomaScroll,  // Certificate/diploma
  OpenBook,       // Learning/reading
  QuillFeather,   // Repeat feather for visual presence
  AcademicStar,   // Excellence
  HonorsMedal     // Achievement
];

const FallingEducationParticles = () => {
  // Pre-generate 18 particles with randomized parameters for natural organic drift
  const particles = useMemo(() => {
    return Array.from({ length: 18 }, (_, index) => {
      const IconComponent = ICONS[index % ICONS.length];
      const size = 26 + (index % 5) * 6; // 26px to 50px
      const left = 3 + (index * 5.4 + (index % 3) * 2) % 94; // Distributed 3% to 97%
      const duration = 12 + (index % 7) * 2.2; // 12s to 27s
      const delay = -((index * 1.8) % duration); // Immediate mid-air presence
      const swayDuration = 3.5 + (index % 4) * 0.9;
      const initialRotation = (index * 47) % 360;
      const isForeground = index % 3 === 0;
      const isBackground = index % 3 === 2;

      let opacity = 0.55;
      let blur = 'none';
      if (isForeground) {
        opacity = 0.72;
      } else if (isBackground) {
        opacity = 0.35;
        blur = 'blur(1.2px)';
      }

      return {
        id: index,
        IconComponent,
        size,
        left,
        duration,
        delay,
        swayDuration,
        initialRotation,
        opacity,
        blur,
        isForeground,
      };
    });
  }, []);

  return (
    <div className="edu-falling-container" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="edu-falling-track"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          <div
            className="edu-falling-sway"
            style={{
              animationDuration: `${p.swayDuration}s`,
              transform: `rotate(${p.initialRotation}deg)`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              filter: p.blur !== 'none'
                ? `${p.blur} drop-shadow(0 4px 10px rgba(0,0,0,0.06))`
                : 'drop-shadow(0 6px 14px rgba(15, 23, 42, 0.08)) drop-shadow(0 2px 4px rgba(245, 158, 11, 0.12))',
            }}
          >
            <p.IconComponent />
          </div>
        </div>
      ))}
    </div>
  );
};

export default FallingEducationParticles;
