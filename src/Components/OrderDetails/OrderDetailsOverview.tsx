"use client";
import { SingleOrderDetails } from "@/Types/orderTypes";
import SuccessOrderDetailsViewer from "../ReusableComponents/OrderSuccessComponent/SuccessOrderDetailsViewer";
import Tracking from "./Tracking";

interface Props {
  orderDetails: SingleOrderDetails;
}
const OrderDetailsOverview = ({ orderDetails }: Props) => {
  return (
    <div className="grid grid-cols-1 gap-5">
      <SuccessOrderDetailsViewer orderDetails={orderDetails} />
      <Tracking orderDetails={orderDetails!} />
    </div>
  );
};

export default OrderDetailsOverview;
