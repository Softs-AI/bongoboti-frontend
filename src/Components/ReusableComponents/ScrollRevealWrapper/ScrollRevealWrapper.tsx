"use client";
import React from "react";
import { useInView } from "react-intersection-observer";

interface ScrollRevealWrapperProps {
  children: React.ReactNode;
}

// ✅ Replaced framer-motion with CSS transitions — saves ~60KB from bundle
const ScrollRevealWrapper: React.FC<ScrollRevealWrapperProps> = ({
  children,
}) => {
  const [ref, inView] = useInView({
    triggerOnce: false,
  });

  return (
    <div ref={ref}>
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          return (
            <div
              key={index}
              style={{
                transform: inView ? "translateX(0)" : "translateX(-50px)",
                opacity: inView ? 1 : 0,
                transition: `transform 0.5s ease ${index * 0.1}s, opacity 0.5s ease ${index * 0.1}s`,
                willChange: "transform, opacity",
              }}
            >
              {child}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
};

export default ScrollRevealWrapper;
