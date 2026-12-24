import { type ReactNode } from "react";

/**
 * The header's own icons: a burgundy outline, each with one gold thread in it
 * like the zari in a saree. `.zari` is redrawn on hover (see globals.css).
 */
const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    className="zari-icon"
    viewBox="0 0 24 24"
    width="26"
    height="26"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

export const MenuIcon = () => (
  <Icon>
    <path d="M3.5 6.5h17M3.5 17.5h17" />
    <path className="zari" pathLength="1" d="M3.5 12h11" />
  </Icon>
);

export const HomeIcon = () => (
  <Icon>
    <path className="body" d="M4.5 20.5V10.6L12 4l7.5 6.6v9.9Z" />
    <path className="zari" pathLength="1" d="M9.5 20.5v-6h5v6" />
  </Icon>
);

/** A saree folded over its hanger. */
export const ShopIcon = () => (
  <Icon>
    <path d="M12 7.2V6a1.9 1.9 0 1 0-1.9-1.9M12 7.2 3.5 12h17Z" />
    <path className="body" d="M7.2 12v8.8h9.6V12" />
    <path className="zari" pathLength="1" d="M7.2 17.6h9.6" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon>
    <circle className="body" cx="10.5" cy="10.5" r="7" />
    <path d="m15.7 15.7 5 5" />
    <path className="zari" pathLength="1" d="M6.9 10.5a3.6 3.6 0 0 1 3.6-3.6" />
  </Icon>
);

/** Shoulders with the pallu falling across them. */
export const AccountIcon = () => (
  <Icon>
    <circle className="body" cx="12" cy="7.2" r="4" />
    <path className="body" d="M4 21c.3-4.9 3.4-7.3 8-7.3s7.7 2.4 8 7.3Z" />
    <path className="zari" pathLength="1" d="M8.7 14.6c.7 2.9 3 5 7.3 6" />
  </Icon>
);

export const WishlistIcon = () => (
  <Icon>
    <path
      className="body"
      d="M12 20.5C6.8 17 3.2 13.7 3.2 9.3A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.8 2.3c0 4.4-3.6 7.7-8.8 11.2Z"
    />
    <path className="zari" pathLength="1" d="M6.2 10.1c0-1.5.9-2.5 2.2-2.6" />
  </Icon>
);

/** A shopping bag with a saree border along its hem. */
export const CartIcon = () => (
  <Icon>
    <path className="body" d="M5.3 8.3h13.4l1.1 12.5H4.2Z" />
    <path d="M8.6 11V6.6a3.4 3.4 0 0 1 6.8 0V11" />
    <path className="zari" pathLength="1" d="M4.7 17.4h14.6" />
  </Icon>
);
