import React, { useEffect, useState } from "react";

const CONFETTI_COUNT = 36;
const COLORS = [
  "#FFD700",
  "#FF69B4",
  "#00CFFF",
  "#8a1538",
  "#f3b6c6",
  "#7CFC00",
  "#FF6347",
  "#8A2BE2",
];

function getRandom(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

const CelebrationConfettiAnimation: React.FC = () => {
  const [confetti, setConfetti] = useState<any[]>([]);

  useEffect(() => {
    const arr = Array.from({ length: CONFETTI_COUNT }).map((_, i) => ({
      left: getRandom(0, 100),
      size: getRandom(8, 18),
      delay: getRandom(0, 0.7),
      duration: getRandom(1.8, 2.8),
      rotate: getRandom(0, 360),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      fallDistance: getRandom(60, 90),
      shape: Math.random() > 0.5 ? "rect" : "circle",
    }));
    setConfetti(arr);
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
        zIndex: 11,
        overflow: "hidden",
      }}
    >
      {confetti.map((c, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${c.left}%`,
            top: 0,
            width: c.size,
            height: c.size,
            opacity: 0.85,
            animation: `confetti-fall ${c.duration}s ${c.delay}s both`,
            transform: `rotate(${c.rotate}deg)`,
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
        </span>
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% { opacity: 0; transform: translateY(-20px) scale(1) rotate(0deg); }
          10% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; transform: translateY(80vh) scale(0.8) rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default CelebrationConfettiAnimation;
