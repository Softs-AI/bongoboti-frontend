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

/** Four folded sarees, side by side on the shelf. */
export const CategoriesIcon = () => (
  <Icon>
    <path
      className="body"
      d="M4 4h6.8v6.8H4ZM13.2 4H20v6.8h-6.8ZM4 13.2h6.8V20H4Z"
    />
    <path className="zari" pathLength="1" d="M13.2 13.2H20V20h-6.8Z" />
  </Icon>
);

/** A price tag on its thread. */
export const OffersIcon = () => (
  <Icon>
    <path className="body" d="M12.6 3.8H20v7.4l-9 9-7.4-7.4Z" />
    <circle cx="16.4" cy="7.4" r="1.2" />
    <path className="zari" pathLength="1" d="m8.2 12.6 3.4 3.4" />
  </Icon>
);

/** Two sarees tied together. */
export const ComboIcon = () => (
  <Icon>
    <path className="body" d="M4 8.6h16v5.6H4ZM4 14.2h16v5.6H4Z" />
    <path d="M12 8.6C9.4 8.6 7.6 7.4 8 5.7c.5-1.9 3.4-1.1 4 2.9.6-4 3.5-4.8 4-2.9.4 1.7-1.4 2.9-4 2.9Z" />
    <path className="zari" pathLength="1" d="M12 8.6v11.2" />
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
