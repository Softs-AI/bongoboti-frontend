"use client";

import { memo } from "react";
import { useAnimatedNumber } from "./useAnimatedNumber";

/**
 * The counting cart total, isolated into its own leaf.
 *
 * The animation sets state roughly once per frame for about half a second. If
 * the hook lived in `RightSideCartIcon`, each of those frames would re-render
 * that component and everything below it — including `RightSideCartSlider`,
 * which is a Headless UI `Dialog` that stays mounted even while closed. Around
 * thirty renders of a 650-line subtree, every time somebody adds to the cart,
 * for a number that changes in one `<span>`.
 *
 * Keeping the hook here means a frame re-renders this span and nothing else.
 */
const AnimatedTotal = ({ value }: { value: number }) => {
  const animated = useAnimatedNumber(value);
  return <>৳ {animated.toLocaleString("en-US")}</>;
};

export default memo(AnimatedTotal);
