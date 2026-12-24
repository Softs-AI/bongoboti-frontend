/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: "#8a1538",
        tertiary: "#f3b6c6",
      },
      // Shape of every product photo (1200 × 1800), the same one the admin crops to.
      aspectRatio: {
        saree: "2 / 3",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      screens: {
        sm: "640px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1537px",
      },
      keyframes: {
        "slide-down": {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // Fires on the cart tab when the item count goes up, so adding to the
        // cart is acknowledged even when the tab is at the edge of vision.
        "cart-bump": {
          "0%, 100%": { transform: "scale(1)" },
          "30%": { transform: "scale(1.18)" },
          "60%": { transform: "scale(0.96)" },
        },
        // Bongobotika chat: bubbles and cards rise in, the typing dots bounce in
        // turn, and a caret blinks at the end of a reply still streaming.
        "chat-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "typing-dot": {
          "0%, 60%, 100%": { opacity: "0.35", transform: "translateY(0)" },
          "30%": { opacity: "1", transform: "translateY(-3px)" },
        },
        "caret-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "slide-down": "slide-down 0.3s ease-out forwards",
        "cart-bump": "cart-bump 0.45s ease-out",
        "chat-in": "chat-in 0.25s ease-out both",
        "typing-dot": "typing-dot 1.2s ease-in-out infinite",
        "caret-blink": "caret-blink 1s step-end infinite",
      },
    },
  },
  plugins: [],
};
