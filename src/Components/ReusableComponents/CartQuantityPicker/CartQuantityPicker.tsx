import styles from "./CartQuantityPicker.module.css";

const Sign = ({ plus }: { plus?: boolean }) => (
  <svg
    viewBox="0 0 14 14"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden
  >
    <path d={plus ? "M7 2v10M2 7h10" : "M2 7h10"} />
  </svg>
);

/**
 * How many of one saree. At `min` or `max` the button only looks spent: it
 * still answers a click, so that the caller can say why.
 */
const CartQuantityPicker = ({
  quantity,
  min = 1,
  max,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  min?: number;
  max?: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) => (
  <div className={styles.picker} role="group" aria-label="Quantity">
    <button
      type="button"
      onClick={onDecrease}
      aria-label="Decrease quantity"
      data-spent={quantity <= min || undefined}
      className={styles.step}
    >
      <Sign />
    </button>
    <span className={styles.window} aria-live="polite">
      {/* A new key for each number lets it rise in afresh. */}
      <span key={quantity} className={styles.number}>
        {quantity}
      </span>
    </span>
    <button
      type="button"
      onClick={onIncrease}
      aria-label="Increase quantity"
      data-spent={(max !== undefined && quantity >= max) || undefined}
      className={`${styles.step} ${styles.more}`}
    >
      <Sign plus />
    </button>
  </div>
);

export default CartQuantityPicker;
