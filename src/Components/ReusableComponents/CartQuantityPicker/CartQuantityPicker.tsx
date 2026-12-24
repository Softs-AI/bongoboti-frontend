import { Minus, Plus } from "lucide-react";

const CartQuantityPicker = ({
  quantity,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) => (
  <div className="inline-flex shrink-0 items-center rounded-full bg-[#fbf1f3] p-0.5 sm:p-1">
    <button
      type="button"
      onClick={onDecrease}
      aria-label="Decrease quantity"
      className="flex h-8 w-8 items-center justify-center rounded-full text-[#7a1232] transition-colors hover:bg-[#7a1232] hover:text-white"
    >
      <Minus className="h-3.5 w-3.5" />
    </button>
    <span className="min-w-[1.5rem] text-center text-[15px] font-semibold tabular-nums text-[#200f13]">
      {quantity}
    </span>
    <button
      type="button"
      onClick={onIncrease}
      aria-label="Increase quantity"
      className="flex h-8 w-8 items-center justify-center rounded-full text-[#7a1232] transition-colors hover:bg-[#7a1232] hover:text-white"
    >
      <Plus className="h-3.5 w-3.5" />
    </button>
  </div>
);

export default CartQuantityPicker;
