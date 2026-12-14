import type { IconType } from "react-icons";
import {
  FiAward,
  FiCheckCircle,
  FiDroplet,
  FiFeather,
  FiHeart,
  FiShield,
  FiSlash,
  FiSmile,
  FiStar,
  FiSun,
  FiThumbsUp,
  FiTruck,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import { PiFlaskBold, PiLeafBold, PiSparkleBold } from "react-icons/pi";

/**
 * Icons a landing page's stats and benefits can use, by name. The admin form
 * and the AI creator pick from these same keys (see the admin's
 * `landingIconOptions`), so keep the two lists in step.
 */
export const LANDING_ICONS: Record<string, IconType> = {
  star: FiStar,
  users: FiUsers,
  shield: FiShield,
  leaf: PiLeafBold,
  droplet: FiDroplet,
  sparkle: PiSparkleBold,
  zap: FiZap,
  feather: FiFeather,
  heart: FiHeart,
  sun: FiSun,
  flask: PiFlaskBold,
  "no-harm": FiSlash,
  award: FiAward,
  check: FiCheckCircle,
  smile: FiSmile,
  truck: FiTruck,
  "thumbs-up": FiThumbsUp,
};

export const LandingIcon = ({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) => {
  const Icon = LANDING_ICONS[name ?? ""] ?? FiCheckCircle;
  return <Icon className={className} aria-hidden="true" />;
};
