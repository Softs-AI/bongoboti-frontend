import { useEffect, useState } from "react";

import { SingleOrderDetails } from "@/Types/orderTypes";
import { ShopSettings } from "@/Types/public-types";
import { numberToWords } from "@/utils/numberToWordConvert";
import JsBarcode from "jsbarcode";
import Image from "next/image";
import logo from "../../../dummyImages/logo.png";

type InvoiceProps = {
  order?: SingleOrderDetails;
  shopSettings: ShopSettings;
};

export default function SingleOrderHtmlInvoice({
  order,
  shopSettings,
}: InvoiceProps) {
  const [barcode, setBarcode] = useState<string>("");

  useEffect(() => {
    if (order?.orderId) {
      const canvas = document.createElement("canvas");
      JsBarcode(canvas, order.orderId.toString(), {
        format: "CODE128",
        displayValue: false,
      });
      setBarcode(canvas.toDataURL("image/png"));
    }
  }, [order]);

  // Everything taken off the product price, so Subtotal + Delivery = Total.
  const totalOrderDiscount =
    Number(order?.discount ?? 0) +
    Number(order?.adminDiscount ?? 0) +
    Number(order?.couponDiscount ?? 0) +
    Number(order?.offerDiscount ?? 0);

  return (
    <div
      id={`invoice-${order?._id}`}
      className="w-[800px] border border-gray-200 bg-white p-6 font-sans text-black shadow-lg"
    >
      {/* Top Section */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1 text-left">
          <h2 className="text-[15px] font-extrabold tracking-wide">INVOICE</h2>
          <p className="text-[14px] font-semibold">
            INVOICE NO : {order?.orderId || "---"}
          </p>
          <div className="flex gap-2 text-[14px] font-medium text-gray-600">
            <span className="text-[14px] font-bold">
              {order?.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-GB")
                : "---"}
            </span>
            <span className="text-[14px] font-bold">|</span>
            <span className="text-[14px] font-bold">
              {order?.createdAt
                ? new Date(order.createdAt).toLocaleTimeString()
                : "---"}
            </span>
          </div>
          <img src={barcode} alt="" className="h-[40px] w-[120px]" />
        </div>

        {/* Shop Info */}
        <div className="flex flex-col items-end gap-1 text-right">
          <Image
            height={100}
            width={100}
            // src={generateProductImage(shopSettings?.logoUrl)}
            src={logo}
            alt="Shop Logo"
            crossOrigin="anonymous"
            className="mb-1 w-16"
          />

          <p className="w-[500px] text-[14px] font-semibold">
            {shopSettings?.address}
          </p>
          <p className="text-[14px] font-semibold">
            Phone : {shopSettings?.phoneNumber}
          </p>
          <p className="text-[14px] text-blue-600">{shopSettings?.email}</p>
          <p className="text-[14px] text-blue-600">
            {shopSettings?.openGraphUrl}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="my-1 border-t border-gray-300" />

      {/* Invoice To */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="w-[240px] rounded-lg border bg-gray-50 p-2 font-bold shadow-sm">
            <h3 className="mb-1 text-[14px] font-bold">INVOICE TO</h3>
            <p className="text-[16px] font-bold">{order?.name}</p>
            <p className="text-[16px] font-bold">
              Phone : {order?.phoneNumber}
            </p>
            <p className="text-[14px] font-semibold">
              Address : {order?.deliveryAddress}
            </p>
            {order?.notes?.[0]?.message && (
              <p className="text-[14px] text-gray-600">
                Note : {order.notes[0].message}
              </p>
            )}
            {/* {order?.deliveryPartner && (
              <p className="text-[14px]">
                Delivery Partner : {order.deliveryPartner}
              </p>
            )}
            {order?.trackingNumber && (
              <p className="text-[14px]">
                Tracking Id : {order.trackingNumber}
              </p>
            )} */}
          </div>
        </div>

        {/* Totals */}
        <div>
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="w-6 border px-2 py-1 text-center">#</th>
                <th className="w-[280px] border px-2 py-1">Product</th>
                <th className="w-16 border px-2 py-1 text-center">Price</th>
                <th className="w-12 border px-2 py-1 text-center">QTY</th>
                <th className="w-16 border px-2 py-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {order?.products?.map((item, idx) => (
                <tr key={item._id} className="border-b">
                  <td className="border px-2 pb-2 pt-1 text-center font-bold">
                    {idx + 1}
                  </td>
                  <td className="border px-2 pb-2 pt-1 font-bold">
                    {item?.name}
                  </td>
                  <td className="border px-2 pb-2 pt-1 text-center font-bold">
                    {item?.price}
                  </td>
                  <td className="border px-2 pb-2 pt-1 text-center font-bold">
                    {item?.quantity}
                  </td>
                  <td className="border px-2 pb-2 pt-1 text-right font-bold">
                    {(Number(item?.price || 0) * (item?.quantity || 1)).toFixed(
                      2,
                    )}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="px-2 pt-1 text-center" colSpan={2} rowSpan={7}>
                  <div className="flex flex-col items-center justify-center gap-2 text-[10px] font-bold">
                    <span>
                      PAYABLE AMOUNT :{" "}
                      {numberToWords(
                        Number(order?.dueAmount),
                      ).toLocaleUpperCase()}{" "}
                      TAKA ONLY
                    </span>
                    <span className="w-[80px] border border-black py-1 text-[12px]">
                      {Number(order?.dueAmount) > 0 ? "DUE" : "PAID"}
                    </span>
                    <span>PRINTED BY : {order?.name}</span>
                    <span>
                      PRINTED AT : {new Date().toDateString().toUpperCase()}{" "}
                      {new Date().toLocaleTimeString()}
                    </span>
                    <span>
                      ** THIS IS A GENERATE INVOICE, NO NEED TO HAVE SIGNATURE
                      **
                    </span>
                  </div>
                </td>
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Cart Total
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  {order?.productPrice}
                </td>
              </tr>
              <tr>
                {/* <td className="px-2 pt-1 text-center" colSpan={3}></td> */}
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Discount
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  - {totalOrderDiscount}
                </td>
              </tr>
              <tr>
                {/* <td className="px-2 pt-1 text-center" colSpan={3}></td> */}
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Subtotal
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  {Number(order?.productPrice) - totalOrderDiscount}
                </td>
              </tr>
              <tr>
                {/* <td className="px-2 pt-1 text-center" colSpan={3}></td> */}
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Delivery Charge
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  + {order?.deliveryCharge}
                </td>
              </tr>
              <tr>
                {/* <td className="px-2 pt-1 text-center" colSpan={3}></td> */}
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Total
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  {order?.totalAmount}
                </td>
              </tr>
              <tr>
                {/* <td className="px-2 pt-1 text-center" colSpan={3}></td> */}
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Paid Amount
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  - {order?.paidAmount}
                </td>
              </tr>
              <tr>
                {/* <td className="px-2 pt-1 text-center" colSpan={3}></td> */}
                <td className="border px-2 pb-4  text-right" colSpan={2}>
                  Due Amount
                </td>
                <td className="border px-2 pb-4 text-right font-semibold">
                  {order?.dueAmount}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
