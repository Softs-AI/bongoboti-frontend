import { OrderSummeryType } from "@/Types/dashboardTypes";
import { IconType } from "react-icons";
import {
  FiCheckCircle,
  FiClock,
  FiRotateCcw,
  FiShoppingBag,
  FiTruck,
  FiXCircle,
} from "react-icons/fi";
import { formatTaka } from "../OrdersPageComponents/orderDisplay";

interface Props {
  summery?: OrderSummeryType;
}

interface Tile {
  label: string;
  count?: number;
  amount?: number;
  icon: IconType;
  tone: string;
}

const SalesSummery = ({ summery }: Props) => {
  const tiles: Tile[] = [
    {
      label: "Total orders",
      count: summery?.totalOrderCount,
      amount: summery?.totalOrderAmount,
      icon: FiShoppingBag,
      tone: "bg-[#8a1538]/10 text-[#8a1538]",
    },
    {
      label: "Pending",
      count: summery?.pendingOrderCount,
      amount: summery?.pendingOrderAmount,
      icon: FiClock,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "In progress",
      count: summery?.inProgressOrderCount,
      amount: summery?.inProgressOrderAmount,
      icon: FiTruck,
      tone: "bg-sky-50 text-sky-600",
    },
    {
      label: "Delivered",
      count: summery?.deliveredOrderCount,
      amount: summery?.deliveredOrderAmount,
      icon: FiCheckCircle,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancelled",
      count: summery?.cancelledOrderCount,
      amount: summery?.cancelledOrderAmount,
      icon: FiXCircle,
      tone: "bg-rose-50 text-rose-600",
    },
    {
      label: "Returned",
      count: summery?.refundedOrderCount,
      amount: summery?.refundedOrderAmount,
      icon: FiRotateCcw,
      tone: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 font-normal sm:grid-cols-3 xl:grid-cols-6">
      {tiles.map(({ label, count, amount, icon: Icon, tone }) => (
        <div
          key={label}
          className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}
          >
            <Icon />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{count ?? 0}</p>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-xs font-medium text-gray-400">
            {formatTaka(amount)}
          </p>
        </div>
      ))}
    </div>
  );
};

export default SalesSummery;
