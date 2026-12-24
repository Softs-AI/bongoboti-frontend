"use client";
import { usePresence } from "@/hooks/usePresence";
import { useEffect, useRef, useState } from "react";
import CategoryMegaMenu from "./CategoryMegaMenu";
import MoreMenu from "./MoreMenu";
import OffersMenu from "./OffersMenu";
import SareesMenu from "./SareesMenu";
import WeavesMenu from "./WeavesMenu";

const MENUS = {
  sarees: SareesMenu,
  categories: CategoryMegaMenu,
  weaves: WeavesMenu,
  offers: OffersMenu,
  more: MoreMenu,
};

export type MegaKey = keyof typeof MENUS;

/**
 * The full-width sheet under the navbar. It unrolls like cloth when it opens,
 * and moving between two menus reshapes the one sheet instead of closing it.
 */
const MegaPanel = ({
  menu,
  onMouseEnter,
  onNavigate,
}: {
  menu: MegaKey | null;
  onMouseEnter: () => void;
  onNavigate: () => void;
}) => {
  const { shown, closing } = usePresence(menu, 240);
  const [height, setHeight] = useState<number>();
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!shown || !el) {
      setHeight(undefined);
      return;
    }
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  if (!shown) return null;
  const Menu = MENUS[shown];

  return (
    <div
      className="store-mega-panel absolute inset-x-0 top-full overflow-hidden bg-white text-[#200f13]"
      data-closing={closing || undefined}
      style={{ height }}
      onMouseEnter={closing ? undefined : onMouseEnter}
    >
      <div
        ref={contentRef}
        key={shown}
        className="max-h-[calc(100vh-140px)] overflow-y-auto px-4 pb-10 pt-8 sm:px-6 lg:px-10 xl:px-16"
      >
        <Menu onNavigate={onNavigate} />
      </div>
    </div>
  );
};

export default MegaPanel;
