import React, { useEffect, useState } from "react";

const RIBBON_COUNT = 6;
const CONFETTI_COUNT = 22;
const RIBBON_COLORS = [
  "#FFD700",
  "#FF69B4",
  "#00CFFF",
  "#8a1538",
  "#f3b6c6",
  "#7CFC00",
  "#FF6347",
  "#8A2BE2",
];
const CONFETTI_COLORS = [
  "#FFD700",
  "#FF69B4",
  "#00CFFF",
  "#8a1538",
  "#f3b6c6",
  "#7CFC00",
  "#FF6347",
  "#8A2BE2",
  "#fff",
];

function getRandom(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

// Curly SVG paths for ribbons
const CURLY_PATHS = [
  "M10,100 Q30,60 50,80 Q70,100 90,60 Q110,20 130,60",
  "M10,100 Q30,40 50,100 Q70,160 90,100 Q110,40 130,100",
  "M10,100 Q40,80 70,60 Q100,40 130,100",
  "M10,100 Q60,20 110,100 Q130,120 130,60",
  "M10,100 Q50,70 90,100 Q110,130 130,100",
  "M10,100 Q30,80 50,60 Q90,40 130,100",
];

const CelebrationRibbonsFromBoxAnimation: React.FC = () => {
  const [ribbons, setRibbons] = useState<any[]>([]);
  const [confetti, setConfetti] = useState<any[]>([]);

  useEffect(() => {
    // Ribbons
    const ribbonArr = Array.from({ length: RIBBON_COUNT }).map((_, i) => ({
      color: RIBBON_COLORS[i % RIBBON_COLORS.length],
      delay: getRandom(0, 0.3),
      duration: getRandom(1.2, 1.7),
      path: CURLY_PATHS[i % CURLY_PATHS.length],
      rotate: getRandom(-40, 40),
      scale: getRandom(0.9, 1.2),
      z: i,
    }));
    setRibbons(ribbonArr);
    // Confetti
    const confettiArr = Array.from({ length: CONFETTI_COUNT }).map((_, i) => ({
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: getRandom(0, 0.2),
      duration: getRandom(1.1, 1.6),
      size: getRandom(6, 13),
      angle: getRandom(-70, 70),
      distance: getRandom(90, 170),
      shape: Math.random() > 0.5 ? "rect" : "circle",
      z: i,
    }));
    setConfetti(confettiArr);
  }, []);

  return (
    <div
      style={{
        pointerEvents: "none",
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        zIndex: 12,
        overflow: "hidden",
      }}
    >
      {/* Box at bottom center */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 40,
          transform: "translateX(-50%)",
          width: 60,
          height: 40,
          background: "#fff",
          border: "3px solid #8a1538",
          borderRadius: 8,
          boxShadow: "0 4px 16px #0002",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 30,
            height: 8,
            background: "#f3b6c6",
            borderRadius: 4,
            marginTop: -12,
          }}
        />
      </div>
      {/* Ribbons */}
      {ribbons.map((r, i) => (
        <svg
          key={i}
          width={140}
          height={120}
          style={{
            position: "absolute",
            left: `calc(50% - 70px)`,
            bottom: 40,
            zIndex: 3 + r.z,
            transform: `rotate(${r.rotate}deg) scale(${r.scale})`,
            pointerEvents: "none",
            overflow: "visible",
            animation: `ribbon-burst ${r.duration}s ${r.delay}s both cubic-bezier(.4,1.4,.6,1)`,
          }}
        >
          <path
            d={r.path}
            stroke={r.color}
            strokeWidth={7}
            fill="none"
            style={{
              filter: `drop-shadow(0 0 8px ${r.color}88)`,
              opacity: 0.92,
            }}
          />
        </svg>
      ))}
      {/* Confetti */}
      {confetti.map((c, i) => {
        // Calculate end position using angle and distance
        const rad = (c.angle * Math.PI) / 180;
        const x = Math.cos(rad) * c.distance;
        const y = Math.sin(rad) * c.distance;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `calc(50% - ${c.size / 2}px)`,
              bottom: 60,
              width: c.size,
              height: c.size,
              zIndex: 4 + c.z,
              opacity: 0.9,
              animation:
                `confetti-burst ${c.duration}s ${c.delay}s both cubic-bezier(.4,1.4,.6,1)` +
                `, confetti-spin ${c.duration}s ${c.delay}s both`,
              transform: `translate(0,0)`,
            }}
          >
            {c.shape === "rect" ? (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: c.color,
                  borderRadius: 2,
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: c.color,
                  borderRadius: "50%",
                }}
              />
            )}
            <style>{`
              @keyframes confetti-burst {
                0% { opacity: 0; transform: translate(0,0) scale(1); }
                10% { opacity: 1; }
                80% { opacity: 1; }
                100% { opacity: 0; transform: translate(${x}px, -${c.distance}px) scale(0.8); }
              }
              @keyframes confetti-spin {
                0% { filter: brightness(1) }
                100% { filter: brightness(1.2) }
              }
            `}</style>
          </span>
        );
      })}
      <style>{`
        @keyframes ribbon-burst {
          0% {
            opacity: 0;
            transform: translateY(0) scale(1) rotate(var(--angle,0deg));
          }
          10% {
            opacity: 1;
          }
          80% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(-220px) scale(1.1) rotate(var(--angle,0deg));
          }
        }
      `}</style>
    </div>
  );
};

export default CelebrationRibbonsFromBoxAnimation;
