import React, { useEffect, useState } from "react";

const SPARKLE_COUNT = 24;

function getRandom(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

const SuccessSparkleAnimation: React.FC = () => {
  const [sparkles, setSparkles] = useState<any[]>([]);

  useEffect(() => {
    // Generate random sparkles
    const arr = Array.from({ length: SPARKLE_COUNT }).map((_, i) => ({
      left: getRandom(5, 95),
      top: getRandom(5, 95),
      size: getRandom(8, 18),
      delay: getRandom(0, 0.7),
      duration: getRandom(0.8, 1.6),
      rotate: getRandom(0, 360),
      color: ["#FFD700", "#f5d7de", "#f3b6c6", "#8a1538", "#fff"][
        Math.floor(Math.random() * 5)
      ],
    }));
    setSparkles(arr);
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
        zIndex: 10,
        overflow: "hidden",
      }}
    >
      {sparkles.map((s, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            transform: `rotate(${s.rotate}deg)`,
            animation: `sparkle-pop ${s.duration}s ${s.delay}s both`,
            opacity: 0.85,
            filter: "drop-shadow(0 0 6px #fff8)",
          }}
        >
          <svg width={s.size} height={s.size} viewBox="0 0 20 20" fill="none">
            <polygon
              points="10,0 12,7 19,7 13.5,11 15.5,18 10,14 4.5,18 6.5,11 1,7 8,7"
              fill={s.color}
            />
          </svg>
        </span>
      ))}
      <style>{`
        @keyframes sparkle-pop {
          0% { opacity: 0; transform: scale(0.2) rotate(var(--angle,0deg)); }
          60% { opacity: 1; transform: scale(1.2) rotate(var(--angle,0deg)); }
          100% { opacity: 0; transform: scale(0.7) rotate(var(--angle,0deg)); }
        }
      `}</style>
    </div>
  );
};

export default SuccessSparkleAnimation;
