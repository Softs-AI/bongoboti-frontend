"use client";
import { SingleOrderDetails } from "@/Types/orderTypes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Tracking from "../OrderDetails/Tracking";
import SuccessOrderDetailsViewer from "../ReusableComponents/OrderSuccessComponent/SuccessOrderDetailsViewer";
import TitleViewer from "../ReusableComponents/TitleViewer/TitleViewer";
import TrackingProgressStepper from "./TrackingProgressStepper";

const TrackOrdersOverview = ({
  orderDetails,
  orderId,
  phone,
  hideSearchBar = false,
}: {
  orderDetails?: SingleOrderDetails;
  orderId: string;
  phone: string;
  hideSearchBar?: boolean;
}) => {
  const router = useRouter();
  const [changedOrderId, setChangedOrderId] = useState<string>();
  const [changedPhoneNumber, setChangedPhoneNumber] = useState<string>();
  useEffect(() => {
    setChangedOrderId(orderId);
    setChangedPhoneNumber(phone);
  }, [phone, orderId]);

  return (
    <div>
      {/* Inline search bar */}
      {!hideSearchBar && (
        <div className="mt-4 flex items-center justify-center px-4">
          <div className="flex w-full max-w-[600px] items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-2 shadow-sm transition-shadow focus-within:border-[#8a1538] focus-within:shadow-md">
            <input
              type="text"
              placeholder="Order ID"
              value={changedOrderId}
              onChange={(e) => setChangedOrderId(e.target.value)}
              className="min-w-0 flex-1 border-none bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
            <div className="h-5 w-px bg-gray-200" />
            <input
              type="text"
              placeholder="Phone Number"
              value={changedPhoneNumber}
              onChange={(e) => setChangedPhoneNumber(e.target.value)}
              className="min-w-0 flex-1 border-none bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
            <button
              type="button"
              className="bg-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-opacity hover:opacity-90"
              onClick={() =>
                router.push(
                  `/track?orderId=${changedOrderId}&phone=${changedPhoneNumber}`,
                )
              }
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
      {orderDetails?.orderId ? (
        <>
          <TrackingProgressStepper orderStatus={orderDetails.orderStatus} />
          <Tracking orderDetails={orderDetails!} />

          <div className="mt-4">
            <TitleViewer
              titleTwo="Order Details"
              titleOne=""
              seeAllButton={false}
            />
            <SuccessOrderDetailsViewer orderDetails={orderDetails} />
          </div>
        </>
      ) : orderId || phone ? (
        <div className="mt-8 text-center text-gray-500">
          No order found with the provided Order ID and Phone Number.
        </div>
      ) : (
        <div className="mt-8 text-center text-gray-500">
          Please enter your Order ID or Phone Number to track your order.
        </div>
      )}
    </div>
  );
};

export default TrackOrdersOverview;
