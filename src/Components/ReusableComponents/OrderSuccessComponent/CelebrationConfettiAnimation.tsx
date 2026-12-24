import { useEffect, useState } from "react";
import styles from "./OrderSuccess.module.css";

const PETAL_COUNT = 30;
const COLORS = ["#f3d9a4", "#d9b26a", "#c23a62", "#8a1538", "#f3b6c6"];

const between = (min: number, max: number) => Math.random() * (max - min) + min;

/** Petals falling once over the page. Made after mount: they are random. */
const CelebrationConfettiAnimation = () => {
  const [petals, setPetals] = useState<React.CSSProperties[]>([]);

  useEffect(() => {
    setPetals(
      Array.from({ length: PETAL_COUNT }, (_, index) => {
        const size = between(9, 17);
        return {
          left: `${between(0, 97)}%`,
          width: size,
          height: size,
          background: COLORS[index % COLORS.length],
          animationDuration: `${between(3, 5)}s`,
          animationDelay: `${between(0.2, 1.8)}s`,
        };
      }),
    );
  }, []);

  return (
    <div aria-hidden className={styles.petals}>
      {petals.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </div>
  );
};

export default CelebrationConfettiAnimation;
