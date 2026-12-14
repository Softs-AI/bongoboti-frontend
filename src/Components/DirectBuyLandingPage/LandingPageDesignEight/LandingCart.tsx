"use client";

import { createContext, ReactNode, useContext, useMemo, useState } from "react";

/**
 * Which add-ons the customer has chosen on a landing page, shared by the
 * add-on cards section and the order form so adding a product in either
 * place shows up in both.
 */
interface LandingCartValue {
  /** Add-on id → quantity; absent means not added. */
  addOnQty: Record<string, number>;
  setAddOnQuantity: (id: string, quantity: number) => void;
  toggleAddOn: (id: string) => void;
}

const LandingCartContext = createContext<LandingCartValue | null>(null);

export const LandingCartProvider = ({ children }: { children: ReactNode }) => {
  const [addOnQty, setAddOnQty] = useState<Record<string, number>>({});

  const value = useMemo<LandingCartValue>(
    () => ({
      addOnQty,
      setAddOnQuantity: (id, quantity) =>
        setAddOnQty((current) => ({ ...current, [id]: quantity })),
      toggleAddOn: (id) =>
        setAddOnQty((current) => {
          const next = { ...current };
          if (next[id]) delete next[id];
          else next[id] = 1;
          return next;
        }),
    }),
    [addOnQty],
  );

  return (
    <LandingCartContext.Provider value={value}>
      {children}
    </LandingCartContext.Provider>
  );
};

export const useLandingCart = () => {
  const value = useContext(LandingCartContext);
  if (!value) {
    throw new Error("useLandingCart must be used inside LandingCartProvider");
  }
  return value;
};
