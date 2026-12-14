"use client";

import { SingleProductOfList } from "@/Types/productTypes";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * The supershop trolley: the products a shopper has picked off the racks,
 * with quantities. It is its own basket (not the site cart) so picking the
 * same product twice simply adds one more, and "Place order" hands the whole
 * trolley to checkout in one go. Kept in the browser so a refresh or a peek
 * at a product page doesn't empty it.
 */
export interface TrolleyItem {
  product: SingleProductOfList;
  quantity: number;
}

interface TrolleyValue {
  items: TrolleyItem[];
  count: number;
  add: (product: SingleProductOfList) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  /** Bumped on every add, so the trolley can play its "caught it" wobble. */
  addTick: number;
}

const STORAGE_KEY = "gmk:supershopTrolley";
export const MAX_QUANTITY = 10;

const TrolleyContext = createContext<TrolleyValue | null>(null);

export const TrolleyProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<TrolleyItem[]>([]);
  const [addTick, setAddTick] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) {
        setItems(saved.filter((item) => item?.product?._id && item.quantity > 0));
      }
    } catch {
      /* storage blocked or corrupt: start empty */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage blocked */
    }
  }, [items, loaded]);

  const add = useCallback((product: SingleProductOfList) => {
    setItems((current) => {
      const existing = current.find((item) => item.product._id === product._id);
      if (existing) {
        return current.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) }
            : item,
        );
      }
      return [...current, { product, quantity: 1 }];
    });
    setAddTick((tick) => tick + 1);
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.product._id !== productId)
        : current.map((item) =>
            item.product._id === productId
              ? { ...item, quantity: Math.min(MAX_QUANTITY, quantity) }
              : item,
          ),
    );
  }, []);

  const remove = useCallback(
    (productId: string) =>
      setItems((current) =>
        current.filter((item) => item.product._id !== productId),
      ),
    [],
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<TrolleyValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
      addTick,
    }),
    [items, add, setQuantity, remove, clear, addTick],
  );

  return (
    <TrolleyContext.Provider value={value}>{children}</TrolleyContext.Provider>
  );
};

export const useTrolley = () => {
  const value = useContext(TrolleyContext);
  if (!value) throw new Error("useTrolley must be used inside TrolleyProvider");
  return value;
};
